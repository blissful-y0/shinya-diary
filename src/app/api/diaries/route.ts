import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { z } from 'zod'

// 일기 작성 스키마
const createDiarySchema = z.object({
  groupId: z.string().uuid(),
  content: z.string().min(1).max(5000),
  imageUrls: z.array(z.string().url()).max(10).optional(),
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
 * GET /api/diaries
 * 특정 그룹의 일기 목록 조회
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get('groupId')
    const date = searchParams.get('date') // YYYY-MM-DD 형식

    if (!groupId) {
      return NextResponse.json({ error: 'groupId가 필요합니다' }, { status: 400 })
    }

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

    // 그룹 멤버인지 확인 및 멤버 ID 조회
    const { data: membership } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership) {
      return NextResponse.json({ error: '그룹에 접근 권한이 없습니다' }, { status: 403 })
    }

    // 오늘 날짜
    const today = new Date().toISOString().split('T')[0]
    const targetDate = date || today

    // 본인이 오늘 일기를 작성했는지 확인
    const { data: myTodayDiary } = await supabase
      .from('diaries')
      .select('id')
      .eq('group_id', groupId)
      .eq('author_id', membership.id)
      .eq('date', today)
      .is('deleted_at', null)
      .maybeSingle()

    // 오늘 일기를 작성하지 않았으면 다른 사람 일기 볼 수 없음
    const canViewOthers = !!myTodayDiary

    // 일기 목록 조회
    let query = supabase
      .from('diaries')
      .select(`
        id,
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
        ),
        comments (
          id
        )
      `)
      .eq('group_id', groupId)
      .eq('date', targetDate)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // 오늘 일기를 작성하지 않았으면 본인 일기만 보기
    if (!canViewOthers && targetDate === today) {
      query = query.eq('author_id', membership.id)
    }

    const { data: diaries, error } = await query

    if (error) {
      console.error('일기 조회 오류:', error)
      return NextResponse.json({ error: '일기를 불러오는데 실패했습니다' }, { status: 500 })
    }

    // 응답 포맷팅
    const formattedDiaries = (diaries || []).map((diary: Record<string, unknown>) => ({
      id: diary.id,
      content: diary.content,
      date: diary.date,
      createdAt: diary.created_at,
      updatedAt: diary.updated_at,
      author: diary.author,
      images: ((diary.images as Record<string, unknown>[]) || [])
        .sort((a, b) => (a.order_index as number) - (b.order_index as number)),
      commentCount: ((diary.comments as unknown[]) || []).length,
      isMine: (diary.author as Record<string, unknown>)?.id === membership.id,
    }))

    return NextResponse.json({
      data: formattedDiaries,
      meta: {
        canViewOthers,
        hasWrittenToday: !!myTodayDiary,
      },
    })
  } catch (error) {
    console.error('일기 조회 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}

/**
 * POST /api/diaries
 * 새 일기 작성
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
    const result = createDiarySchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { groupId, content, imageUrls } = result.data

    // 프로필 조회
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다' }, { status: 404 })
    }

    // 그룹 멤버인지 확인
    const { data: membership } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', groupId)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership) {
      return NextResponse.json({ error: '그룹에 접근 권한이 없습니다' }, { status: 403 })
    }

    // 오늘 이미 작성했는지 확인
    const today = new Date().toISOString().split('T')[0]
    const { data: existingDiary } = await supabase
      .from('diaries')
      .select('id')
      .eq('group_id', groupId)
      .eq('author_id', membership.id)
      .eq('date', today)
      .is('deleted_at', null)
      .maybeSingle()

    if (existingDiary) {
      return NextResponse.json({ error: '오늘은 이미 일기를 작성했습니다' }, { status: 400 })
    }

    // 일기 생성
    const { data: diary, error: diaryError } = await supabase
      .from('diaries')
      .insert({
        group_id: groupId,
        author_id: membership.id,
        content,
        date: today,
      })
      .select()
      .single()

    if (diaryError || !diary) {
      console.error('일기 생성 오류:', diaryError)
      return NextResponse.json({ error: '일기 작성에 실패했습니다' }, { status: 500 })
    }

    // 이미지 저장
    if (imageUrls && imageUrls.length > 0) {
      const imageRecords = imageUrls.map((url, index) => ({
        diary_id: diary.id,
        image_url: url,
        order_index: index,
      }))

      await supabase.from('diary_images').insert(imageRecords)
    }

    // 스트릭 업데이트
    const { data: streak } = await supabase
      .from('streaks')
      .select('*')
      .eq('user_id', profile.id)
      .eq('group_id', groupId)
      .maybeSingle()

    if (streak) {
      const lastEntryDate = streak.last_entry_date
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toISOString().split('T')[0]

      let newStreak = 1
      if (lastEntryDate === yesterdayStr) {
        // 어제 작성했으면 연속 +1
        newStreak = (streak.current_streak || 0) + 1
      } else if (lastEntryDate === today) {
        // 오늘 이미 카운트됨 (재작성의 경우)
        newStreak = streak.current_streak || 1
      }

      await supabase
        .from('streaks')
        .update({
          current_streak: newStreak,
          longest_streak: Math.max(newStreak, streak.longest_streak || 0),
          last_entry_date: today,
        })
        .eq('id', streak.id)
    } else {
      // 스트릭 레코드가 없으면 새로 생성
      await supabase
        .from('streaks')
        .insert({
          user_id: profile.id,
          group_id: groupId,
          current_streak: 1,
          longest_streak: 1,
          last_entry_date: today,
        })
    }

    return NextResponse.json({
      data: {
        id: diary.id,
        date: diary.date,
        message: '일기가 작성되었습니다',
      },
    })
  } catch (error) {
    console.error('일기 작성 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
