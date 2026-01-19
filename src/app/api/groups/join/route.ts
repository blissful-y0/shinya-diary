import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { parseCode, isValidCode } from '@/lib/utils'

// 그룹 가입 스키마
const joinGroupSchema = z.object({
  inviteCode: z.string().refine(isValidCode, '올바른 초대 코드가 아닙니다'),
  profileName: z.string().min(1).max(50),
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
 * POST /api/groups/join
 * 초대 코드로 그룹 가입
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
    const result = joinGroupSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { inviteCode, profileName } = result.data
    const parsedCode = parseCode(inviteCode)

    // 프로필 ID 조회
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .single()

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다' }, { status: 404 })
    }

    // 초대 코드로 그룹 조회
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('id, name, max_members')
      .eq('invite_code', parsedCode)
      .is('deleted_at', null)
      .single()

    if (groupError || !group) {
      return NextResponse.json({ error: '유효하지 않은 초대 코드입니다' }, { status: 404 })
    }

    // 이미 가입한 그룹인지 확인
    const { data: existingMember } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', group.id)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .maybeSingle()

    if (existingMember) {
      return NextResponse.json({ error: '이미 참여 중인 그룹입니다' }, { status: 400 })
    }

    // 그룹 멤버 수 확인
    const { count } = await supabase
      .from('group_members')
      .select('*', { count: 'exact', head: true })
      .eq('group_id', group.id)
      .is('deleted_at', null)

    if ((count ?? 0) >= group.max_members) {
      return NextResponse.json({ error: '그룹이 가득 찼습니다' }, { status: 400 })
    }

    // 그룹 멤버로 추가
    const { error: memberError } = await supabase
      .from('group_members')
      .insert({
        group_id: group.id,
        user_id: profile.id,
        role: 'member',
        profile_name: profileName,
      })

    if (memberError) {
      console.error('그룹 가입 오류:', memberError)
      return NextResponse.json({ error: '그룹 가입에 실패했습니다' }, { status: 500 })
    }

    // 스트릭 초기화
    await supabase.from('streaks').insert({
      user_id: profile.id,
      group_id: group.id,
      current_streak: 0,
      longest_streak: 0,
    })

    return NextResponse.json({
      data: {
        groupId: group.id,
        groupName: group.name,
        message: '그룹에 성공적으로 참여했습니다',
      },
    })
  } catch (error) {
    console.error('그룹 가입 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
