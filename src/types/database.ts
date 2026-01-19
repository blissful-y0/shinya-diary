/**
 * Supabase 데이터베이스 타입 정의
 * 모든 테이블의 Row, Insert, Update 타입을 포함
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      // 사용자 프로필 테이블
      profiles: {
        Row: {
          id: string
          user_id: string
          email: string
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          email: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          email?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      // 그룹 테이블
      groups: {
        Row: {
          id: string
          public_id: string // 외부 노출용 8자리 Base32 코드
          name: string
          description: string | null
          invite_code: string // 초대용 8자리 Base32 코드
          created_by: string
          max_members: number
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          public_id: string
          name: string
          description?: string | null
          invite_code: string
          created_by: string
          max_members?: number
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          public_id?: string
          name?: string
          description?: string | null
          invite_code?: string
          created_by?: string
          max_members?: number
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      // 그룹 멤버 테이블
      group_members: {
        Row: {
          id: string
          group_id: string
          user_id: string
          role: 'owner' | 'member'
          profile_name: string // 그룹별 닉네임
          profile_image_url: string | null // 그룹별 프로필 이미지
          joined_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          group_id: string
          user_id: string
          role?: 'owner' | 'member'
          profile_name: string
          profile_image_url?: string | null
          joined_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          group_id?: string
          user_id?: string
          role?: 'owner' | 'member'
          profile_name?: string
          profile_image_url?: string | null
          joined_at?: string
          deleted_at?: string | null
        }
      }
      // 일기 테이블
      diaries: {
        Row: {
          id: string
          group_id: string
          author_id: string // group_members.id 참조
          content: string
          date: string // 일기 작성 날짜 (YYYY-MM-DD)
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          group_id: string
          author_id: string
          content: string
          date: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          group_id?: string
          author_id?: string
          content?: string
          date?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      // 일기 이미지 테이블
      diary_images: {
        Row: {
          id: string
          diary_id: string
          image_url: string
          cloudflare_image_id: string | null
          order_index: number // 이미지 순서
          created_at: string
        }
        Insert: {
          id?: string
          diary_id: string
          image_url: string
          cloudflare_image_id?: string | null
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          diary_id?: string
          image_url?: string
          cloudflare_image_id?: string | null
          order_index?: number
          created_at?: string
        }
      }
      // 댓글 테이블
      comments: {
        Row: {
          id: string
          diary_id: string
          author_id: string // group_members.id 참조
          content: string
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          diary_id: string
          author_id: string
          content: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          diary_id?: string
          author_id?: string
          content?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      // 연속 작성 기록 테이블
      streaks: {
        Row: {
          id: string
          user_id: string
          group_id: string
          current_streak: number // 현재 연속 작성 일수
          longest_streak: number // 최장 연속 작성 일수
          last_entry_date: string | null // 마지막 작성 날짜
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          group_id: string
          current_streak?: number
          longest_streak?: number
          last_entry_date?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          group_id?: string
          current_streak?: number
          longest_streak?: number
          last_entry_date?: string | null
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// 유틸리티 타입: 테이블 Row 타입 추출
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

// 유틸리티 타입: 테이블 Insert 타입 추출
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']

// 유틸리티 타입: 테이블 Update 타입 추출
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// 편의용 타입 별칭
export type Profile = Tables<'profiles'>
export type Group = Tables<'groups'>
export type GroupMember = Tables<'group_members'>
export type Diary = Tables<'diaries'>
export type DiaryImage = Tables<'diary_images'>
export type Comment = Tables<'comments'>
export type Streak = Tables<'streaks'>
