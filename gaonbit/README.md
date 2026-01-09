# 가온빛 (GAONBIT)

> AI 기반 초등교사 교육 포털 - 선생님들의 수업과 업무를 돕는 지능형 플랫폼

## 소개

**가온빛**은 대한민국 초등학교 선생님들을 위한 AI 기반 교육 포털입니다.
"가온빛"은 순우리말로 "세상의 중심에서 빛나다"라는 의미를 담고 있습니다.

### 주요 기능

- **AI 교육 칼럼**: 매일 자동 생성되는 AI 교육 트렌드 칼럼
- **교사 커뮤니티**: 전국 선생님들과 소통하는 게시판
- **수업 자료실**: 수업 자료 공유 및 다운로드 마켓플레이스
- **AI 학급 관리**: 학생 정보, 출결, 상담 기록 관리
- **AI 수업 생성**: 클릭 한 번으로 수업계획안 자동 생성
- **AI 업무 도우미**: 가정통신문, 생활통지표 등 문서 작성 지원
- **AI 상담 챗봇**: 선생님의 고민을 들어주는 AI 상담

## 기술 스택

- **프론트엔드**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **백엔드**: tRPC, Prisma ORM
- **데이터베이스**: PostgreSQL
- **인증**: NextAuth.js
- **AI**: Anthropic Claude API
- **UI 컴포넌트**: shadcn/ui, Radix UI
- **상태 관리**: Zustand, TanStack Query

## 시작하기

### 요구사항

- Node.js 18.17 이상
- PostgreSQL 14 이상
- npm 또는 pnpm

### 설치

1. **레포지토리 클론**
   ```bash
   git clone https://github.com/your-username/gaonbit.git
   cd gaonbit
   ```

2. **의존성 설치**
   ```bash
   npm install
   ```

3. **환경변수 설정**
   ```bash
   cp .env.example .env.local
   ```
   `.env.local` 파일을 열어 필요한 값을 입력합니다.

4. **데이터베이스 설정**
   ```bash
   # Prisma 클라이언트 생성
   npm run db:generate

   # 데이터베이스 스키마 동기화
   npm run db:push

   # (선택) 시드 데이터 삽입
   npm run db:seed
   ```

5. **개발 서버 실행**
   ```bash
   npm run dev
   ```

   [http://localhost:3000](http://localhost:3000) 에서 확인

### 테스트 계정 (시드 데이터 실행 시)

| 역할 | 이메일 | 비밀번호 |
|------|--------|----------|
| 관리자 | admin@gaonbit.com | admin123! |
| 일반 사용자 | kim@school.edu | admin123! |

## 프로젝트 구조

```
gaonbit/
├── prisma/
│   ├── schema.prisma      # 데이터베이스 스키마
│   └── seed.ts            # 시드 데이터
├── public/                # 정적 파일
├── src/
│   ├── app/               # Next.js App Router 페이지
│   │   ├── admin/         # 관리자 대시보드
│   │   ├── ai/            # AI 기능 (수업, 업무, 상담 등)
│   │   ├── auth/          # 로그인/회원가입
│   │   ├── columns/       # AI 칼럼
│   │   ├── community/     # 커뮤니티
│   │   ├── dashboard/     # 사용자 대시보드
│   │   ├── resources/     # 수업 자료
│   │   └── api/           # API 라우트
│   ├── components/        # React 컴포넌트
│   │   ├── layout/        # 레이아웃 (헤더, 푸터, 사이드바)
│   │   └── ui/            # shadcn/ui 컴포넌트
│   ├── generated/         # Prisma 생성 파일
│   ├── lib/               # 유틸리티 함수
│   ├── server/            # 서버 코드
│   │   └── api/           # tRPC 라우터
│   └── styles/            # 글로벌 스타일
├── .env.example           # 환경변수 템플릿
├── package.json
└── README.md
```

## 스크립트

```bash
# 개발 서버
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버
npm run start

# 린트
npm run lint

# Prisma 클라이언트 생성
npm run db:generate

# 데이터베이스 스키마 동기화
npm run db:push

# 데이터베이스 마이그레이션
npm run db:migrate

# 시드 데이터 삽입
npm run db:seed

# Prisma Studio (DB GUI)
npm run db:studio
```

## 환경변수 설정 가이드

### 필수 환경변수

| 변수명 | 설명 | 발급처 |
|--------|------|--------|
| `DATABASE_URL` | PostgreSQL 연결 문자열 | Supabase, Neon, Railway 등 |
| `NEXTAUTH_SECRET` | 인증 암호화 키 | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | 앱 URL | 직접 설정 |
| `ANTHROPIC_API_KEY` | Claude AI API 키 | [Anthropic Console](https://console.anthropic.com/) |

### 선택 환경변수

자세한 내용은 `.env.example` 파일을 참조하세요.

## 배포

### Vercel (권장)

1. [Vercel](https://vercel.com)에 로그인
2. "Import Project" 클릭
3. GitHub 레포지토리 연결
4. 환경변수 설정
5. 배포

### 기타 플랫폼

- **Railway**: PostgreSQL + Next.js 원스톱 배포
- **Render**: 무료 티어 지원
- **AWS/GCP**: 엔터프라이즈 배포

## 기여하기

1. 이 레포지토리를 포크합니다
2. 기능 브랜치를 생성합니다 (`git checkout -b feature/amazing-feature`)
3. 변경사항을 커밋합니다 (`git commit -m 'Add amazing feature'`)
4. 브랜치에 푸시합니다 (`git push origin feature/amazing-feature`)
5. Pull Request를 생성합니다

## 라이선스

MIT License - 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 문의

- 이메일: support@gaonbit.com
- 이슈: [GitHub Issues](https://github.com/your-username/gaonbit/issues)

---

Made with ♥ for Korean Elementary School Teachers
