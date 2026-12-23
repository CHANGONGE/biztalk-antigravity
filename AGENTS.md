# AGENTS.md — 업무 말투 변환기 (`biztalk_antigravity`)

이 문서는 Antigravity 에이전트가 `biztalk_antigravity` 프로젝트를 분석·구현·유지보수할 때 따라야 하는 프로젝트 개요와 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **서비스명**: 업무 말투 변환기 (One Day 프로젝트)
- **핵심 목표**: 사용자가 일상적인 말투로 입력한 문장을 수신 대상에 맞는 적절한 비즈니스 어조로 변환해 주는 웹 서비스
- **수신 대상 4종 (`target_audience`)**:
  - `boss`: 상사 / 임원 (격식 있고 공손한 경어체)
  - `colleague`: 타팀 동료 (정중하고 협조적인 어조)
  - `client`: 고객 / 외부 (친절하고 신뢰감을 주는 서비스 어조)
  - `team`: 팀 내 동료 (간결하고 실무적인 어조)

### 기술 스택 (PRD 기준)
- **프론트엔드**: HTML5 / CSS3 / JavaScript (ES6+, 별도 프레임워크 없음)
- **백엔드**: Python 3.11+ / FastAPI / Uvicorn / Pydantic
- **AI 연동**: LangChain / `langchain-upstage` (Upstage Solar 모델)
- **환경 변수 / 배포**: `python-dotenv` (`.env`), Git / GitHub, Vercel

---

## 2. 디렉토리 구조

### 현재 루트 구조
```text
biztalk_antigravity/
├── .agents/
│   ├── mcp_config.json                     # MCP 서버 설정
│   └── skills/
│       ├── frontend-design/SKILL.md        # UI 디자인 가이드 스킬
│       └── karpathy-guidelines/SKILL.md    # LLM 코딩 행동 지침 스킬
├── .venv/                                  # Python 3.12 가상환경 (의존성 설치 완료)
├── api/
│   └── index.py                            # Vercel Serverless 진입점 (backend/main.py 래핑)
├── backend/
│   ├── main.py                             # FastAPI 앱, CORS, /health, 정적 페이지 라우팅
│   ├── models/schemas.py                   # Pydantic 요청/응답 스키마
│   ├── prompts/templates.py                # 수신 대상(4종)별 프롬프트 템플릿
│   ├── routers/convert.py                  # POST /api/convert 라우터
│   ├── services/tone_converter.py          # LangChain + Upstage Solar 연동
│   └── requirements.txt                    # 최신 버전 명시 완료
├── frontend/
│   ├── index.html                          # 업무 말투 변환기 메인 UI
│   ├── css/style.css                       # 스타일시트
│   └── js/app.js                           # API 연동 및 UI 제어
├── plans/
│   ├── frontend-and-deploy-plan.md         # 프론트엔드 보완·검증·배포 준비 계획서
│   └── step3-frontend-plan.md              # STEP 3 구현 계획서
├── .env                                    # 환경 변수 (UPSTAGE_API_KEY 등, Git 제외)
├── .gitignore                              # Git 무시 목록 (.env, .venv/ 등 포함)
├── AGENTS.md                               # 프로젝트 개요 및 에이전트 작업 규칙
├── requirements.txt                        # Vercel 배포용 루트 의존성 목록
├── vercel.json                             # Vercel 프론트+백엔드 통합 라우팅 설정
├── 개요서_업무말투변환기.md                  # 서비스 개요 및 실습 흐름
└── PRD_업무말투변환기.md                     # 상세 요구사항, API 명세, 구현 순서
```

### 목표 구현 구조 (`PRD_업무말투변환기.md` 기준)
> STEP 1(환경 준비), STEP 2(백엔드 구현), STEP 3(프론트엔드 구현) 파일 생성이 완료되었습니다.

```text
biztalk_antigravity/
├── .venv/                      # Python 가상환경
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS 설정, 정적 페이지(index.html) 라우팅
│   ├── routers/convert.py      # POST /api/convert 라우터
│   ├── services/tone_converter.py  # LangChain + Upstage Solar 연동
│   ├── prompts/templates.py    # 수신 대상(4종)별 프롬프트 템플릿
│   ├── models/schemas.py       # Pydantic 요청/응답 스키마
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

---

## 3. Antigravity 필수 준수 규칙

### A. PRD 기반 바이브 코딩 3원칙 (`PRD_업무말투변환기.md`)
1. **완료 기준 먼저 정의**: PRD 체크리스트 항목 구현에만 집중한다. 요청받지 않은 기능(로그인/회원가입, 변환 이력 DB 저장, 복잡한 에러 재시도 로직, 과도한 디자인 고도화 등)을 임의로 추가하지 않는다.
2. **조사 먼저, 구현 나중**: `langchain-upstage`, Upstage Solar 모델명/파라미터, FastAPI, Tailwind CSS 등 외부 라이브러리나 API를 코드에 적용하기 전 반드시 **Context7** 또는 공식 문서로 최신 버전과 사용법을 먼저 확인한다.
3. **버그는 분석 먼저, 수정 나중**: 오류 발생 시 코드를 바로 덮어쓰지 않고, 원인을 먼저 파악해 설명한 뒤 수정한다.

### B. Karpathy Guidelines (`.agents/skills/karpathy-guidelines/SKILL.md`)
코드 작성·수정·리팩터링 시 다음 4가지 원칙을 따른다.
1. **코딩 전 생각하기 (Think Before Coding)**: 모호한 요구사항을 임의로 추측하지 말고, 가정과 트레이드오프를 먼저 드러내며 불명확하면 질문한다.
2. **단순성 우선 (Simplicity First)**: 문제를 해결하는 최소한의 코드만 작성한다. 일회성 코드에 과도한 추상화나 불필요한 설정 옵션을 넣지 않는다.
3. **외과수술식 최소 변경 (Surgical Changes)**: 요청과 직접 관련된 부분만 수정한다. 정상 작동하는 인접 코드·주석·포맷을 임의로 변경하지 않으며, 자신의 변경으로 생긴 미사용 코드만 정리한다.
4. **목표 기반 실행 (Goal-Driven Execution)**: "작동하게 만들기" 대신 검증 가능한 기준(예: `/health` 응답 확인, `/docs` 확인, `/api/convert` 요청/응답 검증)을 세우고 통과할 때까지 확인한다.

### C. 스킬 활용 규칙
- UI/화면 작업 시 `.agents/skills/frontend-design/SKILL.md`를 참고하되, PRD의 **"프레임워크 없음 · 핵심 기능 우선"** 범위를 넘지 않도록 유지한다.
- 코드 작업 시 `.agents/skills/karpathy-guidelines/SKILL.md`를 기본 행동 기준으로 삼는다.

### D. 보안 · 환경 · 실행 안전 규칙
1. **`.env` 절대 보호**: `.env` 파일의 내용을 읽거나 출력하거나 임의로 수정하지 않으며, 절대 Git에 커밋하지 않는다.
2. **`.gitignore` 관리**: 백엔드/프론트엔드 구현 시 `.gitignore`에 `.env`, `.venv/`, `__pycache__/`, `*.pyc`, `.DS_Store`, `node_modules/`가 포함되도록 유지한다.
3. **사전 확인 필수 작업**:
   - 패키지 설치(`pip install`, `npm install` 등)
   - 파일/디렉토리 삭제 등 파괴적이거나 비가역적인 작업
   - Git 커밋(`git commit`) 및 푸시(`git push`) — 사용자 명시적 승인 없이 자동 수행 금지

---

## 4. 핵심 API 및 검증 기준 요약

- **`GET /health`**: `{ "status": "ok" }` 반환
- **`POST /api/convert`**:
  - 요청: `{ "text": string, "target_audience": "boss" | "colleague" | "client" | "team" }`
  - 응답(200): `{ "converted_text": string, "target_audience": string, "original_text": string }`
  - 오류: 입력 검증 실패 `422`, LLM 호출 오류 `500`
- **Swagger UI**: 로컬 서버(`uvicorn main:app --reload --port 8000`) 실행 후 `http://localhost:8000/docs` 접속 확인
- **정적 페이지 서빙**: FastAPI에서 `frontend/index.html` 라우팅 제공 및 CORS 허용

---

## 5. 문서 동기화 규칙

- **코드가 작업되면 작업된 것에 따라 모든 관련 문서도 같이 동기화한다.**
  - 대상 문서 예: `AGENTS.md`, `PRD_업무말투변환기.md`, `개요서_업무말투변환기.md` 등 변경된 코드(디렉토리 구조, API 명세, 의존성, 실행/배포 방법, 체크리스트)와 연관된 모든 문서

## 6. plan 수립한 결과를 plans/ 폴더에 .md형식으로 저장해줘

 **단계별 구현을 요청하면 먼저 단계별 plan markdown문서를 @plans/ 폴더아래에
   작성바람  
 ** plan을 작성하고 확인을 받으세요