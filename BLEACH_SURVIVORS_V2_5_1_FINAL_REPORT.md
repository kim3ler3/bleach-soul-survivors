# BLEACH: SOUL SURVIVORS v2.5.1-rc.1 — 최종 유지보수 마감 보고서

## 1. v2.5.1 수정 완료 내역 (PART 1)
- **사운드팩 누적 등록 (`src/soundpack.js`, `src/main.js`)**: `upsertSingleFile()`을 구현해 여러 캐릭터의 음성·BGM을 하나의 커스텀 사운드팩에 누적 관리합니다. 등록된 음원 목록 표시, 개별 미리듣기, 개별 삭제, JSON 내보내기/가져오기 및 IndexedDB 영구 저장을 지원합니다.
- **오디오 캐시 무효화 및 비동기 경합 방지 (`src/audio.js`)**: `cacheVersion` 카운터와 `invalidateCache(refreshBgm)`를 추가해 사운드팩 추가/삭제/전환 시 진행 중이던 이전 디코딩 작업이 새 팩 캐시를 덮어쓰지 못하도록 차단하고 재생 중인 BGM도 즉시 갱신합니다.
- **기타 마감 (`src/biomes.js`)**: 잔여 `'medium'` 문자열을 `'med'`로 완전 통일했습니다.
- **회귀 테스트 (27 / 27 통과)**: 기존 25개 + v2.5.1 사운드팩 누적·삭제·내보내기(`TEST 26`) 및 캐시 무효화·`biomes.js` 검증(`TEST 27`) 통과.

## 2. 외부 녹음 음원 교체용 매핑 표 (사용자 직접 교체 가능)
오프라인 환경 특성상 외부 CC0 Foley 라이브러리를 자동 다운로드할 수 없으므로, 아래 파일명으로 교체하거나 게임 내 커스텀 사운드팩으로 등록하면 즉시 반영됩니다:
- `sfx/sword_slash_1.ogg` ~ `sword_slash_3.ogg` (일반 검격 3종 변주)
- `sfx/heavy_cleave.ogg` (강공격/월아천충 참격)
- `sfx/metal_clash_1.ogg`, `metal_clash_2.ogg` (금속 충돌/패링)
- `sfx/heavy_hit_1.ogg`, `heavy_hit_2.ogg`, `sfx/crit_impact.ogg` (명중/치명타)
- `sfx/energy_explosion_1.ogg`, `energy_explosion_2.ogg` (폭발)
- `sfx/shunpo_dash.ogg`, `sfx/reiatsu_charge.ogg`, `sfx/ice_shatter.ogg`, `sfx/fire_burst_1.ogg`, `sfx/lightning_arc.ogg`, `sfx/shield_break.ogg`
- `bgm/bankai_{heroId}.ogg` 및 `voices/{heroId}/bankai_1.ogg`, `skill_1~6.ogg`, `evo_1~6.ogg`

> **릴리스 상태**: 오프라인 환경 제약으로 실제 브라우저 통합 QA 및 `npm run build`는 미실행이므로 `v2.5.1-rc.1 (RELEASE CANDIDATE)` 표기를 유지합니다. 신규 기능 개발은 본 버전으로 공식 종료하며, 후속 개발은 독립 프로젝트 `bleach-soul-awakening`에서 진행합니다.
