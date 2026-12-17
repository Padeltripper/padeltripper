import { identity } from './src/lib/access';
import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'pt_dashboard_token';

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isDashboardPage = pathname.startsWith('/dashboard');
  const isDashboardApi = pathname.startsWith('/api/dashboard');
  const isDashboardAuthApi = pathname.startsWith('/api/dashboard/auth/');

  if (!isDashboardPage && !isDashboardApi) return NextResponse.next();
  if (isDashboardAuthApi) return NextResponse.next();

  const isLoginPage = pathname === '/dashboard/login';
  const valid = await identity(request);

  if (isLoginPage) {
    if (valid) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      url.search = '';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (valid) return NextResponse.next();

  if (isDashboardApi) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/dashboard/login';
  loginUrl.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`;
  const response = NextResponse.redirect(loginUrl);
  response.cookies.set(SESSION_COOKIE, '', {
    maxAge: 0,
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
  });
  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/dashboard/:path*'],
};
