import { NextRequest, NextResponse } from 'next/server';
import { AuthTokens, SessionManager } from '../../../../src/lib/auth';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh-token')?.value;
    const sessionToken = request.cookies.get('session-token')?.value;

    if (!refreshToken || !sessionToken) {
      return NextResponse.json({
        success: false,
        message: 'No refresh token provided',
      }, { status: 401 });
    }

    // Verify refresh token
    const refreshPayload = await AuthTokens.verifyRefreshToken(refreshToken);
    if (!refreshPayload) {
      return NextResponse.json({
        success: false,
        message: 'Invalid refresh token',
      }, { status: 401 });
    }

    // Verify session is still active
    const session = await SessionManager.getSession(sessionToken);
    if (!session || !session.isActive) {
      return NextResponse.json({
        success: false,
        message: 'Session expired',
      }, { status: 401 });
    }

    // Get user data
    await connectDB();
    const user = await User.findById(refreshPayload.userId).select({
      _id: 1,
      email: 1,
      role: 1,
      isActive: 1,
    });

    if (!user || !user.isActive) {
      return NextResponse.json({
        success: false,
        message: 'User not found or inactive',
      }, { status: 401 });
    }

    // Generate new access token
    const newAccessToken = await AuthTokens.createAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Create response
    const response = NextResponse.json({
      success: true,
      message: 'Token refreshed successfully',
    });

    // Set new access token cookie
    response.cookies.set('access-token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 15 * 60, // 15 minutes
    });

    return response;

  } catch (error) {
    console.error('Token refresh error:', error);

    return NextResponse.json({
      success: false,
      message: 'Internal server error',
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  // Handle redirect after refresh
  const redirectTo = request.nextUrl.searchParams.get('redirect') || '/dashboard';
  
  const refreshResponse = await POST(request);
  const refreshData = await refreshResponse.json();

  if (refreshData.success) {
    return NextResponse.redirect(new URL(redirectTo, request.url));
  } else {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
}