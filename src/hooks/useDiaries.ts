'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// 일기 작성자 타입
interface DiaryAuthor {
  id: string
  profile_name: string
  profile_image_url: string | null
}

// 일기 이미지 타입
interface DiaryImage {
  id: string
  image_url: string
  order_index: number
}

// 일기 타입
interface Diary {
  id: string
  content: string
  date: string
  createdAt: string
  updatedAt: string
  author: DiaryAuthor
  images: DiaryImage[]
  commentCount: number
  isMine: boolean
}

// 댓글 타입
interface Comment {
  id: string
  content: string
  created_at: string
  author: DiaryAuthor
}

// 일기 상세 타입
interface DiaryDetail extends Diary {
  group_id: string
  comments: Comment[]
}

// 일기 목록 응답 타입
interface DiariesResponse {
  data: Diary[]
  meta: {
    canViewOthers: boolean
    hasWrittenToday: boolean
  }
}

// 캐시 시간 상수
const CACHE_TIME = {
  DIARIES_LIST: 30 * 1000,      // 일기 목록: 30초 (실시간성 필요)
  DIARY_DETAIL: 1 * 60 * 1000,  // 일기 상세: 1분
}

/**
 * 그룹의 일기 목록 조회 훅
 */
export function useDiaries(groupId: string | null, date?: string) {
  return useQuery<DiariesResponse>({
    queryKey: ['diaries', groupId, date],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (groupId) params.set('groupId', groupId)
      if (date) params.set('date', date)

      const res = await fetch(`/api/diaries?${params}`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '일기를 불러오는데 실패했습니다')
      }

      return json
    },
    enabled: !!groupId,
    staleTime: CACHE_TIME.DIARIES_LIST,
    gcTime: CACHE_TIME.DIARIES_LIST * 4,
    refetchOnWindowFocus: true, // 일기는 창 포커스시 새로고침
  })
}

/**
 * 일기 상세 조회 훅
 */
export function useDiary(diaryId: string | null) {
  return useQuery<DiaryDetail>({
    queryKey: ['diary', diaryId],
    queryFn: async () => {
      const res = await fetch(`/api/diaries/${diaryId}`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '일기를 불러오는데 실패했습니다')
      }

      return json.data
    },
    enabled: !!diaryId,
    staleTime: CACHE_TIME.DIARY_DETAIL,
    gcTime: CACHE_TIME.DIARY_DETAIL * 2,
  })
}

/**
 * 일기 작성 훅
 */
export function useCreateDiary() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { groupId: string; content: string; imageUrls?: string[] }) => {
      const res = await fetch('/api/diaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '일기 작성에 실패했습니다')
      }

      return json.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['diaries', variables.groupId] })
      queryClient.invalidateQueries({ queryKey: ['group'] })
    },
  })
}

/**
 * 일기 삭제 훅
 */
export function useDeleteDiary() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (diaryId: string) => {
      const res = await fetch(`/api/diaries/${diaryId}`, {
        method: 'DELETE',
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '일기 삭제에 실패했습니다')
      }

      return json.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diaries'] })
    },
  })
}

/**
 * 댓글 작성 훅
 */
export function useCreateComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { diaryId: string; content: string }) => {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '댓글 작성에 실패했습니다')
      }

      return json.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['diary', variables.diaryId] })
      queryClient.invalidateQueries({ queryKey: ['diaries'] })
    },
  })
}

/**
 * 댓글 삭제 훅
 */
export function useDeleteComment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (commentId: string) => {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '댓글 삭제에 실패했습니다')
      }

      return json.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diary'] })
      queryClient.invalidateQueries({ queryKey: ['diaries'] })
    },
  })
}

/**
 * 이미지 업로드 훅
 */
export function useUploadImage() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.error || '이미지 업로드에 실패했습니다')
      }

      return json.data as { id: string; url: string; filename: string }
    },
  })
}
