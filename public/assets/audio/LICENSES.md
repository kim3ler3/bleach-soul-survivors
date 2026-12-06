# Audio Asset Licenses & Provenance — BLEACH: SOUL SURVIVORS v2.4 DEFINITIVE EDITION

모든 내장 오디오 파일(총 190개 OGG)은 저작권 침해(원본 애니메이션 OST 무단 추출, 성우 음성 무단 복제) 없이 본 프로젝트 전용으로 독자 제작 및 생성된 에셋입니다.

## 1. Background Music (16 OGG tracks — `bgm/`)
- **Source**: Google Lyria 독자 제작 인스트루멘탈 원곡 6곡(`sunlight_on_the_shrine`, `talon_of_the_sky_tyrant`, `crimson_sand_ritual`, `liturgy_of_the_iron_gate`, `petals_upon_the_blade`, `steel_against_divinity`)에서 추출·라우드시티 정규화(-15 LUFS).
- **Length**: 14개 루프 트랙 전원 **85~165초 풀랭스** (`lobby` 150s, `select` 90s, `upgrade` 85s, `palace` 110s, `karakura` 155s, `soul_society` 165s, `hueco_mundo` 165s, `las_noches` 110s, `muken` 120s, `boss_normal` 155s, `boss_espada` 120s, `boss_final` 165s, `abyss` 110s, `bankai` 120s) + 승리/패배 팡파레 2종.
- **Custom Soundpack**: 사용자가 적법하게 보유한 개인 OST는 설정의 로컬 IndexedDB 커스텀 사운드팩(`bankai_{heroId}` 포함)으로 기기에만 저장·적용 가능합니다.

## 2. Combat & Cinematic Foley SFX (42 OGG files — `sfx/`)
- **Source**: Python DSP(`numpy`/`scipy`) 물리 모델링·필터드 노이즈·모달 금속 공명·서브베이스 임팩트·콘서트홀 컨볼루션 리버브 IR(`fftconvolve`) 기반 독자 제작.
- **v2.3~v2.4 신규/리마스터**: 천본앵경엄 전용 3종(`katana_sink_water`, `giant_blade_rise`, `sakura_metallic_storm`) 추가 및 핵심 전투 효과음 12종(`sword_slash_1~3`, `heavy_cleave`, `metal_clash_1~2`, `heavy_hit_1~2`, `crit_impact`, `energy_explosion_1~2`, `fire_burst_1`) 컨볼루션 홀 리버브 리마스터링 완료 (`createOscillator` 0건).

## 3. Character & Boss Voices (132 OGG clips mapped to 342 events — `voices/`)
- **Source**: Gemini Text-to-Speech(`ja-JP`) 기반 독자 비복제 일본어 전투 대사(14캐릭터 × 9종 = 126클립 + 보스 6클립). 특정 성우의 목소리를 복제하지 않습니다.

## v2.7.2 Original 44.1kHz Stereo DSP Foley Pack (34 Files)
- **Files**: `foley_slash_01..06.ogg`, `foley_metal_01..06.ogg`, `foley_heavy_01..04.ogg`, `foley_parry_01..04.ogg`, `foley_energy_01..05.ogg`, `foley_ice_01..03.ogg`, `foley_fire_01..03.ogg`, `foley_lightning_01..03.ogg`
- **Source**: 100% original procedural physical-modeling DSP synthesis (NumPy/SciPy modal resonators, filtered transients, sub-bass punch, Schroeder reverb, libvorbis 44.1kHz stereo). Zero copyrighted anime audio or renamed copies.
- **License**: Original project assets (CC0 / MIT compatible).

## v2.8.0 TRUE BANKAI — 15 Ultimate SFX + 14 Hero Bankai BGM Cues (29 Files)
- **SFX (15 files)**: `ult_ichigo_getsuga.ogg`, `ult_toshiro_dragon.ogg`, `ult_toshiro_icegrow.ogg`, `ult_toshiro_shatter.ogg`, `ult_yamamoto_heat.ogg`, `ult_kenpachi_slam.ogg`, `ult_rukia_silence.ogg`, `ult_shunsui_koto.ogg`, `ult_urahara_stitch.ogg`, `ult_aizen_mirror.ogg`, `ult_yoruichi_thunder.ogg`, `ult_ulquiorra_lanza.ogg`, `ult_uryu_reishi.ogg`, `ult_grimmjow_roar.ogg`, `ult_renji_zabimaru.ogg`
- **BGM (14 files)**: `bankai_<heroId>.ogg` for all 14 playable characters (distinct BPM, scale, bass, and lead motifs; 16s seamless stereo OGG loops).
- **Source**: 100% original procedural DSP synthesis via `build_v28_ultimate_audio.py` (NumPy + FFmpeg libvorbis 44.1kHz stereo). Zero copyrighted anime OST or voice clips.
- **License**: Original project assets (CC0 / MIT compatible).
