# 사이트 전체 리뉴얼 (사이드바 프로 앱) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 다섯 페이지를 09번 시안(밝은 슬레이트 + 남보라, Pretendard, 왼쪽 사이드바)으로 바꾸되 기능·계산은 그대로 둔다.

**Architecture:** `assets/app.css`에 토큰·공통 부품, `assets/shell.js`가 `<body>` 맨 앞에서 사이드바를 꽂고 방문자 수를 채운다. 각 페이지는 자기 `:root`의 옛 변수 이름을 새 토큰으로 **별칭**만 바꿔(예: `--ink: var(--text)`), 페이지 CSS 대부분을 살린 채 테두리·그림자·글꼴 규칙만 다듬는다.

**Tech Stack:** 정적 HTML/CSS/바닐라 JS, Vercel. 빌드·테스트 도구 없음 — 검증은 로컬 `python -m http.server 8765 --bind 127.0.0.1` + 브라우저 창의 JS로 한다.

**Spec:** `docs/superpowers/specs/2026-12-02-site-redesign-design.md`

## Global Constraints

- 토큰 값은 스펙 표 그대로: `--bg #F8FAFC`, `--surface #FFFFFF`, `--surface-2 #F1F5F9`, `--text #0F172A`, `--text-muted #64748B`, `--accent #4F46E5`, `--accent-soft #EEF2FF`, `--accent-text #4338CA`, `--danger #E11D48`, 테두리 `#E2E8F0`, 둥글기 10/8/6px, 그림자 `0 1px 2px rgba(15,23,42,.04)`.
- 보조색: `--parcel #0EA5E9`, `--market #10B981`, `--auction #F59E0B`, `--cash #8B5CF6`, `--ok #16A34A`.
- 글꼴 줄: `Pretendard, -apple-system, 'Malgun Gothic', system-ui, sans-serif`; CDN `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css`. 굴림 문자열이 어디에도 남지 않는다.
- 사이드바 230px, 860px 이하에서 위쪽 가로 메뉴. 이모지 아이콘 금지(인라인 SVG 선 아이콘).
- 계산 결과·localStorage 키·타이머/게임 동작 불변. og 메타, `/_vercel/insights` 스크립트 유지.

## Review Focus

1. 계산기·정산 숫자 — 리뉴얼 전후 같은 입력에서 결과 텍스트가 한 글자도 달라지면 안 된다 → Task 1 스냅샷, Task 3·4에서 비교.
2. 덮개 화면(핀볼 전체화면, 타이머 PIP·전체화면) — 사이드바보다 위에 떠야 한다 → Task 5·6에 확인 단계.
3. 좁은 화면(375px) — 사이드바가 본문을 가리거나 가로 스크롤을 만들면 안 된다 → 각 페이지 Task의 모바일 확인.
4. 방문자 API 실패(로컬에선 404) — 사이드바 숫자 칸이 숨고 오류가 나지 않아야 한다 → Task 2 확인.
5. 캔버스 글씨·선 — 밝은 배경에서 흰 글씨·옅은 선이 안 보이게 되는 곳 → Task 5·6 스크린샷 확인.

---

### Task 1: 리뉴얼 전 결과 스냅샷

**Files:** 없음 (결과는 스크래치패드 `snapshot-before.json`)

- [ ] **Step 1:** 로컬 서버를 띄우고 calculator.html에서 판매용·구매용 각각 시세 420 / 판매량 2억 입력, `#sellOut`·구매 결과 영역의 `innerText`를 저장. settle.html에서 총액 12억·인원 4·택배/교환 기본값 결과 영역 `innerText` 저장.
- [ ] **Step 2:** 같은 입력을 다시 넣는 JS 스니펫(입력 → `input` 이벤트 → innerText 반환)을 스크래치패드에 함께 저장해 Task 3·4에서 그대로 쓴다.

### Task 2: 공통 파일 + 홈

**Files:**
- Create: `assets/app.css`, `assets/shell.js`
- Modify: `index.html`

**Interfaces:**
- Produces: CSS 토큰(Global Constraints 이름), 공통 클래스 `.card`, `.btn`, `.btn.primary`, `.input`, `.badge`, `.muted`, `.table`; `body`는 `padding-left:230px`(≤860px: 0).
- Produces: `<script src="assets/shell.js"></script>`를 `<body>` 첫 자식으로 두면 `aside.side`를 앞에 꽂고, `location.pathname`으로 현재 메뉴에 `.on`, `POST /api/visit` 성공 시 `#side-visits`에 TODAY/TOTAL 표시(실패 시 숨김). 메뉴: `index.html` 홈, `calculator.html` 메소 환율 계산기, `timer.html` 유혹 타이머, `settle.html` 정산하기, `game.html` 사다리·핀볼·경주.

- [ ] **Step 1:** app.css 작성 — 토큰, 리셋, 글꼴, 사이드바(`ui_10.html` t9: 패딩 20px 14px, 메뉴 13px/600, 활성 = 강조색 채움), 본문 `.main` 여백 28px 32px, 공통 부품.
- [ ] **Step 2:** shell.js 작성 — 위 Interfaces 그대로. 아이콘은 메뉴마다 18px 인라인 SVG(stroke 1.75, currentColor).
- [ ] **Step 3:** index.html — 옛 `<style>` 디자인 블록·`.visits` 제거, 09번 홈 구조(제목 30px/800 + 한 줄 설명 + 도구 카드 4개 2열, 카드 패딩 24px)로 교체. 방문자 수 fetch는 shell.js로 옮겼으므로 페이지 스크립트에서 삭제.
- [ ] **Step 4: 확인** — `http://127.0.0.1:8765/index.html` 1280px·375px 스크린샷: 사이드바/가로메뉴, 홈 메뉴 활성, 콘솔 오류 0, 방문자 칸 숨김(로컬 404).
- [ ] **Step 5: Commit** `리뉴얼: 공통 디자인·사이드바와 새 홈`

### Task 3: 메소 환율 계산기

**Files:** Modify `calculator.html`

- [ ] **Step 1:** `<head>`에 Pretendard·`assets/app.css`, `<body>` 첫 자식에 shell.js. `.topbar`(뒤로가기) 삭제.
- [ ] **Step 2:** `:root`를 별칭으로: `--paper*`→`--surface`/`--surface-2`/`--bg`, `--ink`→`--text`, `--ink-mid`/`--ink-soft`/`--ink-faint`→`--text-muted`, `--line`/`--rule`→`#E2E8F0`, `--gold`/`--seal`→`--accent`, `--seal-bg`→`--accent-soft`, 채널색은 보조색, `--font-*`→글꼴 줄.
- [ ] **Step 3:** 딱딱한 그림자(`Npx Npx 0`)·두꺼운 테두리·그라디언트 제거, 둥글기 토큰 적용, 탭(구매용/판매용)은 09번 세그먼트 모양.
- [ ] **Step 4: 확인** — Task 1 스니펫 재실행, `innerText`가 스냅샷과 완전히 같음. 1280/375 스크린샷.
- [ ] **Step 5: Commit** `리뉴얼: 메소 환율 계산기`

### Task 4: 정산하기

**Files:** Modify `settle.html`

- [ ] **Step 1~3:** Task 3과 같은 방식(별칭·shell·topbar 삭제·장식 제거).
- [ ] **Step 4:** PNG 저장 경로(foreignObject)의 글꼴을 `'Malgun Gothic', sans-serif`로 고정하고, 이미지 안 색도 새 토큰 값으로.
- [ ] **Step 5: 확인** — 스냅샷 비교 동일, PNG 저장 버튼 눌러 이미지가 생기고 글자가 보임, 1280/375 스크린샷.
- [ ] **Step 6: Commit** `리뉴얼: 정산하기`

### Task 5: 유혹 타이머

**Files:** Modify `timer.html`

- [ ] **Step 1~3:** 같은 방식. `--bg-*`/`--panel*`→배경·카드, `--warn`/`--danger`/`--ok`→새 값.
- [ ] **Step 4:** 캔버스 `ctx.font`의 굴림 3곳 → 글꼴 줄, 캔버스 하드코딩 색을 밝은 배경에서 읽히게.
- [ ] **Step 5: 확인** — 타이머 하나 시작해 숫자가 줄고, 끝나면 반복; PIP/전체화면 덮개가 사이드바 위; 1280/375 스크린샷.
- [ ] **Step 6: Commit** `리뉴얼: 유혹 타이머`

### Task 6: 사다리 · 핀볼 · 경주

**Files:** Modify `game.html`

- [ ] **Step 1~3:** 같은 방식. 탭·칩·세그먼트를 09번 모양으로.
- [ ] **Step 4:** 캔버스가 읽는 `getPropertyValue('--line'|'--gold'|'--paper-in'|…)` 은 별칭 덕에 새 값을 받는다 — 경주·사다리 바탕(`--paper-in`)이 밝아지므로 체크무늬 결승선·흰 글씨 등 대비 부족한 곳을 조정. `hue()`는 `hsl(… 70% 50%)`로.
- [ ] **Step 5: 확인** — 사다리 만들기→전부 타기, 핀볼 떨어뜨리기(전체화면이 사이드바 위), 경주 결과만 보기; 각 화면 스크린샷 1280/375.
- [ ] **Step 7: Commit** `리뉴얼: 사다리·핀볼·경주`

### Task 7: 전체 점검 후 사용자에게 보여주기

- [ ] **Step 1:** `grep -n "Gulim\|굴림" *.html assets/*` 결과 없음. 다섯 페이지 콘솔 오류 0.
- [ ] **Step 2:** 다섯 페이지 1280px 스크린샷을 사용자에게 보여주고, 올릴지 묻는다(푸시는 승인 후).
