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
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID!,
        client_secret: process.env.GITHUB_CLIENT_SECRET!,
        code,
      }),
    });

    const tokens = await tokenResponse.json();
    if (!tokens.access_token) {
      return NextResponse.redirect(new URL('/auth/login?error=oauth_error', request.url));
    }

    // Get user info
    const userResponse = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const githubUser = await userResponse.json();

    // Get user email (GitHub might not provide it in the user endpoint)
    const emailResponse = await fetch('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const emails = await emailResponse.json();
    const primaryEmail = emails.find((email: any) => email.primary)?.email || githubUser.email;

    await connectDB();
    let user = await User.findOne({ email: primaryEmail });

    if (!user) {
      const nameParts = (githubUser.name || '').split(' ');
      user = await User.create({
        email: primaryEmail,
        firstName: nameParts[0] || githubUser.login,
        lastName: nameParts.slice(1).join(' ') || '',
        username: githubUser.login,
        avatar: githubUser.avatar_url,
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
    console.error('GitHub OAuth error:', error);
    return NextResponse.redirect(new URL('/auth/login?error=oauth_error', request.url));
  }
}