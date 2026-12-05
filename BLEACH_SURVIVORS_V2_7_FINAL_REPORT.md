# BLEACH: SOUL SURVIVORS v2.7.0 — GUIDED PROGRESSION & PREMIUM COMBAT FEEDBACK 최종 보고서

## 1. 장르 정체성 및 핵심 유지 원칙
- 본 게임은 **아레나 생존형 서바이버 게임**(`README.md` 및 `package.json` `2.7.0` 반영)이며, 기존 14명 플레이어블 캐릭터, 84종 전용 무기·진화, 18종 보스, 6개 전장, 6개 모드, 9개 난이도, 영구 성장·돌파·각성·시네마틱·커스텀 사운드팩을 100% 보존했습니다.

---

## 2. PROJECT 1~12 구현 내역
1. **초보자 가이드 로비 UX (`index.html`, `src/style.css`, `src/main.js`)**:
   - 상단 **작전 진행도 바**(`사신 입문 단계 · 작전 진행도 X/6 · 현재 개방 전장 · 다음 해금 조건`) 및 중앙 **추천 작전 대형 카드**(전장 목표·5분 생존·추천 캐릭터 이치고·보상 배율·`첫 번째 임무 시작` 버튼)를 배치했습니다.
   - 6개 전장 목록에 `⚔️ 현재 임무`, `✅ 클리어`, `🔜 다음 해금`, `🔒 잠금` 상태를 표시하며, 잠긴 전장·모드 클릭 시 해금 조건을 안내하고 출격을 차단합니다.
2. **6개 전장·모드·난이도 스토리 전용 순차 해금 (`src/save/storage.js`, `src/game.js`)**:
   - **신규 계정 기본값**: `unlockedStages: ['karakura']`, `unlockedModes: ['story']`, `unlockedDiffs: ['normal']`, `tutorialCompleted: false`.
   - **해금 규칙 (`applyStoryStageClear`)**: 반드시 **스토리 모드 최종 보스 처치 승리** 시에만 순차 해금(카라쿠라→웨코문드+무한전장+대장급 → 소울소사이어티+보스러시+극한 → 라스노체스+일일시드+초월자I → 무간+무강화시련+초월자III → 영왕궁+초월자V → 무한심연+영왕의시련I). 패배·중간 보스·무한 전장·보스 러시로는 스토리 전장이 해금되지 않으며, 동일 `runId` 중복 호출 시 100% 멱등성을 보장합니다.
   - 결과 화면에 **신규 전장 해금 축하 카드**(`#resultUnlockBanner`)와 `다음 전장 준비` 버튼을 제공합니다(자동 출격 금지).
3. **기존 세이브 마이그레이션 완벽 보존 (`SAVE_VERSION = 270`)**:
   - v2.7 이전 기존 저장 데이터(전장 2개 이상 해금 또는 플레이 기록 보유)는 `legacyAccess: true`, `tutorialCompleted: true`로 안전 마이그레이션해 기존 SP·혼옥·강화·돌파·전장·모드·난이도를 단 하나도 잠그지 않습니다.
4. **8단계 실시간 초보자 튜토리얼 (`src/tutorial.js`)**:
   - `move` → `autoAttack` → `soulGem` → `levelUp` → `shunpo` → `bossTelegraph` → `bankai`(미충전 시 비강제) → `result` 8단계를 한 번에 하나씩 상단 비차단 카드로 안내합니다. 건너뛰기(`#btnSkipTutorial`), 설정창 다시 보기(`#btnReplayTutorial`), PC/모바일 문구 분기 및 저장 보존을 지원합니다.
5. **14캐릭터 공격·이동 애니메이션 연동 (`src/sprites.js`, `src/weapons.js`, `src/game.js`)**:
   - `HERO_ATTACK_STYLES` 14종 고유 무기 공격 실루엣과 `triggerHeroAttackAnim()` 우선순위 상태 머신(`ultimate > dash > hit > heavy > attack > run > idle`)을 `weapons.js` 자동 공격 발동 시점에 직결했습니다.
6. **실제 명중 이펙트 & 명중 사운드 전면 리메이크 (`src/fx.js`, `src/audio.js`, `src/game.js`)**:
   - `spawnHitImpact()`로 일반/강공격/치명타/보스별 방향성 참격 섬광·충격 링·스파크 파편을 생성하고, `reducedFlash`·`hitEffectIntensity`·`hitstopIntensity`·`quality === 'low'` 설정을 반영했습니다.
   - `playWeaponHitSfx()`를 `damageEnemy()`에 연결해 발사음(`fire`)과 실제 명중음(`hit`)을 분리하고, 검/대검/발톱/활/귀도/화염/얼음/번개/꽃잎/채찍/치명타별 명중음을 라우팅했습니다. DoT(`burn`/`status`/`poison`)에는 검격 명중음이 울리지 않으며, 50마리 동시 타격 시 그룹별 쿨다운 스로틀링으로 오디오 폭주를 방지합니다.
7. **5개 전장 환경 기믹 실제 구현 (`src/hazards.js`)**:
   - `sandstorm`(웨코문드), `sakuraGust`(소울소사이어티), `ceroZone`(라스노체스), `gravityPulse`(무간), `holyBeam`(영왕궁) 전부를 사전 시각 전조 + 회피 가능한 실제 효과 + 첫 진입 안내 배너로 구현했습니다(`karakura`는 강제 환경 피해 0).

---

## 3. 자동 회귀 테스트 결과 (40 / 40 통과 — Node.js 모의 환경)
`node src/tests/regression.test.js`:
- 기존 30개 테스트 전원 유지 통과
- **v2.7.0 신규 테스트 10개(`TEST 31`~`TEST 40`) 전원 통과**:
  - 신규 계정 초기 제한(`karakura`/`story`/`normal`), 스토리 승리 순차 해금, 패배/무한/보스러시 비갱신 및 `runId` 멱등성, 기존 세이브 보존, 8단계 튜토리얼 진행/건너뛰기/다시보기/저장, 14캐릭터 공격 스타일·자동공격 동기화, `damageEnemy` 실명중 FX/SFX 및 DoT 제외, 50적 동시타격 스로틀링, 5종 전장 hazard 전조→발동 및 카라쿠라 0건, 저사양/`reducedFlash` 입자 감쇠 검증.

---

## 4. 변경 파일 목록 및 기존 ZIP 대비 비교
- **신규 추가 파일**: `src/tutorial.js`, `src/hazards.js`, `BLEACH_SURVIVORS_V2_7_FINAL_REPORT.md`
- **주요 수정 파일**: `src/save/storage.js`, `src/game.js`, `src/main.js`, `src/fx.js`, `src/audio.js`, `src/sprites.js`, `src/weapons.js`, `index.html`, `src/style.css`, `package.json` (`2.7.0`), `README.md`, `src/tests/regression.test.js`
- **기준 ZIP (`v2.6`, 303 files) SHA-256**: `42b7b0b2a3fe8b67a141ebc241a1755e6c984d43f5a8551118042ad778d00e8d`

---

## 5. 정직한 미완료 / 미검증 항목
1. **실제 브라우저 검증 및 `npm ci` / `npm run build` / `npm run preview` (미실행)**: 오프라인 샌드박스 환경 제약으로 실제 브라우저 실행, 화면 캡처/게임플레이 녹화, 콘솔 검사, `vite build` 프로덕션 빌드는 수행하지 못했습니다(Pillow/FFmpeg 합성 영상 미제출).
2. **외부 녹음 44.1kHz Foley 음원 교체 및 신규 10인 6~8프레임 개별 스프라이트 시트**: 오프라인 환경상 외부 녹음 음원 다운로드 불가로 기존 내장 DSP/컨볼루션 42종 SFX 및 14캐릭터 전신+만해 PNG·공격 실루엣 조합을 사용 중입니다(커스텀 사운드팩으로 개인 음원 교체 가능).
