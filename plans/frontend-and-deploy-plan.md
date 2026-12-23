# 프론트엔드 보완 · 브라우저 검증 · STEP 4 배포 준비 계획 (`plans/frontend-and-deploy-plan.md`)

> 작성 기준: `PRD_업무말투변환기.md`, `AGENTS.md` (§3, §5, §6), `.agents/skills/frontend-design/SKILL.md`, `.agents/skills/karpathy-guidelines/SKILL.md`

---

## 1. 작업 목표

1. **프론트엔드 UI/사용성 보완**: PRD 범위(프레임워크 없음 · 핵심 기능 우선)를 지키면서 시각적 완성도와 실사용 편의성을 개선합니다.
2. **로컬 서버 실행 및 브라우저 E2E 검증**: `uvicorn` 서버를 직접 띄우고 Playwright 브라우저로 화면 렌더링, 버튼 토글, 실제 `/api/convert` 호출, 복사 동작을 검증합니다.
3. **STEP 4 배포 준비 (Vercel)**: FastAPI 백엔드와 정적 프론트엔드를 Vercel에 함께 배포할 수 있도록 설정 파일과 임포트 경로를 정비하고, 관련 문서를 동기화합니다.

---

## 2. 세부 작업 계획

### 작업 1. 프론트엔드 UI 및 기능 보완 (`frontend/`)
- **`frontend/index.html`**
  - 선택한 수신 대상(`boss`, `colleague`, `client`, `team`)에 따른 어조 설명 문구 영역 추가
  - 입력창 글자 수 표시 및 `[지우기]` 보조 버튼 추가
  - 로딩 스피너 마크업 추가
- **`frontend/css/style.css`**
  - 입력/결과 패널 간 시각적 위계 강화(색상·여백·포커스 링·결과 출력 시 강조 테두리)
  - CSS 전용 로딩 스피너 및 `[복사하기]` 완료 상태 스타일 추가
  - 모바일(560px 이하) 패딩 및 버튼 터치 영역 최적화
- **`frontend/js/app.js`**
  - 수신 대상 변경 시 어조 가이드 문구 실시간 업데이트
  - `Ctrl + Enter` / `Cmd + Enter` 단축키로 변환 실행 지원
  - 글자 수 카운터 및 `[지우기]` 동작 구현
  - FastAPI `422` 유효성 검증 오류(`detail` 배열) 파싱 처리 보완
  - `[복사하기]` 클릭 시 버튼 라벨 일시 변경(`복사됨`) 피드백 추가

### 작업 2. 로컬 서버 기동 및 브라우저 검증
- `.venv` 환경에서 `uvicorn main:app --port 8000` 실행 (`backend/` 기준)
- Playwright 브라우저로 `http://127.0.0.1:8000/` 접속 후 다음 시나리오 검증:
  1. 초기 화면 렌더링 및 콘솔/네트워크 오류 없음 확인
  2. 수신 대상 4종 버튼 단일 선택 및 가이드 문구 변경 확인
  3. 빈 입력 시 오류 안내 메시지 확인
  4. 실제 문장 입력 후 `[변환하기]` 클릭 → 로딩 표시 및 `POST /api/convert` 실제 응답 출력 확인
  5. `[복사하기]` 클릭 및 상태 피드백 확인
  6. 모바일 뷰포트(375px) 레이아웃 확인
- 검증 완료 후 백그라운드 서버 종료

### 작업 3. STEP 4 배포 준비 및 문서 동기화
- **Vercel 배포 구성**
  - 루트 `vercel.json` 생성: 모든 요청(`/`, `/css/*`, `/js/*`, `/api/*`, `/health`, `/docs`)을 FastAPI 앱(`backend/main.py`)으로 라우팅하도록 설정
  - 루트 `requirements.txt` 생성(또는 `backend/requirements.txt`와 동일 의존성 유지)하여 Vercel Python 빌더가 의존성을 설치할 수 있도록 구성
  - `backend/main.py` 등 임포트 경로가 프로젝트 루트 기준 실행(Vercel)과 `backend/` 기준 실행(로컬) 모두에서 정상 동작하도록 점검
- **문서 동기화**
  - `PRD_업무말투변환기.md`: 백엔드/프론트엔드 검증 체크리스트 및 배포 안내 최신화
  - `AGENTS.md`: 추가된 파일(`vercel.json`, `requirements.txt`, `plans/frontend-and-deploy-plan.md`) 반영
- **Git 커밋/푸시 안내**
  - 모든 검증 완료 후 변경 파일 목록을 정리하여 사령관께 Git 커밋·푸시 승인 요청

---

## 3. 예상 변경 파일

- 수정: `frontend/index.html`, `frontend/css/style.css`, `frontend/js/app.js`, `backend/main.py` (필요 시), `PRD_업무말투변환기.md`, `AGENTS.md`
- 신규: `vercel.json`, `requirements.txt`, `plans/frontend-and-deploy-plan.md`

---

## 4. 제외 범위 (PRD 준수)

- 로그인/회원가입, 변환 이력 DB 저장, 복잡한 자동 재시도 로직은 추가하지 않습니다.
- `.env` 파일은 절대 수정·출력·커밋하지 않습니다.
