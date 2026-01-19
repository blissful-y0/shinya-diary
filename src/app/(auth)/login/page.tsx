/**
 * 로그인 페이지
 * 블랙앤화이트 미니멀 디자인
 */
'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import styled from 'styled-components'
import { theme, media } from '@/styles'
import { PageWrapper, Container } from '@/components/layout'
import { Button, Spinner } from '@/components/ui'
import { useAuthContext } from '@/contexts/AuthContext'

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: ${theme.spacing[4]};
`

const LoginBox = styled.div`
  width: 100%;
  max-width: 320px;
`

const Logo = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing[12]};
`

const LogoTitle = styled.h1`
  font-size: ${theme.typography.fontSize['3xl']};
  font-weight: ${theme.typography.fontWeight.normal};
  color: ${theme.colors.black};
  letter-spacing: -0.5px;
`

const LogoSubtitle = styled.p`
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.gray[500]};
  margin-top: ${theme.spacing[2]};
`

const LoginCard = styled.div`
  background-color: ${theme.colors.white};
  border: 1px solid ${theme.colors.gray[200]};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing[8]};
`

const LoginTitle = styled.h2`
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.medium};
  color: ${theme.colors.black};
  text-align: center;
`

const LoginSubtitle = styled.p`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[500]};
  text-align: center;
  margin-top: ${theme.spacing[1]};
  margin-bottom: ${theme.spacing[6]};
`

const ErrorMessage = styled.div`
  background-color: ${theme.colors.gray[50]};
  border: 1px solid ${theme.colors.error};
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing[3]};
  margin-bottom: ${theme.spacing[4]};
  font-size: ${theme.typography.fontSize.sm};
  color: ${theme.colors.error};
  text-align: center;
`

const GoogleButton = styled(Button)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing[2]};
`

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path
      fill="currentColor"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="currentColor"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="currentColor"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="currentColor"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
)

const Footer = styled.p`
  margin-top: ${theme.spacing[8]};
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.gray[400]};
  text-align: center;
`

const FooterLink = styled.span`
  text-decoration: underline;
  cursor: pointer;
`

const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
`

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isLoading, signInWithGoogle } = useAuthContext()

  const error = searchParams.get('error')
  const redirect = searchParams.get('redirect') ?? '/groups'

  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirect)
    }
  }, [isAuthenticated, redirect, router])

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error('Google 로그인 실패:', error)
    }
  }

  if (isLoading) {
    return (
      <LoadingWrapper>
        <Spinner size={32} />
      </LoadingWrapper>
    )
  }

  return (
    <PageWrapper>
      <Container>
        <LoginContainer>
          <LoginBox>
            <Logo>
              <LogoTitle>교환일기</LogoTitle>
              <LogoSubtitle>소중한 사람들과 하루를 나누세요</LogoSubtitle>
            </Logo>

            <LoginCard>
              <LoginTitle>로그인</LoginTitle>
              <LoginSubtitle>계정이 없으면 자동으로 생성됩니다</LoginSubtitle>

              {error && (
                <ErrorMessage>
                  {error === 'auth_callback_error'
                    ? '로그인 중 문제가 발생했습니다. 다시 시도해주세요.'
                    : '오류가 발생했습니다.'}
                </ErrorMessage>
              )}

              <GoogleButton fullWidth onClick={handleGoogleLogin}>
                <GoogleIcon />
                Google로 계속하기
              </GoogleButton>
            </LoginCard>

            <Footer>
              로그인하면 <FooterLink>이용약관</FooterLink>과{' '}
              <FooterLink>개인정보처리방침</FooterLink>에 동의하게 됩니다
            </Footer>
          </LoginBox>
        </LoginContainer>
      </Container>
    </PageWrapper>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <LoadingWrapper>
          <Spinner size={32} />
        </LoadingWrapper>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
