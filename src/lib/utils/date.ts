/**
 * 날짜 관련 유틸리티 함수
 */

/**
 * 상대 시간 포맷 (예: "방금 전", "5분 전", "어제")
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) {
    return '방금 전'
  }

  if (diffMin < 60) {
    return `${diffMin}분 전`
  }

  if (diffHour < 24) {
    return `${diffHour}시간 전`
  }

  if (diffDay === 1) {
    return '어제'
  }

  if (diffDay < 7) {
    return `${diffDay}일 전`
  }

  // 일주일 이상이면 날짜 표시
  return formatDate(dateString)
}

/**
 * 날짜 포맷 (예: "1월 15일", "2025년 1월 15일")
 */
export function formatDate(dateString: string, includeYear = false): string {
  const date = new Date(dateString)
  const month = date.getMonth() + 1
  const day = date.getDate()

  if (includeYear) {
    const year = date.getFullYear()
    return `${year}년 ${month}월 ${day}일`
  }

  return `${month}월 ${day}일`
}

/**
 * 오늘 날짜를 YYYY-MM-DD 형식으로 반환
 */
export function getTodayString(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 두 날짜가 같은 날인지 확인
 */
export function isSameDay(date1: string | Date, date2: string | Date): boolean {
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2

  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}
