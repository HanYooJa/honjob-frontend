
# HonJob (혼잡) - Frontend

위치 기반 출퇴근 시간 검색 및 AI 맞춤 취업 추천 서비스

## 프로젝트 소개

HonJob은 사용자의 거주 지역, 희망 직무, 보유 자격증 및 출퇴근 가능 시간을 고려하여 현실적인 취업 정보를 제공하는 개인 풀스택 프로젝트입니다.

React와 TypeScript를 활용하여 채용공고 검색, AI 맞춤 추천, 청년정책 조회 및 회원정보 관리 기능을 제공하는 사용자 인터페이스를 구현하였습니다.

- 개발 인원: 1인
- 개발 형태: 개인 풀스택 프로젝트
- 백엔드: [honjob-backend](https://github.com/HanYooJa/honjob-backend)
- 서비스 배포: 준비 중

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| Language | TypeScript 7.0.2 |
| Library | React 19.3.1 |
| Routing | React Router 8.5.1 |
| State Management | React Context API, React Hooks |
| Build Tool | Vite 8.3.6 |
| Styling | CSS |
| HTTP Client | Fetch API |
| Authentication | JWT, Google OAuth, Kakao OAuth, Naver OAuth |
| Runtime | Node.js 26.13.0 |
| Package Manager | npm 11.20.0 |
| Linter | Oxlint |
| Tools | Visual Studio Code, Git, GitHub |

라이브러리 버전은 package.json에 선언된 버전을 기준으로 작성하였습니다.

## 주요 화면 및 기능

| 화면 | 주요 기능 |
| --- | --- |
| 메인 화면 | 채용공고 검색, 최근 채용공고, 주요 서비스 이동 |
| 채용공고 검색 | 키워드 및 조건별 검색, 출퇴근 시간 필터링, AI 맞춤 추천, 페이지네이션 |
| 채용공고 상세 | 상세 정보 조회, 즐겨찾기, 원문 링크 |
| AI 채팅 | 자연어 검색, 채용공고 및 청년정책 추천, 추천 이유 확인 |
| 청년정책 | 지역 및 조건별 검색, 정책 상세 조회 |
| 로그인 | 일반 로그인, Google·카카오·네이버 소셜 로그인 |
| 회원가입 | 입력값 검증, 이메일 중복 확인, 약관 동의 |
| 비밀번호 재설정 | 이메일 링크 발송, 토큰 검증, 비밀번호 변경 |
| 마이페이지 | 회원정보 수정, 이력서 관리, 즐겨찾기, 최근 본 채용공고 |

## 시스템 구성

```mermaid
flowchart LR
    U[사용자] --> F[React Frontend]
    F --> A[공통 API Client]
    A <-->|REST API / JSON / JWT| B[Spring Boot Backend]
    B --> DB[(MySQL)]
    B --> E[외부 API]
```

프론트엔드와 백엔드를 독립적으로 구성하고 REST API를 통해 데이터를 주고받도록 설계하였습니다.

## 주요 디렉터리 구조

```text
honjob-frontend/
├── public/           # 정적 리소스
├── src/
│   ├── api/          # 백엔드 API 통신
│   ├── assets/       # 이미지 및 정적 리소스
│   ├── components/   # 재사용 가능한 UI 컴포넌트
│   ├── context/      # 인증 및 AI 채팅 상태 관리
│   ├── pages/        # 페이지별 화면
│   ├── types/        # TypeScript 타입 정의
│   ├── utils/        # 공통 유틸리티 함수
│   └── App.tsx       # 애플리케이션 라우팅
├── .env.example      # 환경변수 설정 예시
├── .gitignore
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

## 주요 라우팅

| 경로 | 화면 |
| --- | --- |
| / | 메인 화면 |
| /jobs | 채용공고 검색 |
| /jobs/:jobId | 채용공고 상세 |
| /policies | 청년정책 목록 |
| /policies/:policyId | 청년정책 상세 |
| /ai/chat | AI 채팅 |
| /login | 로그인 |
| /signup | 회원가입 |
| /signup/google | Google 소셜 회원가입 |
| /signup/kakao | 카카오 소셜 회원가입 |
| /signup/naver | 네이버 소셜 회원가입 |
| /forgot-password | 비밀번호 찾기 |
| /reset-password | 비밀번호 재설정 |
| /mypage | 마이페이지 |
| /auth/kakao/callback | 카카오 인증 콜백 |
| /auth/naver/callback | 네이버 인증 콜백 |

AI 채팅 및 마이페이지 등 인증이 필요한 화면은 로그인 상태에 따라 접근을 제한합니다.

## 핵심 구현 및 기술적 문제 해결

### 1. 공통 API 통신 구조

페이지마다 중복되는 API 요청 및 오류 처리 로직을 줄이기 위해 공통 API 클라이언트를 구현하였습니다.

- Fetch API 기반 공통 요청 함수 구현
- 인증이 필요한 요청에 JWT Authorization 헤더 적용
- 공개 인증 API와 인증이 필요한 API 구분
- HTTP 상태 코드 및 백엔드 오류 코드 처리
- 네트워크 연결 실패 및 비정상 응답 처리
- AbortSignal을 활용한 요청 취소 처리

### 2. 인증 상태 및 접근 제어

React Context API를 활용하여 여러 페이지에서 공통 인증 상태를 관리하도록 구성하였습니다.

- AuthContext 기반 로그인 상태 관리
- sessionStorage를 활용한 JWT 저장
- JWT 만료 여부 확인
- 인증이 필요한 페이지의 접근 제한
- 인증 만료 시 로그인 상태 초기화
- 로그아웃 시 사용자 관련 채팅 및 추천 세션 정리
- 로그인 상태에서 로그인 페이지 접근 시 메인 화면으로 이동

실제 API 접근 권한 및 사용자 데이터 소유권은 백엔드에서 검증합니다.

### 3. 채용공고 검색 및 출퇴근 시간 필터링

- 검색어, 지역, 직무, 경력 및 고용 형태에 따른 검색
- 사용자 출발지와 희망 출퇴근 시간을 활용한 검색
- 검색 결과 및 페이지네이션 제공
- 채용공고 즐겨찾기 등록 및 해제
- 검색 요청 중 로딩 상태 표시
- 검색 결과 없음과 API 요청 오류 구분

### 4. AI 채팅 및 맞춤 추천

- 자연어 기반 채용공고 및 청년정책 검색
- 추천 결과를 카드 형태로 표시
- AI 추천 이유 및 상세 정보 제공
- 추천 결과 접기 및 펼치기
- 채팅 화면 이동 시 대화 상태 유지
- AI 요청 중 중복 요청 방지 및 로딩 상태 표시
- 요청 실패 시 사용자 안내 메시지 제공

### 5. 사용자 편의 기능 및 상태 관리

- 사용자별 최근 본 채용공고 관리
- 채용공고 상세 화면의 이전 화면 복귀 기능
- 즐겨찾기 등록 상태 및 목록 관리
- 회원정보 및 이력서 등록·조회·수정·삭제
- 소셜 회원과 일반 회원의 회원정보 수정 조건 구분
- 재사용 가능한 컴포넌트 및 공통 유효성 검증 함수 구현

### 6. 소셜 로그인 및 비밀번호 재설정

- Google ID Token 기반 로그인 연동
- 카카오 및 네이버 OAuth 인증 콜백 처리
- 소셜 로그인 신규 회원가입 절차 연동
- 인증 요청 실패 및 중복 요청 처리
- 이메일 기반 비밀번호 재설정 요청
- URL에 포함된 재설정 토큰 유효성 검증
- 회원가입과 비밀번호 재설정의 공통 비밀번호 검증 로직 적용

### 7. 사용자 오류 처리

- 백엔드 오류 메시지를 활용한 사용자 안내
- 네트워크 오류 및 비정상 서버 응답 처리
- API 요청 중 버튼 비활성화를 통한 중복 요청 방지
- 로딩, 빈 목록 및 오류 상태 구분
- 입력값 검증을 통한 불필요한 API 요청 방지

## 환경변수 설정

프로젝트 최상위 폴더의 `.env.example`을 참고하여 `.env.local` 파일을 생성합니다.

| 환경변수 | 용도 |
| --- | --- |
| VITE_API_BASE_URL | 백엔드 API 주소 |
| VITE_GOOGLE_CLIENT_ID | Google 로그인 Client ID |
| VITE_KAKAO_CLIENT_ID | 카카오 로그인 Client ID |
| VITE_KAKAO_REDIRECT_URI | 카카오 로그인 콜백 주소 |
| VITE_NAVER_CLIENT_ID | 네이버 로그인 Client ID |
| VITE_NAVER_REDIRECT_URI | 네이버 로그인 콜백 주소 |

VITE_ 접두사가 붙은 환경변수는 브라우저에 노출될 수 있으므로 공개 가능한 설정값만 사용합니다.

Client Secret, 데이터베이스 비밀번호, JWT 서명 키 등 민감정보는 백엔드에서 관리합니다.

`.env.local`은 Git 추적 대상에서 제외합니다.

## 실행 방법

### 사전 준비

- Node.js 26
- npm
- Git
- 실행 중인 HonJob 백엔드 서버
- 소셜 로그인에 필요한 공개 인증 설정

### 1. 저장소 복제

```bash
git clone https://github.com/HanYooJa/honjob-frontend.git
cd honjob-frontend
```

### 2. 의존성 설치

```bash
npm ci
```

### 3. 환경변수 설정

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

생성한 `.env.local` 파일에 개발 환경에 맞는 값을 설정합니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

기본 개발 서버 주소: http://localhost:5173

기본 백엔드 서버 주소: http://localhost:8080

### 5. 빌드 및 코드 검사

```bash
npm run build
npm run lint
```

### 6. 빌드 결과 미리보기

```bash
npm run preview
```

## 기능 검증

개발 과정에서 다음 항목을 중심으로 기능 검증을 진행하였습니다.

- 회원가입 및 로그인
- 소셜 로그인 및 신규 회원가입
- 비밀번호 재설정
- 인증이 필요한 페이지 접근
- 채용공고 검색 및 상세 조회
- 즐겨찾기 등록 및 해제
- AI 채팅 및 맞춤 추천
- 청년정책 조회
- 회원정보 및 이력서 관리
- 페이지 이동 및 상태 유지

운영 배포 환경에서의 통합 테스트는 배포 이후 진행할 예정입니다.

## 관련 저장소

- [HonJob Backend](https://github.com/HanYooJa/honjob-backend)
- [HonJob Frontend](https://github.com/HanYooJa/honjob-frontend)
