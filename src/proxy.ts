import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Define public paths that shouldn't require authentication
  const isLoginPage = pathname === '/login';
  const isRegisterPage = pathname === '/register';
  const isLandingPage = pathname === '/';
  const isAuthApi = pathname.startsWith('/api/auth');

  // Retrieve token cookie
  const token = request.cookies.get('token')?.value;

  // 1. Unauthenticated users trying to access protected routes
  const isProtectedPath = pathname.startsWith('/dashboard') || 
                          (pathname.startsWith('/api') && !isAuthApi);

  if (isProtectedPath && !token) {
    if (pathname.startsWith('/api')) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }
    // Redirect to login page
    const loginUrl = new URL('/login', request.url);
    // Remember current path to redirect back after login (optional)
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated users trying to access auth pages (login/register)
  const isAuthPath = isLoginPage || isRegisterPage;
  if (isAuthPath && token) {
    // Redirect to dashboard page
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Config to specify matching routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - sitemap.xml, robots.txt (search engines)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
