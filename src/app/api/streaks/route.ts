import { NextRequest, NextResponse } from 'next/server'
import { getSupabase, getCurrentUser, getCurrentProfile } from '@/lib/api/mock-auth'
import { createCacheHeaders, CACHE_PRESETS } from '@/lib/api/cache-headers'

// Streak 타입 정의
interface StreakData {
  id: string
  current_streak: number
  longest_streak: number
  last_entry_date: string | null
  updated_at: string
  group: {
    id: string
    public_id: string
    name: string
  } | null
}

/**
 * GET /api/streaks
 * 사용자의 모든 그룹 streak 조회
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await getSupabase()
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 })
    }

    // 프로필 조회
    const profile = await getCurrentProfile(supabase)

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다' }, { status: 404 })
    }

    // 특정 그룹만 조회하는 경우
    const { searchParams } = new URL(request.url)
    const groupId = searchParams.get('groupId')

    let query = supabase
      .from('streaks')
      .select(`
        id,
        current_streak,
        longest_streak,
        last_entry_date,
        updated_at,
        group:groups!inner(
          id,
          public_id,
          name
        )
      `)
      .eq('user_id', profile.id)

    if (groupId) {
      query = query.eq('group_id', groupId)
    }

    const { data: streaks, error } = await query

    if (error) {
      console.error('Streak 조회 오류:', error)
      return NextResponse.json({ error: 'Streak 조회에 실패했습니다' }, { status: 500 })
    }

    // 응답 포맷 변환
    const formattedStreaks = (streaks as unknown as StreakData[])?.map((streak) => ({
      id: streak.id,
      currentStreak: streak.current_streak,
      longestStreak: streak.longest_streak,
      lastEntryDate: streak.last_entry_date,
      updatedAt: streak.updated_at,
      group: streak.group,
    })) ?? []

    // 전체 통계 계산
    const totalStats = {
      totalCurrentStreak: formattedStreaks.reduce((sum, s) => sum + s.currentStreak, 0),
      totalLongestStreak: formattedStreaks.length > 0 
        ? Math.max(...formattedStreaks.map((s) => s.longestStreak)) 
        : 0,
      activeGroups: formattedStreaks.filter((s) => s.currentStreak > 0).length,
    }

    return NextResponse.json(
      {
        data: formattedStreaks,
        stats: totalStats,
      },
      { headers: createCacheHeaders(CACHE_PRESETS.STREAKS) }
    )
  } catch (error) {
    console.error('Streak API 오류:', error)
    return NextResponse.json({ error: '서버 오류가 발생했습니다' }, { status: 500 })
  }
}
