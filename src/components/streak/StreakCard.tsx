'use client'

import { Flame, Trophy, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StreakCardProps {
  currentStreak: number
  longestStreak: number
  lastEntryDate?: string | null
  groupName?: string
  variant?: 'default' | 'compact'
  className?: string
}

/**
 * Streak 카드 컴포넌트
 * 연속 작성 일수와 최장 기록을 표시
 */
export function StreakCard({
  currentStreak,
  longestStreak,
  lastEntryDate,
  groupName,
  variant = 'default',
  className,
}: StreakCardProps) {
  // 오늘 작성 여부 확인
  const today = new Date().toISOString().split('T')[0]
  const isActiveToday = lastEntryDate === today

  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Flame
          className={cn(
            'h-5 w-5',
            currentStreak > 0 ? 'text-orange-500' : 'text-gray-300'
          )}
        />
        <span className="text-sm font-medium">{currentStreak}일</span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4',
        className
      )}
    >
      {groupName && (
        <p className="mb-3 text-xs text-gray-500">{groupName}</p>
      )}

      <div className="flex items-center justify-between">
        {/* 현재 연속 일수 */}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full',
              currentStreak > 0
                ? 'bg-orange-100'
                : 'bg-gray-100'
            )}
          >
            <Flame
              className={cn(
                'h-6 w-6',
                currentStreak > 0 ? 'text-orange-500' : 'text-gray-300'
              )}
            />
          </div>
          <div>
            <p className="text-2xl font-bold">{currentStreak}</p>
            <p className="text-xs text-gray-500">연속 작성</p>
          </div>
        </div>

        {/* 최장 기록 */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
            <Trophy className="h-6 w-6 text-yellow-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">{longestStreak}</p>
            <p className="text-xs text-gray-500">최장 기록</p>
          </div>
        </div>
      </div>

      {/* 오늘 작성 상태 */}
      <div className="mt-4 flex items-center gap-2 text-xs">
        <Calendar className="h-4 w-4 text-gray-400" />
        {isActiveToday ? (
          <span className="text-green-600">오늘 일기를 작성했어요!</span>
        ) : (
          <span className="text-gray-500">
            {currentStreak > 0
              ? '오늘 일기를 작성하면 연속 기록이 이어져요'
              : '오늘 일기를 작성해보세요'}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Streak 배지 컴포넌트
 * 작은 크기로 streak을 표시할 때 사용
 */
interface StreakBadgeProps {
  streak: number
  className?: string
}

export function StreakBadge({ streak, className }: StreakBadgeProps) {
  if (streak <= 0) return null

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5',
        className
      )}
    >
      <Flame className="h-3 w-3 text-orange-500" />
      <span className="text-xs font-medium text-orange-700">{streak}</span>
    </div>
  )
}
