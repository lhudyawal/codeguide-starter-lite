import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// ============================================
// CONFIGURATION
// ============================================

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
);

const COOKIE_NAME = 'auth-token';

// Protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/strategic-mapping',
  '/competency-repository',
  '/employees',
  '/gap-analysis',
  '/development-plans',
  '/reports',
  '/profile',
  '/import-simpeg',
  '/simpeg-employees',
  '/skj-management',
  '/opd-management',
  '/policy-direction-opd',
  '/program-prioritas',
  '/user-management',
];

// Routes that should redirect to dashboard if already logged in
const authRoutes = ['/sign-in', '/sign-up'];

// ============================================
// MIDDLEWARE
// ============================================

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for static files and API routes (except auth API)
  if (
    pathname.match(/\..*$/) || // Files with extensions
    (pathname.startsWith('/api') && !pathname.startsWith('/api/auth'))
  ) {
    return NextResponse.next();
  }

  // Get token from cookie
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const isAuthenticated = await verifyToken(token);

  // Check if trying to access auth pages while logged in
  if (isAuthenticated && authRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Check if trying to access protected routes while not logged in
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  if (isProtectedRoute && !isAuthenticated) {
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

// ============================================
// HELPER FUNCTIONS
// ============================================

async function verifyToken(token?: string): Promise<boolean> {
  if (!token) return false;
  
  try {
    await jwtVerify(token, JWT_SECRET);
    return true;
  } catch (error) {
    return false;
  }
}

// ============================================
// CONFIG
// ============================================

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (except auth API)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
