'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// 그룹 타입
interface Group {
  id: string
  publicId: string
  name: string
  description: string | null
  inviteCode: string
  maxMembers: number
  createdAt: string
  membership: {
    id: string
    role: 'owner' | 'member'
    profileName: string
    profileImageUrl: string | null
    joinedAt: string
  }
}

// 그룹 상세 타입 (멤버 목록 포함)
interface GroupDetail extends Group {
  members: {
    id: string
    role: 'owner' | 'member'
    profileName: string
    profileImageUrl: string | null
    joinedAt: string
    currentStreak?: number
  }[]
}

// 캐시 시간 상수
const CACHE_TIME = {
  GROUPS_LIST: 2 * 60 * 1000,    // 그룹 목록: 2분
  GROUP_DETAIL: 1 * 60 * 1000,   // 그룹 상세: 1분 (멤버 변경 빈번)
}

/**
 * 내 그룹 목록 조회 훅
 */
export function useMyGroups() {
  return useQuery<Group[]>({
    queryKey: ['groups'],
    queryFn: async () => {
      const res = await fetch('/api/groups')
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '그룹 목록을 불러오는데 실패했습니다')
      }

      return json.data
    },
    staleTime: CACHE_TIME.GROUPS_LIST,
    gcTime: CACHE_TIME.GROUPS_LIST * 2,
  })
}

/**
 * 그룹 상세 조회 훅
 */
export function useGroup(publicId: string | null) {
  return useQuery<GroupDetail>({
    queryKey: ['group', publicId],
    queryFn: async () => {
      const res = await fetch(`/api/groups/${publicId}`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '그룹을 불러오는데 실패했습니다')
      }

      return json.data
    },
    enabled: !!publicId,
    staleTime: CACHE_TIME.GROUP_DETAIL,
    gcTime: CACHE_TIME.GROUP_DETAIL * 2,
  })
}

/**
 * 그룹 생성 훅
 */
export function useCreateGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { name: string; description?: string; profileName: string }) => {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '그룹 생성에 실패했습니다')
      }

      return json.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}

/**
 * 그룹 가입 훅
 */
export function useJoinGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { inviteCode: string; profileName: string }) => {
      const res = await fetch('/api/groups/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '그룹 가입에 실패했습니다')
      }

      return json.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}
