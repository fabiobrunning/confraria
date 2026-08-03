import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Create Supabase client for middleware (Edge-compatible)
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Validate JWT by calling getUser() — this verifies the token with Supabase Auth
  const { data: { user } } = await supabase.auth.getUser()

  // Protected routes - require auth
  const protectedRoutes = [
    '/dashboard',
    '/members',
    '/companies',
    '/groups',
    '/profile',
    '/pre-register',
    '/admin',
    '/business-transactions',
  ]
  const isProtectedRoute = protectedRoutes.some(
    (route) => path === route || path.startsWith(`${route}/`)
  )

  // Redirect unauthenticated users from protected routes
  if (isProtectedRoute && !user) {
    const redirectUrl = new URL('/auth', request.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect authenticated users from auth page
  if (path === '/auth' && user) {
    return NextResponse.redirect(new URL('/members', request.url))
  }

  return supabaseResponse
}

export const config = {
  /*
   * Only the authenticated surface runs through the middleware.
   *
   * Every matched request pays a network roundtrip to Supabase Auth
   * (`supabase.auth.getUser()` validates the JWT server-side), so public
   * routes — `/`, `/quero-conhecer`, `/rsvp/[eventId]` — are deliberately
   * left out: they read no session and were paying that latency for nothing.
   *
   * `/auth` stays matched because the middleware redirects already-signed-in
   * visitors away from the login page.
   *
   * Keep this list in sync with `protectedRoutes` above.
   */
  matcher: [
    '/auth',
    '/dashboard/:path*',
    '/members/:path*',
    '/companies/:path*',
    '/groups/:path*',
    '/profile/:path*',
    '/pre-register/:path*',
    '/admin/:path*',
    '/business-transactions/:path*',
  ],
}
