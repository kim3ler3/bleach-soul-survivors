# BLEACH: SOUL SURVIVORS v2.7.2

블리치(BLEACH) IP 감성의 순수 **아레나 생존형 서바이버(Arena Survival Survivor)** 웹 게임입니다.
(로그라이크 던전 탐험이 아닌 대규모 웨이브 생존 · 자동 공격 · 무기 진화 · 만해 시네마틱 액션 구조)

## 핵심 콘텐츠 사양 (v2.7.2)
- **플레이어블 캐릭터 14명**: 쿠로사키 이치고, 쿠치키 루키아, 쿠치키 뱌쿠야, 이시다 우류, 자라키 켄파치, 히츠가야 토시로, 우르키오라 시퍼, 그림죠 재거잭, 야마모토 겐류사이, 아이젠 소스케, 우라하라 키스케, 시호인 요루이치, 쿠로사키 잇신, 유하바하
- **전용 무기 84종 + 진화 무기 84종**: 각 캐릭터별 6종의 고유 무기와 패시브 조합 진화 시스템
- **보스 18종**: 각 전장 및 웨이브별 전용 보스 스프라이트와 고유 패턴
- **전장 6종 (순차 해금)**: 카라쿠라 마을 → 웨코문드 → 정령정 → 라스 노체스 → 무간 → 영왕궁 (전장별 고유 기믹 5종 포함)
- **게임 모드 6종**: 스토리, 무한(Endless), 보스 러시, 타임 어택, 심연(Abyss), 챌린지
- **난이도 9단계**: 일반 ~ 영왕급까지 순차 해금
- **만해/해방 시네마틱 & WebGL2 GPU 파티클**: 14명 전원 고유 만해 연출, 5단계 뱌쿠야 천본앵경엄, 그래픽 품질 5단계(`auto/low/med/high/ultra`)
- **사운드 리소스 224종 (신규 44.1kHz DSP Foley 34종 포함) + 커스텀 사운드팩**: 풀길이 BGM 16곡, DSP Foley 효과음 42종, 일본어 음성 132종, IndexedDB 누적 사운드팩 관리자

## v2.7.2 주요 개선 사항
1. **초보자 로비 잠금 & 간편 화면 완성**: 미해금 전장·모드·난이도에 실제 `🔒` 잠금 표시·비활성 스타일·해금 조건 안내 적용, 신규 계정 기본 고급 도크 접힘 드로어 제공, 기존 세이브(`legacyAccess`) 진행도 배너 모순 해소
2. **튜토리얼 3단계 실제 연결 & 재시작 안전성**: `updatePickups()` 영혼석 획득 시 `tutorial.onGemCollected()` 직접 호출, `replay()`가 `account.legacyAccess`를 덮어쓰지 않도록 `forceReplay` 분리
3. **14명 캐릭터 상태 기반 애니메이션 연결**: `game.js`의 `animState`/`animTimer`/`attackStyle`/`dashTime`을 `drawShinigami()`로 전달해 14명 전원 대기·이동·순보·공격·강공격·만해·피격 연출 및 공격 스타일 오버레이 렌더링
4. **방향성 초승달 슬래시 렌더러 추가**: `src/fx.js`의 `drawFx()`에 `slash` 타입 전용 렌더링 분기 구현
5. **정령정 벚꽃 돌풍(`sakuraGust`) 순풍 가속 구현**: 바람 방향으로 이동 시 실제 `+30%` 이동 가속 적용

## 로컬 실행 및 빌드
```bash
npm install
npm run dev      # 로컬 개발 서버 실행
npm run build    # 프로덕션 빌드 (dist/)
node src/tests/regression.test.js   # 자동 회귀·통합 테스트 52종 실행
```

## 친구에게 공유하는 방법
1. **단일 HTML 파일 전송**: 포함된 `dist-standalone/bleach-soul-survivors.html` 파일(ZIP 내 포함)을 메신저/이메일/구글 드라이브로 보내면 친구가 브라우저로 열기만 해도 바로 플레이할 수 있습니다.
2. **GitHub Pages 무료 링크 배포**: 이 프로젝트 저장소를 GitHub에 올린 뒤 `Settings → Pages → Source: GitHub Actions`를 활성화하면 친구들에게 공유할 수 있는 영구 웹 링크가 생성됩니다.
3. **Netlify Drop 드래그 배포**: `dist/` 폴더(또는 단일 HTML이 들어있는 폴더)를 [Netlify Drop](https://app.netlify.com/drop)에 드래그하면 30초 만에 공유 URL이 만들어집니다.
