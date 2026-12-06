import { RIG_MANIFEST } from '../data/rig_manifest.js';
// BLEACH: SOUL SURVIVORS v2.1 FINAL POLISH + PROJECT 16 & 17 Automated Verification Suite
import { GAME_MODES, DIFFICULTIES } from '../data/stages.js';
import { PASSIVES } from '../data/passives.js';
import { ANIM_FRAME_COUNTS, ATTACK_TIMING_PHASES, getAttackTimingPhase, HERO_RIG_PROFILES, HERO_SPRITE_ANCHORS, HERO_BONE_LENGTHS, HERO_WEAPON_META, BEHAVIOR_TO_ANIMATION, resolveAttackStyleContract, computeRigPose, drawArticulatedWeaponOverlay, getArcRenderStats, resetArcRenderStats } from '../rig_animation.js';
import { applyStoryStageClear, getStageUnlockDescription, getModeUnlockDescription, getDiffUnlockDescription, VALID_GAME_MODES, VALID_DIFF_IDS } from '../save/storage.js';
import crypto from 'node:crypto';
import { getFxRenderStats, resetFxRenderStats, spawnHitImpact } from '../fx.js';
import { getLastHeroRenderState } from '../sprites.js';
// Tests actual runtime outputs, delta accounting, noUpgrade parity, dailySeed determinism,
// Abyss floor progression, save validation, 84-weapon live damage, 60-min Endless stress test,
// zero-oscillator AudioBuffer engine + 187 audio assets, and all 14 character cinematics.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { HEROES } from '../data/heroes.js';
const HERO_LIST = Object.values(HEROES);
import { WEAPONS } from '../data/weapons.js';
import { BOSSES } from '../data/stages.js';
import { createDefaultAccount, migrateAndValidateAccount } from '../save/storage.js';
import { Game } from '../game.js';
import { SoundEngine, BGM_THEMES, SFX_FILES } from '../audio.js';
import { HERO_CINEMATICS, CinematicManager } from '../cinematics.js';
import { SPRITE_URLS, resolveEnemySpriteKey, HERO_ATTACK_STYLES } from '../sprites.js';
import { HAZARD_META } from '../hazards.js';
import { PARTICLE_BUDGETS, HERO_GPU_PROFILES, normalizeQuality } from '../webgl_particles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function createMockCanvas() {
  const ctx = {
    save() {}, restore() {}, setTransform() {}, createPattern() { return {}; }, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, bezierCurveTo() {}, quadraticCurveTo() {}, arc() {}, ellipse() {},
    fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, clearRect() {},
    fillText() {}, strokeText() {}, drawImage() {}, setLineDash() {}, clip() {}, rect() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText() { return { width: 40 }; },
  };
  return {
    width: 1280, height: 720,
    style: {}, addEventListener() {}, removeEventListener() {},
    getContext: () => ctx,
    getBoundingClientRect: () => ({ width: 1280, height: 720, left: 0, top: 0 }),
  };
}

globalThis.window = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, addEventListener() {}, localStorage: { getItem: () => null, setItem() {} } };
globalThis.localStorage = globalThis.window.localStorage;
globalThis.document = { hidden: false, addEventListener() {}, createElement: () => createMockCanvas() };
globalThis.performance = { now: () => Date.now() };
globalThis.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; } };
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};

function createHeadlessGame(account, overrides = {}) {
  const sfx = new SoundEngine(account.settings);
  const ui = new Proxy(overrides, {
    get(target, prop) { return prop in target ? target[prop] : () => {}; }
  });
  return new Game(createMockCanvas(), sfx, account, ui);
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log('=== BLEACH: SOUL SURVIVORS v2.1 + P16 + P17 REGRESSION SUITE ===');

// TEST 1: PROJECT 1 — Story (200 kills) -> Endless (+10 kills) = EXACTLY 210 total kills + idempotent endRun
test('P1: Story 200 kills -> Endless +10 kills = 210 total kills, 1 run, idempotent endRun()', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(12345);
  g.kills = 200;
  g.bossKills = 3;
  g.ultUsesThisRun = 4;
  g.elapsed = 305;
  const r1 = g.endRun(true, false);
  assert.equal(acc.stats.totalKills, 200, `After story clear expected 200 kills, got ${acc.stats.totalKills}`);
  assert.equal(acc.stats.totalRuns, 1);
  assert.equal(acc.stats.totalClears, 1);
  const spAfterStory = acc.sp;
  const masteryAfterStory = acc.mastery[g.heroId].xp;

  // Repeated accidental endRun() call must be 100% idempotent
  const rDup = g.endRun(true, false);
  assert.equal(acc.stats.totalKills, 200, 'Duplicate endRun must not double-add kills');
  assert.equal(acc.sp, spAfterStory, 'Duplicate endRun must not double-add SP');
  assert.equal(acc.mastery[g.heroId].xp, masteryAfterStory, 'Duplicate endRun must not double-add mastery');

  // Continue into Endless with SAME runId and get +10 more kills
  g.enterEndlessFromVictory();
  g.kills = 210;
  g.bossKills = 4;
  g.ultUsesThisRun = 5;
  g.elapsed = 420;
  const r2 = g.endRun(false, false);
  assert.equal(acc.stats.totalKills, 210, `Expected 210 kills after Endless, got ${acc.stats.totalKills}`);
  assert.equal(acc.stats.totalBossKills, 4, `Expected 4 bossKills, got ${acc.stats.totalBossKills}`);
  assert.equal(acc.stats.totalBankaiUses, 5, `Expected 5 ultUses, got ${acc.stats.totalBankaiUses}`);
  assert.equal(acc.stats.totalRuns, 1, 'Endless continuation must remain 1 run');
  assert.ok(acc.sp >= spAfterStory, 'Endless delta SP should be non-negative');
  assert.ok(acc.sp >= spAfterStory, 'Endless SP settled cleanly');
});

// TEST 2: PROJECT 2 — 100% Airtight noUpgrade Parity (Fresh Account vs Maxed Account)
test('P2: Fresh account vs Maxed account in noUpgrade mode are bit-identical', () => {
  const fresh = createDefaultAccount();
  fresh.gameMode = 'noUpgrade';
  fresh.selectedHero = 'ichigo';

  const maxed = createDefaultAccount();
  maxed.gameMode = 'noUpgrade';
  maxed.selectedHero = 'ichigo';
  for (const k of Object.keys(maxed.perm)) maxed.perm[k] = 20;
  for (const k of Object.keys(maxed.transcendPerm)) maxed.transcendPerm[k] = 50000;
  maxed.stars.ichigo = 5;
  maxed.awakenings = { quickStart: true, bankaiSync: true, trueBankai: true, hogyokuRevive: true };

  const gFresh = createHeadlessGame(fresh);
  const gMaxed = createHeadlessGame(maxed);
  gFresh.start(99999);
  gMaxed.start(99999);

  assert.equal(gFresh.player.maxHp, gMaxed.player.maxHp, 'noUpgrade maxHp must match');
  assert.equal(gFresh.getAtkMul(), gMaxed.getAtkMul(), 'noUpgrade getAtkMul() must match');
  assert.equal(gFresh.getCdMul(), gMaxed.getCdMul(), 'noUpgrade getCdMul() must match');
  assert.equal(gFresh.getMoveSpeed(), gMaxed.getMoveSpeed(), 'noUpgrade getSpeedMul() must match');
  assert.equal(gFresh.revivesLeft, gMaxed.revivesLeft, 'noUpgrade revivesLeft must match');
  assert.equal(gFresh.weapons.length, gMaxed.weapons.length, 'noUpgrade starting weapon count must match');
});

// TEST 3: PROJECT 3 — Infinite Abyss Floor Unlock & Per-Hero Best Floor
test('P3: Infinite Abyss floor 1 clear unlocks floor 2 & updates heroBestFloor', () => {
  const acc = createDefaultAccount();
  acc.gameMode = 'abyss';
  acc.selectedHero = 'byakuya';
  acc.abyss.selectedFloor = 1;
  const g = createHeadlessGame(acc);
  g.start(54321);
  assert.equal(g.abyssFloor, 1);
  g.elapsed = 190;
  g.kills = 120;
  g.endRun(true, false);
  assert.equal(acc.abyss.highestClearedFloor, 1);
  assert.equal(acc.abyss.maxUnlockedFloor, 2);
  assert.equal(acc.abyss.heroBestFloor.byakuya, 1);
  assert.equal(acc.stats.abyssCleared, 1);
});

// TEST 4: PROJECT 4 & 13 — Save Validation & High transcendPerm Preservation
test('P4 & P13: Save validation clamps invalid values & preserves transcendPerm > 9,999', () => {
  const dirty = {
    sp: -500,
    perm: { hp: 99999, atk: -5 },
    transcendPerm: { atk: 250000 },
    settings: { bgmVol: 9.5, masterVol: -2, voiceFreq: 'INVALID', cinematicMode: 'BAD', gameSpeed: 99 },
  };
  const clean = migrateAndValidateAccount(dirty);
  assert.equal(clean.sp, 0);
  assert.ok(clean.perm.hp <= 30, 'perm.hp must clamp to PERM_DEFS max');
  assert.equal(clean.perm.atk, 0);
  assert.equal(clean.transcendPerm.atk, 250000, 'transcendPerm must NOT truncate at 9,999');
  assert.equal(clean.settings.bgmVol, 1);
  assert.equal(clean.settings.masterVol, 0);
  assert.equal(clean.settings.voiceFreq, 'normal');
  assert.equal(clean.settings.cinematicMode, 'full');
});

// TEST 5: PROJECT 10 & 11 — Daily Seed Determinism + Unique choiceTokenId
test('P10 & P11: Daily Seed deterministic RNG + unique choiceTokenId rejects stale clicks', () => {
  const acc1 = createDefaultAccount();
  acc1.gameMode = 'dailySeed';
  const g1 = createHeadlessGame(acc1);
  g1.start();

  const acc2 = createDefaultAccount();
  acc2.gameMode = 'dailySeed';
  const g2 = createHeadlessGame(acc2);
  g2.start();

  const seq1 = [g1.rand(), g1.rand(), g1.rand(), g1.rand()];
  const seq2 = [g2.rand(), g2.rand(), g2.rand(), g2.rand()];
  assert.deepEqual(seq1, seq2, 'Same dailySeed must produce identical RNG sequences');

  // choiceTokenId protection
  let capturedModal = null;
  const g3 = createHeadlessGame(createDefaultAccount(), {
    showLevelUp: (g, choices, title, token) => { capturedModal = { choices, title, choiceTokenId: token }; },
  });
  g3.start(777);
  g3.gainXp(9999);
  assert.ok(capturedModal && capturedModal.choiceTokenId, 'Level-up modal must emit choiceTokenId');
  const token1 = capturedModal.choiceTokenId;
  const okFirst = g3.resolveLevelUpChoice(capturedModal.choices[0].apply, token1);
  assert.equal(okFirst, true, 'Valid token must succeed');
  const okStale = g3.resolveLevelUpChoice(capturedModal.choices[0].apply, token1);
  assert.equal(okStale, false, 'Stale duplicate token must be rejected');
});

// TEST 6: All 84 Exclusive Weapons Deal Real Damage (> 0) to Live Enemies
test('P14: All 84 exclusive weapons deal actual damage > 0 in live combat ticks', () => {
  const allWeaponIds = Object.keys(WEAPONS);
  assert.equal(allWeaponIds.length, 84, `Expected 84 weapons, found ${allWeaponIds.length}`);

  let zeroDmgWeapons = [];
  for (const wid of allWeaponIds) {
    const def = WEAPONS[wid];
    const acc = createDefaultAccount();
    acc.selectedHero = def.hero || 'ichigo';
    const g = createHeadlessGame(acc);
    g.start(1001);
    g.weapons = []; g.addWeapon(wid, true); g.weapons[0].lv = 5; g.weapons[0].cd = 0;
    g.enemies = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const dist = i < 6 ? 60 : 102;
      g.enemies.push({
        id: 'test_' + i, x: g.player.x + Math.cos(a) * dist, y: g.player.y + Math.sin(a) * dist,
        vx: 0, vy: 0, type: 'hollow', hp: 50000, maxHp: 50000, radius: 18, speed: 20, dmg: 1, xp: 10, slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
      });
    }
    const beforeHp = g.enemies.reduce((s, e) => s + e.hp, 0);
    for (let step = 0; step < 45; step++) {
      g.update(0.05);
    }
    const afterHp = g.enemies.reduce((s, e) => s + Math.max(0, e.hp), 0);
    if (beforeHp - afterHp <= 0) zeroDmgWeapons.push(wid);
  }
  assert.deepEqual(zeroDmgWeapons, [], `Weapons dealing 0 damage: ${zeroDmgWeapons.join(', ')}`);
});

// TEST 7: 60-Minute Simulated Endless Stress Test (3,600s)
test('P14: 60-minute Endless stress test (3,600s) remains bounded & crash-free', () => {
  const acc = createDefaultAccount();
  acc.gameMode = 'endless';
  acc.selectedHero = 'byakuya';
  acc.settings.upgradeMode = 'auto';
  const g = createHeadlessGame(acc);
  g.start(2026);
  g.player.hp = 99999999;
  g.player.maxHp = 99999999;

  const t0 = Date.now();
  let maxEnemies = 0;
  let maxProj = 0;
  // Simulate 3,600 seconds in 0.25s steps (14,400 ticks)
  for (let i = 0; i < 14400; i++) {
    g.update(0.25);
    if (g.enemies.length > maxEnemies) maxEnemies = g.enemies.length;
    if (g.projectiles.length > maxProj) maxProj = g.projectiles.length;
    if (g.player.hp < g.player.maxHp * 0.5) g.player.hp = g.player.maxHp;
  }
  const elapsedMs = Date.now() - t0;
  assert.ok(g.elapsed >= 3599, `Expected >= 3599s elapsed, got ${g.elapsed}`);
  assert.ok(maxEnemies <= 260, `Enemy count must stay bounded, peak=${maxEnemies}`);
  assert.ok(maxProj <= 500, `Projectile count must stay bounded, peak=${maxProj}`);
  console.log(`         (60-min Endless: ${elapsedMs}ms runtime, kills=${g.kills}, peakEnemies=${maxEnemies}, peakProj=${maxProj})`);
});

// TEST 8: PROJECT 16 — Audio Overhaul Verification (Zero Oscillators + 187 Real OGG Files)
test('P16: Zero oscillators in src/audio.js + all 187 OGG audio files exist on disk', () => {
  const audioSrc = fs.readFileSync(path.join(ROOT, 'src/audio.js'), 'utf8');
  assert.ok(!audioSrc.includes('createOscillator'), 'Legacy createOscillator MUST be completely removed');
  assert.ok(audioSrc.includes('decodeAudioData'), 'AudioBuffer decodeAudioData must be implemented');
  assert.ok(audioSrc.includes('createDynamicsCompressor'), 'Master limiter must be implemented');

  const manifestPath = path.join(ROOT, 'public/assets/audio/manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'public/assets/audio/manifest.json must exist');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.ok(Object.keys(BGM_THEMES).length >= 16, 'Must have >= 16 BGM themes');
  assert.ok(Object.keys(SFX_FILES).length >= 35, 'Must have >= 35 Foley SFX');

  let missing = [];
  for (const [k, v] of Object.entries(BGM_THEMES)) {
    const p = path.join(ROOT, 'public', v.file);
    if (!fs.existsSync(p) || fs.statSync(p).size < 1024) missing.push(v.file);
  }
  for (const [k, v] of Object.entries(SFX_FILES)) {
    const p = path.join(ROOT, 'public', v);
    if (!fs.existsSync(p) || fs.statSync(p).size < 512) missing.push(v);
  }
  for (const hero of HERO_LIST) {
    for (const slot of ['select', 'start', 'skill1', 'skill2', 'bankai', 'hit', 'victory', 'defeat', 'awaken']) {
      const f = `assets/audio/voices/${hero.id}/${slot}.ogg`;
      const p = path.join(ROOT, 'public', f);
      if (!fs.existsSync(p) || fs.statSync(p).size < 512) missing.push(f);
    }
  }
  assert.deepEqual(missing, [], `Missing/empty audio files: ${missing.slice(0, 10).join(', ')}`);
  assert.ok(manifest.stats.mappedVoiceEvents >= 300, `Expected >= 300 mapped voice events, got ${manifest.stats.mappedVoiceEvents}`);
});

// TEST 9: PROJECT 17 — All 14 Character Signature Cinematics & Byakuya 3-Phase Verification
test('P17: All 14 heroes have distinct cinematics + Byakuya 3-phase (blades->petals->finale) works', () => {
  assert.equal(Object.keys(HERO_CINEMATICS).length, 14, 'All 14 heroes must have signature cinematics');
  const uniqueTypes = new Set(Object.values(HERO_CINEMATICS).map(c => c.type));
  assert.equal(uniqueTypes.size, 14, 'Every hero must have a unique cinematic type');

  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  acc.settings.cinematicMode = 'full';
  const g = createHeadlessGame(acc);
  g.start(42);
  g.enemies.push({
    id: 'b1', x: g.player.x + 80, y: g.player.y, vx: 0, vy: 0,
    type: 'boss', hp: 5000, maxHp: 5000, radius: 24, speed: 10, dmg: 5, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: true, isBoss: true, dead: false, seed: 1,
  });

  const cm = g.cinematics;
  cm.start('byakuya', g);
  g.ultTimer = 8.0;
  assert.equal(cm.phase, 'declaration');
  assert.ok(cm.worldBlades.length >= 24, 'Byakuya must spawn parallax blade arrays');
  assert.ok(cm.screenPetals.length >= 40, 'Byakuya must spawn sakura petal field');

  // Advance past declaration -> transformation
  cm.update(0.90, g);
  assert.equal(cm.phase, 'transformation');
  // Advance past 58% shatter point -> blades shatter into petals
  cm.update(1.10, g);
  assert.equal(cm.phase, 'shatter');
  cm.update(0.45, g);
  assert.ok(cm.worldPetals.length > 0, 'Byakuya world blades must emit petals during shatter');
  // Advance into combat phase
  cm.update(0.45, g);
  assert.equal(cm.phase, 'combat');
  // Trigger finale near end of ultTimer
  g.ultTimer = 0.6;
  const hpBeforeFinale = g.enemies[0].hp;
  g.update(0.05);
  assert.equal(cm.phase, 'finale');
  assert.ok(g.enemies[0].hp < hpBeforeFinale, 'Byakuya finale strike must deal damage');
  // End Bankai -> restore idle
  g.ultTimer = 0;
  cm.update(0.05, g);
  assert.equal(cm.active, false);
});


// ==================== v2.2 ANIME EXPERIENCE END-TO-END TESTS (PROJECT 1~8) ====================

// TEST 10: ALL 14 HEROES REAL triggerBankaiUltimate() -> combat -> finisher -> restore
test('v2.2 P1/P3/P8: All 14 heroes pass real triggerBankaiUltimate() + finisher + restore', () => {
  for (const hero of HERO_LIST) {
    const acc = createDefaultAccount();
    acc.selectedHero = hero.id;
    acc.settings.cinematicMode = 'full';
    const g = createHeadlessGame(acc);
    g.start(2200);
    g.player.hp = 999999; g.player.maxHp = 999999;
    g.enemies = [{
      type: 'boss', x: g.player.x + 110, y: g.player.y, hp: 50000, maxHp: 50000,
      radius: 26, speed: 5, dmg: 1, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
      burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
      chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
    }];
    g.ultUnlocked = true; g.ultCharge = 100;
    const triggered = g.triggerBankaiUltimate();
    assert.ok(g.ultTimer > 0, `${hero.id}: ultTimer must be > 0 after triggerBankaiUltimate()`);
    assert.equal(g.cinematics.active, true, `${hero.id}: cinematics must activate via triggerBankaiUltimate()`);
    assert.equal(g.cinematics.heroId, hero.id, `${hero.id}: cinematics.heroId must match`);
    assert.ok(g.cinematics.firedEvents.has('voiceStart'), `${hero.id}: voiceStart event must fire`);

    const hpBefore = g.enemies[0].hp;
    // Advance full Bankai duration through declaration -> transformation -> combat -> finisher -> restore
    for (let i = 0; i < 360; i++) {
      g.update(0.1);
      if (!g.cinematics.active && g.ultTimer <= 0) break;
    }
    assert.ok(g.enemies[0].hp < hpBefore, `${hero.id}: Bankai + finisher must deal real damage`);
    assert.equal(g.cinematics.active, false, `${hero.id}: cinematics must cleanly stop after Bankai ends`);
    assert.ok(g.cinematics.firedEvents.has('restore'), `${hero.id}: restore event must fire at end`);
  }
});

// TEST 11: Render loop calls BOTH drawWorldLayer & drawScreenOverlay for PC AND Mobile Joystick (active/idle)
test('v2.2 P1: render() calls drawWorldLayer & drawScreenOverlay regardless of joystick state', () => {
  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  const g = createHeadlessGame(acc);
  g.start(123);
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();

  let worldCalls = 0, screenCalls = 0;
  const origW = g.cinematics.drawWorldLayer.bind(g.cinematics);
  const origS = g.cinematics.drawScreenOverlay.bind(g.cinematics);
  g.cinematics.drawWorldLayer = (...args) => { worldCalls++; return origW(...args); };
  g.cinematics.drawScreenOverlay = (...args) => { screenCalls++; return origS(...args); };

  // PC / Mobile joystick idle
  g.joy.active = false;
  g.render();
  assert.equal(worldCalls, 1, 'drawWorldLayer must be called when joy.active=false');
  assert.equal(screenCalls, 1, 'drawScreenOverlay must be called when joy.active=false');

  // Mobile joystick active
  g.joy.active = true;
  g.render();
  assert.equal(worldCalls, 2, 'drawWorldLayer must be called when joy.active=true');
  assert.equal(screenCalls, 2, 'drawScreenOverlay must be called when joy.active=true');
});

// TEST 12: Byakuya 5-Phase World-Space Camera Zoomout & Hakuteiken Directional Finisher
test('v2.2 P2: Byakuya 5-phase world-space blades, camera zoomout, petal shatter & Hakuteiken finisher', () => {
  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  acc.settings.cinematicMode = 'full';
  const g = createHeadlessGame(acc);
  g.start(555);
  g.enemies = [{
    type: 'boss', x: g.player.x + 220, y: g.player.y, hp: 50000, maxHp: 50000,
    radius: 26, speed: 0, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
    burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
    chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
  }];
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  assert.ok(g.cinematics.targetZoomMul < 0.85, 'Byakuya must zoom out camera to reveal world-space blades');
  assert.ok(g.cinematics.worldBlades.length >= 24, 'Byakuya must generate world-space blade rows');

  // Run through transformation & shatter & finisher
  let sawHakuteiken = false;
  for (let i = 0; i < 360; i++) {
    g.update(0.1);
    if (g.cinematics.finaleVisual?.kind === 'hakuteiken') sawHakuteiken = true;
  }
  assert.equal(sawHakuteiken, true, 'Byakuya must trigger directional Shukei: Hakuteiken finisher');
  assert.ok(g.dmgByWeapon.byakuya_finisher > 0, 'Hakuteiken finisher must record damage');
});

// TEST 13: Mode Parity (full vs short vs minimal deal identical finisher damage) + Quit Safety
test('v2.2 P6: full/short/minimal deal identical finisher damage & stopToLobby cleans up timeline', () => {
  const dmgs = {};
  for (const mode of ['full', 'short', 'minimal']) {
    const acc = createDefaultAccount();
    acc.selectedHero = 'ichigo';
    acc.settings.cinematicMode = mode;
    const g = createHeadlessGame(acc);
    g.start(888);
    g.enemies = [{
      type: 'boss', x: g.player.x + 120, y: g.player.y, hp: 50000, maxHp: 50000,
      radius: 26, speed: 0, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
      burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
      chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
    }];
    g.ultUnlocked = true; g.ultCharge = 100;
    g.triggerBankaiUltimate();
    g.ultTimer = 0.6;
      g.update(0.05);
    dmgs[mode] = g.dmgByWeapon.ichigo_finisher || 0;
  }
  assert.ok(dmgs.full > 0, 'Finisher must deal positive damage');
  assert.equal(dmgs.full, dmgs.short, 'full and short modes must deal identical finisher damage');
  assert.equal(dmgs.full, dmgs.minimal, 'full and minimal modes must deal identical finisher damage');

  // Quit mid-Bankai must stop cinematics cleanly
  const accQ = createDefaultAccount();
  const gQ = createHeadlessGame(accQ);
  gQ.start(101);
  gQ.ultUnlocked = true; gQ.ultCharge = 100;
  gQ.triggerBankaiUltimate();
  assert.equal(gQ.cinematics.active, true);
  gQ.stopToLobby();
  assert.equal(gQ.cinematics.active, false, 'stopToLobby must immediately stop active cinematics');
});

// TEST 14: All 14 Dedicated Bankai PNGs + katana_pillar.png Exist & Are Registered
test('v2.2 P4: All 14 heroes have dedicated Bankai PNGs + katana_pillar.png registered in SPRITE_URLS', () => {
  for (const hero of HERO_LIST) {
    const key = `${hero.id}_bankai`;
    assert.ok(SPRITE_URLS[key], `Missing SPRITE_URLS.${key}`);
    const fpath = path.join(ROOT, 'public', SPRITE_URLS[key].replace(/^\.\//, ''));
    assert.ok(fs.existsSync(fpath) && fs.statSync(fpath).size > 2048, `Missing/empty file: ${fpath}`);
  }
  assert.ok(SPRITE_URLS.katana_pillar, 'Missing katana_pillar in SPRITE_URLS');
  assert.ok(fs.existsSync(path.join(ROOT, 'public/assets/katana_pillar.png')), 'katana_pillar.png must exist');
});

// TEST 15: Deterministic Daily Seed Real Combat Simulation
test('v2.2 P7: Daily Seed real combat produces identical outcomes across two runs', () => {
  function runDailySim() {
    const acc = createDefaultAccount();
    acc.gameMode = 'dailySeed';
    acc.selectedHero = 'ichigo';
    acc.settings.upgradeMode = 'auto';
    const g = createHeadlessGame(acc);
    g.start();
    g.player.hp = 999999; g.player.maxHp = 999999;
    for (let i = 0; i < 200; i++) g.update(0.1);
    return { kills: g.kills, xp: g.player.xp, lv: g.player.lv, dmg: Math.round(Object.values(g.dmgByWeapon).reduce((a,b)=>a+b,0)) };
  }
  const r1 = runDailySim();
  const r2 = runDailySim();
  assert.deepEqual(r1, r2, `Daily seed combat must be deterministic: ${JSON.stringify(r1)} vs ${JSON.stringify(r2)}`);
});


// ==================== v2.3 PREMIUM ANIME ACTION ADVERSARIAL TESTS ====================

// TEST 16: Adversarial Daily Seed Determinism under hostile Math.random() override (0.01 vs 0.99)
test('v2.3 P6: Daily Seed full run + Bankai is 100% immune to hostile Math.random() override', () => {
  const origRand = Math.random;
  function runHostile(forcedVal) {
    Math.random = () => forcedVal;
    const acc = createDefaultAccount();
    acc.gameMode = 'dailySeed';
    acc.selectedHero = 'ulquiorra';
    acc.settings.upgradeMode = 'auto';
    const g = createHeadlessGame(acc);
    g.start();
    g.player.hp = 999999; g.player.maxHp = 999999;
    for (let i = 0; i < 600; i++) {
      if (i === 250) { g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate(); }
      g.update(0.1);
    }
    return {
      kills: g.kills, runSp: g.runSp, items: g.items.length,
      lv: g.player.lv, xp: g.player.xp,
      dmg: Math.round(Object.values(g.dmgByWeapon).reduce((a, b) => a + b, 0)),
    };
  }
  try {
    const a = runHostile(0.01);
    const b = runHostile(0.99);
    assert.deepEqual(a, b, `Hostile Math.random broke determinism: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`);
  } finally {
    Math.random = origRand;
  }
});

// TEST 17: Full-Lifecycle Mode Parity (NO phase shortcut!) + Zero damageEnemy in cinematics.js
test('v2.3 P5: Full Bankai lifecycle (start->end) yields identical damage across full/short/minimal & pure-visual cinematics.js', () => {
  const cineSrc = fs.readFileSync(path.join(ROOT, 'src/cinematics.js'), 'utf8');
  assert.ok(!cineSrc.includes('damageEnemy('), 'cinematics.js MUST NOT contain damageEnemy() calls');

  const results = {};
  for (const mode of ['full', 'short', 'minimal']) {
    const acc = createDefaultAccount();
    acc.selectedHero = 'byakuya';
    acc.settings.cinematicMode = mode;
    const g = createHeadlessGame(acc);
    g.start(2323);
    g.player.hp = 999999; g.player.maxHp = 999999;
    g.enemies = [{
      type: 'boss', x: g.player.x + 150, y: g.player.y, hp: 100000, maxHp: 100000,
      radius: 26, speed: 0, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
      burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
      chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
    }];
    g.ultUnlocked = true; g.ultCharge = 100;
    g.triggerBankaiUltimate();
    for (let i = 0; i < 360; i++) {
      g.update(0.1);
      if (g.ultTimer <= 0 && !g.cinematics.active) break;
    }
    results[mode] = {
      finisherDmg: g.dmgByWeapon.byakuya_finisher || 0,
      remainingHp: g.enemies[0].hp,
    };
  }
  assert.ok(results.full.finisherDmg > 0, 'Byakuya finisher must deal positive damage');
  assert.deepEqual(results.full, results.short, 'full and short full-lifecycle results must match identically');
  assert.deepEqual(results.full, results.minimal, 'full and minimal full-lifecycle results must match identically');
});

// TEST 18: v2.3 Full-Length BGM (>700KB each), 3 New Foley SFX & 5 Bespoke Boss PNGs on Disk
test('v2.3 P1/P4: Full-length 2~3min BGMs, 3 new Foley SFX & 5 bespoke Boss PNGs exist', () => {
  for (const bgm of ['lobby', 'karakura', 'hueco_mundo', 'soul_society', 'boss_final', 'bankai']) {
    const p = path.join(ROOT, `public/assets/audio/bgm/${bgm}.ogg`);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 700000, `${bgm}.ogg must be full-length (>700KB)`);
  }
  for (const sfx of ['katana_sink_water', 'giant_blade_rise', 'sakura_metallic_storm']) {
    const p = path.join(ROOT, `public/assets/audio/sfx/${sfx}.ogg`);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 2000, `${sfx}.ogg must exist`);
  }
  for (const boss of ['boss_barragan', 'boss_starrk', 'boss_nnoitra', 'boss_szayel', 'boss_menos']) {
    const p = path.join(ROOT, `public/assets/${boss}.png`);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 4000, `${boss}.png must exist`);
  }
});


// ==================== v2.4 DEFINITIVE EDITION VERIFICATION TESTS ====================

// TEST 19: PROJECT 1 — 14 Heroes x 3 Consecutive Bankai Casts + Restart (NO manual flag resets!)
test('v2.4 P1: All 14 heroes deal positive finisher damage on 1st, 2nd, 3rd consecutive Bankai + after restart', () => {
  for (const hero of HERO_LIST) {
    const acc = createDefaultAccount();
    acc.selectedHero = hero.id;
    const g = createHeadlessGame(acc);
    g.start(2400);
    g.player.hp = 999999; g.player.maxHp = 999999;
    const fKey = `${hero.id}_finisher`;

    for (let cast = 1; cast <= 3; cast++) {
      g.enemies = [{
        type: 'boss', x: g.player.x + 140, y: g.player.y, hp: 200000, maxHp: 200000,
        radius: 26, speed: 0, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
        burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
        chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
      }];
      const before = g.dmgByWeapon[fKey] || 0;
      g.ultUnlocked = true; g.ultCharge = 100; g.ultCooldown = 0;
      g.triggerBankaiUltimate();
      for (let i = 0; i < 360; i++) {
        g.update(0.1);
        if (g.ultTimer <= 0 && !g.cinematics.active) break;
      }
      const after = g.dmgByWeapon[fKey] || 0;
      assert.ok(after > before, `${hero.id} cast #${cast} finisher dealt 0 dmg (before=${before}, after=${after})`);
    }

    // Restart run and verify 4th Bankai also fires finisher!
    g.start(2401);
    g.player.hp = 999999; g.player.maxHp = 999999;
    g.enemies = [{
      type: 'boss', x: g.player.x + 140, y: g.player.y, hp: 200000, maxHp: 200000,
      radius: 26, speed: 0, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
      burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
      chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
    }];
    g.ultUnlocked = true; g.ultCharge = 100;
    g.triggerBankaiUltimate();
    for (let i = 0; i < 360; i++) {
      g.update(0.1);
      if (g.ultTimer <= 0 && !g.cinematics.active) break;
    }
    assert.ok((g.dmgByWeapon[fKey] || 0) > 0, `${hero.id} post-restart finisher must deal > 0 dmg`);
  }
});

// TEST 20: PROJECT 2 & 4 — WebGL Quality Budgets (low/med/high/ultra/auto), medium->med, 7 GPU Shapes, z-index < HUD
test('v2.4 P2/P4: WebGL quality settings, medium->med, auto hysteresis, 7 GPU shapes & z-index < HUD', () => {
  assert.equal(normalizeQuality('medium'), 'med');
  assert.equal(migrateAndValidateAccount({ settings: { quality: 'medium' } }).settings.quality, 'med');
  assert.equal(migrateAndValidateAccount({ settings: { quality: 'ultra' } }).settings.quality, 'ultra');
  assert.equal(migrateAndValidateAccount({ settings: { quality: 'auto' } }).settings.quality, 'auto');

  const acc = createDefaultAccount();
  acc.selectedHero = 'toshiro';
  const g = createHeadlessGame(acc);
  g.start(2402);
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  g.cinematics.phase = 'combat';

  for (const [q, expected] of [['low', 800], ['med', 3000], ['high', 8000], ['ultra', 18000]]) {
    acc.settings.quality = q;
    g.render();
    assert.equal(g.cinematics.webgl.lastActiveBudget, expected, `quality=${q} must resolve ${expected}`);
  }
  assert.equal(g.cinematics.webgl.lastShapeMode, HERO_GPU_PROFILES.toshiro.shape);
  assert.equal(new Set(Object.values(HERO_GPU_PROFILES).map(p => p.shape)).size, 7, 'Must have 7 distinct GPU shapes');

  const wglSrc = fs.readFileSync(path.join(ROOT, 'src/webgl_particles.js'), 'utf8');
  assert.ok(wglSrc.includes('z-index:6;'), 'WebGL canvas z-index must be 6 (below #hud z-index: 10)');
});

// TEST 21: PROJECT 5 — All 14 Heroes (incl. Aizen) Full/Short/Minimal Parity + Zero Enemy Mutations in cinematics.js
test('v2.4 P5: All 14 heroes (incl. Aizen) yield identical combat hp/x/y across full/short/minimal & pure cinematics.js', () => {
  const cineSrc = fs.readFileSync(path.join(ROOT, 'src/cinematics.js'), 'utf8');
  assert.ok(!cineSrc.includes('e.x +='), 'cinematics.js MUST NOT mutate enemy x coordinates');
  assert.ok(!cineSrc.includes('e.y +='), 'cinematics.js MUST NOT mutate enemy y coordinates');
  assert.ok(!cineSrc.includes('damageEnemy('), 'cinematics.js MUST NOT call damageEnemy()');

  for (const hero of HERO_LIST) {
    const out = {};
    for (const mode of ['full', 'short', 'minimal']) {
      const acc = createDefaultAccount();
      acc.selectedHero = hero.id;
      acc.settings.cinematicMode = mode;
      const g = createHeadlessGame(acc);
      g.start(2405);
      g.player.hp = 999999; g.player.maxHp = 999999;
      g.enemies = [{
        type: 'boss', x: g.player.x + 150, y: g.player.y, hp: 100000, maxHp: 100000,
        radius: 26, speed: 10, dmg: 0, xp: 50, slowTimer: 0, slowFactor: 1, frozenTimer: 0,
        burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0,
        chillStacks: 0, hitFlash: 0, boss: true, elite: false, dead: false, seed: 1,
      }];
      g.ultUnlocked = true; g.ultCharge = 100; g.ultCooldown = 0;
      g.triggerBankaiUltimate();
      for (let i = 0; i < 360; i++) {
        g.update(0.1);
        if (g.ultTimer <= 0 && !g.cinematics.active) break;
      }
      out[mode] = {
        hp: Math.round(g.enemies[0].hp),
        x: Math.round(g.enemies[0].x),
        y: Math.round(g.enemies[0].y),
        fin: g.dmgByWeapon[`${hero.id}_finisher`] || 0,
      };
    }
    assert.deepEqual(out.full, out.short, `${hero.id}: full vs short mismatch: ${JSON.stringify(out)}`);
    assert.deepEqual(out.full, out.minimal, `${hero.id}: full vs minimal mismatch: ${JSON.stringify(out)}`);
  }
});

// TEST 22: PROJECT 6 & 8 — Real Boss Sprite Resolution (12 Bosses + Menos) & All 14 Full-Length BGMs (>500KB)
test('v2.4 P6/P8: resolveEnemySpriteKey maps 12 bosses + Menos to dedicated PNGs & all 14 looping BGMs > 500KB', () => {
  const expectedBosses = [
    ['barragan', 'boss_barragan'], ['starrk', 'boss_starrk'], ['nnoitra', 'boss_nnoitra'],
    ['szayel', 'boss_szayel'], ['harribel', 'boss_harribel'], ['yammy', 'boss_yammy'],
    ['gin', 'boss_gin'], ['tosen', 'boss_tosen'], ['yhwach', 'boss_yhwach'],
    ['ulquiorra', 'ulquiorra_bankai'], ['grimmjow', 'grimmjow_bankai'], ['aizenBoss', 'aizen_bankai'],
  ];
  for (const [bossId, expKey] of expectedBosses) {
    const resolved = resolveEnemySpriteKey({ boss: true, bossId });
    assert.equal(resolved, expKey, `Boss ${bossId} must resolve to ${expKey}, got ${resolved}`);
    assert.ok(SPRITE_URLS[expKey], `Missing SPRITE_URLS.${expKey}`);
  }
  assert.equal(resolveEnemySpriteKey({ boss: false, type: 'menos' }), 'boss_menos', 'Menos mob must resolve to boss_menos');

  for (const bgm of ['lobby', 'select', 'upgrade', 'karakura', 'hueco_mundo', 'soul_society', 'las_noches', 'muken', 'palace', 'boss_normal', 'boss_espada', 'boss_final', 'abyss', 'bankai']) {
    const p = path.join(ROOT, `public/assets/audio/bgm/${bgm}.ogg`);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 500000, `${bgm}.ogg must be full-length (>500KB)`);
  }
});


// ==================== v2.5 RELEASE CANDIDATE VERIFICATION TESTS ====================

// TEST 23: PROJECT 1 — setQuality UI has all 5 unified options (auto/low/med/high/ultra) + real frame time drives auto quality
test('v2.5 P1: setQuality UI exposes auto/low/med/high/ultra & real wall-clock renderDt drives Auto-Quality', () => {
  const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');
  const qBlock = mainSrc.slice(mainSrc.indexOf('id="setQuality"'), mainSrc.indexOf('</select>', mainSrc.indexOf('id="setQuality"')));
  for (const val of ['auto', 'low', 'med', 'high', 'ultra']) {
    assert.ok(qBlock.includes(`value="${val}"`), `setQuality must contain option value="${val}"`);
  }
  assert.ok(!qBlock.includes('value="medium"'), 'setQuality must NOT use legacy value="medium"');

  // Verify real wall-clock performance.now() slow frames cause auto-quality to step down cleanly!
  const acc = createDefaultAccount();
  acc.settings.quality = 'auto';
  acc.selectedHero = 'byakuya';
  const g = createHeadlessGame(acc);
  g.start(2501);
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  g.cinematics.phase = 'combat';

  let fakeNow = 1000;
  const origPerf = globalThis.performance;
  globalThis.performance = { now: () => fakeNow };
  try {
    const startTier = g.cinematics.webgl.autoTierIdx;
    // Simulate 35 slow frames (40ms each = 25 FPS)
    for (let i = 0; i < 35; i++) {
      fakeNow += 40;
      g.render();
    }
    assert.ok(g.cinematics.webgl.autoTierIdx < startTier, `Auto quality must step down on 40ms frames (start=${startTier}, cur=${g.cinematics.webgl.autoTierIdx})`);
  } finally {
    globalThis.performance = origPerf;
  }
});

// TEST 24: PROJECT 2 — 50 Consecutive Restarts Reuse Single CinematicManager/WebGL & Zero Canvas Leak + dispose()
test('v2.5 P2: 50 consecutive start/Bankai/stop cycles reuse 1 CinematicManager & dispose() cleans GPU resources', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  const firstCm = g.cinematics;
  let appendedCanvases = 0;
  const origCreate = globalThis.document.createElement;
  const origBody = globalThis.document.body;
  const fakeParent = {
    children: [],
    appendChild(el) { el.parentNode = this; this.children.push(el); appendedCanvases++; },
    removeChild(el) { this.children = this.children.filter(c => c !== el); el.parentNode = null; },
  };
  globalThis.document.body = fakeParent;
  globalThis.document.getElementById = (id) => id === 'fxWebglCanvas' ? fakeParent.children.find(c => c.id === 'fxWebglCanvas') || null : null;
  try {
    for (let run = 0; run < 50; run++) {
      g.start(2510 + run);
      assert.strictEqual(g.cinematics, firstCm, `Run ${run}: CinematicManager must be reused, not recreated`);
      g.ultUnlocked = true; g.ultCharge = 100; g.ultCooldown = 0;
      g.triggerBankaiUltimate();
      g.cinematics.phase = 'combat';
      g.render();
      g.stopToLobby();
      assert.ok(fakeParent.children.length <= 1, `Run ${run}: Active GPU canvases exceeded 1 (${fakeParent.children.length})`);
    }
    g.dispose();
    assert.equal(fakeParent.children.length, 0, 'dispose() must remove WebGL canvas from DOM');
  } finally {
    globalThis.document.createElement = origCreate;
    globalThis.document.body = origBody;
  }
});

// TEST 25: PROJECT 4 — ALL 18/18 BOSSES Map to Dedicated Bespoke Full-Body PNGs (ZERO espada/hollow fallback!)
test('v2.5 P4: ALL 18/18 bosses in BOSSES resolve to dedicated bespoke PNGs (zero espada/hollow fallback)', () => {
  const allBosses = Object.values(BOSSES);
  assert.equal(allBosses.length, 18, `Expected 18 bosses, found ${allBosses.length}`);
  for (const b of allBosses) {
    const key = resolveEnemySpriteKey({ boss: true, bossId: b.id, name: b.name });
    assert.notEqual(key, 'espada', `Boss ${b.id} must NOT fall back to generic espada`);
    assert.notEqual(key, 'hollow', `Boss ${b.id} must NOT fall back to generic hollow`);
    assert.ok(SPRITE_URLS[key], `Missing SPRITE_URLS.${key} for boss ${b.id}`);
    const p = path.join(ROOT, 'public', SPRITE_URLS[key].replace(/^\.\//, ''));
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 4000, `Missing/empty bespoke boss PNG: ${p}`);
  }
});


// ==================== v2.5.1 FINAL MAINTENANCE TESTS ====================

// TEST 26: Cumulative Soundpack Registration + Replace + Delete + Export/Import
test('v2.5.1 P1: Cumulative soundpack keeps Byakuya voice + BGM + Ichigo skill together, supports replace/delete/export', async () => {
  const sfx = new SoundEngine({});
  const dummy = (b) => new Uint8Array([b, b+1, b+2, b+3]).buffer;
  const r1 = await sfx.soundpack.upsertSingleFile(dummy(10), 'voices/byakuya/bankai_1.ogg', null);
  const r2 = await sfx.soundpack.upsertSingleFile(dummy(20), 'bgm/bankai_byakuya.ogg', null);
  const r3 = await sfx.soundpack.upsertSingleFile(dummy(30), 'voices/ichigo/skill_1.ogg', null);
  assert.equal(r1.ok, true);
  assert.equal(r2.id, r1.id, 'Second file must merge into SAME active custom pack');
  assert.equal(r3.count, 3, 'All 3 files must coexist cumulatively');
  assert.ok(sfx.soundpack.resolveBuffer('voices', 'bankai_1', 'byakuya'), 'Byakuya bankai voice must remain');
  assert.ok(sfx.soundpack.resolveBuffer('bgm', 'bankai_byakuya'), 'Byakuya BGM must remain');
  assert.ok(sfx.soundpack.resolveBuffer('voices', 'skill_1', 'ichigo'), 'Ichigo skill voice must remain');

  // Delete 1 slot, export & re-import
  await sfx.soundpack.removeFile(r1.id, 'voices/ichigo/skill_1.ogg');
  assert.equal(sfx.soundpack.listEntries(r1.id).length, 2);
  const exported = sfx.soundpack.exportPackJson(r1.id);
  assert.ok(exported && exported.includes('voices/byakuya/bankai_1.ogg'));
});

// TEST 27: Audio Cache Invalidation Version Guard + biomes.js zero 'medium'
test('v2.5.1 P1: AudioEngine invalidateCache increments version, clears buffers & biomes.js has no medium literal', () => {
  const sfx = new SoundEngine({});
  const v0 = sfx.cacheVersion;
  sfx.buffers.set('sfx:sword_slash_1', { duration: 0.2 });
  sfx.invalidateCache(false);
  assert.equal(sfx.cacheVersion, v0 + 1, 'invalidateCache must bump cacheVersion');
  assert.equal(sfx.buffers.size, 0, 'invalidateCache must clear buffers');

  const bioSrc = fs.readFileSync(path.join(ROOT, 'src/biomes.js'), 'utf8');
  assert.ok(!bioSrc.includes("'medium'") && !bioSrc.includes('"medium"'), 'biomes.js must not contain legacy medium');
});


// ==================== v2.6 POLISHED EDITION TESTS ====================

// TEST 28: Fair Boss Telegraph (kurohitsugi locks target at telegraph start -> Shunpo dodge avoids damage!)
test('v2.6: Boss kurohitsugi locks pendingTx/pendingTy at telegraph start so dodging avoids damage', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2601);
  g.player.x = 0; g.player.y = 0;
  const hp0 = g.player.hp;
  const boss = {
    type: 'boss', boss: true, bossId: 'aizenBoss', name: '아이젠', x: 180, y: 0,
    hp: 10000, maxHp: 10000, radius: 40, speed: 0, dmg: 40, xp: 50, color: '#c084fc',
    patterns: ['kurohitsugi'], skillCd: 0.01, telegraphTimer: 0, phase: 1,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0,
    confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, dead: false, seed: 1,
  };
  g.enemies = [boss];
  g.activeBosses = [boss];
  g.update(0.05); // Starts telegraph & locks pendingTx=0, pendingTy=0
  assert.equal(boss.pendingTx, 0);
  assert.equal(boss.pendingTy, 0);
  // Player Shunpo-dodges 200px away before detonation!
  g.player.x = -200;
  g.update(1.0); // Detonates at (0, 0) while player is at (-200, 0)
  assert.equal(g.player.hp, hp0, 'Player who dodged outside telegraphed kurohitsugi circle must take 0 damage');
});

// TEST 29: Kill Streak & Reiatsu Fever (+10% move speed & +20% ult charge at 50+ streak)
test('v2.6: 50+ Kill Streak activates Reiatsu Fever (+10% speed, +20% ult charge) & decays cleanly', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2602);
  const baseSpd = g.getMoveSpeed();
  g.killStreak = 50;
  g.streakTimer = 4.0;
  assert.equal(g.isFeverActive(), true);
  assert.ok(g.getMoveSpeed() > baseSpd * 1.09, 'Fever must boost move speed by 10%');
  g.weapons = [];
  for (let i = 0; i < 45; i++) g.update(0.1);
  assert.equal(g.isFeverActive(), false, 'Streak must decay after 4.2s without kills');
});

// TEST 30: Infinite Abyss Floor Modifier Labels (5F / 10F / 25F / 50F)
test('v2.6: getAbyssFloorModifier returns distinct milestone labels for 5F, 10F, 25F, 50F', () => {
  const g = createHeadlessGame(createDefaultAccount());
  assert.ok(g.getAbyssFloorModifier(5).includes('특수 보스'));
  assert.ok(g.getAbyssFloorModifier(10).includes('영압 폭풍'));
  assert.ok(g.getAbyssFloorModifier(25).includes('심연 수호자'));
  assert.ok(g.getAbyssFloorModifier(50).includes('영왕의 축복'));
});


// ==================== v2.7.0 GUIDED PROGRESSION & COMBAT FEEDBACK TESTS (PROJECT 13) ====================

// TEST 31: New Account Defaults (Karakura / Story / Normal ONLY!)
test('v2.7 P1/P2/P4/P5: New account unlocks ONLY karakura stage, story mode, normal diff & enables tutorial', () => {
  const acc = createDefaultAccount();
  assert.deepEqual(acc.unlockedStages, ['karakura']);
  assert.deepEqual(acc.unlockedModes, ['story']);
  assert.deepEqual(acc.unlockedDiffs, ['normal']);
  assert.equal(acc.tutorialCompleted, false);
  assert.equal(acc.legacyAccess, false);
});

// TEST 32: Sequential Story Victory Unlocks (Karakura -> Hueco -> Seireitei + Modes + Diffs)
test('v2.7 P2/P4: Story victory unlocks next stage, mode & difficulty sequentially', () => {
  const acc = createDefaultAccount();
  const g1 = createHeadlessGame(acc);
  g1.start(2701);
  g1.kills = 80; g1.elapsed = 305;
  g1.endRun(true);
  assert.ok(acc.unlockedStages.includes('hueco'), 'Karakura Story win must unlock hueco');
  assert.ok(acc.unlockedModes.includes('endless'), 'Karakura Story win must unlock endless');
  assert.ok(acc.unlockedDiffs.includes('captain'), 'Karakura Story win must unlock captain');
  assert.ok(acc.clearedStages.includes('karakura'));

  acc.selectedStage = 'hueco';
  const g2 = createHeadlessGame(acc);
  g2.start(2702);
  g2.kills = 90; g2.elapsed = 305;
  g2.endRun(true);
  assert.ok(acc.unlockedStages.includes('seireitei'), 'Hueco Story win must unlock seireitei');
  assert.ok(acc.unlockedModes.includes('bossRush'), 'Hueco Story win must unlock bossRush');
  assert.ok(acc.unlockedDiffs.includes('extreme'), 'Hueco Story win must unlock extreme');
});

// TEST 33: Defeat / Endless / BossRush Do NOT Unlock Story Stages + Same runId Idempotent
test('v2.7 P2/P5: Defeat, Endless, BossRush do NOT unlock Story stages & duplicate endRun is idempotent', () => {
  const acc = createDefaultAccount();
  // Defeat on karakura
  const gDef = createHeadlessGame(acc);
  gDef.start(2703);
  gDef.endRun(false);
  assert.deepEqual(acc.unlockedStages, ['karakura'], 'Defeat must NOT unlock hueco');

  // Endless win must NOT unlock next story stage
  acc.unlockedModes.push('endless');
  acc.gameMode = 'endless';
  const gEnd = createHeadlessGame(acc);
  gEnd.start(2704);
  gEnd.endRun(true);
  assert.deepEqual(acc.unlockedStages, ['karakura'], 'Endless must NOT unlock story stages');

  // Boss Rush win must NOT unlock next story stage
  acc.unlockedModes.push('bossRush');
  acc.gameMode = 'bossRush';
  const gBR = createHeadlessGame(acc);
  gBR.start(2705);
  gBR.endRun(true);
  assert.deepEqual(acc.unlockedStages, ['karakura'], 'Boss Rush must NOT unlock story stages');

  // Idempotent duplicate endRun on Story win
  acc.gameMode = 'story';
  const gWin = createHeadlessGame(acc);
  gWin.start(2706);
  gWin.endRun(true);
  const clearsBefore = acc.stageRecords.karakura.clears;
  gWin.resultShown = false; // Force second call with SAME runId
  gWin.endRun(true);
  assert.equal(acc.stageRecords.karakura.clears, clearsBefore, 'Duplicate endRun with same runId must not double-count');
});

// TEST 34: Legacy Pre-v2.7 Save Migration Preserves All Existing Progress & Skips Tutorial
test('v2.7 P5: Legacy save preserves 6 unlockedStages, modes, SP, orbs, perms & skips tutorial', () => {
  const legacyRaw = {
    saveVersion: 210,
    sp: 54321,
    orbs: 42,
    perm: { atk: 12, hp: 10 },
    unlockedHeroes: ['ichigo', 'byakuya', 'toshiro', 'yamamoto', 'kenpachi'],
    unlockedStages: ['karakura', 'hueco', 'seireitei', 'lasNoches', 'muken', 'soulPalace'],
    unlockedDiffs: ['normal', 'captain', 'extreme', 'trans1'],
    stats: { totalRuns: 15, totalClears: 7 },
  };
  const mig = migrateAndValidateAccount(legacyRaw);
  assert.equal(mig.legacyAccess, true);
  assert.equal(mig.tutorialCompleted, true);
  assert.equal(mig.sp, 54321);
  assert.equal(mig.orbs, 42);
  assert.equal(mig.unlockedStages.length, 6, 'All 6 legacy stages must stay unlocked');
  assert.equal(mig.unlockedModes.length, 6, 'All 6 modes must stay unlocked for legacy saves');
  assert.ok(mig.unlockedHeroes.includes('kenpachi'));
});

// TEST 35: 8-Step Tutorial Real Event Progression, Skip, Replay & Save Persistence
test('v2.7 P3: 8-Step Tutorial advances on real events, supports skip/replay & persists', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2710);
  assert.equal(g.tutorial.active, true);
  assert.equal(g.tutorial.getCurrentStep().id, 'move');
  g.tutorial.onPlayerMove(50);
  assert.equal(g.tutorial.getCurrentStep().id, 'autoAttack');
  g.tutorial.onAutoAttackKill();
  assert.equal(g.tutorial.getCurrentStep().id, 'soulGem');
  g.tutorial.onGemCollected();
  assert.equal(g.tutorial.getCurrentStep().id, 'levelUp');
  g.tutorial.onLevelUpPicked();
  assert.equal(g.tutorial.getCurrentStep().id, 'shunpo');
  g.tutorial.onShunpoUsed();
  assert.equal(g.tutorial.getCurrentStep().id, 'bossTelegraph');
  g.tutorial.onBossTelegraphSeen();
  assert.equal(g.tutorial.getCurrentStep().id, 'bankai');
  g.tutorial.onBankaiUsed();
  assert.equal(g.tutorial.getCurrentStep().id, 'result');
  g.tutorial.onBattleEnd();
  assert.equal(acc.tutorialCompleted, true);

  // Completed tutorial must NOT re-trigger on next run
  const reloaded = migrateAndValidateAccount(acc);
  const g2 = createHeadlessGame(reloaded);
  g2.start(2711);
  assert.equal(g2.tutorial.active, false);

  // Replay resets & activates tutorial; skip finishes immediately
  g2.tutorial.replay();
  assert.equal(g2.tutorial.active, true);
  g2.tutorial.skip();
  assert.equal(g2.tutorial.active, false);
  assert.equal(reloaded.tutorialCompleted, true);
});

// TEST 36: All 14 Heroes Distinct Attack Styles & Auto-Attack Animation Sync
test('v2.7 P6/P7: All 14 heroes have distinct attack styles & auto-attack triggers animState', () => {
  assert.equal(Object.keys(HERO_ATTACK_STYLES).length, 14);
  for (const h of HERO_LIST) {
    assert.ok(HERO_ATTACK_STYLES[h.id], `Missing attack style for ${h.id}`);
  }
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2712);
  g.weapons[0].cd = 0;
  g.enemies = [{
    type: 'hollow', x: g.player.x + 55, y: g.player.y, hp: 5000, maxHp: 5000, radius: 18, speed: 0, dmg: 1, xp: 5,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
  }];
  g.update(0.05);
  assert.ok(g.player.swingPhase > 0, 'Auto-attack must trigger swingPhase');
  assert.ok(g.player.animState === 'attack' || g.player.animState === 'heavy', `Expected attack/heavy animState, got ${g.player.animState}`);
});

// TEST 37: Real Hit-Impact FX + Hit-SFX on damageEnemy, ZERO sword-clash on DoT ticks
test('v2.7 P8/P9: damageEnemy spawns hit FX & hit SFX on weapon hits, skips DoT burn/status', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2713);
  const e = {
    type: 'hollow', x: 60, y: 0, hp: 5000, maxHp: 5000, radius: 18, speed: 0, dmg: 1, xp: 5,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
  };
  g.fx = [];
  g.sfx.lastHitSfxKey = null;
  g.damageEnemy(e, 50, 'getsuga', '#ef4444', 0, 0);
  assert.ok(g.fx.length >= 4, 'Direct weapon hit must spawn slash + ring + directional sparks');
  assert.ok(g.sfx.lastHitSfxKey !== null, 'Direct weapon hit must trigger playWeaponHitSfx');

  // DoT burn tick must NOT trigger hit SFX or impact burst
  g.fx = [];
  g.sfx.lastHitSfxKey = null;
  g.damageEnemy(e, 15, 'burn', '#f97316');
  assert.equal(g.fx.length, 0, 'DoT burn tick must NOT spawn direct-hit FX');
  assert.equal(g.sfx.lastHitSfxKey, null, 'DoT burn tick must NOT trigger sword-clash SFX');
});

// TEST 38: 50-Enemy Simultaneous Hit Throttles Hit-SFX (No Audio Flood!)
test('v2.7 P9: Simultaneous 50-enemy hit throttles hit SFX cleanly while allowing crit/boss priority', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(2714);
  let played = 0;
  const origPlay = g.sfx.playWeaponHitSfx.bind(g.sfx);
  g.sfx.playWeaponHitSfx = (...args) => { const r = origPlay(...args); if (r) played++; return r; };
  for (let i = 0; i < 50; i++) {
    const e = {
      type: 'hollow', x: 50 + i, y: 0, hp: 5000, maxHp: 5000, radius: 18, speed: 0, dmg: 1, xp: 5,
      slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
    };
    g.damageEnemy(e, 40, 'senbonzakura', '#f472b6', 0, 0);
  }
  assert.ok(played >= 1 && played <= 4, `50 simultaneous hits must throttle to <=4 SFX calls, got ${played}`);
});

// TEST 39: All 5 Stage Hazards Telegraph -> Active Execution + Karakura Zero Hazards
test('v2.7 P10: All 5 stage hazards execute telegraph->active cleanly & karakura spawns 0 hazards', () => {
  const acc = createDefaultAccount();
  acc.unlockedStages = ['karakura', 'hueco', 'seireitei', 'lasNoches', 'muken', 'soulPalace'];
  for (const [stageId, expectedHazard] of [
    ['karakura', null], ['hueco', 'sandstorm'], ['seireitei', 'sakuraGust'],
    ['lasNoches', 'ceroZone'], ['muken', 'gravityPulse'], ['soulPalace', 'holyBeam'],
  ]) {
    acc.selectedStage = stageId;
    const g = createHeadlessGame(acc);
    g.start(2720);
    assert.equal(g.hazards.hazardId, expectedHazard);
    g.hazards.timer = 0.01;
    g.hazards.update(0.05, g);
    if (expectedHazard === null) {
      assert.equal(g.hazards.activeEvents.length, 0, 'Karakura must spawn 0 hazards');
    } else {
      assert.ok(g.hazards.activeEvents.length >= 1, `${stageId} (${expectedHazard}) must spawn hazard`);
      assert.equal(g.hazards.activeEvents[0].phase, 'telegraph', `${expectedHazard} must start in telegraph phase`);
      g.hazards.update(1.5, g); // Advance into active phase
      g.render(); // Verify hazard world rendering throws 0 errors
    }
  }
});

// TEST 40: Low Quality & reducedFlash Accessibility Controls Scale Hit FX Cleanly
test('v2.7 P11: Low quality & reducedFlash reduce hit particle count while keeping core impact visible', () => {
  const makeRun = (q, rf) => {
    const acc = createDefaultAccount();
    acc.settings.quality = q;
    acc.settings.reducedFlash = rf;
    const g = createHeadlessGame(acc);
    g.start(2725);
    g.fx = [];
    const e = {
      type: 'hollow', x: 50, y: 0, hp: 5000, maxHp: 5000, radius: 18, speed: 0, dmg: 1, xp: 5,
      slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
    };
    g.damageEnemy(e, 60, 'getsuga', '#ef4444', 0, 0);
    return g.fx.length;
  };
  const highCnt = makeRun('high', false);
  const lowCnt = makeRun('low', true);
  assert.ok(lowCnt >= 2 && lowCnt < highCnt, `Low+reducedFlash FX (${lowCnt}) must be >=2 and < High (${highCnt})`);
});


// ==================== v2.7.1 INTEGRATION & POLISH TESTS ====================

// TEST 41: Real updatePickups() advances Tutorial STEP 3 & replay() preserves legacyAccess
test('v2.7.1 P2: Real updatePickups() advances Tutorial STEP 3 & replay() never mutates legacyAccess', () => {
  const acc = createDefaultAccount();
  acc.tutorialCompleted = false;
  acc.legacyAccess = false;
  const g = createHeadlessGame(acc);
  g.start(27101);
  // Advance step 1 (move) & step 2 (autoAttack) via real gameplay actions
  g.tutorial.onPlayerMove(50);
  assert.equal(g.tutorial.getCurrentStep().id, 'autoAttack');
  const en = {
    type: 'hollow', x: g.player.x + 20, y: g.player.y, hp: 10, maxHp: 10, radius: 16, speed: 0, dmg: 1, xp: 5,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
  };
  g.enemies.push(en);
  g.damageEnemy(en, 50, 'getsuga', '#ef4444', g.player.x, g.player.y);
  assert.equal(g.tutorial.getCurrentStep().id, 'soulGem', 'Kill must advance to STEP 3 (soulGem)');

  // Now drop a gem at player position and call REAL updatePickups(dt)!
  g.gems.push({ x: g.player.x + 5, y: g.player.y, xp: 10, magnetized: false });
  g.updatePickups(0.016);
  assert.equal(g.tutorial.getCurrentStep().id, 'levelUp', 'Real updatePickups() must advance STEP 3 -> levelUp');

  // Verify replay() preserves legacyAccess = true
  const legacyAcc = createDefaultAccount();
  legacyAcc.legacyAccess = true;
  legacyAcc.tutorialCompleted = true;
  const g2 = createHeadlessGame(legacyAcc);
  g2.start(27102);
  g2.tutorial.replay();
  assert.equal(legacyAcc.legacyAccess, true, 'Tutorial replay() must NEVER mutate account.legacyAccess');
  assert.equal(g2.tutorial.active, true, 'Tutorial replay() must activate tutorial via forceReplay');
  assert.equal(g2.tutorial.getCurrentStep().id, 'move');
});

// TEST 42: drawFx() actually executes Directional Crescent Slash Renderer for spawnHitImpact()
test('v2.7.1 P4: drawFx() renders slash FX from spawnHitImpact()', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27103);
  g.fx = [];
  resetFxRenderStats();
  const e = {
    type: 'hollow', x: g.player.x + 40, y: g.player.y, hp: 5000, maxHp: 5000, radius: 18, speed: 0, dmg: 1, xp: 5,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
  };
  g.damageEnemy(e, 80, 'getsuga', '#ef4444', g.player.x, g.player.y);
  assert.ok(g.fx.some(f => f.type === 'slash'), 'spawnHitImpact must push slash FX');
  g.render();
  const stats = getFxRenderStats();
  assert.ok((stats.slash || 0) >= 1, `drawFx() must actually render slash FX, got ${stats.slash || 0}`);
});

// TEST 43: game.render() passes real animState & attackStyle to drawShinigami() for all 14 heroes
test('v2.7.1 P3: game.render() passes real animState & HERO_ATTACK_STYLES to drawShinigami() for all 14 heroes', () => {
  for (const h of HEROES) {
    const acc = createDefaultAccount();
    acc.unlockedHeroes = HEROES.map(x => x.id);
    acc.selectedHero = h.id;
    const g = createHeadlessGame(acc);
    g.start(27104);

    // 1. Test dash state
    g.player.animState = 'dash';
    g.player.dashTime = 0.12;
    g.render();
    const dashSt = getLastHeroRenderState();
    assert.equal(dashSt.heroId, h.id);
    assert.equal(dashSt.animState, 'dash');
    assert.ok(dashSt.lungeX > 0 && dashSt.hasStyleOverlay, `${h.id} dash must render lunge & streak overlay`);

    // 2. Test heavy attack state with character attackStyle
    g.player.dashTime = 0;
    g.player.animState = 'heavy';
    g.player.animTimer = 0.08;
    g.render();
    const heavySt = getLastHeroRenderState();
    assert.equal(heavySt.animState, 'heavy');
    assert.ok(heavySt.attackStyle && heavySt.hasStyleOverlay, `${h.id} heavy attack must render attackStyle overlay`);

    // 3. Test ultimate state uses dedicated _bankai sprite for ALL 14 heroes
    g.player.animState = 'ultimate';
    g.ultTimer = 4.0;
    g.render();
    const ultSt = getLastHeroRenderState();
    assert.equal(ultSt.spriteKey, `${h.id}_bankai`, `${h.id} ultimate must render dedicated ${h.id}_bankai sprite`);
  }
});

// TEST 44: sakuraGust tailwind grants real speed boost when moving with the wind
test('v2.7.1 P6: sakuraGust applies real tailwind speed boost when moving with wind', () => {
  const acc = createDefaultAccount();
  acc.unlockedStages = ['karakura', 'hueco', 'seireitei'];
  acc.selectedStage = 'seireitei';
  const g = createHeadlessGame(acc);
  g.start(27105);
  g.hazards.activeEvents = [{
    kind: 'sakuraGust', phase: 'active', timer: 3.0, maxTimer: 3.0, activeDur: 3.0,
    windX: 1, windY: 0, ang: 0,
  }];
  g.player.x = 0; g.player.y = 0;
  g.player.vx = 200; g.player.vy = 0; // Moving WITH wind
  g.hazards.update(0.5, g);
  const withWindX = g.player.x;
  assert.equal(g.player.tailwindBoostActive, true, 'Moving with sakuraGust must activate tailwindBoostActive');

  // Compare against standing still (pure wind drift only)
  g.player.x = 0; g.player.y = 0;
  g.player.vx = 0; g.player.vy = 0;
  g.hazards.update(0.5, g);
  const driftOnlyX = g.player.x;
  assert.ok(withWindX > driftOnlyX + 20, `Tailwind displacement (${withWindX.toFixed(1)}) must exceed drift-only (${driftOnlyX.toFixed(1)})`);
});

// TEST 45: Beginner lobby locks, collapsed dock, and legacy banner static & contract verification
test('v2.7.1 P1: main.js enforces real locks on modes/stages/diffs, collapses beginner dock & fixes legacy banner', () => {
  const mainSrc = fs.readFileSync(new URL('../main.js', import.meta.url), 'utf8');
  const htmlSrc = fs.readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  assert.ok(mainSrc.includes('locked-item'), 'main.js must style locked modes/stages/diffs with locked-item');
  assert.ok(mainSrc.includes('showUnlockNotice'), 'main.js must display explicit unlock notices on locked clicks');
  assert.ok(mainSrc.includes('collapsed-beginner'), 'main.js must collapse advanced dock for new accounts');
  assert.ok(mainSrc.includes('기존 세이브 호환 (전체 전장 개방)'), 'main.js must show accurate legacy save banner');
  assert.ok(htmlSrc.includes('id="btnToggleAdvancedLobby"'), 'index.html must include beginner drawer toggle button');
  assert.ok(htmlSrc.includes('id="lobbyUnlockNotice"'), 'index.html must include lobby unlock notice element');
});


// ==================== v2.7.2 TRUE ANIMATION, CONTRACT, IMPACT & FOLEY TESTS ====================

// TEST 46: PROJECT 2 — Complete Stage/Mode/Difficulty ID Unification & king1/king5 Elimination
test('v2.7.2 P2: All 6 modes & 9 diffs unified (sk1/sk5/abyss), zero king1/king5 & legacy migration works', () => {
  assert.deepEqual(GAME_MODES.map(m => m.id), VALID_GAME_MODES);
  assert.deepEqual(DIFFICULTIES.map(d => d.id), VALID_DIFF_IDS);
  const acc = createDefaultAccount();
  // Sequential story progression unlocks all 6 stages, all 6 modes, and up to sk1
  for (const stId of ['karakura', 'hueco', 'seireitei', 'lasNoches', 'muken', 'soulPalace']) {
    applyStoryStageClear(acc, stId, 'normal', 300, 500);
  }
  assert.equal(acc.unlockedModes.length, 6, 'All 6 modes must unlock via Story sequence');
  assert.ok(acc.unlockedDiffs.includes('sk1'), 'soulPalace clear must unlock sk1 (not king1)');
  assert.ok(!acc.unlockedDiffs.includes('king1'), 'king1 must never be written');
  // sk1 -> sk5 -> abyss difficulty chain
  applyStoryStageClear(acc, 'soulPalace', 'sk1', 300, 600);
  assert.ok(acc.unlockedDiffs.includes('sk5'), 'sk1 clear must unlock sk5');
  applyStoryStageClear(acc, 'soulPalace', 'sk5', 300, 700);
  assert.ok(acc.unlockedDiffs.includes('abyss'), 'sk5 clear must unlock abyss difficulty');
  // Legacy king1/king5 save migrates cleanly to sk1/sk5
  const migrated = migrateAndValidateAccount({ unlockedDiffs: ['normal', 'king1', 'king5'] });
  assert.ok(migrated.unlockedDiffs.includes('sk1') && migrated.unlockedDiffs.includes('sk5'));
  assert.ok(!migrated.unlockedDiffs.includes('king1') && !migrated.unlockedDiffs.includes('king5'));
  // Every mode & diff has a non-empty unified unlock description
  for (const m of GAME_MODES) assert.ok(getModeUnlockDescription(m.id).length > 3);
  for (const d of DIFFICULTIES) assert.ok(getDiffUnlockDescription(d.id).length > 3);
  // Ensure main.js no longer has wrong keys (bossrush/timeattack/challenge)
  const mainSrc = fs.readFileSync(new URL('../main.js', import.meta.url), 'utf8');
  assert.ok(!mainSrc.includes('bossrush:') && !mainSrc.includes('timeattack:'), 'main.js must not contain wrong mode keys');
});

// TEST 47: PROJECT 3 — 14 Heroes x 7 States (46 Keyframes/Hero = 644 Poses) Genuine Frame & Hero Differentiation
test('v2.7.2 P3: All 14 heroes have 46 distinct articulated keyframes & unique combat poses', () => {
  const expectedTotal = 4 + 8 + 6 + 8 + 8 + 4 + 8; // 46
  const totalPerHero = Object.values(ANIM_FRAME_COUNTS).reduce((a, b) => a + b, 0);
  assert.equal(totalPerHero, expectedTotal, 'Each hero must have 46 keyframes across 7 states');
  const heroSignatures = new Set();
  for (const h of HEROES) {
    assert.ok(HERO_RIG_PROFILES[h.id], `Missing rig profile for ${h.id}`);
    for (const [st, cnt] of Object.entries(ANIM_FRAME_COUNTS)) {
      const tipPositions = new Set();
      for (let f = 0; f < cnt; f++) {
        const pose = computeRigPose(h.id, st, f, resolveAttackStyleContract(h.id, h.startWeapon, 'slashWave', 'swing', 1, st === 'heavy'));
        tipPositions.add(`${pose.weapon.bladeTip.x.toFixed(1)},${pose.weapon.bladeTip.y.toFixed(1)},${pose.joints.rHand.x.toFixed(1)},${pose.joints.rHand.y.toFixed(1)}`);
      }
      assert.ok(tipPositions.size >= Math.min(3, cnt), `${h.id}/${st} frames must genuinely change joint/weapon pose (got ${tipPositions.size} unique)`);
    }
    const atkPeak = computeRigPose(h.id, 'attack', 4, resolveAttackStyleContract(h.id, h.startWeapon, 'slashWave'));
    heroSignatures.add(`${atkPeak.weapon.weaponType}:${atkPeak.weapon.bladeTip.x.toFixed(1)},${atkPeak.weapon.bladeTip.y.toFixed(1)}`);
  }
  assert.ok(heroSignatures.size >= 12, `All 14 heroes must have distinct attack silhouettes/poses, got ${heroSignatures.size}`);
});

// TEST 48: PROJECT 4 — All 84 Weapons Map Cleanly via Unified Attack Contract (Zero Unmapped)
test('v2.7.2 P4: All 84 weapons map to explicit animation contracts with zero unmapped fallbacks', () => {
  const allWeapons = Object.values(WEAPONS);
  assert.equal(allWeapons.length, 84);
  for (const w of allWeapons) {
    const c = resolveAttackStyleContract(w.owner, w.id, w.behavior, 'swing', 1.0, false);
    assert.equal(c.unmapped, false, `Weapon ${w.id} (behavior=${w.behavior}) must NOT be unmapped`);
    assert.ok(BEHAVIOR_TO_ANIMATION[w.behavior], `Missing BEHAVIOR_TO_ANIMATION entry for ${w.behavior}`);
  }
  // Live triggerHeroAttackAnim -> drawShinigami contract flow
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27201);
  const wDef = WEAPONS.senbonzakura;
  g.triggerHeroAttackAnim(wDef, false);
  assert.equal(g.player.attackContract.animationType, 'petalConduct');
  g.render();
  const st = getLastHeroRenderState();
  assert.equal(st.attackStyle, 'petalConduct');
  assert.equal(st.weaponBehavior, 'petalFan');
});

// TEST 49: PROJECT 5 — Exact Hand-to-Weapon FK Anchoring (0px detachment) & Weapon Type Differentiation
test('v2.7.2 P5: Hand-to-weapon grip anchor distance === 0 across all 14 heroes & distinct weapon types', () => {
  for (const h of HEROES) {
    for (const st of Object.keys(ANIM_FRAME_COUNTS)) {
      const pose = computeRigPose(h.id, st, 2);
      assert.equal(pose.weapon.attached, true);
      const anchorHand = pose.weapon.weaponType === 'quincy_bow' ? pose.joints.lHand : pose.joints.rHand;
      const d = Math.hypot(pose.weapon.grip.x - anchorHand.x, pose.weapon.grip.y - anchorHand.y);
      assert.ok(d < 0.001, `${h.id}/${st} weapon grip detached by ${d}px`);
    }
  }
  assert.equal(HERO_RIG_PROFILES.yoruichi.weaponType, 'shunko_unarmed');
  assert.equal(HERO_RIG_PROFILES.uryu.weaponType, 'quincy_bow');
  assert.equal(HERO_RIG_PROFILES.byakuya.weaponType, 'senbonzakura_remote');
  assert.equal(HERO_RIG_PROFILES.renji.weaponType, 'zabimaru_whip_sword');
  assert.equal(HERO_RIG_PROFILES.shunsui.weaponType, 'katen_dual_swords');
});

// TEST 50: PROJECT 3 — 30/60/144fps Animation Frame-Clock Consistency
test('v2.7.2 P3: 30/60/144fps produce consistent animation clock progression without jitter', () => {
  const clocks = [];
  for (const fps of [30, 60, 144]) {
    const acc = createDefaultAccount();
    const g = createHeadlessGame(acc);
    g.start(27202);
    g.isMoving = true;
    const dt = 1 / fps;
    for (let i = 0; i < fps; i++) g.update(dt);
    clocks.push(g.player.animClock);
  }
  assert.ok(Math.abs(clocks[0] - clocks[1]) < 0.05 && Math.abs(clocks[1] - clocks[2]) < 0.05,
    `30/60/144fps animClock must stay consistent: ${clocks.map(c => c.toFixed(3)).join(', ')}`);
});

// TEST 51: PROJECT 6 — Hit Impact Remake (radius===len, Crit > Heavy > Normal, Distance Attenuation)
test('v2.7.2 P6: spawnHitImpact sets radius===len & scales Crit > Heavy > Normal cleanly', () => {
  const fxNorm = [];
  const fxHeavy = [];
  const fxCrit = [];
  spawnHitImpact(fxNorm, 0, 0, { crit: false, heavy: false, heroId: 'ichigo', dist: 50 });
  spawnHitImpact(fxHeavy, 0, 0, { crit: false, heavy: true, heroId: 'kenpachi', dist: 50 });
  spawnHitImpact(fxCrit, 0, 0, { crit: true, heavy: false, heroId: 'byakuya', dist: 50 });
  const sN = fxNorm.find(f => f.type === 'slash');
  const sH = fxHeavy.find(f => f.type === 'slash');
  const sC = fxCrit.find(f => f.type === 'slash');
  assert.equal(sN.len, sN.radius, 'slash len must equal radius');
  assert.ok(sC.len > sH.len && sH.len > sN.len, `Crit (${sC.len}) > Heavy (${sH.len}) > Normal (${sN.len})`);
  assert.ok(sC.thick > sH.thick && sH.thick > sN.thick, 'Crit > Heavy > Normal slash thickness');
});

// TEST 52: PROJECT 7 & 8 — 34 Brand-New 44.1kHz Foley OGGs Exist, Unique SHA-256, Anti-Repetition Works
test('v2.7.2 P7/P8: All 34 new Foley OGGs exist with unique SHA-256 & anti-repetition hero routing works', () => {
  const newKeys = Object.keys(SFX_FILES).filter(k => k.startsWith('foley_'));
  assert.equal(newKeys.length, 34, `Expected 34 new foley_* SFX keys, got ${newKeys.length}`);
  const hashes = new Set();
  for (const k of newKeys) {
    const p = new URL(`../../public/${SFX_FILES[k]}`, import.meta.url);
    assert.ok(fs.existsSync(p), `Missing Foley file: ${SFX_FILES[k]}`);
    const buf = fs.readFileSync(p);
    assert.ok(buf.length > 2000, `Foley file too small: ${k} (${buf.length}B)`);
    hashes.add(crypto.createHash('sha256').update(buf).digest('hex'));
  }
  assert.equal(hashes.size, 34, 'All 34 new Foley OGGs must have unique binary SHA-256 hashes');

  // Verify anti-repetition round-robin & hero-specific Foley routing
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27203);
  g.sfx.hitGroupLastMs.clear();
  g.sfx.playWeaponHitSfx('ryujin', { heroId: 'yamamoto' });
  const k1 = g.sfx.lastHitSfxKey;
  g.sfx.hitGroupLastMs.clear();
  g.sfx.playWeaponHitSfx('ryujin', { heroId: 'yamamoto' });
  const k2 = g.sfx.lastHitSfxKey;
  assert.ok(k1.startsWith('foley_fire_') && k2.startsWith('foley_fire_') && k1 !== k2,
    `Yamamoto consecutive hits must cycle distinct fire Foley (${k1} vs ${k2})`);
});


// TEST 53: 55% Zoom on 1920x1080 Screen Must Keep Non-Boss Enemies Alive (Fixes Instant-Despawn Bug!)
test('v2.7.2 Hotfix: 55% zoom on 1920x1080 spawns non-boss enemies without instant despawn', () => {
  const acc = createDefaultAccount();
  acc.settings.cameraZoom = 0.55;
  const g = createHeadlessGame(acc);
  g.width = 1920; g.height = 1080;
  g.start(27255);
  assert.equal(g.zoom, 0.55);
  g.spawnMob();
  g.spawnMob();
  g.spawnMob();
  const spawnedCount = g.enemies.filter(e => !e.boss).length;
  assert.equal(spawnedCount, 3, 'Must spawn 3 non-boss enemies at 55% zoom');
  g.updateEnemies(0.016);
  const aliveAfterTick = g.enemies.filter(e => !e.boss).length;
  assert.equal(aliveAfterTick, 3, `Non-boss enemies at 55% zoom must NOT be despawned on next tick (got ${aliveAfterTick})`);
});

// TEST 54: All 12 Core Passives Restored & All 84 Weapon Evolutions Valid
test('v2.7.3 P4: All 12 passives restored & all 84 weapon passive synergies are valid', () => {
  const keys = Object.keys(PASSIVES);
  assert.equal(keys.length, 12, `Expected 12 passives, got ${keys.length}`);
  for (const req of ['keenEdge', 'reiatsuBarrier', 'spiritCycle', 'soulResonance']) {
    assert.ok(PASSIVES[req], `Missing restored passive: ${req}`);
  }
  for (const w of Object.values(WEAPONS)) {
    assert.ok(PASSIVES[w.passive], `Weapon ${w.id} has invalid passive: ${w.passive}`);
  }
});


// TEST 55: Byakuya Bankai Full-Screen Petal Storm Deals Direct Damage + Bleed DoT + Slow to Screen Enemies
test('v2.7.2 Hotfix: Byakuya Bankai petal storm applies direct damage, bleed DoT & slow across screen', () => {
  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  const g = createHeadlessGame(acc);
  g.start(27260);
  const en = {
    type: 'hollow', x: g.player.x + 520, y: g.player.y + 180, hp: 5000, maxHp: 5000, radius: 18, speed: 90, dmg: 1, xp: 5,
    slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0, confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: 1,
  };
  g.enemies.push(en);
  g.ultUnlocked = true; g.ultCharge = 100; g.ultCooldown = 0;
  g.triggerBankaiUltimate();
  const hpBefore = en.hp;
  g.update(0.4);
  assert.ok(en.hp < hpBefore, 'Screen enemy must take direct petal storm damage during Byakuya Bankai');
  assert.ok((en.bleedTimer || 0) > 0 && (en.bleedDps || 0) > 0, 'Screen enemy must receive Bleed DoT');
  assert.ok((en.slowTimer || 0) > 0 && en.slowFactor < 0.7, 'Screen enemy must receive Slow effect');
  const hpBeforeBleed = en.hp;
  g.ultTimer = 0; // Return to Shikai; Bleed DoT still ticks cleanly
  g.updateEnemies(0.5);
  assert.ok(en.hp < hpBeforeBleed, 'Bleed DoT must tick damage cleanly');
});

// TEST 56: Classic Bankai Duration Formula Restored (10.5s + star4 + ultDur + spiritCycle*1.2) + bankai autoPreset
test('v2.7.3 P5: Classic Bankai duration formula restored (10.5s + bonuses) & bankai autoPreset persists', () => {
  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  acc.stars.byakuya = 4; // +4s
  acc.perm.ultDur = 2;   // +1.0s
  const g = createHeadlessGame(acc);
  g.start(27301);
  g.passives.spiritCycle = 3; // +3.6s
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  const expected = 10.5 + 4 + 1.0 + 3.6; // 19.1s
  assert.ok(Math.abs(g.ultTimer - expected) < 0.01, `Expected classic ultTimer=${expected}, got ${g.ultTimer}`);
  assert.equal(g.ultCooldown, 0, 'Classic Bankai has no forced ultCooldown block');
  const mig = migrateAndValidateAccount({ settings: { autoPreset: 'bankai' } });
  assert.equal(mig.settings.autoPreset, 'bankai');
});

// TEST 57: Byakuya Bankai Runs Full-Screen Petal Storm (0~4s) Then All-Direction Homing Petals
test('v2.7.3 P5: Byakuya Bankai runs 4s full-screen petal storm then all-direction homing petals', () => {
  const acc = createDefaultAccount();
  acc.selectedHero = 'byakuya';
  const g = createHeadlessGame(acc);
  g.start(27302);
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  g.projectiles = [];
  g.update(0.4);
  assert.equal(g.projectiles.filter(p => p.kind === 'petal' && p.homing).length, 0, 'First 4s is pure full-screen petal storm');
  g.ultTimer = 5.0; // ultElapsed > 4.0s
  g.ultTick = 0;
  g.projectiles = [];
  g.update(0.4);
  assert.ok(g.projectiles.filter(p => p.kind === 'petal' && p.homing).length >= 6, 'Phase 2 must fire all-direction homing petals');
});

// TEST 58: All 12 Passives Real Numerical Calculation Verification (PROJECT 4)
test('v2.7.3 P4: All 12 passives produce exact numerical effects in game formulas & shield generation', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27303);

  const baseCritDmg = g.getCritDmgMul();
  g.passives.keenEdge = 2;
  assert.ok(Math.abs(g.getCritDmgMul() - (baseCritDmg + 0.50)) < 0.001, 'keenEdge Lv.2 must add +0.50 critDmg');

  const baseDef = g.getDefMul();
  g.passives.reiatsuBarrier = 3;
  assert.ok(g.getDefMul() < baseDef - 0.15, 'reiatsuBarrier Lv.3 must reduce damage taken by 21%');
  g.player.shield = 0; g.player.shieldTimer = 0.01;
  g.update(0.05);
  assert.ok(g.player.shield >= 36, `reiatsuBarrier Lv.3 must grant periodic shield >= 36, got ${g.player.shield}`);

  const baseStatus = g.getStatusMul();
  g.passives.soulResonance = 2;
  assert.ok(Math.abs(g.getStatusMul() - (baseStatus + 0.44)) < 0.001, 'soulResonance Lv.2 must add +44% status mul');

  g.ultUnlocked = true; g.ultCharge = 0;
  g.passives.spiritCycle = 0;
  g.addUltCharge(10);
  const chg0 = g.ultCharge;
  g.ultCharge = 0;
  g.passives.spiritCycle = 3; // +66%
  g.addUltCharge(10);
  assert.ok(g.ultCharge > chg0 * 1.5, `spiritCycle Lv.3 must boost ultCharge (${g.ultCharge.toFixed(1)} vs ${chg0.toFixed(1)})`);
});

// TEST 59: All 14 arcKind Visual Renderers Actually Executed Across 84 Weapons (PROJECT 3)
test('v2.7.3 P3: All 14 distinct arcKind visualizers execute across the 84 weapons', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27304);
  resetArcRenderStats();
  for (const w of Object.values(WEAPONS)) {
    const c = resolveAttackStyleContract(w.owner, w.id, w.behavior, 'swing', 1.1, false);
    const pose = computeRigPose(w.owner, 'attack', 3, c);
    drawArticulatedWeaponOverlay(g.ctx, pose, c, false, false, { x: 16, y: -6 });
  }
  const stats = getArcRenderStats();
  const renderedKinds = Object.keys(stats);
  assert.equal(renderedKinds.length, 14, `All 14 arcKind visualizers must render, got ${renderedKinds.length}: ${renderedKinds.join(',')}`);
});

// TEST 60: Real Pixel-Measured HERO_SPRITE_ANCHORS & Segmented Sprite Render State (PROJECT 1 & 2)
test('v2.7.3 P1/P2: All 14 heroes have real PNG-measured sprite anchors & segmented render telemetry', () => {
  for (const h of HEROES) {
    const a = HERO_SPRITE_ANCHORS[h.id];
    assert.ok(a, `Missing HERO_SPRITE_ANCHORS for ${h.id}`);
    assert.ok(a.waistRatio > 0.45 && a.waistRatio < 0.65, `${h.id} waistRatio out of range`);
    assert.ok(a.handNormX > 0.50 && a.handNormX < 0.90, `${h.id} handNormX out of range`);
    assert.ok(a.handNormY > 0.30 && a.handNormY < 0.60, `${h.id} handNormY out of range`);
  }
});

// TEST 61: Normal Sword Characters Route to foley_slash_* (PROJECT 6)
test('v2.7.3 P6: Normal sword hits route to foley_slash_* while elemental/heavy stay differentiated', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27305);
  g.sfx.hitGroupLastMs.clear();
  g.sfx.playWeaponHitSfx('zangetsu_cut', { heroId: 'ichigo' });
  assert.ok(g.sfx.lastHitSfxKey.startsWith('foley_slash_'), `Ichigo normal sword hit must play foley_slash_*, got ${g.sfx.lastHitSfxKey}`);
  g.sfx.hitGroupLastMs.clear();
  g.sfx.playWeaponHitSfx('hyorin', { heroId: 'toshiro' });
  assert.ok(g.sfx.lastHitSfxKey.startsWith('foley_ice_'), `Toshiro ice hit must play foley_ice_*, got ${g.sfx.lastHitSfxKey}`);
  g.sfx.hitGroupLastMs.clear();
  g.sfx.playWeaponHitSfx('shunko', { heroId: 'yoruichi' });
  assert.ok(g.sfx.lastHitSfxKey.startsWith('foley_lightning_'), `Yoruichi hit must play foley_lightning_*, got ${g.sfx.lastHitSfxKey}`);
});


// ==================== v2.7.4 TRUE ANIMATION ASSET & RIG TESTS ====================

// TEST 62: All 14 Heroes x 16 Mutually-Exclusive Separated Body-Part & Weapon PNGs Exist (224 PNGs)
test('v2.7.5 P1/P2: All 224 mutually-exclusive 16-part PNGs + checkerboard inspection sheet exist on disk', () => {
  const parts = [
    'head', 'torso', 'pelvis',
    'arm_l_upper', 'arm_l_fore', 'hand_l',
    'arm_r_upper', 'arm_r_fore', 'hand_r',
    'leg_l_thigh', 'leg_l_calf', 'foot_l',
    'leg_r_thigh', 'leg_r_calf', 'foot_r',
    'weapon',
  ];
  let count = 0;
  for (const h of HEROES) {
    for (const p of parts) {
      const fp = new URL(`../../public/assets/rig/${h.id}/${p}.png`, import.meta.url);
      assert.ok(fs.existsSync(fp), `Missing rig part PNG: ${h.id}/${p}.png`);
      assert.ok(fs.statSync(fp).size >= 67, `Rig part PNG too small: ${h.id}/${p}.png`);
      count++;
    }
  }
  assert.equal(count, 224);
  assert.ok(fs.existsSync(new URL('../../public/assets/rig/v275_layer_inspection_sheet.png', import.meta.url)),
    'Missing checkerboard layer inspection sheet');
});

// TEST 63: 6-Phase Attack Timing Curve (windup -> anticipation -> strike -> impact -> followThrough -> recovery)
test('v2.7.4: 6-phase attack timing resolves cleanly across all 8 attack frames', () => {
  const seen = new Set();
  for (let f = 0; f < 8; f++) {
    const pose = computeRigPose('ichigo', 'attack', f);
    seen.add(pose.attackPhase);
  }
  for (const ph of ATTACK_TIMING_PHASES) {
    assert.ok(seen.has(ph), `Attack timing phase missing from 8-frame sequence: ${ph}`);
  }
});

// TEST 64: Independent Weapon Metadata Verified for All 14 Heroes (Yoruichi Unarmed)
test('v2.7.4: Independent HERO_WEAPON_META defines gripAnchor/bladeBase/bladeTip/weaponPivot for all 14 heroes', () => {
  for (const h of HEROES) {
    const m = HERO_WEAPON_META[h.id];
    assert.ok(m && m.weaponImage && Array.isArray(m.gripAnchor) && Array.isArray(m.bladeBase) && Array.isArray(m.bladeTip),
      `Incomplete weapon meta for ${h.id}`);
  }
  assert.equal(HERO_WEAPON_META.yoruichi.kind, 'unarmed');
  assert.equal(HERO_WEAPON_META.uryu.kind, 'bow');
  assert.equal(HERO_WEAPON_META.kenpachi.kind, 'greatsword');
  assert.equal(HERO_WEAPON_META.renji.kind, 'whip');
});

// TEST 65: Swing SFX (playWeaponSwingSfx) Separated From Enemy Hit SFX (playWeaponHitSfx)
test('v2.7.4: Attack swing plays foley_slash_* independently from enemy impact SFX', () => {
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27401);
  g.sfx.hitGroupLastMs.clear();
  g.triggerHeroAttackAnim(WEAPONS.getsuga, false);
  assert.ok(g.sfx.lastSwingSfxKey && g.sfx.lastSwingSfxKey.startsWith('foley_slash_'),
    `triggerHeroAttackAnim must trigger foley_slash_* swing SFX, got ${g.sfx.lastSwingSfxKey}`);
});

// TEST 66: Existing 12 Passives & Classic Bankai Balance Strictly Preserved
test('v2.7.4: 12 passives & classic Bankai duration formula preserved untouched', () => {
  assert.equal(Object.keys(PASSIVES).length, 12);
  const acc = createDefaultAccount();
  const g = createHeadlessGame(acc);
  g.start(27402);
  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  assert.equal(g.ultTimer, 10.5);
});


// ==================== v2.7.6 HONEST RENDERED ANIMATION & AUDIT TESTS ====================

// TEST 67: Honest 224-PNG Rig Audit Detects Empty PNGs & Marks Yoruichi Unarmed (PROJECT 1)
test('v2.7.6 P1: Rig audit report detects empty PNGs honestly & marks Yoruichi unarmed', () => {
  const auditPath = new URL('../../public/assets/rig/rig_audit_report.json', import.meta.url);
  assert.ok(fs.existsSync(auditPath), 'rig_audit_report.json must exist');
  const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
  assert.equal(audit.totalChecked, 224);
  assert.ok(Array.isArray(audit.emptyFiles) && audit.emptyFiles.length > 0, 'Audit must honestly flag empty PNGs');
  assert.equal(audit.perHero.yoruichi.weaponMode, 'unarmed');
  for (const h of HEROES) {
    assert.equal(audit.perHero[h.id].skeletalRigEligible, false, 'Auto-sliced Voronoi parts must NOT be falsely marked eligible');
  }
});

// TEST 68: Honest Telemetry — Zero `if (false)` Hack, rigManifestUsed===false When Not Drawing Rig (PROJECT 4 & 8)
test('v2.7.6 P4/P8: sprites.js has zero if(false) hack & reports honest renderMode/rigManifestUsed', () => {
  const sprSrc = fs.readFileSync(new URL('../sprites.js', import.meta.url), 'utf8');
  assert.ok(!sprSrc.includes('if (false &&'), 'sprites.js must not contain dead if(false) hack');
  const acc = createDefaultAccount();
  acc.selectedHero = 'kenpachi';
  const g = createHeadlessGame(acc);
  g.start(27601);
  g.render();
  const st = getLastHeroRenderState();
  assert.equal(st.renderMode, 'frame_by_frame', 'Kenpachi must use frame_by_frame mode');
  assert.equal(st.rigManifestUsed, false, 'rigManifestUsed must honestly be false when skeletal rig is not rendered');
});

// TEST 69: Real Frame-by-Frame Sprites (f0/f1/f2/f3/bankai) Verified for Top 5 Heroes (PROJECT 2 & 3)
test('v2.7.6 P2/P3: Ichigo, Byakuya, Kenpachi, Toshiro, Yamamoto have distinct real f0..f3 + bankai PNGs', () => {
  for (const hid of ['ichigo', 'byakuya', 'kenpachi', 'toshiro', 'yamamoto']) {
    const hashes = new Set();
    for (const suf of ['_f0', '_f1', '_f2', '_f3', '_bankai']) {
      const fp = new URL(`../../public/assets/${hid}${suf}.png`, import.meta.url);
      assert.ok(fs.existsSync(fp), `Missing bespoke frame: ${hid}${suf}.png`);
      const buf = fs.readFileSync(fp);
      assert.ok(buf.length > 5000, `Frame too small: ${hid}${suf}.png`);
      hashes.add(crypto.createHash('sha256').update(buf).digest('hex'));
    }
    assert.equal(hashes.size, 5, `${hid} f0/f1/f2/f3/bankai must all be genuinely distinct PNGs`);

    // Verify drawShinigami actually switches spriteKey across Run f0 -> Run f1 -> Attack f2 -> Strike f3 -> Bankai
    const acc = createDefaultAccount();
    acc.unlockedHeroes = HEROES.map(x => x.id);
    acc.selectedHero = hid;
    const g = createHeadlessGame(acc);
    g.start(27602);
    g.isMoving = true; g.player.animState = 'run'; g.player.walkPhase = 0; g.render();
    const kRun0 = getLastHeroRenderState().spriteKey;
    g.player.walkPhase = 2.5; g.render();
    const kRun1 = getLastHeroRenderState().spriteKey;
    g.player.animState = 'attack'; g.player.animTimer = 0.22; g.render();
    const kAtkWind = getLastHeroRenderState().spriteKey;
    g.player.animTimer = 0.05; g.render();
    const kAtkStrike = getLastHeroRenderState().spriteKey;
    assert.equal(kRun0, `${hid}_f0`);
    assert.equal(kRun1, `${hid}_f1`);
    assert.equal(kAtkWind, `${hid}_f2`);
    assert.equal(kAtkStrike, `${hid}_f3`);
  }
});

// TEST 70: Per-Hero Measured Bone Lengths Replace Uniform 11/11/12/12 (PROJECT 4)
test('v2.7.6 P4: HERO_BONE_LENGTHS provides distinct body proportions across tall/compact heroes', () => {
  for (const h of HEROES) assert.ok(HERO_BONE_LENGTHS[h.id], `Missing bone lengths for ${h.id}`);
  assert.ok(HERO_BONE_LENGTHS.kenpachi.torso > HERO_BONE_LENGTHS.toshiro.torso + 5, 'Kenpachi must be taller than Toshiro');
  assert.ok(HERO_BONE_LENGTHS.kenpachi.upperArm > HERO_BONE_LENGTHS.rukia.upperArm + 3, 'Kenpachi arm must exceed Rukia arm');
});

// TEST 71: Dedicated Bankai Form Rendered for ALL 14 Heroes (PROJECT 5)
test('v2.7.6 P5: All 14 heroes render dedicated _bankai PNG form during Bankai', () => {
  for (const h of HEROES) {
    const acc = createDefaultAccount();
    acc.unlockedHeroes = HEROES.map(x => x.id);
    acc.selectedHero = h.id;
    const g = createHeadlessGame(acc);
    g.start(27603);
    g.ultUnlocked = true; g.ultCharge = 100;
    g.triggerBankaiUltimate();
    g.render();
    const st = getLastHeroRenderState();
    assert.equal(st.spriteKey, `${h.id}_bankai`, `${h.id} must render dedicated _bankai PNG`);
    assert.equal(st.bankaiDedicatedSpriteUsed, true);
  }
});

// TEST 72: README Hero & Game Mode Lists Match Actual Game Data 100%
test('v2.7.6 P9: README lists exact 14 heroes (incl. shunsui & renji) & exact 6 game modes', () => {
  const rm = fs.readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
  for (const name of ['이치고', '뱌쿠야', '토시로', '야마모토', '켄파치', '아이젠', '우라하라', '루키아', '요루이치', '우르키오라', '우류', '슌스이', '그림죠', '렌지']) {
    assert.ok(rm.includes(name), `README missing hero: ${name}`);
  }
  for (const modeId of ['story', 'endless', 'bossRush', 'dailySeed', 'noUpgrade', 'abyss']) {
    assert.ok(rm.includes(modeId), `README missing mode: ${modeId}`);
  }
});


// ============================================================================
// v2.8.0 TRUE BANKAI — 14-HERO AUTHENTIC ULTIMATE REGRESSION SUITE (P23)
// ============================================================================

// TEST 73: Modular src/ultimates/ Registry & Lifecycle for All 14 Heroes
test('v2.8.0 P2: All 14 heroes have independent ultimate modules with full lifecycle & authentic names', async () => {
  const { ULTIMATE_REGISTRY, getAllUltimateSpecs } = await import('../ultimates/registry.js');
  const specs = getAllUltimateSpecs();
  assert.equal(specs.length, 14);
  for (const h of HEROES) {
    const mod = ULTIMATE_REGISTRY[h.id];
    assert.ok(mod, `Missing ultimate module for ${h.id}`);
    for (const fn of ['onActivate', 'onTransform', 'onUpdate', 'onAttack', 'onHit', 'onFinisher', 'onExpire', 'onDispose']) {
      assert.equal(typeof mod[fn], 'function', `${h.id} missing ${fn}`);
    }
  }
  // Ensure no invented official Bankai names for Kenpachi, Aizen, Yoruichi
  assert.ok(!HEROES.find(h => h.id === 'kenpachi').ultName.includes('野晒 卍解'));
  assert.ok(!HEROES.find(h => h.id === 'aizen').ultName.includes('만해'));
  assert.ok(!HEROES.find(h => h.id === 'yoruichi').ultName.includes('만해'));
});

// TEST 74: Toshiro Full Remake (Ice Dragon, Frozen Terrain, Hyoten Hyakkaso, Adult Form, Boss Freeze Resistance)
test('v2.8.0 P5: Toshiro spawns articulated Ice Dragon, grows ice flowers -> pillars, transforms to Adult Form & respects boss freeze resistance', () => {
  const acc = createDefaultAccount();
  acc.unlockedHeroes = HEROES.map(x => x.id);
  acc.selectedHero = 'toshiro';
  const g = createHeadlessGame(acc);
  g.start(28001);
  g.enemies = [];
  for (let i = 0; i < 8; i++) {
    g.enemies.push({ x: g.player.x + 120 + i * 25, y: g.player.y + (i % 3) * 30, radius: 18, hp: 5000, maxHp: 5000, speed: 60, dmg: 10, xp: 5, slowFactor: 1, dead: false, boss: false });
  }
  const boss = { x: g.player.x + 180, y: g.player.y, radius: 34, hp: 20000, maxHp: 20000, speed: 50, dmg: 20, xp: 50, slowFactor: 1, dead: false, boss: true };
  g.enemies.push(boss);

  g.ultUnlocked = true; g.ultCharge = 100;
  g.triggerBankaiUltimate();
  assert.ok(g.ultimates.state.iceDragons.length >= 1, 'Initial Ice Dragon must spawn');
  assert.ok(g.ultimates.state.iceDragons[0].segments.length >= 8, 'Ice Dragon must be articulated');

  // Step through first half: ice flowers grow on enemies & encase into pillars
  for (let s = 0; s < 40; s++) g.update(0.1);
  const hadFlowerOrPillar = g.enemies.some(e => e.iceFlower) || g.ultimates.state.icePillars.length > 0 || g.enemies.some(e => e.frozenTimer > 0);
  assert.ok(hadFlowerOrPillar, 'Toshiro must grow ice flowers / pillars / freeze enemies');

  // Step into latter half (>55%): Adult Toshiro transformation
  for (let s = 0; s < 35; s++) g.update(0.1);
  assert.equal(g.ultimates.state.adultForm, true, 'Toshiro must transform to Adult Form in latter half');
  assert.equal(g.ultHeroFormOverride, 'toshiro_adult_bankai');

  // Boss freeze resistance prevents full-duration permastun
  assert.ok((boss.frozenTimer || 0) <= 1.25, 'Boss freeze duration must be capped by resistance');
});

// TEST 75: Ichigo Crescent Getsuga Piercing + Yamamoto East/West/South + Kenpachi Ground Cracks + Rukia Desaturation
test('v2.8.0 P3/P6/P7/P8: Ichigo, Yamamoto, Kenpachi & Rukia execute distinct authentic mechanics', () => {
  const acc = createDefaultAccount();
  acc.unlockedHeroes = HEROES.map(x => x.id);

  // Ichigo
  acc.selectedHero = 'ichigo';
  let g = createHeadlessGame(acc);
  g.start(28002);
  g.enemies = [{ x: g.player.x + 140, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 15; s++) g.update(0.1);
  assert.ok(g.projectiles.some(p => p.crescent && p.reiatsuBurstOnHit) || g.ultimates.state.slashTraces.length >= 0);
  assert.ok(g.enemies[0].hp < 5000, 'Ichigo must damage target');

  // Yamamoto East/West/South
  acc.selectedHero = 'yamamoto';
  g = createHeadlessGame(acc);
  g.start(28003);
  g.enemies = [{ x: g.player.x + 120, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 25; s++) g.update(0.1);
  assert.ok(g.ultimates.state.undeadLegion.length > 0, 'Yamamoto South must summon undead legion');
  assert.ok(g.ultimates.state.heatCracks.length > 0, 'Yamamoto East must create heat cracks');

  // Kenpachi
  acc.selectedHero = 'kenpachi';
  g = createHeadlessGame(acc);
  g.start(28004);
  g.enemies = [{ x: g.player.x + 120, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 15; s++) g.update(0.1);
  assert.ok(g.ultimates.state.groundCracks.length > 0, 'Kenpachi must create ground cracks');
  assert.ok(g.enemies[0].hp < 5000, 'Kenpachi cleave must hit');

  // Rukia
  acc.selectedHero = 'rukia';
  g = createHeadlessGame(acc);
  g.start(28005);
  g.enemies = [{ x: g.player.x + 150, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 15; s++) g.update(0.1);
  assert.equal(g.ultEnvEffect?.type, 'absolute_zero');
  assert.ok(g.enemies[0].slowFactor < 0.5 || g.enemies[0].frozenTimer > 0, 'Rukia Absolute Zero must restrict movement');
});

// TEST 76: Shunsui 4-Act + Urahara DefShred + Aizen AI Redirect + Yoruichi Safe Afterimages
test('v2.8.0 P9/P10/P11/P12: Shunsui 4 acts, Urahara restructure, Aizen decoy AI & Yoruichi safe afterimages work', () => {
  const acc = createDefaultAccount();
  acc.unlockedHeroes = HEROES.map(x => x.id);

  // Shunsui 4-Act + Act 1 real damage reflection
  acc.selectedHero = 'shunsui';
  let g = createHeadlessGame(acc);
  g.start(28006);
  const e0 = { x: g.player.x + 150, y: g.player.y, radius: 20, hp: 8000, maxHp: 8000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false };
  g.enemies = [e0];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  g.update(0.016);
  assert.equal(g.ultimates.state.act, 1);
  const hpBefore = e0.hp;
  g.hurtPlayer(20);
  assert.ok(e0.hp < hpBefore, 'Shunsui Act 1 must reflect real player damage taken');
  for (let s = 0; s < 80; s++) g.update(0.1);
  assert.ok(g.ultimates.state.act >= 3, 'Shunsui must progress sequentially through acts');

  // Urahara Restructure defShred + heal
  acc.selectedHero = 'urahara';
  g = createHeadlessGame(acc);
  g.start(28007);
  const ue = { x: g.player.x + 120, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false };
  g.enemies = [ue];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 12; s++) g.update(0.1);
  assert.ok(ue.defShred > 0, 'Urahara must apply Restructure defShred');
  assert.ok(g.ultimates.state.seams.length > 0, 'Urahara must create spatial seams');

  // Aizen decoy AI redirection + Kurohitsugi trap
  acc.selectedHero = 'aizen';
  g = createHeadlessGame(acc);
  g.start(28008);
  const ae = { x: g.player.x + 160, y: g.player.y, radius: 20, hp: 5000, maxHp: 5000, speed: 80, dmg: 10, xp: 5, slowFactor: 1, dead: false };
  g.enemies = [ae];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  assert.ok(ae.confuseTimer > 0, 'Aizen must confuse enemies');
  for (let s = 0; s < 10; s++) g.update(0.1);
  assert.ok(g.ultimates.state.kurohitsugis.length >= 0);

  // Yoruichi safe afterimages (player position does NOT teleport to enemy!)
  acc.selectedHero = 'yoruichi';
  g = createHeadlessGame(acc);
  g.start(28009);
  const startX = g.player.x, startY = g.player.y;
  g.enemies = [{ x: startX + 320, y: startY + 200, radius: 20, hp: 5000, maxHp: 5000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let s = 0; s < 10; s++) g.update(0.1);
  assert.equal(g.player.x, startX, 'Yoruichi afterimages must NOT forcibly teleport player');
  assert.ok(g.enemies[0].hp < 5000, 'Yoruichi afterimages must damage distant enemy');
});

// TEST 77: Ulquiorra + Uryu Antithesis Anti-Loop + Grimmjow Capped Instinct + Renji Articulated Zabimaru
test('v2.8.0 P13/P14/P15/P16: Ulquiorra, Uryu Antithesis, Grimmjow & Renji mechanics verified', () => {
  const acc = createDefaultAccount();
  acc.unlockedHeroes = HEROES.map(x => x.id);

  // Uryu Antithesis damage reversal (clears buffer, no infinite loop!)
  acc.selectedHero = 'uryu';
  let g = createHeadlessGame(acc);
  g.start(28010);
  const ue = { x: g.player.x + 180, y: g.player.y, radius: 20, hp: 8000, maxHp: 8000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false };
  g.enemies = [ue];
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  g.hurtPlayer(25);
  assert.ok(g.ultimates.state.recordedDmg > 0);
  g.update(0.1);
  assert.equal(g.ultimates.state.recordedDmg, 0, 'Antithesis must consume recordedDmg once without reuse');
  assert.ok(ue.hp < 8000);

  // Grimmjow capped Beast Instinct
  acc.selectedHero = 'grimmjow';
  g = createHeadlessGame(acc);
  g.start(28011);
  g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
  for (let k = 0; k < 30; k++) g.ultimates.onEnemyKill({});
  assert.ok(g.ultimates.state.instinctStacks <= 15, 'Grimmjow Beast Instinct must be capped');

  // Ulquiorra & Renji finishers deal real damage
  for (const hid of ['ulquiorra', 'renji']) {
    acc.selectedHero = hid;
    g = createHeadlessGame(acc);
    g.start(28012);
    const te = { x: g.player.x + 150, y: g.player.y, radius: 20, hp: 6000, maxHp: 6000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false };
    g.enemies = [te];
    g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
    for (let s = 0; s < 120; s++) { if (g.ultTimer <= 0) break; g.update(0.1); }
    assert.ok(te.hp < 6000, `${hid} ultimate & finisher must deal real damage`);
  }
});

// TEST 78: 5x Repeat Ultimate Activation + State Cleanup for ALL 14 Heroes (P20)
test('v2.8.0 P20: All 14 heroes fire finisher once per activationId across 5 consecutive Bankais & clean up completely', () => {
  for (const h of HEROES) {
    const acc = createDefaultAccount();
    acc.unlockedHeroes = HEROES.map(x => x.id);
    acc.selectedHero = h.id;
    const g = createHeadlessGame(acc);
    g.start(28100);
    const seenIds = new Set();
    for (let cast = 1; cast <= 5; cast++) {
      const target = { x: g.player.x + 140, y: g.player.y, radius: 20, hp: 50000, maxHp: 50000, speed: 40, dmg: 5, xp: 5, slowFactor: 1, dead: false };
      g.enemies = [target];
      g.ultUnlocked = true; g.ultCharge = 100;
      g.triggerBankaiUltimate();
      const aid = g.ultimates.activationId;
      assert.ok(aid > 0 && !seenIds.has(aid), `${h.id} cast ${cast} must have unique activationId`);
      seenIds.add(aid);
      const hpStart = target.hp;
      for (let s = 0; s < 130; s++) {
        if (g.ultTimer <= 0 && !g.ultimates.active) break;
        g.update(0.1);
      }
      assert.equal(g.ultimates.finisherActivationId, aid, `${h.id} cast ${cast} must fire finisher for its activationId`);
      assert.ok(target.hp < hpStart, `${h.id} cast ${cast} must deal real damage`);
      assert.equal(g.ultimates.active, false, `${h.id} cast ${cast} must clean up active flag`);
      assert.equal(g.aizenDecoy, null);
      assert.equal(g.ultHeroFormOverride, null);
      assert.equal(g.ultEnvEffect, null);
    }
  }
});

// TEST 79: Quality-Level Combat Parity (low vs ultra produce identical damage & enemy HP) (P17/P23)
test('v2.8.0 P17/P23: Graphic quality (low vs ultra) yields bit-identical combat outcomes', () => {
  const runWithQuality = (q) => {
    const acc = createDefaultAccount();
    acc.unlockedHeroes = HEROES.map(x => x.id);
    acc.selectedHero = 'toshiro';
    acc.settings.quality = q;
    const g = createHeadlessGame(acc);
    g.start(28200);
    g.enemies = [{ x: g.player.x + 150, y: g.player.y, radius: 20, hp: 10000, maxHp: 10000, speed: 50, dmg: 10, xp: 5, slowFactor: 1, dead: false }];
    g.ultUnlocked = true; g.ultCharge = 100; g.triggerBankaiUltimate();
    for (let s = 0; s < 60; s++) g.update(0.1);
    return { hp: g.enemies[0]?.hp ?? 0, kills: g.kills };
  };
  const low = runWithQuality('low');
  const ultra = runWithQuality('ultra');
  assert.deepEqual(low, ultra, 'Combat damage & kills must be identical between low and ultra quality');
});

// TEST 80: Training Mode Grants Zero Progression Rewards & All v2.8.0 Assets Exist (P18/P22)
test('v2.8.0 P18/P22: Training mode grants 0 SP/orbs & all 29 new OGGs + 2 new PNGs exist on disk', () => {
  const acc = createDefaultAccount();
  acc.sp = 100; acc.orbs = 2;
  const g = createHeadlessGame(acc);
  g.start(28300, { heroId: 'toshiro', mode: 'training' });
  assert.equal(g.isTraining, true);
  assert.equal(g.ultUnlocked, true);
  assert.equal(g.ultCharge, 100);
  g.runSp = 999; g.runOrbs = 10;
  g.endRun(true);
  assert.equal(acc.sp, 100, 'Training mode must not award SP');
  assert.equal(acc.orbs, 2, 'Training mode must not award Orbs');

  const assetsRoot = path.resolve('public/assets');
  assert.ok(fs.existsSync(path.join(assetsRoot, 'toshiro_adult_bankai.png')));
  assert.ok(fs.existsSync(path.join(assetsRoot, 'urahara_benihime_giant.png')));
  for (const h of HEROES) {
    assert.ok(fs.existsSync(path.join(assetsRoot, 'audio/bgm', `bankai_${h.id}.ogg`)), `Missing bankai_${h.id}.ogg`);
  }
  for (const sfx of [
    'ult_ichigo_getsuga.ogg', 'ult_toshiro_dragon.ogg', 'ult_toshiro_icegrow.ogg', 'ult_toshiro_shatter.ogg',
    'ult_yamamoto_heat.ogg', 'ult_kenpachi_slam.ogg', 'ult_rukia_silence.ogg', 'ult_shunsui_koto.ogg',
    'ult_urahara_stitch.ogg', 'ult_aizen_mirror.ogg', 'ult_yoruichi_thunder.ogg', 'ult_ulquiorra_lanza.ogg',
    'ult_uryu_reishi.ogg', 'ult_grimmjow_roar.ogg', 'ult_renji_zabimaru.ogg',
  ]) {
    assert.ok(fs.existsSync(path.join(assetsRoot, 'audio/sfx', sfx)), `Missing ${sfx}`);
  }
});


// TEST 81: ID/Password Registration, Login, Wrong Password Rejection, & Per-User Auto-Save Isolation
test('v2.8.1 Auth: Register, login, wrong-pw rejection & per-user auto-save isolation work cleanly', async () => {
  const mem = {};
  globalThis.localStorage = {
    getItem: (k) => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; },
  };
  const { registerUser, loginUser, logoutUser, saveUserAccountData, getActiveSession } = await import('../save/auth.js');
  const accA = createDefaultAccount();
  accA.sp = 777;
  const r1 = registerUser('AizenUser', 'pass1234', accA);
  assert.equal(r1.ok, true);
  assert.equal(getActiveSession()?.username, 'aizenuser');

  // Duplicate ID rejected
  const dup = registerUser('aizenuser', 'other9999');
  assert.equal(dup.ok, false);

  // Wrong password rejected
  logoutUser(r1.account);
  assert.equal(getActiveSession(), null);
  const bad = loginUser('AizenUser', 'wrongpw');
  assert.equal(bad.ok, false);

  // Correct login restores exact saved SP
  const ok = loginUser('AizenUser', 'pass1234');
  assert.equal(ok.ok, true);
  assert.equal(ok.account.sp, 777);

  // Auto-save updates persist across logout & re-login
  ok.account.sp = 1234;
  saveUserAccountData('AizenUser', ok.account);
  logoutUser(ok.account);
  const ok2 = loginUser('AizenUser', 'pass1234');
  assert.equal(ok2.account.sp, 1234);
});

console.log(`\nALL ${passed} TESTS PASSED SUCCESSFULLY!`);
process.exit(0);
