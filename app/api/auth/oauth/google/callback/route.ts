import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../../../src/lib/db';
import { User } from '../../../../../../src/models/User';
import { AuthTokens, SessionManager, SecurityUtils } from '../../../../../../src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.redirect(new URL('/auth/login?error=oauth_error', request.url));
    }

    // Exchange code for access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        code,
        grant_type: 'authorization_code',
        redirect_uri: `${process.env.APP_URL}/api/auth/oauth/google/callback`,
      }),
    });

    const tokens = await tokenResponse.json();
    if (!tokens.access_token) {
      return NextResponse.redirect(new URL('/auth/login?error=oauth_error', request.url));
    }

    // Get user info
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const googleUser = await userResponse.json();

    await connectDB();
    let user = await User.findOne({ email: googleUser.email });

    if (!user) {
      user = await User.create({
        email: googleUser.email,
        firstName: googleUser.given_name,
        lastName: googleUser.family_name,
        avatar: googleUser.picture,
        emailVerified: new Date(),
        isActive: true,
      });
    }

    // Create session
    const clientIP = SecurityUtils.getClientIP(request);
    const userAgent = SecurityUtils.getUserAgent(request);
    const session = await SessionManager.createSession(user._id.toString(), clientIP, userAgent);
    
    const accessToken = await AuthTokens.createAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });
    const refreshToken = await AuthTokens.createRefreshToken({
      userId: user._id.toString(),
    });

    const response = NextResponse.redirect(new URL('/dashboard', request.url));
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
    };

    response.cookies.set('access-token', accessToken, { ...cookieOptions, maxAge: 15 * 60 });
    response.cookies.set('refresh-token', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 });
    response.cookies.set('session-token', session.sessionToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 });

    return response;
  } catch (error) {
    console.error('OAuth error:', error);
    return NextResponse.redirect(new URL('/auth/login?error=oauth_error', request.url));
  }
}