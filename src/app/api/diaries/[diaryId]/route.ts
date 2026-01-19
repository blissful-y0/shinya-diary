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
  params: Promise<{ diaryId: string }>
}

/**
 * GET /api/diaries/[diaryId]
 * 일기 상세 조회
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { diaryId } = await params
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

    // 일기 조회
    const { data: diary, error } = await supabase
      .from('diaries')
      .select(`
        id,
        group_id,
        content,
        date,
        created_at,
        updated_at,
        author:group_members!author_id (
          id,
          profile_name,
          profile_image_url
        ),
        images:diary_images (
          id,
          image_url,
          order_index
        )
      `)
      .eq('id', diaryId)
      .is('deleted_at', null)
      .single()

    if (error || !diary) {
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
      return NextResponse.json({ error: '접근 권한이 없습니다' }, { status: 403 })
    }

    // 댓글 조회
    const { data: comments } = await supabase
      .from('comments')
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
      .eq('diary_id', diaryId)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })

    const author = diary.author as unknown as Record<string, unknown> | null
    return NextResponse.json({
      data: {
        ...diary,
        images: ((diary.images as unknown as Record<string, unknown>[]) || [])
          .sort((a, b) => (a.order_index as number) - (b.order_index as number)),
        comments: comments || [],
        isMine: author?.id === membership.id,
      },
    })
  } catch (error) {
    console.error('일기 조회 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}

/**
 * DELETE /api/diaries/[diaryId]
 * 일기 삭제 (soft delete)
 */
export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { diaryId } = await params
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

    // 일기 조회
    const { data: diary } = await supabase
      .from('diaries')
      .select('id, group_id, author_id')
      .eq('id', diaryId)
      .is('deleted_at', null)
      .single()

    if (!diary) {
      return NextResponse.json({ error: '일기를 찾을 수 없습니다' }, { status: 404 })
    }

    // 작성자 확인
    const { data: membership } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', diary.group_id)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership || diary.author_id !== membership.id) {
      return NextResponse.json({ error: '삭제 권한이 없습니다' }, { status: 403 })
    }

    // Soft delete
    await supabase
      .from('diaries')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', diaryId)

    return NextResponse.json({ data: { message: '일기가 삭제되었습니다' } })
  } catch (error) {
    console.error('일기 삭제 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
