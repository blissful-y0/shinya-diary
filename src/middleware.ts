import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

/**
 * 인증이 필요한 경로 목록
 */
const protectedRoutes = ['/groups', '/profile']

/**
 * 인증 후 접근 불가 경로 (로그인 페이지 등)
 */
const authRoutes = ['/login']

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const { pathname } = request.nextUrl

  // 보호된 경로 접근 시 로그인 체크
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  )

  if (isProtectedRoute && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 로그인한 사용자가 인증 페이지 접근 시 리다이렉트
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))

  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL('/groups', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * 정적 파일과 이미지를 제외한 모든 경로에서 미들웨어 실행
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
