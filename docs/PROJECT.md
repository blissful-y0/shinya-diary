# Shinya Diary - 교환일기 서비스

## 프로젝트 개요

10-20대 여성 타겟의 그룹 기반 교환일기 웹 애플리케이션입니다.

### 핵심 컨셉
- 그룹 기반 교환일기 (최대 4명)
- 하루에 일기 하나만 작성 가능
- **오늘 일기를 작성해야 다른 사람 일기 열람 가능**
- 초대 코드로 그룹 가입
- 그룹별 별도 프로필 (닉네임, 이미지)
- Streak (연속 작성 일수) 시스템
- 모든 삭제는 soft delete

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| Frontend | Next.js 16 (App Router) + TypeScript |
| Styling | styled-components (블랙앤화이트 미니멀) |
| State | React Query (TanStack Query) |
| Backend | Supabase (PostgreSQL + Auth) |
| Image | Cloudflare Images |
| Package Manager | yarn |

---

## 디렉토리 구조

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 인증 관련 페이지
│   │   └── login/page.tsx        # 로그인 페이지
│   ├── (main)/                   # 메인 레이아웃 (하단 탭 포함)
│   │   ├── home/page.tsx         # 홈 (Streak 요약)
│   │   ├── groups/               # 그룹 관련
│   │   │   ├── page.tsx          # 그룹 목록
│   │   │   ├── new/page.tsx      # 그룹 생성
│   │   │   ├── join/page.tsx     # 그룹 가입
│   │   │   └── [publicId]/       # 그룹 상세
│   │   │       ├── page.tsx      # 일기 피드
│   │   │       └── write/page.tsx # 일기 작성
│   │   └── profile/page.tsx      # 프로필
│   ├── api/                      # API Routes
│   │   ├── auth/                 # 인증 API
│   │   ├── groups/               # 그룹 API
│   │   ├── diaries/              # 일기 API
│   │   ├── comments/             # 댓글 API
│   │   ├── streaks/              # Streak API
│   │   └── upload/               # 이미지 업로드 API
│   ├── layout.tsx                # 루트 레이아웃
│   ├── page.tsx                  # 홈 리다이렉트
│   └── providers.tsx             # 전역 Provider
│
├── components/
│   ├── layout/                   # 레이아웃 컴포넌트
│   │   ├── Container.tsx         # 중앙정렬 컨테이너 (max-width: 480px)
│   │   ├── Header.tsx            # 헤더
│   │   └── BottomNav.tsx         # 하단 네비게이션 (3탭)
│   ├── ui/                       # 기본 UI 컴포넌트
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Card.tsx
│   │   ├── Avatar.tsx
│   │   ├── Modal.tsx
│   │   └── Spinner.tsx
│   └── common/                   # 공통 컴포넌트
│       └── EmptyState.tsx
│
├── hooks/                        # Custom Hooks
│   ├── useAuth.ts                # 인증 관련
│   ├── useGroups.ts              # 그룹 CRUD
│   ├── useDiaries.ts             # 일기 CRUD
│   └── useStreaks.ts             # Streak 조회
│
├── contexts/
│   └── AuthContext.tsx           # 인증 상태 관리
│
├── lib/
│   ├── api/
│   │   ├── mock-auth.ts          # Mock 인증 헬퍼
│   │   └── cache-headers.ts      # API 캐싱 헤더
│   ├── supabase/                 # Supabase 클라이언트
│   ├── cloudflare/               # Cloudflare Images
│   ├── utils/                    # 유틸리티 함수
│   └── validations/              # Zod 스키마
│
├── styles/
│   ├── theme.ts                  # 테마 정의 (블랙앤화이트)
│   ├── GlobalStyle.ts            # 글로벌 스타일
│   └── index.ts
│
└── types/                        # TypeScript 타입
    ├── index.ts
    ├── auth.ts
    └── database.ts
```

---

## 주요 기능

### 1. 인증
- Google OAuth 로그인 (Supabase Auth)
- Mock 인증 모드 지원 (`NEXT_PUBLIC_USE_MOCK_AUTH=true`)

### 2. 그룹 관리
- 그룹 생성 (최대 4명)
- 초대 코드 생성 및 공유
- 그룹별 프로필 (닉네임, 이미지)
- 그룹장/멤버 역할

### 3. 일기
- 하루 1개 작성 제한
- 이미지 첨부 (최대 5장, Cloudflare Images)
- **오늘 작성해야 타인 일기 열람 가능**
- 댓글 기능

### 4. Streak
- 연속 작성 일수 추적
- 그룹별 개인 Streak
- 최장 Streak 기록

---

## 레이아웃 & 디자인

### 중앙정렬 구조
```
┌─────────────────────────────────┐
│         (태블릿/데스크톱)         │
│  ┌─────────────────────────┐    │
│  │   max-width: 480px      │    │
│  │   (모바일 최적화)         │    │
│  │                         │    │
│  │   ┌─────────────────┐   │    │
│  │   │     Content     │   │    │
│  │   └─────────────────┘   │    │
│  │                         │    │
│  │   ┌─────────────────┐   │    │
│  │   │   BottomNav     │   │    │
│  │   │  홈 | 그룹 | 프로필 │   │    │
│  │   └─────────────────┘   │    │
│  └─────────────────────────┘    │
└─────────────────────────────────┘
```

### 반응형 브레이크포인트
- 모바일: ~767px (전체 너비)
- 태블릿/데스크톱: 768px~ (480px 컨테이너, 그림자)

### 색상 팔레트 (블랙앤화이트)
- Primary: `#000000` (Black)
- Background: `#FFFFFF` (White)
- Gray Scale: `#FAFAFA` ~ `#171717`
- Error: `#DC2626` (Red)

---

## API 엔드포인트

### 인증
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/auth/callback | OAuth 콜백 |
| POST | /api/auth/signout | 로그아웃 |

### 그룹
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/groups | 내 그룹 목록 |
| POST | /api/groups | 그룹 생성 |
| GET | /api/groups/[publicId] | 그룹 상세 |
| POST | /api/groups/join | 그룹 가입 |

### 일기
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/diaries?groupId=... | 일기 목록 |
| POST | /api/diaries | 일기 작성 |
| DELETE | /api/diaries/[id] | 일기 삭제 |

### Streak
| Method | Path | 설명 |
|--------|------|------|
| GET | /api/streaks | 내 Streak 조회 |

---

## 데이터베이스 스키마

### 주요 테이블
- `profiles`: 사용자 프로필
- `groups`: 그룹 정보
- `group_members`: 그룹 멤버십 (그룹별 프로필)
- `diaries`: 일기
- `diary_images`: 일기 이미지
- `comments`: 댓글
- `streaks`: Streak 기록

### 관계
```
profiles ──┬── group_members ──── groups
           │
           └── streaks ─────────── groups
                                    │
                                    └── diaries ──── diary_images
                                         │
                                         └── comments
```

---

## 환경 설정

### .env.local
```env
# Mock 인증 (Supabase 없이 테스트)
NEXT_PUBLIC_USE_MOCK_AUTH=true

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# Cloudflare Images
CLOUDFLARE_ACCOUNT_ID=xxx
CLOUDFLARE_IMAGES_API_TOKEN=xxx
```

---

## 개발 명령어

```bash
# 개발 서버
yarn dev

# 빌드
yarn build

# 타입 체크
yarn type-check

# 린트
yarn lint

# 테스트
yarn test
```

---

## Git 브랜치 전략

```
main
└── develop
    ├── feature/phase0-project-setup ✅
    ├── feature/phase1-auth-system ✅
    ├── feature/phase2-ui-framework ✅
    ├── feature/phase3-group-management ✅
    ├── feature/phase4-diary-system ✅
    ├── feature/phase5-streak-system ✅
    ├── feature/phase6-optimization ✅
    └── feature/ui-refactor-styled-components (현재)
```

---

## 향후 계획

- [ ] Streak 캘린더 UI (월별 그리드)
- [ ] 그룹 관리 기능 (헤더 이미지, 멤버 관리)
- [ ] 알림 시스템
- [ ] PWA 지원
