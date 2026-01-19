import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { z } from 'zod'

// 댓글 작성 스키마
const createCommentSchema = z.object({
  diaryId: z.string().uuid(),
  content: z.string().min(1).max(500),
})

// Supabase 클라이언트 생성
async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // 무시
          }
        },
      },
    }
  )
}

/**
 * POST /api/comments
 * 댓글 작성
 */
export async function POST(request: Request) {
  try {
    const supabase = await getSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    // 요청 데이터 검증
    const body = await request.json()
    const result = createCommentSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { diaryId, content } = result.data

    // 프로필 조회
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다' }, { status: 404 })
    }

    // 일기 조회
    const { data: diary } = await supabase
      .from('diaries')
      .select('id, group_id')
      .eq('id', diaryId)
      .is('deleted_at', null)
      .single()

    if (!diary) {
      return NextResponse.json({ error: '일기를 찾을 수 없습니다' }, { status: 404 })
    }

    // 그룹 멤버인지 확인
    const { data: membership } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', diary.group_id)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership) {
      return NextResponse.json({ error: '댓글 작성 권한이 없습니다' }, { status: 403 })
    }

    // 댓글 생성
    const { data: comment, error: commentError } = await supabase
      .from('comments')
      .insert({
        diary_id: diaryId,
        author_id: membership.id,
        content,
      })
      .select(`
        id,
        content,
        created_at,
        author:group_members!author_id (
          id,
          profile_name,
          profile_image_url
        )
      `)
      .single()

    if (commentError || !comment) {
      console.error('댓글 작성 오류:', commentError)
      return NextResponse.json({ error: '댓글 작성에 실패했습니다' }, { status: 500 })
    }

    return NextResponse.json({ data: comment })
  } catch (error) {
    console.error('댓글 작성 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
