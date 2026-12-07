# CLAUDE.md

개인용 업무 관리 위젯. 기획 전체는 `docs/SPEC.md`에 있다. 작업 전에 관련 부분을 먼저 읽는다.

## 이 프로젝트를 만드는 사람

- 디자이너 출신 프론트엔드 개발자. React·TypeScript·Tailwind·Vite는 써봤고, 백엔드(Supabase, 서버 함수, RLS, 인증)와 Tauri는 이 프로젝트에서 처음 배운다.
- 코드는 주로 Claude가 쓰고, 사용자는 결정·실행 확인·이해를 맡는다.
- 그래서 **기능 하나를 끝낼 때마다** 무엇을 만들었는지, 왜 이렇게 했는지를 쉬운 말로 짧게 설명한다. 처음 나오는 개념은 한 줄로 풀어 설명한다.
- 대화와 설명은 한국어로 한다.

## 기술 스택

- React + TypeScript (strict) + Vite + Tailwind CSS
- TanStack Query: 서버 데이터 조회·캐시·낙관적 업데이트
- dnd-kit: 칸반 드래그
- Supabase: PostgreSQL, Auth(이메일+비밀번호), Realtime, Edge Functions. 리전은 서울
- Claude API (Haiku 5.5): Edge Function에서만 호출
- Tauri v2: 윈도우 데스크톱 위젯 (7단계에서 추가)

새 라이브러리를 추가하기 전에 이유를 말하고 확인을 받는다.

## 폴더 구조

```
src/
  app/            라우팅, 프로바이더(QueryClient, Auth)
  features/
    tasks/        업무 목록·상세·보드, 훅(useTasks 등)
    ai-input/     한 줄 입력, AI 미리보기
    settings/     유형 관리, 강조 색, 테마
  components/     공용 UI (Button, Badge, Checkbox, Chip …)
  lib/            supabase 클라이언트, 날짜 유틸
  platform/       Tauri 전용 기능만 여기에 (창 제어, 단축키, 자동 실행)
  styles/         디자인 토큰(CSS 변수)
supabase/
  migrations/     DB 구조 변경은 전부 여기 SQL 파일로
  functions/
    parse-task/   AI 한 줄 분석 Edge Function
src-tauri/        (7단계부터)
docs/SPEC.md      기획서
```

## 꼭 지킬 규칙

### 보안

- **Claude API 키는 Edge Function 비밀값(`ANTHROPIC_API_KEY`)에만 있다.** 화면 코드, Tauri, `.env` 파일, 커밋 어디에도 넣지 않는다.
- 화면 코드에서 쓰는 Supabase 값은 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 두 개뿐이다. `service_role` 키는 화면 코드에 절대 쓰지 않는다.
- `.env*`는 `.gitignore`에 넣고 `.env.example`만 커밋한다.
- **모든 테이블에 RLS를 켠다.** 기본 정책: `user_id = auth.uid()`인 행만 읽기·쓰기. 테이블을 새로 만들면 같은 마이그레이션 안에 RLS와 정책을 함께 쓴다.
- 이 프로젝트는 새 테이블에 권한을 자동으로 주지 않는다. 테이블을 만들 때 `grant ... to authenticated`도 같은 마이그레이션에 쓴다(`anon`에는 주지 않는다).
- Edge Function은 요청한 사용자의 JWT를 확인하고, 1인당 하루 100회 호출 제한을 둔다.

### 데이터베이스

- 구조 변경은 Supabase 대시보드에서 손으로 하지 않고 `supabase/migrations/`의 SQL 파일로만 한다.
- ID는 `uuid`, 시간은 `timestamptz`, 날짜만 필요하면 `date`.
- 삭제는 소프트 삭제(`deleted_at`). 조회할 때 `deleted_at is null` 조건을 빼먹지 않는다.
- 상태 변경 이력(`task_events`)은 DB 트리거로 기록한다. 화면 코드에서 따로 쓰지 않는다.
- 테이블과 칸 정의는 `docs/SPEC.md` 7장을 따른다. 바꿔야 하면 먼저 묻는다.

### 화면 코드

- Tauri 기능(`@tauri-apps/*` import)은 `src/platform/` 안에서만 쓴다. 다른 곳은 `platform`의 함수를 부르고, 웹(브라우저)에서도 에러 없이 돌아가야 한다. 나중에 같은 코드를 웹앱으로 배포한다.
- 서버 데이터는 TanStack Query 훅으로만 다룬다. 상태 변경·체크·드래그는 낙관적 업데이트로 화면부터 바꾼다.
- 날짜 계산(D-day, 대기 일수, "오늘")은 Asia/Seoul 기준. `src/lib/date.ts` 한 곳에 모은다.
- 컴포넌트는 작게. 한 파일이 200줄을 넘으면 나누는 걸 제안한다.

### 디자인

`docs/SPEC.md` 8장의 디자인 기준을 따른다. 요약:

- 색은 `src/styles/tokens.css`의 CSS 변수만 쓴다. 강조 색은 `--color-accent` 하나로, 설정에서 바꾸면 이 변수만 바뀐다.
- 우선순위 색(P1 빨강, P2 주황, P3·P4 회색)과 지난 마감 빨강은 강조 색과 별개로 고정.
- 유형 태그 색은 정해진 8개 키(`yellow` `purple` `green` `teal` `blue` `pink` `orange` `grey`)만.
- 보조 텍스트는 `#6B7684`보다 연하게 쓰지 않는다(대비 4.5:1).
- 하지 않는 것: 카드 왼쪽 색 띠, 그라디언트, 카피 속 이모지, 순수 검정, 320ms 넘는 애니메이션.
- 카피는 해요체. 버튼은 일어날 일을 말한다.
- 아이콘 버튼에는 `aria-label`, 클릭되는 건 `<button>`이나 `<a>`.

## 작업 방식

1. 기능 단위로 작게 진행한다. 한 번에 여러 단계를 하지 않는다.
2. 시작 전에 무엇을 바꿀지 3~5줄로 말하고, 큰 구조 변경이면 확인을 받는다.
3. 끝나면: 실행해서 확인하는 방법 → 무엇을 왜 이렇게 했는지 짧은 설명 → 커밋 메시지 제안.
4. 에러가 나면 원인을 먼저 설명하고 고친다. 추측으로 여러 곳을 한꺼번에 고치지 않는다.
5. 단계가 끝날 때마다 보안 규칙(키, RLS, service_role)을 스스로 점검하고 결과를 알려준다.

## 명령어

```bash
npm run dev            # 브라우저에서 개발
npm run build          # 타입 체크 + 빌드
npm run lint
supabase start         # 로컬 Supabase (Docker 필요 시)
supabase db push       # 마이그레이션을 원격 DB에 반영
supabase functions deploy parse-task
supabase secrets set ANTHROPIC_API_KEY=...   # 사용자가 직접 실행
npm run tauri dev      # 7단계부터
```

## 현재 단계

**7단계: Tauri 위젯** (`docs/SPEC.md` 10·11장)

- [x] 준비물(사용자가 설치): Rust(rustup), Visual Studio Build Tools의 "C++를 사용한 데스크톱 개발" — WebView2는 이미 있음
- [x] Tauri v2 추가(`src-tauri/`), 테두리 없는 창, 항상 위
- [x] 최소화 알약("남은 할 일 N개" + 지난 마감 뱃지), 누르면 위젯 펼침
- [x] 자동 실행(PC 켜면 위젯), 전역 단축키 `Ctrl + Shift + Space`(입력창 열기)
- [x] 자동 실행·항상 위·단축키는 PC별 설정이라 Tauri 로컬 저장소에 둠. 설정 화면에 옵션 추가
- [x] Tauri 코드는 `src/platform/` 안에서만, 웹에서도 에러 없이 동작
- [ ] 확인: 윈도우 재부팅 후 자동으로 뜸

(1~6단계는 완료. 남은 일: 5단계 실제 업무 문장 10개 테스트와 Console 워크스페이스 월 한도 설정은 사용자가. 미룬 것: 참고 링크(`task_links`), 위젯 헤더의 검색 버튼, 보드의 [새 업무] 버튼, AI 미리보기의 참고 링크 칸)

단계를 마치면 이 체크리스트를 다음 단계 것으로 바꾼다.
