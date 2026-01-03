import { NextRequest, NextResponse } from 'next/server';
import { AuthTokens } from './src/lib/auth';

// Protected routes that require authentication
const protectedRoutes = ['/dashboard', '/profile', '/settings', '/admin', '/2fa'];

// Public routes that should redirect authenticated users
const publicRoutes = ['/auth/login', '/auth/register','/'];

// Admin-only routes
const adminRoutes = ['/admin'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for static files and API routes (except auth API)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') && !pathname.startsWith('/api/auth') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Get tokens from cookies
  const accessToken = request.cookies.get('access-token')?.value;
  const refreshToken = request.cookies.get('refresh-token')?.value;

  // Verify access token
  let user = null;
  if (accessToken) {
    user = await AuthTokens.verifyAccessToken(accessToken);
  }

  // If access token is invalid but refresh token exists, try to refresh
  if (!user && refreshToken) {
    const refreshPayload = await AuthTokens.verifyRefreshToken(refreshToken);
    if (refreshPayload) {
      // In a real implementation, you'd fetch user data and create new tokens
      // For now, we'll just redirect to refresh endpoint
      const refreshUrl = new URL('/api/auth/refresh', request.url);
      refreshUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(refreshUrl);
    }
  }

  const isAuthenticated = !!user;
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route));

  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users from public auth routes
  if (isPublicRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Check admin access
  if (isAdminRoute && (!isAuthenticated || user?.role !== 'ADMIN')) {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  // Add security headers
  const response = NextResponse.next();
  
  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  );
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );

  // Add user info to headers for API routes
  if (user && pathname.startsWith('/api/')) {
    response.headers.set('X-User-Id', user.userId);
    response.headers.set('X-User-Role', user.role);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};