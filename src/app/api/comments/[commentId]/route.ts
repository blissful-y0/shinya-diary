import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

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

interface RouteParams {
  params: Promise<{ commentId: string }>
}

/**
 * DELETE /api/comments/[commentId]
 * 댓글 삭제 (soft delete)
 */
export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { commentId } = await params
    const supabase = await getSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    // 프로필 조회
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다' }, { status: 404 })
    }

    // 댓글 조회
    const { data: comment } = await supabase
      .from('comments')
      .select(`
        id,
        author_id,
        diary:diaries!diary_id (
          group_id
        )
      `)
      .eq('id', commentId)
      .is('deleted_at', null)
      .single()

    if (!comment) {
      return NextResponse.json({ error: '댓글을 찾을 수 없습니다' }, { status: 404 })
    }

    // 작성자 확인
    const diary = comment.diary as unknown as { group_id: string }
    const { data: membership } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', diary.group_id)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership || comment.author_id !== membership.id) {
      return NextResponse.json({ error: '삭제 권한이 없습니다' }, { status: 403 })
    }

    // Soft delete
    await supabase
      .from('comments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', commentId)

    return NextResponse.json({ data: { message: '댓글이 삭제되었습니다' } })
  } catch (error) {
    console.error('댓글 삭제 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
