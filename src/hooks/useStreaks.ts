'use client'

import { useQuery } from '@tanstack/react-query'

// Streak 타입
interface Streak {
  id: string
  currentStreak: number
  longestStreak: number
  lastEntryDate: string | null
  updatedAt: string
  group: {
    id: string
    public_id: string
    name: string
  } | null
}

// Streak 통계 타입
interface StreakStats {
  totalCurrentStreak: number
  totalLongestStreak: number
  activeGroups: number
}

// Streak 응답 타입
interface StreaksResponse {
  data: Streak[]
  stats: StreakStats
}

/**
 * 사용자의 모든 그룹 Streak 조회 훅
 */
export function useStreaks() {
  return useQuery<StreaksResponse>({
    queryKey: ['streaks'],
    queryFn: async () => {
      const res = await fetch('/api/streaks')
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || 'Streak 조회에 실패했습니다')
      }

      return json
    },
  })
}

/**
 * 특정 그룹의 Streak 조회 훅
 */
export function useGroupStreak(groupId: string | null) {
  return useQuery<StreaksResponse>({
    queryKey: ['streaks', groupId],
    queryFn: async () => {
      const res = await fetch(`/api/streaks?groupId=${groupId}`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || 'Streak 조회에 실패했습니다')
      }

      return json
    },
    enabled: !!groupId,
  })
}
