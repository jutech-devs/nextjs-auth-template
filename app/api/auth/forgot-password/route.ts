import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { TokenManager, RateLimiter, SecurityUtils } from '../../../../src/lib/auth';
import { EmailService } from '../../../../src/lib/email';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);

    // Rate limiting - more restrictive for password reset
    const rateLimitKey = `forgot-password:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 3, 60 * 60 * 1000); // 3 attempts per hour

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
    const { email } = forgotPasswordSchema.parse(body);
    const sanitizedEmail = SecurityUtils.sanitizeEmail(email);

    // Find user
    await connectDB();
    const user = await User.findOne({ email: sanitizedEmail }).select({
      _id: 1,
      email: 1,
      firstName: 1,
      isActive: 1,
    });

    // Always return success to prevent email enumeration
    const successResponse = {
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.',
    };

    if (!user || !user.isActive) {
      return NextResponse.json(successResponse);
    }

    // Generate password reset token
    const resetToken = await TokenManager.createToken(
      user._id.toString(),
      'PASSWORD_RESET',
      '1h'
    );

    // Send password reset email
    try {
      await EmailService.sendPasswordResetEmail(
        user.email,
        resetToken,
        user.firstName || undefined
      );
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      // Still return success to prevent information disclosure
    }

    return NextResponse.json(successResponse);

  } catch (error) {
    console.error('Forgot password error:', error);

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