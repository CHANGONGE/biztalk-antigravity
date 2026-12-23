# STEP 3. 프론트엔드 구현 계획 (`plans/step3-frontend-plan.md`)

> 작성 기준: `PRD_업무말투변환기.md` (STEP 3), `AGENTS.md` (규칙 §3, §5, §6), `.agents/skills/frontend-design/SKILL.md`

---

## 1. 목표 및 범위

별도 프론트엔드 프레임워크 없이 **HTML5 / CSS3 / JavaScript (ES6+)** 만 사용하여, FastAPI 백엔드(`POST /api/convert`)와 연동되는 업무 말투 변환기 UI를 구현합니다.

### PRD 제외 범위 (구현하지 않음)
- 로그인 / 회원 기능
- 변환 이력 DB 저장
- 과도한 애니메이션·장식 위주의 디자인 고도화
- 복잡한 자동 재시도 로직

---

## 2. 구현 대상 파일

| 파일 | 역할 | 주요 구현 내용 |
|---|---|---|
| `frontend/index.html` | 화면 구조 | 수신 대상 4종 버튼(`boss`, `colleague`, `client`, `team`), 원문 입력창, `[변환하기]` 버튼, 로딩 상태 표시, 결과 출력창, `[복사하기]` 버튼, 안내 메시지 영역 |
| `frontend/css/style.css` | 스타일링 | 정돈된 비즈니스 툴 팔레트(`#F8FAFC` 배경, `#FFFFFF` 폼, `#0F172A` 텍스트, `#1E40AF` 강조, `#E2E8F0` 경계선), 단일 선택 `active` 상태, 반응형 레이아웃, 접근성 포커스 스타일 |
| `frontend/js/app.js` | 상호작용 및 API 연동 | 수신 대상 단일 토글, 입력 검증, `POST /api/convert` 비동기 호출, 로딩 상태 제어, 오류 메시지 표시(422/500/네트워크), 클립보드 복사(`navigator.clipboard.writeText`) 및 복사 완료 피드백 |

---

## 3. 세부 구현 설계

1. **API Base URL 처리 (`frontend/js/app.js`)**
   - FastAPI 정적 서빙(`http://localhost:8000/`)과 로컬 파일 직접 열기(`file://`) 모두 동작하도록 `window.location.protocol === "file:"`일 때 `http://localhost:8000`, 그 외에는 상대 경로(`""`)를 사용합니다.
2. **수신 대상 선택 (`target_audience`)**
   - 4개 버튼(`data-target="boss" | "colleague" | "client" | "team"`) 중 하나를 클릭하면 기존 `active` 클래스를 제거하고 클릭한 버튼에만 `active` 및 `aria-pressed="true"`를 적용합니다.
3. **변환 요청 및 상태 처리**
   - 원문이나 수신 대상이 비어 있으면 API 호출 없이 안내 메시지를 표시합니다.
   - 호출 중에는 `[변환하기]` 버튼을 비활성화하고 로딩 인디케이터를 표시합니다.
   - 응답이 `200`이 아니면 서버 `detail` 메시지를 사용자에게 명확히 안내합니다.

---

## 4. 검증 기준

1. FastAPI 서버(`uvicorn main:app --port 8000`) 실행 후 `http://127.0.0.1:8000/` 접속 시 `frontend/index.html`, `/css/style.css`, `/js/app.js`가 모두 `200 OK`로 로드되는지 확인
2. Playwright 또는 브라우저에서 아래 UI 시나리오 확인:
   - 수신 대상 4종 버튼 단일 선택 토글 동작
   - 빈 입력 시 안내 메시지 표시
   - `[변환하기]` 클릭 시 로딩 표시 및 `/api/convert` 호출 동작 확인
   - `[복사하기]` 클릭 시 복사 피드백 표시 확인

---

## 5. 문서 동기화 및 후속 작업

- `PRD_업무말투변환기.md`: STEP 3 및 프론트엔드 체크리스트 업데이트
- `AGENTS.md`: `frontend/` 파일 목록 반영
- (사령관 승인 시) STEP 2 + STEP 3 변경사항 Git 커밋 및 푸시
