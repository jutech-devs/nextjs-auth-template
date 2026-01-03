import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../src/lib/db';
import { User } from '../../../../src/models/User';
import { AuthTokens, SessionManager } from '../../../../src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access-token')?.value;
    const sessionToken = request.cookies.get('session-token')?.value;

    if (!accessToken || !sessionToken) {
      return NextResponse.json({ success: false, message: 'Not authenticated' }, { status: 401 });
    }

    const tokenPayload = await AuthTokens.verifyAccessToken(accessToken);
    if (!tokenPayload) {
      return NextResponse.json({ success: false, message: 'Invalid token' }, { status: 401 });
    }

    const session = await SessionManager.getSession(sessionToken);
    if (!session || !session.isActive) {
      return NextResponse.json({ success: false, message: 'Session expired' }, { status: 401 });
    }

    await connectDB();
    const currentUser = await User.findById(tokenPayload.userId);
    
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }

    const users = await User.find({}).select({
      _id: 1,
      email: 1,
      firstName: 1,
      lastName: 1,
      role: 1,
      isActive: 1,
      emailVerified: 1,
      createdAt: 1,
      lastLogin: 1,
    }).sort({ createdAt: -1 });

    const formattedUsers = users.map(user => ({
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
    }));

    return NextResponse.json({
      success: true,
      users: formattedUsers,
    });

  } catch (error) {
    console.error('Admin users fetch error:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}