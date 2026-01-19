/**
 * 테마 정의
 * 블랙앤화이트 미니멀 디자인
 * 모바일 (<= 767px) / 태블릿 & 데스크톱 (>= 768px)
 */

export const theme = {
  colors: {
    black: '#000000',
    white: '#FFFFFF',
    gray: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#E5E5E5',
      300: '#D4D4D4',
      400: '#A3A3A3',
      500: '#737373',
      600: '#525252',
      700: '#404040',
      800: '#262626',
      900: '#171717',
    },
    error: '#DC2626',
  },
  typography: {
    fontFamily: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      '2xl': '24px',
      '3xl': '30px',
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  spacing: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
  },
  // 모바일: ~767px / 태블릿 & 데스크톱: 768px~
  breakpoints: {
    mobile: '767px',
    tablet: '768px',
  },
  // 컨테이너 최대 너비 (태블릿/데스크톱에서 중앙 정렬)
  layout: {
    maxWidth: '480px',
    contentPadding: '16px',
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 2px 8px rgba(0, 0, 0, 0.08)',
    lg: '0 4px 16px rgba(0, 0, 0, 0.1)',
  },
  transitions: {
    fast: '150ms ease',
    normal: '200ms ease',
  },
  zIndex: {
    nav: 100,
    modal: 200,
    toast: 300,
  },
} as const

export type Theme = typeof theme

// 미디어 쿼리 헬퍼
export const media = {
  mobile: `@media (max-width: ${theme.breakpoints.mobile})`,
  tablet: `@media (min-width: ${theme.breakpoints.tablet})`,
}
