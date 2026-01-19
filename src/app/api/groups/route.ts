import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { generateCode } from '@/lib/utils'

// 그룹 생성 스키마
const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  profileName: z.string().min(1).max(50),
})

// Supabase 클라이언트 생성 (타입 없이)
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
 * GET /api/groups
 * 현재 사용자가 참여 중인 그룹 목록 조회
 */
export async function GET() {
  try {
    const supabase = await getSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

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

    // 참여 중인 그룹 목록 조회
    const { data: memberships, error } = await supabase
      .from('group_members')
      .select(`
        id,
        role,
        profile_name,
        profile_image_url,
        joined_at,
        group:groups (
          id,
          public_id,
          name,
          description,
          invite_code,
          max_members,
          created_at
        )
      `)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .order('joined_at', { ascending: false })

    if (error) {
      console.error('그룹 목록 조회 오류:', error)
      return NextResponse.json({ error: '그룹 목록을 불러오는데 실패했습니다' }, { status: 500 })
    }

    // 응답 포맷팅
    const groups = (memberships || [])
      .filter((m: Record<string, unknown>) => m.group)
      .map((m: Record<string, unknown>) => ({
        ...(m.group as Record<string, unknown>),
        membership: {
          id: m.id,
          role: m.role,
          profileName: m.profile_name,
          profileImageUrl: m.profile_image_url,
          joinedAt: m.joined_at,
        },
      }))

    return NextResponse.json({ data: groups })
  } catch (error) {
    console.error('그룹 목록 조회 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}

/**
 * POST /api/groups
 * 새 그룹 생성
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
    const result = createGroupSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { name, description, profileName } = result.data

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

    // 고유 코드 생성
    const publicId = generateCode()
    const inviteCode = generateCode()

    // 그룹 생성
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .insert({
        public_id: publicId,
        name,
        description: description || null,
        invite_code: inviteCode,
        created_by: profile.id,
        max_members: 4,
      })
      .select()
      .single()

    if (groupError || !group) {
      console.error('그룹 생성 오류:', groupError)
      return NextResponse.json({ error: '그룹 생성에 실패했습니다' }, { status: 500 })
    }

    // 그룹 멤버로 추가 (소유자)
    const { error: memberError } = await supabase
      .from('group_members')
      .insert({
        group_id: group.id,
        user_id: profile.id,
        role: 'owner',
        profile_name: profileName,
      })

    if (memberError) {
      // 롤백: 그룹 삭제
      await supabase.from('groups').delete().eq('id', group.id)
      console.error('멤버 추가 오류:', memberError)
      return NextResponse.json({ error: '그룹 생성에 실패했습니다' }, { status: 500 })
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
        id: group.id,
        publicId: group.public_id,
        name: group.name,
        description: group.description,
        inviteCode: group.invite_code,
      },
    })
  } catch (error) {
    console.error('그룹 생성 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
