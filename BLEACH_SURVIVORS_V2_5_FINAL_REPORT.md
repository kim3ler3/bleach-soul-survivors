# BLEACH: SOUL SURVIVORS v2.5.0-rc.1 — RELEASE CANDIDATE 최종 보고서

> **릴리스 등급 표기 (PROJECT 10 기준 준수)**: 본 빌드는 코드·에셋·25개 자동 테스트 기준 **RELEASE CANDIDATE (`v2.5.0-rc.1`)**입니다. 오프라인 샌드박스 환경 제약으로 **실제 브라우저 통합 테스트(`npm run build`, 실측 FPS, 실청음, 영상 캡처)** 및 **외부 녹음 기반 Foley 라이브러리 다운로드**가 미실행 상태이므로 `FINAL RELEASE`가 아닌 `RELEASE CANDIDATE`로 정직하게 표기합니다.

---

## 1. v2.4 대비 v2.5 실제 수정 및 완료 내역

1. **PROJECT 1 (그래픽 품질 5단계 UI 완전 연결 & 실제 프레임 시간 연동)**
   - `src/main.js`의 `#setQuality` 드롭다운을 `auto`(실시간 FPS 연동), `low`(800입자), `med`(3,000입자), `high`(8,000입자), `ultra`(18,000입자) 5종으로 완성하고 구 `medium` 표기를 완전 제거했습니다(기존 저장 데이터의 `medium`은 `storage.js`에서 `med`로 자동 마이그레이션).
   - `src/game.js`의 `render()`에서 `performance.now()` 기반 **실제 렌더링 프레임 시간(`_realRenderDt`)**을 게임 배속(2x/3x) 시뮬레이션 시간과 분리 계산해 `cinematics.drawScreenOverlay(..., _realRenderDt)` → `webgl.render(renderDt)`로 전달합니다.
2. **PROJECT 2 (GPU 메모리 및 캔버스 리소스 수명 관리)**
   - `CinematicManager`를 `Game.start()`가 아닌 `Game.constructor()`에서 1회 생성해 모든 재시작에서 재사용합니다.
   - `WebGLParticleLayer.dispose()` 및 `CinematicManager.dispose()` / `Game.dispose()`를 구현해 VAO·VBO·셰이더·프로그램·이벤트 리스너·DOM 캔버스(`#fxWebglCanvas`)를 완전 해제하며, WebGL2 미지원 시 고아 캔버스가 남지 않도록 수정했습니다.
   - **50회 연속 출격·만해·종료 테스트**에서 활성 GPU 캔버스가 1개를 초과하지 않으며 `dispose()` 후 0개가 됨을 검증했습니다.
3. **PROJECT 4 (18종 전체 보스 전용 전신 스프라이트 100% 완성)**
   - 잔여 6종 보스(`boss_grandfisher.png`, `boss_zommari.png`, `boss_bazzb.png`, `boss_asnodt.png`, `boss_askin.png`, `boss_haschwalth.png`)의 투명 전신 PNG를 제작해 `SPRITE_URLS`와 `resolveEnemySpriteKey()`에 연결했습니다.
   - 이제 **18종 보스 전원(18/18) + 메노스 그랑데**가 공용 `espada`/`hollow` 폴백 없이 각자의 전용 전신 PNG로 렌더링됩니다.
4. **PROJECT 6 (커스텀 사운드팩 개별 캐릭터/슬롯 매핑 UI)**
   - 설정창에 캐릭터 선택(`#spHeroSelect`) + 슬롯 선택(`만해 선언 음성`, `기술 1/2`, `진화 기술`, `전용 만해 BGM`) + 원클릭 로컬 매핑(`#btnBindHeroAudio`)을 추가해, 사용자가 적법하게 보유한 개인 음성·OST를 서버 전송 없이 브라우저 `IndexedDB`에 즉시 등록할 수 있습니다.

---

## 2. 최종 에셋 현황 및 차기 프로젝트(BLEACH: SOUL AWAKENING) 재활용 구조
- **그래픽 (`public/assets/`, 총 77개 투명 PNG)**:
  - 캐릭터 초상화 14종, 기본 전신 배틀 14종, 초기 4인 4프레임 이동 시트 16종, **14인 전원 만해/해방 전신 14종**, **18종 보스 전용 전신(신규 보스 15종 + 메노스 1종 + 캐릭터 변신 겸용 3종)**, 뱌쿠야 `katana_pillar.png` 1종, 일반 몹 폴백 2종.
- **오디오 (`public/assets/audio/`, 총 190개 OGG)**:
  - 6개 Lyria 독자 원곡 기반 풀랭스 루프 BGM 14종(85~165초) + 승리/패배 팡파레 2종
  - Python DSP 물리 모델링·컨볼루션 홀 리버브 Foley SFX 42종 (`createOscillator` 0건)
  - Gemini TTS(`ja-JP`) 비복제 일본어 음성 132클립 → 342개 이벤트 매핑 (`manifest.json`, `LICENSES.md`)
- **모듈 재활용 구조**: `src/data/`(캐릭터·무기·보스 데이터), `src/cinematics.js` + `src/webgl_particles.js`(시각 전용 시네마틱·GPU 파티클), `src/audio.js` + `src/soundpack.js`(독립 오디오·로컬 사운드팩), `public/assets/`가 전투 엔진(`game.js`)과 분리되어 차기 **BLEACH: SOUL AWAKENING** 액션 RPG에 그대로 이식 가능합니다.

---

## 3. 자동 회귀 테스트 결과 (25 / 25 통과 — Node.js 모의 환경)
`node src/tests/regression.test.js`:
- v2.1~v2.4 테스트 22개 전부 유지 통과
- **v2.5 신규 테스트 3개 통과**:
  - `TEST 23`: `#setQuality` 5단계 옵션(`auto/low/med/high/ultra`, `medium` 제거) 및 40ms 느린 실프레임 입력 시 Auto-Quality 자동 하향 검증
  - `TEST 24`: 50회 연속 `start → triggerBankaiUltimate → render → stopToLobby` 반복에서 단일 `CinematicManager` 재사용, 캔버스 ≤ 1, `dispose()` 후 0 검증
  - `TEST 25`: `BOSSES` 18종 전체 `resolveEnemySpriteKey()` 전용 PNG 매핑 및 실파일 검증 (`espada`/`hollow` 폴백 0건)

---

## 4. 미완료 항목 및 외부 녹음 Foley 교체 가이드 (PROJECT 5, 3, 9)
1. **외부 녹음 기반 Foley 효과음 확보 (미완료 — 오프라인 환경 제약)**:
   - 오프라인 샌드박스에서 Freesound / Pixabay / OpenGameArt / Sonniss 다운로드가 불가하므로 현재 42개 SFX는 자체 DSP 합성·컨볼루션 리마스터링 음원입니다.
   - **적용 방법**: [Freesound (CC0)](https://freesound.org/) 또는 [Pixabay Sound Effects](https://pixabay.com/sound-effects/)에서 `katana whoosh`, `sword metal clash`, `heavy punch impact`, `deep explosion`, `ice shatter`, `fire burst`, `lightning zap`, `wind dash` CC0 음원을 확보해 `public/assets/audio/sfx/`의 동명 `.ogg` 파일(`sword_slash_1~3.ogg`, `heavy_cleave.ogg`, `metal_clash_1~2.ogg`, `heavy_hit_1~2.ogg`, `crit_impact.ogg`, `energy_explosion_1~2.ogg`, `shunpo_dash.ogg`, `ice_shatter.ogg`, `fire_burst_1~2.ogg`, `lightning_arc.ogg`, `shield_break.ogg`)을 교체하거나 게임 내 커스텀 사운드팩 ZIP으로 즉시 불러올 수 있습니다.
2. **신규 10인 4프레임 개별 모션 시트 및 기술별 완전 비중복 음성**:
   - 신규 10인은 기본 전신 PNG + 만해 전신 PNG + 절차적 이동/공격 모션을 사용 중이며, 개별 4프레임 이동·공격·피격·사망 프레임 시트 및 기술 12종 완전 비중복 개별 음성 녹음은 미완료 상태입니다.
3. **실제 브라우저 통합 검증 (미실행 — 로컬 검증 체크리스트)**:
   - 실행 방법:
     ```bash
     unzip bleach-survivor.zip && cd bleach-survivor
     npm install
     npm test                # 25개 자동 테스트 확인
     npm run build           # 프로덕션 빌드 생성
     npm run preview         # 로컬 브라우저 실행
     ```
   - 체크리스트: [ ] 콘솔 에러 0건 [ ] 14명 출격 및 만해 3회 반복 [ ] 그래픽 품질 5단계 및 `auto` FPS 연동 [ ] 50회 재시작 후 메모리/캔버스 수 [ ] 18종 보스 전용 외형 확인 [ ] 모바일 터치/조이스틱/순보/만해 버튼 [ ] 실제 오디오 청취 및 커스텀 사운드팩 등록.
4. **조작 설명서**: `WASD`/방향키 이동, `SPACE` 순보(무적 대시), `R` 만해/해방 발동, `ESC` 일시정지, 마우스 휠/`+`/`-` 줌, 배속 버튼 `1x/2x/3x`, 모바일 터치 조이스틱 및 우하단 순보·만해 버튼 지원.
5. **상업 배포 유의**: 블리치 원작 IP 기반 개인 테스트·포트폴리오 빌드이며, 상업 출시에는 정식 IP 라이선스가 필요합니다.
