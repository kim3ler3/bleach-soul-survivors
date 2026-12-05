# BLEACH: SOUL SURVIVORS v2.7.5 — FINAL VERIFICATION REPORT

## 1. 실제 구현 완료 내역
1. **PROJECT 1 & 2 — 14명 × 16부위 상호배타 알파 마스크 분리 (224개 PNG) & 체커보드 검수 시트**
   - `public/assets/rig/<hero>/`에 14명 전원 × 16부위(`head`, `torso`(팔 겹침 인페인팅), `pelvis`, `arm_l_upper`, `arm_l_fore`, `hand_l`, `arm_r_upper`, `arm_r_fore`, `hand_r`, `leg_l_thigh`, `leg_l_calf`, `foot_l`, `leg_r_thigh`, `leg_r_calf`, `foot_r`, `weapon`) = **총 224개 실제 PNG**를 상호배타 Voronoi 알파 마스크 + 1.1px 페더링으로 재생성해 팔/몸통/골반 중복 오염을 해소했습니다.
   - 14명 전체 체커보드 레이어 검수 시트(`public/assets/rig/v275_layer_inspection_sheet.png`)를 생성해 ZIP에 포함했습니다.
2. **PROJECT 3 — `rig_manifest.json` 및 `src/data/rig_manifest.js` 실제 런타임 연결**
   - `sprites.js`가 `RIG_MANIFEST[hero.id]`에서 파츠 경로, 피벗, 부모 관절, 렌더링 순서, 무기 `gripAnchor`·`weaponScale`을 런타임에 직접 불러와 렌더링합니다(`TEST 67` 통과).
3. **PROJECT 4, 5, 6 — 독립 팔꿈치/손목/무릎/발목 렌더링 & Bankai 리깅 활성화**
   - 상완(어깨)·전완(팔꿈치)·손(손목)·허벅지(골반)·종아리(무릎)·발(발목)을 개별 각도로 독립 렌더링합니다(`TEST 68` 검증).
   - Bankai 상태에서도 리깅을 비활성화하지 않고 16부위 관절 리깅 + 무기 스케일 강화 + 뱌쿠야 원격 꽃잎 칼날/렌지 신축 사미환을 유지합니다(`TEST 69` 검증).
4. **PROJECT 8 & 10 — 기존 밸런스·사운드 보존, README 정합성 및 70/70 자동 테스트**
   - 12개 패시브, 84종 무기/진화, 기존 Bankai 공식(`10.5s + 보너스`), 기존 34종 Foley OGG 그대로 보존.
   - `README.md`의 14명 캐릭터 명단(슌스이·렌지 반영, 미존재 이름 제거)과 6개 모드 ID를 실제 코드와 100% 일치시켰습니다(`TEST 70`).
   - `node src/tests/regression.test.js`: **70 / 70 전부 통과**.
   - **밸런스 시뮬레이션 검토**: `balance.sim.js` 기준 우라하라(설치/결계형), 우류(단일 관통형), 렌지(중거리 채찍형)는 초반 단발 화력 특성상 자동 플레이 AI(회피 없는 직선 이동) 시뮬레이션에서 승률이 낮게 측정되나, v2.7.5 정책(밸런스 임의 변경 금지)에 따라 수치를 임의로 변경하지 않고 현황을 기록했습니다.

## 2. 미완료 및 미검증 항목 (오프라인 샌드박스 환경 한계 투명 공개)
- **`package-lock.json` 생성 / `npm ci` / `vite build` / `npm run preview` 미실행**: 오프라인 샌드박스에서 npm 레지스트리 접근 및 Vite 패키지 설치가 차단되어 있습니다.
- **실제 브라우저(Playwright) 14명 검증 · 모바일 화면 검증 · 캐릭터별 플레이 영상/녹화 미실행 (미검증)**: 헤드리스 브라우저가 설치되어 있지 않으므로 실브라우저 녹화 영상은 제출하지 않으며 가짜 합성 영상을 제작하지 않았습니다.
- **아티스트 수작업 14명 × 20개 세부 레이어(머리카락 앞/뒤·망토·소매 개별 복원)**: 자동 상호배타 알파 마스크 + 거리 변환 인페인팅 기반 16부위 분리로 구현했습니다.
