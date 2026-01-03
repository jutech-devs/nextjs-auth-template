import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { Token } from '../../../../src/models/Token';
import { PasswordUtils, TokenManager, SessionManager, RateLimiter, SecurityUtils } from '../../../../src/lib/auth';

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Password confirmation is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);

    // Rate limiting
    const rateLimitKey = `reset-password:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Too many password reset attempts. Please try again later.',
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { token, password } = resetPasswordSchema.parse(body);

    // Validate password strength
    const passwordStrength = PasswordUtils.validateStrength(password);
    if (!passwordStrength.isValid) {
      return NextResponse.json({
        success: false,
        message: 'Password does not meet security requirements',
        errors: passwordStrength.feedback,
      }, { status: 400 });
    }

    // Verify token
    const tokenRecord = await TokenManager.verifyToken(token, 'PASSWORD_RESET');
    
    if (!tokenRecord) {
      return NextResponse.json({
        success: false,
        message: 'Invalid or expired reset token',
      }, { status: 400 });
    }

    // Hash new password
    const hashedPassword = await PasswordUtils.hash(password);

    // Update user password
    await connectDB();
    await User.findByIdAndUpdate(tokenRecord.userId, {
      password: hashedPassword,
      passwordChangedAt: new Date(),
      loginAttempts: 0, // Reset login attempts
      lockedUntil: undefined, // Unlock account if it was locked
    });

    // Invalidate all existing sessions for security
    await SessionManager.deleteAllUserSessions(tokenRecord.userId);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.',
    });

  } catch (error) {
    console.error('Reset password error:', error);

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

// Handle GET request to validate reset token
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        message: 'Token is required',
      }, { status: 400 });
    }

    // Check if token exists and is valid (without consuming it)
    await connectDB();
    const tokenRecord = await Token.findOne({
      token,
      type: 'PASSWORD_RESET',
      used: false,
      expires: { $gt: new Date() },
    });

    if (!tokenRecord) {
      return NextResponse.json({
        success: false,
        message: 'Invalid or expired reset token',
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Token is valid',
    });

  } catch (error) {
    console.error('Token validation error:', error);

    return NextResponse.json({
      success: false,
      message: 'Internal server error',
    }, { status: 500 });
  }
}