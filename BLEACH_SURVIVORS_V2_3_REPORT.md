# BLEACH: SOUL SURVIVORS v2.3.0 — PREMIUM ANIME ACTION 최종 개발 보고서

## 1. v2.2 대비 핵심 개선 요약
본 v2.3.0 빌드는 v2.2 외부 독립 감사에서 지적된 **음원 바이너리 미교체**, **뱌쿠야 검 세로 압축 및 단발 꽃잎 방출**, **WebGL2 고밀도 파티클 부재**, **피니셔 로직 이중화(`abilities.js` 480 공용 피니셔 잔존)**, **일일 시드 외부 `Math.random()` 오염**, **공용 보스 스프라이트** 문제를 실제 코드와 신규 리소스로 해결하고 18개 자동 테스트(적대적 결정론·풀라이프사이클 공정성 포함)로 검증했습니다.

---

## 2. 기존 대비 변경된 실제 음원 목록 (PROJECT 1)
총 **190개 OGG 파일** 중 아래 9개 파일이 실제 신규/교체 바이너리로 갱신되었습니다:
- **2~3분 풀랭스 스튜디오 BGM 6종 교체 (`public/assets/audio/bgm/`)**:
  1. `lobby.ogg` — 150초 (983 KB, `sunlight_on_the_shrine` 풀버전)
  2. `karakura.ogg` — 155초 (1,051 KB, `talon_of_the_sky_tyrant` 풀버전)
  3. `hueco_mundo.ogg` — 165초 (1,105 KB, `crimson_sand_ritual` 풀버전)
  4. `soul_society.ogg` — 165초 (1,100 KB, **신규 작곡** `petals_upon_the_blade` — 샤쿠하치·타이코·심포닉 록 풀버전)
  5. `boss_final.ogg` — 165초 (1,043 KB, `liturgy_of_the_iron_gate` 풀버전)
  6. `bankai.ogg` — 120초 (802 KB, `petals_upon_the_blade` 클라이맥스 코러스 직결)
- **신규 시네마틱 폴리 SFX 3종 추가 (`public/assets/audio/sfx/`)**:
  1. `katana_sink_water.ogg` — 뱌쿠야 참백도 바닥 수면 침강음
  2. `giant_blade_rise.ogg` — 거대 검 연속 지면 솟아오름 충격/금속음
  3. `sakura_metallic_storm.ogg` — 수천 개 금속성 벚꽃 칼날 선풍음
- **저작권 고지**: 원본 애니메이션 OST 및 성우 음성은 기본 배포판에 포함하지 않으며, 설정의 로컬 IndexedDB 커스텀 사운드팩으로 개인 보유 음원을 적용할 수 있습니다.

---

## 3. 신규 그래픽 리소스 및 천본앵경엄·14인 시네마틱 고도화 (PROJECT 2~4)
- **신규 보스 전용 투명 전신 PNG 5종 (`public/assets/`)**: `boss_barragan.png`, `boss_starrk.png`, `boss_nnoitra.png`, `boss_szayel.png`, `boss_menos.png` 제작·연결 완료 (+ 우르키오라·그림죠·아이젠·뱌쿠야·켄파치 보스는 전용 만해/해방 전신 PNG 연결 → 총 10종 대표 보스가 공용 에스파다 시트에서 분리됨).
- **WebGL2 GPU 고밀도 파티클 레이어 (`src/webgl_particles.js`)**: `low: 800`, `med: 3,000`, `high: 8,000`, `ultra: 18,000`개 입자를 GPU 포인트 스프라이트로 렌더링하며, WebGL2 미지원 시 2D 캔버스 배칭으로 자동 폴백합니다.
- **뱌쿠야 천본앵경엄 5단계 고도화**:
  - Phase 1: 참백도 바닥 침강 + 수면 영압 파동 + `katana_sink_water.ogg`
  - Phase 2: 카메라 줌아웃(`0.72x`) + 실제 월드 좌표 3층 원근 `katana_pillar.png` 거대 검 연속 소환 + `giant_blade_rise.ogg`
  - Phase 3: **9인자 소스 사각형 점진적 마스킹**(세로 찌그러짐 제거) + 분해 경계 발광선에서 매 프레임 연속 벚꽃 방출 + `sakura_metallic_storm.ogg`
  - Phase 4: WebGL2 고밀도 벚꽃 폭풍 + 공전 호위 꽃잎 + 보스/정예 집중 추적 스트림
  - Phase 5: **종경·백제검** — 입자 내향 수렴(`u_convergeAmt`) + 순백 깃털 날개 + 방향성 백·분홍 초승달 참격

---

## 4. 피니셔 전투 로직 분리 및 일일 도전 결정론 (PROJECT 5~6)
- **피니셔 순수 로직 분리**: `abilities.js`의 중복 480 공용 피니셔를 완전 삭제하고, 14캐릭터 개별 피니셔 판정(`executeHeroFinisher()`)을 `abilities.js`로 이관했습니다. `cinematics.js`에는 `damageEnemy()` 호출이 **0건**이며 순수 시각·오디오 연출만 담당합니다.
- **일일 도전 결정론 완성**: `game.js`, `abilities.js`, `weapons.js`의 모든 게임플레이 `Math.random()`(아이템 생성 타이밍·위치, 처치 추가 SP, 아이템 드롭, 강화 선택지 Fisher-Yates 셔플, 우르키오라 대상 선택, 무기 조준)을 `game.rand()` 시드 RNG로 통합했습니다.

---

## 5. 회귀 테스트 결과 (18 / 18 통과, 모의 환경)
`node src/tests/regression.test.js` (Node.js ESM 모의 캔버스/UI 환경):
- 기존 15개 테스트 전부 유지 통과 (스토리→무한 델타 정산, 무강화 시련 격리, 무한 심연 1층→2층, 세이브 검증, 84종 무기 실데미지, 60분 무한 모드 스트레스, 14캐릭터 실제 `triggerBankaiUltimate()`, 렌더 루프 `drawWorldLayer`/`drawScreenOverlay`)
- **신규 v2.3 적대적 테스트 3종 통과**:
  - `TEST 16`: 외부 `Math.random()`을 `0.01` vs `0.99`로 강제 변조한 60초 실전투 + 만해 발동에서 `kills`, `runSp`, `items`, `lv`, `xp`, 총 `dmg` 완전 일치
  - `TEST 17`: `phase` 강제 조작 없이 발동~종료 전 구간에서 `full`/`short`/`minimal` 3모드 피니셔 데미지·보스 잔여 체력 완전 일치 + `cinematics.js` 내 `damageEnemy` 0건 검증
  - `TEST 18`: 2~3분 풀랭스 BGM 6종(`>700KB`), 신규 폴리 SFX 3종, 신규 보스 전신 PNG 5종 실존 검증

---

## 6. 미완료 항목, 실제 브라우저 검증 상태 및 재개 방법
- **실제 브라우저 검증 (미실행)**: 오프라인 샌드박스 VM 제약으로 실제 Chrome/모바일 브라우저 실행, 만해 화면 캡처/영상 녹화, 품질별 실측 FPS, 최대 입자 프레임 타임, 실청음, `npm install` / `vite build` 프로덕션 빌드는 수행하지 못했습니다.
  - **로컬 재개 방법**: ZIP 압축 해제 후 `npm install && npm run build && npm run preview` 실행 → 브라우저 개발자 도구 콘솔·Performance 탭에서 14캐릭터 만해 발동 및 WebGL2 입자 FPS를 실측합니다.
- **남은 아트/음원 확장 과제**:
  - 신규 10인의 4프레임 개별 이동/공격/피격/사망 시트(현재 기본 전신 PNG + 만해 전신 PNG + 절차적 모션 사용) 및 나머지 8종 보스의 개별 전신 PNG 추가 제작.
  - 나머지 10종 서브 BGM의 2~3분 개별 원곡 작곡 및 캐릭터 기술별 완전 비중복 개별 음성 녹음 확장.
- **상업 배포 유의**: 블리치 원작 IP 기반 개인 테스트 빌드이며, 상업 출시 시 정식 IP 라이선스 확보가 필요합니다.
