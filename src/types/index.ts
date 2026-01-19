/**
 * 공통 타입 정의
 */

// API 응답 타입
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    total: number
    page: number
    limit: number
  }
}

// 페이지네이션 파라미터
export interface PaginationParams {
  page?: number
  limit?: number
}

// 정렬 파라미터
export interface SortParams {
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// 인증된 사용자 정보
export interface AuthUser {
  id: string
  email: string
  createdAt: string
}

// 그룹 멤버 권한
export type MemberRole = 'owner' | 'member'

// 일기 작성 가능 여부 체크 결과
export interface DiaryAccessCheck {
  canView: boolean
  canWrite: boolean
  hasWrittenToday: boolean
  reason?: string
}

// 이미지 업로드 상태
export interface ImageUploadState {
  id: string
  file: File
  preview: string
  status: 'pending' | 'uploading' | 'success' | 'error'
  progress: number
  cloudflareId?: string
  url?: string
  error?: string
}

// 스트릭 정보
export interface StreakInfo {
  currentStreak: number
  longestStreak: number
  lastEntryDate: string | null
  isActive: boolean // 오늘 작성 여부
}

export * from './database'
