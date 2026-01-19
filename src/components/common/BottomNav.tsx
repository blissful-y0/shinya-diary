'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Users, PenSquare, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  icon: React.ReactNode
  label: string
  activeIcon?: React.ReactNode
}

const navItems: NavItem[] = [
  {
    href: '/groups',
    icon: <Home className="h-6 w-6" strokeWidth={1.5} />,
    activeIcon: <Home className="h-6 w-6" strokeWidth={2} />,
    label: '홈',
  },
  {
    href: '/groups/new',
    icon: <Users className="h-6 w-6" strokeWidth={1.5} />,
    activeIcon: <Users className="h-6 w-6" strokeWidth={2} />,
    label: '그룹',
  },
  {
    href: '/write',
    icon: <PenSquare className="h-6 w-6" strokeWidth={1.5} />,
    activeIcon: <PenSquare className="h-6 w-6" strokeWidth={2} />,
    label: '쓰기',
  },
  {
    href: '/profile',
    icon: <User className="h-6 w-6" strokeWidth={1.5} />,
    activeIcon: <User className="h-6 w-6" strokeWidth={2} />,
    label: '프로필',
  },
]

/**
 * 하단 네비게이션 컴포넌트
 * Instagram 스타일의 모바일 하단 탭 바
 */
export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-screen-sm items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 transition-colors',
                isActive ? 'text-black' : 'text-gray-400'
              )}
            >
              {isActive && item.activeIcon ? item.activeIcon : item.icon}
              <span className="text-[10px]">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
