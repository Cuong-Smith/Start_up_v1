import { NextRequest, NextResponse } from 'next/server';

const PROTECTED_ROUTES = ['/dashboard', '/history', '/settings'];
const AUTH_ROUTES = ['/login'];
const PUBLIC_ROUTES = ['/', '/pricing'];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  const isAuthRoute = AUTH_ROUTES.some((route) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );

  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Đọc token từ cookie
  const token = request.cookies.get('token')?.value;

  // Chưa đăng nhập mà vào route cần bảo vệ
  if (isProtectedRoute && !token) {
    const loginUrl = new URL('/login', request.url);

    const callbackUrl = `${pathname}${search}`;
    loginUrl.searchParams.set('callbackUrl', callbackUrl);

    return NextResponse.redirect(loginUrl);
  }

  // Đã đăng nhập mà vào login thì chuyển về dashboard
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Các route public đi qua bình thường
  if (isPublicRoute) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Chạy middleware cho tất cả route trừ:
     * - api
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - file tĩnh
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};