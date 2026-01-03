import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { AuthTokens, SessionManager, SecurityUtils } from '../../../../src/lib/auth';
import crypto from 'crypto';

const setup2FASchema = z.object({
  enable: z.boolean(),
  code: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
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
    const { enable, code } = setup2FASchema.parse(body);

    await connectDB();
    const user = await User.findById(tokenPayload.userId);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'User not found',
      }, { status: 404 });
    }

    if (enable) {
      if (user.twoFactorEnabled) {
        return NextResponse.json({
          success: false,
          message: 'Two-factor authentication is already enabled',
        }, { status: 400 });
      }

      // Generate secret and QR code
      const secret = crypto.randomBytes(20).toString('hex');
      const backupCodes = Array.from({ length: 10 }, () => 
        crypto.randomBytes(4).toString('hex').toUpperCase()
      );

      // In production, use proper TOTP library like 'otplib'
      const qrCode = `otpauth://totp/${encodeURIComponent('NextJS Auth')}:${encodeURIComponent(user.email)}?secret=${secret}&issuer=${encodeURIComponent('NextJS Auth')}`;

      // Store secret temporarily (in production, verify code first)
      await User.findByIdAndUpdate(user._id, {
        twoFactorSecret: secret,
        backupCodes: backupCodes,
      });

      return NextResponse.json({
        success: true,
        message: 'Two-factor authentication setup initiated',
        data: {
          secret,
          qrCode,
          backupCodes,
        },
      });

    } else {
      if (!user.twoFactorEnabled) {
        return NextResponse.json({
          success: false,
          message: 'Two-factor authentication is not enabled',
        }, { status: 400 });
      }

      // Verify code before disabling (simplified)
      if (!code || code !== '123456') { // In production, verify actual TOTP code
        return NextResponse.json({
          success: false,
          message: 'Invalid verification code',
        }, { status: 400 });
      }

      // Disable 2FA
      await User.findByIdAndUpdate(user._id, {
        twoFactorEnabled: false,
        twoFactorSecret: undefined,
        backupCodes: [],
      });

      return NextResponse.json({
        success: true,
        message: 'Two-factor authentication disabled successfully',
      });
    }

  } catch (error) {
    console.error('2FA setup error:', error);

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

export async function GET(request: NextRequest) {
  try {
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

    await connectDB();
    const user = await User.findById(tokenPayload.userId).select({
      twoFactorEnabled: 1,
      backupCodes: 1,
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'User not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        enabled: user.twoFactorEnabled,
        backupCodesCount: user.backupCodes?.length || 0,
      },
    });

  } catch (error) {
    console.error('2FA status error:', error);

    return NextResponse.json({
      success: false,
      message: 'Internal server error',
    }, { status: 500 });
  }
}