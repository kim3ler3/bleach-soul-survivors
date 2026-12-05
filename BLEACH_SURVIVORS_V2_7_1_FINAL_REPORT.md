# BLEACH: SOUL SURVIVORS v2.7.1 — FINAL VERIFICATION REPORT

## 1. 프로젝트 개요
- **버전**: `2.7.1` (기반: `v2.7.0`, 순수 아레나 생존형 서바이버 장르 유지)
- **핵심 목표**: v2.7.0에서 미연결·미완성이었던 초보자 로비 잠금/간편 화면, 튜토리얼 3단계 실제 영혼석 획득 연결, 14명 캐릭터 상태 애니메이션 렌더링, 방향성 초승달 슬래시 이펙트 렌더러, 정령정 벚꽃 돌풍 순풍 가속, 문서 정합성 및 자동 통합 테스트 완성

## 2. 프로젝트별 실제 수정 내역
1. **PROJECT 1 — 초보자 로비 단순화 및 잠금 UI (`index.html`, `src/style.css`, `src/main.js`)**
   - `modeRow`, `stageGrid`, `diffRow` 전체에 미해금 항목 `🔒` 표시, `.locked-item` 비활성 스타일, 클릭 시 `#lobbyUnlockNotice`를 통한 명확한 해금 조건 안내 적용 (무음 폴백 제거).
   - 신규 계정(`clearedStages.length === 0 && !account.legacyAccess`)에서 `#commandDock`을 기본 접힘(`.collapsed-beginner`) 상태로 표시하고 `#btnToggleAdvancedLobby` 토글 제공.
   - 기존 세이브(`legacyAccess: true`)의 상단 배너가 `0/6 · 현재 개방: 영왕궁`으로 모순 표시되던 문제를 수정하여 `기존 세이브 호환 (전체 전장 개방)`과 실제 개방/기록 수치를 분리 표시.
2. **PROJECT 2 — 튜토리얼 3단계 실제 연결 & 재시작 안전성 (`src/game.js`, `src/tutorial.js`)**
   - `src/game.js`의 `updatePickups()` 영혼석 흡수 분기(`if (d < 24)`)에 `this.tutorial?.onGemCollected?.()` 연결.
   - `TutorialManager.replay()`가 `this.account.legacyAccess`를 `false`로 덮어쓰지 않도록 독립 플래그 `this.forceReplay` 도입.
3. **PROJECT 3 — 14명 캐릭터 상태 기반 애니메이션 렌더링 (`src/game.js`, `src/sprites.js`)**
   - `game.js` `render()`에서 `{ animState, animTimer, attackStyle, dashTime }`를 `drawShinigami()`로 전달.
   - `sprites.js`에서 `idle`, `run`, `dash`, `attack`, `heavy`, `ultimate`, `hit` 상태별 모션·스쿼시/스트레치·순보 잔상선·14명 전용 `_bankai` 스프라이트·캐릭터별 `HERO_ATTACK_STYLES` 공격 이펙트 오버레이 렌더링 구현 및 `getLastHeroRenderState()` 검증 훅 추가.
4. **PROJECT 4 — 방향성 초승달 슬래시 렌더러 구현 (`src/fx.js`)**
   - `drawFx()`에 `if (f.type === 'slash')` 전용 분기를 구현하여 `spawnHitImpact()`가 생성하는 슬래시 이펙트가 실제 캔버스에 외곽 컬러 호 + 백색 코어 + 중앙 임팩트 플래시로 렌더링되도록 완성.
5. **PROJECT 5 — 오디오 리소스 현황**
   - 기존 190개 OGG 음원(풀길이 BGM 16곡, DSP Foley 효과음 42종, 일본어 음성 132종) 및 `playWeaponHitSfx()` 발사/명중 분리·DoT 제외·50체 동시 명중 쓰로틀링 유지.
6. **PROJECT 6 — 정령정 벚꽃 돌풍(`sakuraGust`) 순풍 가속 (`src/hazards.js`)**
   - 플레이어 이동 벡터와 바람 방향의 내적(`vx * windX + vy * windY > 10`)이 양수일 때 실제 `+30%` 이동 가속(`tailwindBoostActive = true`)이 적용되도록 수정.
7. **PROJECT 7~10 — 통합 테스트(45종), 문서 정합성 및 패키징**
   - `package.json` `2.7.1` 상향, `README.md` 14명/84무기/18보스/6전장/6모드/9난이도 기준 전면 개편, `CHANGELOG.md` 갱신.
   - `src/tests/regression.test.js`에 실제 게임 로직 기반 통합 테스트 5종(`TEST 41`~`TEST 45`) 추가 — **45/45 전부 통과**.

## 3. 오프라인 샌드박스 환경 한계 (투명한 공개)
- **외부 44.1kHz Foley 음원 다운로드 미수행**: 오프라인 실행 환경에서 외부 음원 사이트(Freesound/Pixabay/Sonniss) 접근이 차단되어 있어 기존 42종 DSP 합성 Foley OGG를 유지했습니다.
- **`npm ci` / `vite build` 및 실브라우저(Playwright) 캡처·영상 녹화 미수행**: 네트워크 및 헤드리스 브라우저가 없는 샌드박스 환경이므로 `node src/tests/regression.test.js`(45/45), 단일 HTML 번들링 및 정적/부트 검증으로 검증했으며, 로컬 PC에서 `npm install && npm run build`를 실행해 최종 프로덕션 빌드를 생성할 수 있습니다.
- **신규 10명 캐릭터 6~8프레임 개별 스프라이트 시트 미제작**: 기존 고해상도 전신 PNG + 전용 `_bankai` PNG 기반의 상태별 프로시저럴 애니메이션 및 공격 스타일 오버레이로 구현했습니다.
