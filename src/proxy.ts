import { NextResponse, type NextRequest } from 'next/server'

/**
 * Someone with no session goes straight to the sign-in page, instead of first seeing the admin's
 * loading screen. This is only for looks: the real check is adminContext()/requireAdmin() in session.ts.
 */
export function proxy(req: NextRequest) {
  if (process.env.FIREBASE_SERVICE_ACCOUNT && !req.cookies.has('ta_session')) return NextResponse.redirect(new URL('/admin/login', req.url))
  return NextResponse.next()
}

export const config = { matcher: '/admin' }
