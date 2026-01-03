import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { TokenManager, RateLimiter, SecurityUtils } from '../../../../src/lib/auth';
import { EmailService } from '../../../../src/lib/email';

const resendVerificationSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);

    // Rate limiting
    const rateLimitKey = `resend-verification:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 3, 60 * 60 * 1000); // 3 attempts per hour

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Too many verification email requests. Please try again later.',
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email } = resendVerificationSchema.parse(body);
    const sanitizedEmail = SecurityUtils.sanitizeEmail(email);

    // Find user
    await connectDB();
    const user = await User.findOne({ email: sanitizedEmail }).select({
      _id: 1,
      email: 1,
      firstName: 1,
      isActive: 1,
      emailVerified: 1,
    });

    // Always return success to prevent email enumeration
    const successResponse = {
      success: true,
      message: 'If an account with that email exists and is not verified, we have sent a verification email.',
    };

    if (!user || !user.isActive) {
      return NextResponse.json(successResponse);
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: false,
        message: 'Email is already verified.',
      });
    }

    // Generate new verification token
    const verificationToken = await TokenManager.createToken(
      user._id.toString(),
      'EMAIL_VERIFICATION',
      '24h'
    );

    // Send verification email
    try {
      await EmailService.sendVerificationEmail(
        user.email,
        verificationToken,
        user.firstName || undefined
      );
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Still return success to prevent information disclosure
    }

    return NextResponse.json(successResponse);

  } catch (error) {
    console.error('Resend verification error:', error);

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