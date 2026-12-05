# BLEACH: SOUL SURVIVORS v2.7.6

블리치(BLEACH) IP 감성의 순수 **아레나 생존형 서바이버(Arena Survival Survivor)** 웹 게임입니다.

## 핵심 콘텐츠 사양 (실제 게임 데이터 기준)
- **플레이어블 캐릭터 14명**: 쿠로사키 이치고, 쿠치키 뱌쿠야, 히츠가야 토시로, 야마모토 겐류사이, 자라키 켄파치, 아이젠 소스케, 우라하라 키스케, 쿠치키 루키아, 시호인 요루이치, 우르키오라 시퍼, 이시다 우류, 쿄라쿠 슌스이, 그림죠 재거잭, 아바라이 렌지
- **전용 무기 84종 + 진화 무기 84종**, **핵심 패시브 12종**, **보스 18종**
- **전장 6종 (순차 해금)**: 카라쿠라 마을 → 웨코문드 → 소울 소사이어티 → 라스 노체스 → 무간 → 영왕궁
- **게임 모드 6종**: 스토리 5분(`story`), ∞ 무한 전장(`endless`), 보스 러시(`bossRush`), 일일 시드(`dailySeed`), 무강화 시련(`noUpgrade`), ∞ 무한 심연(`abyss`)
- **난이도 9단계**: 일반 사신(`normal`) ~ ∞ 무한 심연(`abyss`)
- **14명 16부위 2D 스켈레탈 리깅 (224개 분리 PNG + 런타임 `rig_manifest`)**: 상완/전완/손·허벅지/종아리/발·독립 무기 관절별 회전 렌더링, Bankai 상태 리깅 지원
- **사운드 리소스 224종**: 풀길이 BGM 16곡, 44.1kHz DSP Foley 효과음 76종(신규 34종 포함), 일본어 음성 132종

## 로컬 실행 및 테스트
```bash
npm install
npm test         # 자동 회귀·통합 테스트 72종 실행
npm run sim      # 14명 x Normal/Captain 밸런스 시뮬레이션
npm run dev      # 로컬 개발 서버
npm run build    # 프로덕션 빌드 (dist/)
```
- ZIP 내부 `dist-standalone/bleach-soul-survivors.html`에는 스프라이트·16부위 리깅 파츠·핵심 오디오가 WebP/OGG Data URI로 내장되어 있습니다. 전체 224종 오디오 및 풀 해상도 에셋으로 배포하려면 `npm install && npm run build` 결과물(`dist/`)을 사용하세요.
