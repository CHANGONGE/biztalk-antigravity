# Swagger UI 및 API 테스트 결과 보고서

- **테스트 일시**: 2026-12-23
- **대상 서버**: FastAPI (`backend/main.py`)
- **테스트 환경**:
  - Swagger UI (`http://127.0.0.1:8000/docs`) — Playwright MCP 자동화 테스트
  - FastAPI `TestClient` — API 응답 코드 및 JSON 스키마 검증

---

## 1. 테스트 요약

| 구분 | 엔드포인트 | 테스트 케이스 | 기대 결과 | 실제 결과 | 판정 |
|---|---|---|---|---|---|
| Health Check | `GET /health` | 서버 상태 확인 | `200 OK` | `200 OK` (`{"status": "ok"}`) | PASS |
| 말투 변환 | `POST /api/convert` | 유효성 검증 (빈 `text`) | `422 Unprocessable Entity` | `422` (`string_too_short`) | PASS |
| 말투 변환 | `POST /api/convert` | 유효성 검증 (잘못된 `target_audience`) | `422 Unprocessable Entity` | `422` (`literal_error`) | PASS |
| 말투 변환 | `POST /api/convert` | 정상 변환 요청 (`boss`) | `200 OK` | `500` (외부 Upstage API 크레딧 소진) | FAIL (외부 계정 사유) |

---

## 2. 상세 테스트 결과

### 2-1. `GET /health`
- **요청**: `GET /health`
- **상태 코드**: `200`
- **응답 본문**:
```json
{
  "status": "ok"
}
```
- **검증 내용**: Swagger UI(`Try it out` → `Execute`) 및 `TestClient` 모두 정상 응답(`200 OK`) 확인.

---

### 2-2. `POST /api/convert` — 빈 문자열 입력 (`422` 검증)
- **요청**:
```json
{
  "text": "",
  "target_audience": "boss"
}
```
- **상태 코드**: `422`
- **응답 본문**:
```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": ["body", "text"],
      "msg": "String should have at least 1 character",
      "input": "",
      "ctx": {
        "min_length": 1
      }
    }
  ]
}
```
- **검증 내용**: `ConvertRequest` Pydantic 스키마(`min_length=1`)가 정상 작동하여 `422` 오류를 반환함.

---

### 2-3. `POST /api/convert` — 허용되지 않은 `target_audience` (`422` 검증)
- **요청**:
```json
{
  "text": "안녕하세요",
  "target_audience": "unknown"
}
```
- **상태 코드**: `422`
- **응답 본문**:
```json
{
  "detail": [
    {
      "type": "literal_error",
      "loc": ["body", "target_audience"],
      "msg": "Input should be 'boss', 'colleague', 'client' or 'team'",
      "input": "unknown",
      "ctx": {
        "expected": "'boss', 'colleague', 'client' or 'team'"
      }
    }
  ]
}
```
- **검증 내용**: `TargetAudience` (`boss` / `colleague` / `client` / `team`) 외의 값에 대해 `422` 오류를 정상 반환함.

---

### 2-4. `POST /api/convert` — 정상 변환 요청 (`boss`)
- **요청**:
```json
{
  "text": "내일까지 보고서 제출 어려울 것 같음",
  "target_audience": "boss"
}
```
- **상태 코드**: `500`
- **응답 본문**:
```json
{
  "detail": "LLM API 호출 중 오류가 발생했습니다."
}
```
- **원인 분석**:
  - FastAPI 라우터(`backend/routers/convert.py`) 및 LangChain Upstage 연동(`backend/services/tone_converter.py`) 호출 경로는 정상 동작했으나, Upstage API 서버가 크레딧 부족으로 `403`을 반환함.
  - 서버 내부 예외 메시지: `openai.PermissionDeniedError: Error code: 403 - API key suspended due to insufficient credit. Register your payment method at https://console.upstage.ai/billing to continue.`

---

## 3. 조치 필요 사항

- **Upstage API 크레딧 충전**: `https://console.upstage.ai/billing`에서 결제 수단 등록 또는 크레딧 충전 후 `POST /api/convert` 정상 변환(`200 OK`) 재검증 필요.
