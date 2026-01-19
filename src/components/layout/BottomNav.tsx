/**
 * 하단 네비게이션
 * 3탭: 홈(Streak 캘린더) / 그룹 / 프로필
 */
'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import styled from 'styled-components'
import { Calendar, Users, User } from 'lucide-react'
import { theme } from '@/styles'

interface NavItem {
  href: string
  icon: typeof Calendar
  label: string
  matchPaths: string[]
}

const navItems: NavItem[] = [
  {
    href: '/home',
    icon: Calendar,
    label: '홈',
    matchPaths: ['/home'],
  },
  {
    href: '/groups',
    icon: Users,
    label: '그룹',
    matchPaths: ['/groups'],
  },
  {
    href: '/profile',
    icon: User,
    label: '프로필',
    matchPaths: ['/profile'],
  },
]

const Nav = styled.nav`
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: ${theme.layout.maxWidth};
  background-color: ${theme.colors.white};
  border-top: 1px solid ${theme.colors.gray[200]};
  z-index: ${theme.zIndex.nav};
  padding-bottom: env(safe-area-inset-bottom);
`

const NavList = styled.div`
  display: flex;
  align-items: center;
  height: 56px;
`

const NavItem = styled(Link)<{ $active: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  height: 100%;
  color: ${(props) => (props.$active ? theme.colors.black : theme.colors.gray[400])};
  transition: color ${theme.transitions.fast};

  &:active {
    opacity: 0.7;
  }
`

const NavLabel = styled.span`
  font-size: 10px;
  font-weight: ${theme.typography.fontWeight.medium};
`

export function BottomNav() {
  const pathname = usePathname()

  const isActive = (item: NavItem) => {
    return item.matchPaths.some(
      (path) => pathname === path || pathname.startsWith(path + '/')
    )
  }

  return (
    <Nav>
      <NavList>
        {navItems.map((item) => {
          const active = isActive(item)
          const Icon = item.icon

          return (
            <NavItem key={item.href} href={item.href} $active={active}>
              <Icon size={24} strokeWidth={active ? 2 : 1.5} />
              <NavLabel>{item.label}</NavLabel>
            </NavItem>
          )
        })}
      </NavList>
    </Nav>
  )
}
