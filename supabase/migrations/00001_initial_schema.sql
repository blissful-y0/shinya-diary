-- =============================================
-- Shinya Diary 데이터베이스 스키마
-- =============================================

-- 사용자 프로필 테이블
-- Supabase Auth의 auth.users 테이블과 연동
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ -- soft delete
);

-- 그룹 테이블
-- 교환일기 그룹 정보
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id VARCHAR(8) UNIQUE NOT NULL, -- 외부 노출용 Base32 코드
  name VARCHAR(100) NOT NULL,
  description TEXT,
  invite_code VARCHAR(8) UNIQUE NOT NULL, -- 초대용 Base32 코드
  created_by UUID NOT NULL REFERENCES profiles(id),
  max_members INTEGER DEFAULT 4, -- 최대 멤버 수 (그룹장 포함)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ -- soft delete
);

-- 그룹 멤버 테이블
-- 그룹별 프로필 정보 포함
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  profile_name VARCHAR(50) NOT NULL, -- 그룹별 닉네임
  profile_image_url TEXT, -- 그룹별 프로필 이미지
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ, -- soft delete (탈퇴)
  UNIQUE(group_id, user_id)
);

-- 일기 테이블
-- 그룹별, 날짜별 하나의 일기만 작성 가능
CREATE TABLE diaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES group_members(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  date DATE NOT NULL, -- 일기 작성 날짜
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ, -- soft delete
  UNIQUE(group_id, author_id, date) -- 하루에 한 개만 작성 가능
);

-- 일기 이미지 테이블
CREATE TABLE diary_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_id UUID NOT NULL REFERENCES diaries(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  cloudflare_image_id VARCHAR(100), -- Cloudflare Images ID
  order_index INTEGER DEFAULT 0, -- 이미지 순서
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 댓글 테이블
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_id UUID NOT NULL REFERENCES diaries(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES group_members(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ -- soft delete
);

-- 연속 작성 기록 테이블
CREATE TABLE streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0, -- 현재 연속 작성 일수
  longest_streak INTEGER DEFAULT 0, -- 최장 연속 작성 일수
  last_entry_date DATE, -- 마지막 작성 날짜
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, group_id)
);

-- =============================================
-- 인덱스 생성
-- =============================================

-- 그룹 조회용 인덱스
CREATE INDEX idx_groups_public_id ON groups(public_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_groups_invite_code ON groups(invite_code) WHERE deleted_at IS NULL;
CREATE INDEX idx_groups_created_by ON groups(created_by) WHERE deleted_at IS NULL;

-- 그룹 멤버 조회용 인덱스
CREATE INDEX idx_group_members_group_id ON group_members(group_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_group_members_user_id ON group_members(user_id) WHERE deleted_at IS NULL;

-- 일기 조회용 인덱스
CREATE INDEX idx_diaries_group_id ON diaries(group_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_diaries_author_id ON diaries(author_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_diaries_date ON diaries(date DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_diaries_group_date ON diaries(group_id, date DESC) WHERE deleted_at IS NULL;

-- 댓글 조회용 인덱스
CREATE INDEX idx_comments_diary_id ON comments(diary_id) WHERE deleted_at IS NULL;

-- 스트릭 조회용 인덱스
CREATE INDEX idx_streaks_user_group ON streaks(user_id, group_id);

-- =============================================
-- 트리거 함수
-- =============================================

-- updated_at 자동 갱신 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 각 테이블에 updated_at 트리거 적용
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_groups_updated_at
  BEFORE UPDATE ON groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_diaries_updated_at
  BEFORE UPDATE ON diaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_streaks_updated_at
  BEFORE UPDATE ON streaks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- 프로필 자동 생성 트리거
-- auth.users에 새 사용자 생성 시 profiles 테이블에 자동 추가
-- =============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
