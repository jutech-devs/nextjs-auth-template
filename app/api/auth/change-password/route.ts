import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { AuthTokens, SessionManager, PasswordUtils, RateLimiter, SecurityUtils } from '../../../../src/lib/auth';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Password confirmation is required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "New passwords don't match",
  path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);

    // Rate limiting
    const rateLimitKey = `change-password:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Too many password change attempts. Please try again later.',
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      );
    }

    const accessToken = request.cookies.get('access-token')?.value;
    const sessionToken = request.cookies.get('session-token')?.value;

    if (!accessToken || !sessionToken) {
      return NextResponse.json({
        success: false,
        message: 'Not authenticated',
      }, { status: 401 });
    }

    // Verify access token
    const tokenPayload = await AuthTokens.verifyAccessToken(accessToken);
    if (!tokenPayload) {
      return NextResponse.json({
        success: false,
        message: 'Invalid access token',
      }, { status: 401 });
    }

    // Verify session
    const session = await SessionManager.getSession(sessionToken);
    if (!session || !session.isActive) {
      return NextResponse.json({
        success: false,
        message: 'Session expired',
      }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    // Get user
    await connectDB();
    const user = await User.findById(tokenPayload.userId).select({
      _id: 1,
      password: 1,
      isActive: 1,
    });

    if (!user || !user.isActive) {
      return NextResponse.json({
        success: false,
        message: 'User not found or inactive',
      }, { status: 404 });
    }

    // Verify current password
    if (!user.password) {
      return NextResponse.json({
        success: false,
        message: 'No password set for this account',
      }, { status: 400 });
    }

    const isValidCurrentPassword = await PasswordUtils.verify(currentPassword, user.password);
    if (!isValidCurrentPassword) {
      return NextResponse.json({
        success: false,
        message: 'Current password is incorrect',
      }, { status: 400 });
    }

    // Validate new password strength
    const passwordStrength = PasswordUtils.validateStrength(newPassword);
    if (!passwordStrength.isValid) {
      return NextResponse.json({
        success: false,
        message: 'New password does not meet security requirements',
        errors: passwordStrength.feedback,
      }, { status: 400 });
    }

    // Hash new password
    const hashedNewPassword = await PasswordUtils.hash(newPassword);

    // Update password
    await User.findByIdAndUpdate(user._id, {
      password: hashedNewPassword,
      passwordChangedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully',
    });

  } catch (error) {
    console.error('Change password error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        message: 'Validation failed',
        errors: error.issues.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: 'Internal server error',
    }, { status: 500 });
  }
}