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
  params: Promise<{ publicId: string }>
}

/**
 * GET /api/groups/[publicId]
 * 그룹 상세 정보 조회
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { publicId } = await params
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

    // 그룹 조회
    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('*')
      .eq('public_id', publicId)
      .is('deleted_at', null)
      .single()

    if (groupError || !group) {
      return NextResponse.json({ error: '그룹을 찾을 수 없습니다' }, { status: 404 })
    }

    // 그룹 멤버인지 확인
    const { data: membership } = await supabase
      .from('group_members')
      .select('id, role, profile_name, profile_image_url')
      .eq('group_id', group.id)
      .eq('user_id', profile.id)
      .is('deleted_at', null)
      .single()

    if (!membership) {
      return NextResponse.json({ error: '이 그룹에 접근 권한이 없습니다' }, { status: 403 })
    }

    // 모든 멤버 조회
    const { data: members } = await supabase
      .from('group_members')
      .select('id, role, profile_name, profile_image_url, joined_at, user_id')
      .eq('group_id', group.id)
      .is('deleted_at', null)
      .order('joined_at', { ascending: true })

    // 멤버별 streak 조회
    const { data: streaks } = await supabase
      .from('streaks')
      .select('user_id, current_streak')
      .eq('group_id', group.id)

    // streak을 user_id로 매핑
    const streakMap = new Map<string, number>()
    streaks?.forEach((s: { user_id: string; current_streak: number }) => {
      streakMap.set(s.user_id, s.current_streak)
    })

    return NextResponse.json({
      data: {
        id: group.id,
        publicId: group.public_id,
        name: group.name,
        description: group.description,
        inviteCode: group.invite_code,
        maxMembers: group.max_members,
        createdAt: group.created_at,
        membership: {
          id: membership.id,
          role: membership.role,
          profileName: membership.profile_name,
          profileImageUrl: membership.profile_image_url,
        },
        members: (members || []).map((m: Record<string, unknown>) => ({
          id: m.id,
          role: m.role,
          profileName: m.profile_name,
          profileImageUrl: m.profile_image_url,
          joinedAt: m.joined_at,
          currentStreak: streakMap.get(m.user_id as string) ?? 0,
        })),
      },
    })
  } catch (error) {
    console.error('그룹 조회 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
