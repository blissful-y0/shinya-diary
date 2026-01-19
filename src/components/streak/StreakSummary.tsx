'use client'

import { Flame, Trophy, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StreakSummaryProps {
  totalCurrentStreak: number
  totalLongestStreak: number
  activeGroups: number
  className?: string
}

/**
 * Streak 요약 컴포넌트
 * 전체 그룹의 streak 통계를 표시
 */
export function StreakSummary({
  totalCurrentStreak,
  totalLongestStreak,
  activeGroups,
  className,
}: StreakSummaryProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-3 gap-4 rounded-lg border border-gray-200 bg-white p-4',
        className
      )}
    >
      {/* 총 연속 작성 */}
      <div className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
          <Flame className="h-5 w-5 text-orange-500" />
        </div>
        <p className="text-xl font-bold">{totalCurrentStreak}</p>
        <p className="text-xs text-gray-500">총 연속일</p>
      </div>

      {/* 최장 기록 */}
      <div className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
          <Trophy className="h-5 w-5 text-yellow-500" />
        </div>
        <p className="text-xl font-bold">{totalLongestStreak}</p>
        <p className="text-xs text-gray-500">최장 기록</p>
      </div>

      {/* 활성 그룹 */}
      <div className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
          <Users className="h-5 w-5 text-blue-500" />
        </div>
        <p className="text-xl font-bold">{activeGroups}</p>
        <p className="text-xs text-gray-500">활성 그룹</p>
      </div>
    </div>
  )
}
