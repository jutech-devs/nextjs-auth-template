import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { TokenManager } from '../../../../src/lib/auth';
import { EmailService } from '../../../../src/lib/email';

const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = verifyEmailSchema.parse(body);

    // Verify token
    const tokenRecord = await TokenManager.verifyToken(token, 'EMAIL_VERIFICATION');
    
    if (!tokenRecord) {
      return NextResponse.json({
        success: false,
        message: 'Invalid or expired verification token',
      }, { status: 400 });
    }

    // Update user email verification status
    await connectDB();
    const user = await User.findByIdAndUpdate(
      tokenRecord.userId,
      { emailVerified: new Date() },
      { new: true }
    ).select({
      _id: 1,
      email: 1,
      firstName: 1,
      lastName: 1,
      username: 1,
      role: 1,
      emailVerified: 1,
    });

    // Send welcome email
    try {
      await EmailService.sendWelcomeEmail(
        user.email,
        user.firstName || undefined
      );
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully',
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        role: user.role,
        emailVerified: !!user.emailVerified,
      },
    });

  } catch (error) {
    console.error('Email verification error:', error);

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

// Handle GET request for email verification links
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    
    if (!token) {
      return NextResponse.redirect(new URL('/auth/verify-email?error=missing-token', request.url));
    }

    // Verify token
    const tokenRecord = await TokenManager.verifyToken(token, 'EMAIL_VERIFICATION');
    
    if (!tokenRecord) {
      return NextResponse.redirect(new URL('/auth/verify-email?error=invalid-token', request.url));
    }

    // Update user email verification status
    await User.findByIdAndUpdate(tokenRecord.userId, { emailVerified: new Date() });

    // Send welcome email
    try {
      const user = await User.findById(tokenRecord.userId).select({ email: 1, firstName: 1 });

      if (user) {
        await EmailService.sendWelcomeEmail(
          user.email,
          user.firstName || undefined
        );
      }
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }

    return NextResponse.redirect(new URL('/auth/verify-email?success=true', request.url));

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.redirect(new URL('/auth/verify-email?error=server-error', request.url));
  }
}