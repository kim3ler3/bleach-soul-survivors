# BLEACH: SOUL SURVIVORS v2.7.6 — FINAL VERIFICATION REPORT

## 1. 실제 구현 및 검수 완료 내역
1. **PROJECT 1 — 기존 224개 리깅 PNG 전수 알파 감사 (`public/assets/rig/rig_audit_report.json`)**
   - 224장 전체의 알파 채널을 픽셀 단위로 검사해 빈 PNG 6개(`ichigo/hand_l.png`, `grimmjow/foot_l.png`, `toshiro/foot_l.png`, `urahara/hand_r.png`, `yoruichi/foot_l.png`, `yoruichi/foot_r.png`)를 정직하게 검출·기록하고, 요루이치를 명시적 `unarmed`로 분류했습니다.
   - 자동 분할된 Voronoi 파츠는 실게임 렌더링 품질 기준을 통과하지 못하므로 `skeletalRigEligible: false`로 명시했습니다.
2. **PROJECT 2 & 3 — 최우선 3인(이치고·뱌쿠야·켄파치) + 토시로·야마모토 = 5인 실제 프레임별 스프라이트 완성**
   - **켄파치 전용 4프레임(`kenpachi_f0..f3.png`) 신규 생성 및 시각 검수 완료**: 앞발 뻗기 달리기(`f0`), 무릎 높이 든 교차 달리기(`f1`), 양손 대검 내려베기 준비(`f2`), 황금 참격 중량형 베기(`f3`).
   - 이치고·뱌쿠야·켄파치·토시로·야마모토 5인은 `renderMode: 'frame_by_frame'`로 실제 자세가 달라지는 `f0 → f1`(달리기), `f2 → f3`(공격 준비→베기), `_bankai`(전용 만해 전신) 프레임을 재생합니다.
   - 나머지 9인은 완성 일러스트 훼손 없이 `renderMode: 'intact_sprite_hybrid'`(온전한 전신 PNG + 전용 `_bankai` PNG + 캐릭터별 측정 관절 길이 `HERO_BONE_LENGTHS` 기반 모션 + 14종 `arcKind` 궤적)로 렌더링합니다.
3. **PROJECT 4, 5, 8 — 허위 텔레메트리 제거 & 72/72 정직한 자동 테스트**
   - `src/sprites.js`의 `if (false && ...)` 죽은 코드를 완전히 삭제하고 `rigManifestUsed`가 실제로 리깅을 그리지 않을 때 `false`를 반환하도록 수정했습니다(`TEST 68`).
   - `HERO_BONE_LENGTHS`로 공통 `11/11/12/12` 상수를 14명 체격별 실측 길이로 교체했습니다(`TEST 70`).
   - 14명 전원 Bankai 상태에서 전용 `_bankai` PNG가 렌더링되는지 검증(`TEST 71`)하고, 5인 `f0..f3 + _bankai`의 실제 파일 존재 및 고유 SHA-256을 검증(`TEST 69`)했습니다.
   - `node src/tests/regression.test.js`: **72 / 72 전부 통과**.

## 2. 미완료 및 미검증 항목 (오프라인 샌드박스 환경 한계 투명 공개)
- **나머지 9명(`aizen`, `urahara`, `rukia`, `yoruichi`, `ulquiorra`, `uryu`, `shunsui`, `grimmjow`, `renji`)의 개별 `f0..f3` 프레임 시트 미제작**: 우선 목표 3인(이치고·뱌쿠야·켄파치) + 토시로·야마모토 5인의 프레임별 스프라이트를 완성했으며, 나머지 9명은 `intact_sprite_hybrid` 방식으로 안전하게 동작합니다.
- **`package-lock.json` 생성 / `npm ci` / `vite build` / `npm run preview` 미실행**: 오프라인 샌드박스에서 npm 레지스트리 및 Vite 설치가 차단되어 있습니다.
- **실제 브라우저(Playwright) 화면 녹화 및 캡처 미실행 (미검증)**: 헤드리스 브라우저 미설치로 실브라우저 영상은 제출하지 않으며 가짜 영상을 제작하지 않았습니다.
