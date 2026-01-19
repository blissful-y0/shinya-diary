/**
 * API 응답 캐싱 헤더 유틸리티
 */

// 캐시 설정 타입
interface CacheConfig {
  maxAge: number      // 브라우저 캐시 시간 (초)
  sMaxAge?: number    // CDN 캐시 시간 (초)
  staleWhileRevalidate?: number  // 백그라운드 갱신 시간 (초)
  isPrivate?: boolean // private 캐시 (사용자별 데이터)
}

/**
 * Cache-Control 헤더 생성
 */
export function createCacheHeaders(config: CacheConfig): HeadersInit {
  const { maxAge, sMaxAge, staleWhileRevalidate, isPrivate = true } = config
  
  const directives: string[] = []
  
  // private/public
  directives.push(isPrivate ? 'private' : 'public')
  
  // max-age (브라우저)
  directives.push(`max-age=${maxAge}`)
  
  // s-maxage (CDN)
  if (sMaxAge !== undefined) {
    directives.push(`s-maxage=${sMaxAge}`)
  }
  
  // stale-while-revalidate
  if (staleWhileRevalidate !== undefined) {
    directives.push(`stale-while-revalidate=${staleWhileRevalidate}`)
  }
  
  return {
    'Cache-Control': directives.join(', '),
  }
}

/**
 * 캐시 비활성화 헤더
 */
export const NO_CACHE_HEADERS: HeadersInit = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

/**
 * 미리 정의된 캐시 설정
 */
export const CACHE_PRESETS = {
  // 사용자 데이터 (그룹 목록 등) - 짧은 캐시
  USER_DATA: {
    maxAge: 60,  // 1분
    staleWhileRevalidate: 120,  // 2분
    isPrivate: true,
  },
  
  // 그룹 상세 - 중간 캐시
  GROUP_DETAIL: {
    maxAge: 30,  // 30초
    staleWhileRevalidate: 60,  // 1분
    isPrivate: true,
  },
  
  // 일기 목록 - 짧은 캐시 (실시간성)
  DIARIES: {
    maxAge: 15,  // 15초
    staleWhileRevalidate: 30,  // 30초
    isPrivate: true,
  },
  
  // Streak - 긴 캐시 (하루 단위 변경)
  STREAKS: {
    maxAge: 300,  // 5분
    staleWhileRevalidate: 600,  // 10분
    isPrivate: true,
  },
  
  // 정적 데이터 - 긴 캐시
  STATIC: {
    maxAge: 3600,  // 1시간
    sMaxAge: 86400,  // 24시간 (CDN)
    isPrivate: false,
  },
} as const
