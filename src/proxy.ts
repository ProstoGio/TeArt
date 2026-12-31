import { NextResponse, type NextRequest } from 'next/server'

/**
 * Someone with no session goes straight to the sign-in page, instead of first seeing the admin's
 * loading screen. This is only for looks: the real check is adminContext()/requireAdmin() in session.ts.
 */
export function proxy(req: NextRequest) {
  // Only for opening the page. A save (POST) from a page left open has to reach the action, which answers "sign in again".
  if (req.method === 'GET' && process.env.FIREBASE_SERVICE_ACCOUNT && !req.cookies.has('ta_session')) return NextResponse.redirect(new URL('/admin/login', req.url))
  return NextResponse.next()
}

export const config = { matcher: '/admin' }
