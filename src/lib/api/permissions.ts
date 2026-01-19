import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * 서버용 Supabase 클라이언트 생성 (타입 없이)
 */
async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // 무시
          }
        },
      },
    }
  )
}

/**
 * 사용자가 그룹에 접근 권한이 있는지 확인
 */
export async function checkGroupAccess(
  userId: string,
  groupId: string
): Promise<boolean> {
  const supabase = await getSupabase()
  const { data } = await supabase
    .from('group_members')
    .select('id')
    .eq('user_id', userId)
    .eq('group_id', groupId)
    .is('deleted_at', null)
    .maybeSingle()

  return !!data
}

/**
 * 사용자가 그룹의 소유자인지 확인
 */
export async function checkGroupOwnership(
  userId: string,
  groupId: string
): Promise<boolean> {
  const supabase = await getSupabase()
  const { data } = await supabase
    .from('group_members')
    .select('id')
    .eq('user_id', userId)
    .eq('group_id', groupId)
    .eq('role', 'owner')
    .is('deleted_at', null)
    .maybeSingle()

  return !!data
}

/**
 * 사용자의 프로필 ID 조회
 */
export async function getUserProfileId(userId: string): Promise<string | null> {
  const supabase = await getSupabase()
  const { data } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .maybeSingle()

  return (data as { id: string } | null)?.id ?? null
}

/**
 * 사용자의 그룹 멤버 ID 조회
 */
export async function getGroupMemberId(
  profileId: string,
  groupId: string
): Promise<string | null> {
  const supabase = await getSupabase()
  const { data } = await supabase
    .from('group_members')
    .select('id')
    .eq('user_id', profileId)
    .eq('group_id', groupId)
    .is('deleted_at', null)
    .maybeSingle()

  return (data as { id: string } | null)?.id ?? null
}

/**
 * 그룹의 현재 멤버 수 조회
 */
export async function getGroupMemberCount(groupId: string): Promise<number> {
  const supabase = await getSupabase()
  const { count } = await supabase
    .from('group_members')
    .select('*', { count: 'exact', head: true })
    .eq('group_id', groupId)
    .is('deleted_at', null)

  return count ?? 0
}

/**
 * 그룹이 가득 찼는지 확인 (최대 4명)
 */
export async function isGroupFull(
  groupId: string,
  maxMembers: number = 4
): Promise<boolean> {
  const count = await getGroupMemberCount(groupId)
  return count >= maxMembers
}
