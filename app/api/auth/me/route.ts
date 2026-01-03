import { NextRequest, NextResponse } from 'next/server';
import { AuthTokens, SessionManager } from '../../../../src/lib/auth';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';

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

    // Verify session
    const session = await SessionManager.getSession(sessionToken);
    if (!session || !session.isActive) {
      return NextResponse.json({
        success: false,
        message: 'Session expired',
      }, { status: 401 });
    }

    // Get user data
    await connectDB();
    const user = await User.findById(tokenPayload.userId).select({
      _id: 1,
      email: 1,
      firstName: 1,
      lastName: 1,
      username: 1,
      role: 1,
      emailVerified: 1,
      isActive: 1,
      twoFactorEnabled: 1,
      lastLogin: 1,
      createdAt: 1,
    });

    if (!user || !user.isActive) {
      return NextResponse.json({
        success: false,
        message: 'User not found or inactive',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        role: user.role,
        emailVerified: !!user.emailVerified,
        twoFactorEnabled: user.twoFactorEnabled,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
    });

  } catch (error) {
    console.error('Get user profile error:', error);

    return NextResponse.json({
      success: false,
      message: 'Internal server error',
    }, { status: 500 });
  }
}