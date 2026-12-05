# BLEACH: SOUL SURVIVORS v2.7.2 — FINAL VERIFICATION REPORT

## 1. 기존 기능 보존 여부
- 순수 블리치 아레나 생존형 서바이버 장르 유지 (로그라이크 던전/절차적 방 생성/영구 사망 미도입).
- 14명 캐릭터, 84종 무기 & 84종 진화, 18종 보스, 6개 전장, 6개 모드, 9개 난이도, 만해 시네마틱, 환경 기믹 5종, 8단계 튜토리얼, 누적 사운드팩, 기존 세이브 호환성 100% 보존.

## 2. 진행도 ID 수정 내역 (PROJECT 2)
- `src/main.js`: 잘못된 모드 키(`bossrush`, `timeattack`, `challenge`) 제거 및 `src/save/storage.js`의 단일 진실 원천 함수(`getModeUnlockDescription`, `getStageUnlockDescription`, `getDiffUnlockDescription`)로 전면 일원화.
- `src/save/storage.js`: `STAGE_UNLOCK_RULES.soulPalace.unlockDiff` 및 `applyStoryStageClear()`의 잘못된 `king1`/`king5`를 실제 `DIFFICULTIES` ID인 `sk1` → `sk5` → `abyss`로 수정하고, 구버전 세이브의 `king1`/`king5` 자동 마이그레이션 추가.

## 3. 신규 플레이어 UI 변경 (PROJECT 1)
- 신규 계정(`clearedStages.length === 0 && !account.legacyAccess`) 첫 화면에서 기본 해금 4명만 먼저 표시하고 `전체 캐릭터 보기 (14명)` 토글 버튼 제공.
- 고급 도크(`commandDock`) 기본 접힘 유지 + 모바일(≤768px)에서 추천 작전 카드와 첫 출격 버튼이 상단에 즉시 노출되도록 레이아웃 최적화. 기존 계정은 기존 14명 전체 접근 유지.

## 4. 14명 실제 애니메이션 및 손-무기 연결 (PROJECT 3 & 5)
- `src/rig_animation.js` 신설: 14명 전원에게 7개 상태 × 46개 관절 키프레임 포즈(`Idle` 4, `Run` 8, `Dash` 6, `Attack` 8, `Heavy` 8, `Hit` 4, `Awakening` 8 = 총 644개 포즈)와 Forward Kinematics(FK) 관절 솔버 구현.
- 손-무기 앵커 오차 `0.000px` 검증 완료. 14명 무기 유형 구분(이치고 참월 양손검, 뱌쿠야 원격 천본앵 꽃잎, 요루이치 순홍 맨손·발차기, 우류 퀸시 활·시위, 렌지 신축형 사미환 채찍검, 슌스이 화천광골 쌍검, 켄파치 노자라시 대검 등).
- `src/game.js`: 30/60/144fps 프레임 독립 `animClock` 도입으로 연속 공격 시 자세 떨림 및 초기화 방지.

## 5. 84종 무기 공격 스타일 매핑 (PROJECT 4)
- `resolveAttackStyleContract()`로 84종 무기의 14개 `behavior`(`slashWave`, `crossSlash`, `meleeCleave`, `orbit`, `petalFan`, `iceOrb`, `meteor`, `chain`, `trapZone`, `summon`, `illusionConfuse`, `beam`, `dashStrike`, `executeMark`)를 100% 명시적 애니메이션 계약 객체로 매핑 (미매핑 0건, 미등록 behavior 유입 시 개발 경고 출력).

## 6. 명중 이펙트 리메이크 (PROJECT 6)
- `src/fx.js`: `spawnHitImpact()`의 `radius`와 `drawFx()`의 `len` 불일치 해결(`len === radius` 동시 전달), `Crit > Heavy > Normal` 크기/두께 차등화, 거리 기반 감쇠(`distAtten`), 품질/reducedFlash 반영.

## 7. 신규 사운드 파일 목록 및 출처 (PROJECT 7 & 8)
- **신규 44.1kHz 스테레오 다중 레이어 DSP Foley OGG 34종** (총 오디오 190 → **224종**, 기존 파일 이름 변경 0건, 34종 전부 고유 SHA-256):
  - 검격 6종: `foley_slash_01.ogg` ~ `foley_slash_06.ogg`
  - 금속 충돌 6종: `foley_metal_01.ogg` ~ `foley_metal_06.ogg`
  - 강타 충격 4종: `foley_heavy_01.ogg` ~ `foley_heavy_04.ogg`
  - 패링 4종: `foley_parry_01.ogg` ~ `foley_parry_04.ogg`
  - 에너지 충격 5종: `foley_energy_01.ogg` ~ `foley_energy_05.ogg`
  - 얼음 파쇄 3종: `foley_ice_01.ogg` ~ `foley_ice_03.ogg`
  - 화염 충돌 3종: `foley_fire_01.ogg` ~ `foley_fire_03.ogg`
  - 번개 방전 3종: `foley_lightning_01.ogg` ~ `foley_lightning_03.ogg`
- **출처 및 라이선스**: NumPy/SciPy 물리 모델링(모달 공진기·트랜지언트·서브베이스·슈뢰더 잔향)으로 직접 합성한 100% 오리지널 에셋 (`public/assets/audio/LICENSES.md` 기재, CC0/MIT 호환). 저작권 애니메이션 음원/OST 미사용.

## 8. 자동 테스트 및 밸런스 시뮬레이션 결과 (PROJECT 9)
- `node src/tests/regression.test.js`: **52 / 52 전부 통과** (60분 무한 모드 스트레스 테스트 6.89초 내 크래시 0건, 피크 적 105, 피크 투사체 5).
- `node src/tests/balance.sim.js`: 14명 전원 × Normal/Captain 난이도 완주 완료.
- 단일 배포 HTML(`dist-standalone/bleach-soul-survivors.html`) 생성 및 ZIP 포함, `node --check` 문법 오류 0건.

## 9. 미완료 및 미검증 항목 (오프라인 샌드박스 환경 한계 투명 공개)
- **`npm ci` / `package-lock.json` 생성 / `vite build` / `npm run preview` 미실행**: 오프라인 샌드박스에서 npm 레지스트리 접근 및 외부 패키지 설치가 차단되어 있습니다. 로컬 PC에서 `npm install && npm run build`로 최종 Vite 프로덕션 빌드를 실행할 수 있습니다.
- **실제 브라우저(Playwright) 검증 및 캐릭터별 게임플레이 영상 녹화 미실행 (미검증)**: 헤드리스 브라우저가 설치되어 있지 않으므로 실제 브라우저 조작 캡처 및 캐릭터별 영상은 제작하지 않았으며, 가짜 합성 영상을 제작하지 않았습니다.
- **신규 10명 수작업 프레임별 PNG 시트 미제작**: 기존 고해상도 전신 PNG + 전용 `_bankai` PNG 위에 46키프레임 2D 관절 리깅(FK 무기·팔·검격 궤적)을 결합하는 방식(3-3 B안)으로 구현했습니다.
