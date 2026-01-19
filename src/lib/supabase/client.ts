import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'

let client: ReturnType<typeof createBrowserClient<Database>> | null = null

/**
 * 브라우저(클라이언트)용 Supabase 클라이언트 생성
 * 싱글톤 패턴으로 클라이언트 재사용
 */
export function createClient() {
  if (client) return client

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase 환경변수가 설정되지 않았습니다')
  }

  client = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)

  return client
}
