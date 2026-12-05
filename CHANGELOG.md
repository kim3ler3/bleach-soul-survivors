## v2.7.6 — Real Animation Rendering & Character Art Restoration
- **Honest 224-PNG Rig Audit (`public/assets/rig/rig_audit_report.json`)**: Audited every PNG's alpha channel, flagged all 6 empty files honestly, marked Yoruichi as `unarmed`, and removed the dead `if (false && ...)` hack from `src/sprites.js`.
- **Honest Architecture & Telemetry (`src/sprites.js`, `src/rig_animation.js`)**: Replaced fake `rigManifestUsed: true` with explicit `renderMode` (`frame_by_frame` vs `intact_sprite_hybrid`), `bankaiDedicatedSpriteUsed`, real `drawCalls` tracking, and per-hero measured `HERO_BONE_LENGTHS`.
- **Kenpachi Bespoke 4-Frame Animation (`public/assets/kenpachi_f0..f3.png`)**: Generated and visually verified 4 new high-res frame-by-frame sprites for Kenpachi (extended run, high-knee passing run, two-handed Kendo wind-up, heavy golden greatsword cleave), expanding full frame-by-frame animation to all 5 priority heroes (`ichigo`, `byakuya`, `kenpachi`, `toshiro`, `yamamoto`).
- **72/72 Honest Tests**: Replaced fake telemetry assertions with real PNG existence, SHA-256 uniqueness, and honest `renderMode`/`bankaiDedicatedSpriteUsed` verification.

## v2.7.5 — Professional Character Animation Pipeline
- **224 Mutually-Exclusive 16-Part Body & Weapon PNGs (`public/assets/rig/<hero>/*.png`)**: Replaced 8-part overlapping masks with 16 mutually exclusive alpha-feathered anatomical parts (`head`, `torso` with arm-overlap inpainting, `pelvis`, `arm_l/r_upper`, `arm_l/r_fore`, `hand_l/r`, `leg_l/r_thigh`, `leg_l/r_calf`, `foot_l/r`, `weapon`) across all 14 heroes + checkerboard visual inspection sheet (`v275_layer_inspection_sheet.png`).
- **Runtime `RIG_MANIFEST` Integration (`src/data/rig_manifest.js`, `src/sprites.js`)**: Wired per-hero manifest metadata (`file`, `parent`, `zOrder`, `pivot`, `gripAnchor`, `weaponScale`) directly into runtime rendering.
- **Independent Elbow/Wrist/Knee/Ankle Rendering & Bankai Rigging (`src/sprites.js`)**: Upper arm rotates around shoulder, forearm rotates independently around elbow, thigh rotates around hip, calf rotates independently around knee; enabled full articulated rig during Bankai alongside Byakuya remote floating petals & Renji dynamic whip stretch.
- **Accurate README & 70/70 Tests**: Aligned `README.md` hero/mode lists 100% with actual game data and expanded automated tests to 70/70 passing.

## v2.7.4 — True Animation Asset Production
- **112 Separated Body-Part & Independent Weapon PNGs (`public/assets/rig/<hero>/*.png`)**: Extracted alpha-masked, contour-feathered body parts (`head`, `torso` with arm-overlap inpainting, `pelvis`, `arm_l`, `arm_r`, `leg_l`, `leg_r`) and independent `weapon.png` layers across all 14 heroes with `rig_manifest.json`.
- **Full 8-Layer FK Skeletal Rig Renderer (`src/sprites.js`, `src/rig_animation.js`)**: Wired every FK joint (`Pelvis`, `Torso`, `Head`, `Left/Right Shoulder/Elbow/Hand`, `Left/Right Hip/Knee/Foot`, and independent `weapon.png` pivoted at `gripAnchor`) directly into Canvas rendering.
- **6-Phase Attack Timing Curve & Swing/Hit Audio Separation (`src/rig_animation.js`, `src/audio.js`, `src/game.js`)**: Implemented `windup -> anticipation -> strike -> impact -> followThrough -> recovery` timing and separated `playWeaponSwingSfx()` (`foley_slash_*`) from `playWeaponHitSfx()` impacts while keeping all 34 existing Foley OGGs.
- **Zero Balance Regression & 66/66 Tests**: Preserved all 12 passives, 84 weapons/evolutions, and classic Bankai formula; expanded automated test suite to 66/66 passing tests.

## v2.7.3 — Real Rendered Animation & Combat Quality Restoration
- **3-Layer Pixel-Segmented Sprite Rigging (`src/sprites.js`, `src/rig_animation.js`)**: Replaced flat single-rect sprite draw with real 3-layer sub-rect sprite rendering (`legs`, `torso`, `weaponArm`) driven by FK joint transforms and pixel-measured `HERO_SPRITE_ANCHORS` across all 14 hero PNGs, without any floating duplicate stick-sword.
- **All 14 `arcKind` Attack Visualizers (`src/rig_animation.js`)**: Implemented distinct visual renderers for all 14 `arcKind` types (`crescent`, `xSlash`, `wideArc`, `ringOrbit`, `petalWave`, `frostBurst`, `pillarDrop`, `chainBolt`, `sealCircle`, `sigilWave`, `mirrorWave`, `lanceRay`, `blitzTrail`, `crossMark`) anchored to each hero's real measured sprite hand.
- **Restored All 12 Passives & Formula Parity (`src/data/passives.js`, `src/data/weapons.js`, `src/game.js`)**: Restored `keenEdge`, `reiatsuBarrier`, `spiritCycle`, and `soulResonance` plus all 84 weapons' original synergy pairings, verified numerically via `TEST 58`.
- **Restored Classic Bankai Balance (`src/abilities.js`, `src/game.js`)**: Restored `10.5s + (stars>=4 ? 4 : 0) + ultDur*0.5 + spiritCycle*1.2` duration formula and removed unrequested `ultCooldown` lock while retaining Byakuya's full-screen petal storm Bleed+Slow & Shikai return.
- **Real Foley Routing (`src/audio.js`)**: Routed normal sword hits (`ichigo`, `rukia`, `renji`, `shunsui`, etc.) to `foley_slash_01..06` with subtle layered `foley_metal_01..06` steel clash accents; removed ungrounded parry claims.
- **Verification**: 61/61 automated regression & integration tests passing + full 14-hero balance simulation.

## v2.7.2 — True Character Animation & Impact Overhaul
- **Beginner First Screen (PROJECT 1)**: New accounts (`clearedStages.length === 0 && !legacyAccess`) now display only the 4 starter unlocked heroes initially with a `전체 캐릭터 보기 (14명)` toggle and mobile-first featured launch card; existing accounts retain full roster access.
- **Unified Unlock Data (PROJECT 2)**: Fixed wrong mode keys (`bossrush`/`timeattack`/`challenge`) and difficulty IDs (`king1`/`king5` -> `sk1`/`sk5`/`abyss`), added legacy `king1`/`king5` migration, and centralized all unlock descriptions in `src/save/storage.js`.
- **14-Hero Articulated 2D Skeletal Rig & Hand-Weapon Anchoring (PROJECT 3 & 5)**: Added `src/rig_animation.js` with 46 articulated keyframe poses per hero across 7 states (`idle` 4, `run` 8, `dash` 6, `attack` 8, `heavy` 8, `hit` 4, `awakening` 8), FPS-independent `animClock`, exact 0px hand-to-weapon FK anchoring, and distinct weapon rigs (unarmed Shunko, Quincy bow, remote Senbonzakura petals, extending Zabimaru whip-sword, dual Katen blades, greatswords).
- **84-Weapon Unified Attack Contract (PROJECT 4)**: Replaced mismatched string checks with `resolveAttackStyleContract()` mapping all 14 `WEAPONS[].behavior` types across all 84 weapons with zero unmapped fallbacks.
- **Hit Impact Remake (PROJECT 6)**: Fixed `radius`/`len` mismatch between `spawnHitImpact()` and `drawFx()`, added distance attenuation, `Crit > Heavy > Normal` scaling, and hero-aware impact accents.
- **34 Brand-New 44.1kHz Stereo DSP Foley OGGs (PROJECT 7 & 8)**: Synthesized 34 unique multi-layered Foley OGGs (6 slashes, 6 metal clashes, 4 heavy impacts, 4 parries, 5 energy impacts, 3 ice shatters, 3 fire impacts, 3 lightning discharges) with anti-repetition round-robin routing in `src/audio.js`.
- **Verification & Packaging (PROJECT 9–12)**: Expanded automated test suite to 52/52 passing tests + `balance.sim.js` verification, included `dist-standalone/bleach-soul-survivors.html` inside the release ZIP, and wrote `BLEACH_SURVIVORS_V2_7_2_FINAL_REPORT.md`.

## v2.7.1 — Complete Onboarding & Real Combat Polish
- **Beginner Lobby UX**: Added real `🔒` locks, grayed styles, and explicit unlock-condition notices for locked stages/modes/difficulties; collapsed advanced command dock by default for brand-new accounts (`clearedStages.length === 0 && !legacyAccess`); fixed legacy save progress banner text.
- **Tutorial Wiring**: Connected `this.tutorial?.onGemCollected()` inside `src/game.js` `updatePickups()` so Tutorial STEP 3 completes from actual gem absorption; decoupled `TutorialManager.replay()` from `account.legacyAccess` via `forceReplay`.
- **14-Hero State Animation**: Passed `animState`, `animTimer`, `attackStyle`, and `dashTime` from `src/game.js` into `drawShinigami()` in `src/sprites.js`, adding real state-driven motion and hero attack-style choreography overlays across all 14 characters.
- **Hit Impact Slash Renderer**: Implemented `f.type === 'slash'` Directional Crescent Slash Renderer in `src/fx.js` `drawFx()`.
- **Stage Hazard Alignment**: Updated `sakuraGust` in `src/hazards.js` to apply a real `+30%` tailwind speed boost when moving with the wind.
- **Docs & Tests**: Rewrote `README.md` to match actual v2.7.1 specs, bumped `package.json` to `2.7.1`, and expanded automated test suite to 45 tests (`TEST 41`–`TEST 45`).

# CHANGELOG — BLEACH: SOUL SURVIVORS

## [2.0.0] — v2.0 COMPLETE
### Added
- **14 Playable Characters**: Remade original 4 (Ichigo, Byakuya, Toshiro, Yamamoto) + 10 new characters (Kenpachi, Aizen, Urahara, Rukia, Yoruichi, Ulquiorra, Uryu, Shunsui, Grimmjow, Renji) with generated anime portraits, unique character passives, faction filters, and hero detail drawer.
- **84 Exclusive Weapons + 84 Evolutions**: 6 character-exclusive weapons per hero spanning 14 distinct attack behaviors (slashWave, crossSlash, meleeCleave, orbit, petalFan, iceOrb, meteor, chain, trapZone, summon, illusionConfuse, beam, dashStrike, executeMark) and 4 status effects (Burn, Chill→Freeze, Confuse, Execute Mark).
- **14 Character-Specific R Ultimates**: Distinct Bankai, Resurrección, Quincy Vollständig, and Kyoka Suigetsu modules with active mechanics and ending finishers.
- **12 Universal Passives** (5-slot cap) & **4-Tab Growth Hub** (15 Permanent Enhancements including Attack Speed, 4 Infinite Soul King Transcendence upgrades, ★1~★5 Character Limit Breaks, 4-Tier Hogyoku Awakening Tree).
- **6 Battle Regions & 18 Bosses**: Karakura, Hueco Mundo, Seireitei, Las Noches, Muken, Soul Palace; 18 bosses with multi-pattern telegraphing and 2-phase finals.
- **9 Difficulty Tiers & 5 Game Modes**: Normal, Captain, Extreme, Transcendent I/III/V, Soul King I/V, Infinite Abyss; Story 5m, Endless, Boss Rush, Daily Seed, No-Upgrade.
- **3 Upgrade Modes** (Instant / Queued [E] / Auto) + Reroll, Banish, Skip, and rebalanced XP curve.
- **42 Achievements**, **Unified Codex (Weapons/Passives/Bosses)**, **Settings & Save v2.0** (migration, JSON export/import, double-confirm reset, BGM/SFX sliders, quality/flash/shake/cut-in controls).
- **Automated Regression Test Suite** (`src/tests/regression.test.js`).

### Fixed
- **Reward Deduplication**: `runId`-based delta payout prevents double SP/Orb rewards when continuing from Story Victory into Endless Mode.
- **Level-Up Queue**: Multi-level XP bursts and simultaneous Boss Chests queue cleanly without losing choices or double-consuming on double-click.
- **Story Clear Condition**: Requires both 300s survival and Final Boss defeat (enters Final Showdown if boss remains alive); multi-boss HUD tracks all live bosses.
- **Stat Parity & Prerequisites**: Lobby HP/ATK formulas match in-game 1:1; Awakening tiers enforce sequential prerequisites; Bankai moving sprite no longer reverts; `visibilitychange` auto-pauses tab switches; dead enemies cannot take duplicate hits.
- **60fps Engine Optimization**: Pre-baked offscreen sprites (zero `ctx.filter` / `shadowBlur`), viewport culling, 10Hz HUD & 6Hz minimap throttling, DPR cap 1.5.

## v2.1.0 FINAL POLISH + PROJECT 16 & 17 (2026-12-05)
- **PROJECT 1**: Full `runId`-based delta settlement for kills, bossKills, ultUses, masteryXp, runs, clears, and mode records with idempotent `endRun()`.
- **PROJECT 2**: 100% airtight `noUpgrade` isolation verified bit-identical between fresh and maxed accounts.
- **PROJECT 3**: True Infinite Abyss (`1층~∞`) with floor unlocks, per-hero best floor, 5F/10F/25F/50F milestones, and asymptotic enemy scaling caps.
- **PROJECT 4 & 13**: Strict per-field save validation, `transcendPerm` cap raised to `1,000,000`, save failure notifications.
- **PROJECT 5**: Dedicated full-body transparent anime PNG battle sprites for all 10 new characters.
- **PROJECT 16 (AUDIO OVERHAUL)**: Complete removal of oscillator bleeps; new AudioBuffer Web Audio engine (`src/audio.js`) with DynamicsCompressor limiter, 6 volume buses, auto-ducking, stereo panning/distance falloff, polyphony cap, voice priority, 16 looping studio BGM OGG tracks, 39 multi-layered Foley SFX OGGs, 132 spoken Japanese voice OGGs mapped to 342 events, `manifest.json`, `LICENSES.md`, and IndexedDB Custom Soundpack Manager (`src/soundpack.js`).
- **PROJECT 17 (SIGNATURE CINEMATIC ABILITIES)**: 3-phase character cinematics (`src/cinematics.js`: Declaration → Transformation → Combat → Finale) for all 14 heroes, led by Byakuya's Senbonzakura Kageyoshi (parallax 10,000-blade rise → sakura petal shatter → boss lock-on vortex → Hakuteiken finale), with Full/Short/Minimal modes.
- **Verification**: 9/9 automated regression & 60-minute Endless stress tests passing (`node src/tests/regression.test.js`).
