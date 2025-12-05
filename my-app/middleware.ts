import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value
  const role = req.cookies.get('role')?.value
  const { pathname } = req.nextUrl

  if (pathname === '/') {
    if (!token || !role) {
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    const url = req.nextUrl.clone()
    url.pathname = `/${role.toLowerCase()}`
    return NextResponse.redirect(url)
  }

  const allowed: Record<string, string> = {
    '/admin': 'ADMIN',
    '/manager': 'MANAGER',
    '/user': 'USER',
  }

  for (const base in allowed) {
    if (pathname.startsWith(base)) {
      if (!token || role !== allowed[base]) {
        const url = req.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
      }
    }
  }

  if (pathname.startsWith('/login') && token && role) {
    const url = req.nextUrl.clone()
    url.pathname = `/${role.toLowerCase()}`
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/', '/login', '/admin/:path*', '/manager/:path*', '/user/:path*'],
}
