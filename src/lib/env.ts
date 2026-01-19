import { z } from 'zod'

/**
 * 환경 변수 스키마 정의
 * 런타임에 환경 변수 유효성 검사
 */
const envSchema = z.object({
  // Supabase 설정
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),

  // Cloudflare 이미지 설정
  CLOUDFLARE_ACCOUNT_ID: z.string().min(1).optional(),
  CLOUDFLARE_API_TOKEN: z.string().min(1).optional(),
  CLOUDFLARE_IMAGES_ACCOUNT_HASH: z.string().min(1).optional(),

  // 앱 설정
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
})

type Env = z.infer<typeof envSchema>

/**
 * 환경 변수 파싱 및 검증
 * 유효하지 않은 환경 변수가 있으면 에러 발생
 */
function getEnv(): Env {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
    CLOUDFLARE_IMAGES_ACCOUNT_HASH: process.env.CLOUDFLARE_IMAGES_ACCOUNT_HASH,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  })

  if (!parsed.success) {
    console.error('환경 변수 오류:', parsed.error.flatten())
    throw new Error('유효하지 않은 환경 변수')
  }

  return parsed.data
}

export const env = getEnv()
