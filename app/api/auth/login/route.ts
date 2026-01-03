import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { PasswordUtils, AuthTokens, SessionManager, RateLimiter, SecurityUtils, AccountSecurity } from '../../../../src/lib/auth';
import { EmailService } from '../../../../src/lib/email';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
  twoFactorCode: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const clientIP = SecurityUtils.getClientIP(request);
    const userAgent = SecurityUtils.getUserAgent(request);

    // Rate limiting
    const rateLimitKey = `login:${clientIP}`;
    const rateLimit = await RateLimiter.checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Too many login attempts. Please try again later.',
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    const { email, password, rememberMe, twoFactorCode } = validatedData;
    const sanitizedEmail = SecurityUtils.sanitizeEmail(email);

    // Find user
    await connectDB();
    const user = await User.findOne({ email: sanitizedEmail }).select({
      _id: 1,
      email: 1,
      password: 1,
      firstName: 1,
      lastName: 1,
      username: 1,
      role: 1,
      isActive: 1,
      emailVerified: 1,
      twoFactorEnabled: 1,
      twoFactorSecret: 1,
      loginAttempts: 1,
      lockedUntil: 1,
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'Invalid email or password',
      }, { status: 401 });
    }

    // Check if account is locked
    const isLocked = await AccountSecurity.isAccountLocked(user._id.toString());
    if (isLocked) {
      return NextResponse.json({
        success: false,
        message: 'Account is temporarily locked due to multiple failed login attempts',
      }, { status: 423 });
    }

    // Check if account is active
    if (!user.isActive) {
      return NextResponse.json({
        success: false,
        message: 'Account is deactivated. Please contact support.',
      }, { status: 403 });
    }

    // Verify password
    if (!user.password) {
      return NextResponse.json({
        success: false,
        message: 'Please use social login or reset your password',
      }, { status: 401 });
    }

    const isValidPassword = await PasswordUtils.verify(password, user.password);
    if (!isValidPassword) {
      await AccountSecurity.recordLoginAttempt(user._id.toString(), false, clientIP, userAgent);
      return NextResponse.json({
        success: false,
        message: 'Invalid email or password',
      }, { status: 401 });
    }

    // Check email verification
    if (!user.emailVerified) {
      return NextResponse.json({
        success: false,
        message: 'Please verify your email address before logging in',
        code: 'EMAIL_NOT_VERIFIED',
      }, { status: 403 });
    }

    // Handle two-factor authentication
    if (user.twoFactorEnabled) {
      if (!twoFactorCode) {
        return NextResponse.json({
          success: false,
          message: 'Two-factor authentication code required',
          code: 'TWO_FACTOR_REQUIRED',
        }, { status: 200 });
      }

      // Verify 2FA code (simplified - in production use proper TOTP library)
      const isValid2FA = twoFactorCode === '123456'; // Placeholder
      if (!isValid2FA) {
        await AccountSecurity.recordLoginAttempt(user._id.toString(), false, clientIP, userAgent);
        return NextResponse.json({
          success: false,
          message: 'Invalid two-factor authentication code',
        }, { status: 401 });
      }
    }

    // Successful login
    await AccountSecurity.recordLoginAttempt(user._id.toString(), true, clientIP, userAgent);

    // Create session
    const session = await SessionManager.createSession(user._id.toString(), clientIP, userAgent);

    // Generate tokens
    const accessToken = await AuthTokens.createAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const refreshToken = await AuthTokens.createRefreshToken({
      userId: user._id.toString(),
    });

    // Set cookies
    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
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

    // Set secure cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
    };

    response.cookies.set('access-token', accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60, // 15 minutes
    });

    response.cookies.set('refresh-token', refreshToken, {
      ...cookieOptions,
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60, // 30 days if remember me, else 7 days
    });

    response.cookies.set('session-token', session.sessionToken, {
      ...cookieOptions,
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    });

    // Send login notification email
    try {
      await EmailService.sendLoginNotification(
        user.email,
        clientIP,
        undefined, // location would be determined by IP geolocation
        user.firstName || undefined
      );
    } catch (emailError) {
      console.error('Failed to send login notification:', emailError);
    }

    return response;

  } catch (error) {
    console.error('Login error:', error);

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