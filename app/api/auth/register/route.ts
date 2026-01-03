import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { PasswordUtils, TokenManager, RateLimiter, SecurityUtils } from '../../../../src/lib/auth';
import { EmailService } from '../../../../src/lib/email';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);
    const userAgent = SecurityUtils.getUserAgent(request);

    // Rate limiting
    const rateLimitKey = `register:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 3, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Too many registration attempts. Please try again later.',
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = registerSchema.parse(body);

    const { email, password, firstName, lastName, username } = validatedData;
    const sanitizedEmail = SecurityUtils.sanitizeEmail(email);

    // Validate password strength
    const passwordStrength = PasswordUtils.validateStrength(password);
    if (!passwordStrength.isValid) {
      return NextResponse.json({
        success: false,
        message: 'Password does not meet security requirements',
        errors: passwordStrength.feedback,
      }, { status: 400 });
    }

    // Check if user already exists
    await connectDB();
    const existingUser = await User.findOne({
      $or: [
        { email: sanitizedEmail },
        ...(username ? [{ username }] : []),
      ],
    });

    if (existingUser) {
      const field = existingUser.email === sanitizedEmail ? 'email' : 'username';
      return NextResponse.json({
        success: false,
        message: `User with this ${field} already exists`,
        field,
      }, { status: 409 });
    }

    // Hash password
    const hashedPassword = await PasswordUtils.hash(password);

    // Create user
    const user = await User.create({
      email: sanitizedEmail,
      password: hashedPassword,
      firstName,
      lastName,
      username,
      passwordChangedAt: new Date(),
    });

    // Generate email verification token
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
    }

    return NextResponse.json({
      success: true,
      message: 'Account created successfully. Please check your email to verify your account.',
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        role: user.role,
        emailVerified: false,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Registration error:', error);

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