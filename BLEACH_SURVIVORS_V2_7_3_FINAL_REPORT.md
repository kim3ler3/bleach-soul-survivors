# BLEACH: SOUL SURVIVORS v2.7.3 — FINAL VERIFICATION REPORT

## 1. 실제 구현 완료 내역 (PROJECT 1 ~ 8)
1. **PROJECT 1 — 3레이어 실제 픽셀 분할 2D 리깅 렌더링 (`src/sprites.js`, `src/rig_animation.js`)**
   - 14명 캐릭터 원본 PNG(`public/assets/*_sprite.png`)의 실제 픽셀 알파 경계를 계측해 `HERO_SPRITE_ANCHORS`(`waistRatio`, `shoulderRatio`, `handNormX`, `handNormY`)를 구축했습니다.
   - `drawShinigami()`가 단일 정적 이미지 대신 **하체(다리·하카마) / 상체(몸통·머리) / 무기 팔 영역** 3개 레이어를 9-인자 `drawImage(sx, sy, sw, sh, ...)`로 독립 분할해 FK 관절 회전·보폭 전단·공격 돌진에 맞춰 실제 픽셀을 움직여 렌더링합니다. 중복으로 떠다니던 도형 막대검은 완전히 제거했습니다.
2. **PROJECT 2 — 실측 손-무기 앵커 연결**
   - 동일한 좌표를 복사 비교하던 가짜 검증을 대체해, 각 캐릭터 PNG에서 실측한 `handNormX/handNormY` 기반 `realHandAnchor` 좌표에 공격 궤적을 직접 정렬하고 `debugAnchors` 오버레이 옵션을 제공합니다.
3. **PROJECT 3 — 84종 무기 14개 `arcKind` 전부 개별 시각화**
   - `crescent`, `xSlash`, `wideArc`, `ringOrbit`, `petalWave`, `frostBurst`, `pillarDrop`, `chainBolt`, `sealCircle`, `sigilWave`, `mirrorWave`, `lanceRay`, `blitzTrail`, `crossMark` 14종 모두를 `drawArticulatedWeaponOverlay()`에 개별 구현하고, 84종 무기 전수 실행 테스트(`TEST 59`)로 14/14 렌더링을 확인했습니다.
4. **PROJECT 4 — 12개 패시브 완전 복원 및 수치 검증**
   - `keenEdge`, `reiatsuBarrier`, `spiritCycle`, `soulResonance` 4종을 포함한 v2.7.1 원본 12개 패시브와 84종 무기의 원본 진화 시너지를 100% 복원했습니다.
   - `TEST 58`에서 `getCritDmgMul()`, `getDefMul()`, 주기적 보호막 생성(`shieldTimer`), `getStatusMul()`, `addUltCharge()`의 실제 수치 계산을 검증했습니다.
5. **PROJECT 5 — 기존 Bankai 밸런스 공식 복원**
   - `ultTimer = 10.5 + (heroStars >= 4 ? 4 : 0) + ultDur * 0.5 + spiritCycle * 1.2` 공식을 복원하고 `ultCooldown` 강제 차단을 제거했으며, 뱌쿠야 만해의 화면 전체 꽃잎 출혈·슬로우 및 시해 복귀는 그대로 유지했습니다.
6. **PROJECT 6 — 신규 Foley 34종 실제 사운드 라우팅 개선**
   - 기존 34종 고유 OGG(중복 추가 없음)를 유지하면서, 일반 검술 캐릭터(`ichigo`, `rukia`, `renji`, `shunsui` 등) 명중 시 `foley_slash_01..06`을 주 음원으로 재생하고 `foley_metal_01..06`을 보조 충돌 레이어로 결합했습니다. 패링 시스템이 게임 내 존재하지 않으므로 패링 음원 재생 완료를 주장하지 않습니다.
7. **PROJECT 8 — 자동 테스트 61/61 통과 & 14명 밸런스 시뮬레이션**
   - `node src/tests/regression.test.js`: **61 / 61 전부 통과**.
   - `node src/tests/balance.sim.js`: 14명 전원 × Normal/Captain 완주.
   - 단독 실행 HTML(`dist-standalone/bleach-soul-survivors.html`) 생성 및 ZIP 포함, `node --check` 문법 오류 0건.

## 2. 미완료 및 미검증 항목 (오프라인 샌드박스 환경 한계 투명 공개)
- **`package-lock.json` 생성 / `npm ci` / `vite build` / `npm run preview` 미실행**: 오프라인 샌드박스 환경에서 npm 레지스트리 및 외부 패키지 설치가 차단되어 있습니다. 로컬 PC에서 `npm install && npm run build`를 실행하면 Vite 프로덕션 빌드를 생성할 수 있습니다.
- **실제 브라우저(Playwright) 14명 화면 캡처 및 플레이 영상 녹화 미실행 (미검증)**: 헤드리스 브라우저가 설치되어 있지 않아 실브라우저 캡처·영상·실브라우저 오디오 재생 확인은 미검증 상태입니다.
- **신규 10명 수작업 프레임별 PNG 시트 미제작**: 원본 고해상도 PNG의 3레이어 픽셀 분할 리깅 방식으로 구현했습니다.
