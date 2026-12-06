import { resolveAttackStyleContract, ANIM_FPS, ANIM_FRAME_COUNTS } from './rig_animation.js';
import { spawnHitImpact } from './fx.js';
import { applyStoryStageClear } from './save/storage.js';
import { TutorialManager } from './tutorial.js';
import { StageHazardManager } from './hazards.js';
import { CinematicManager } from './cinematics.js';
// BLEACH: SOUL SURVIVORS v2.0 COMPLETE — Core Game Engine
// Fixes & Systems:
// - Unified pauseReasons Set + visibilitychange auto-pause
// - Level-up choice queue (zero lost level-ups) + 3 Upgrade Modes (Instant / Queued / Auto) + Reroll/Banish/Skip
// - runId-based reward deduplication (Story -> Endless never double-pays!)
// - Story Clear requires 300s + Final Boss Defeated (Final Showdown phase if boss alive) + Multi-Boss HUD
// - Exact stat parity with Lobby + 14 Hero Passives + 14 R Ultimates + 6 Biomes + 18 Bosses (2-phase)
import { HEROES } from './data/heroes.js';
import { MAX_WEAPONS, WEAPONS } from './data/weapons.js';
import { MAX_PASSIVES, PASSIVES } from './data/passives.js';
import { BOSS_CC_MUL, STAGES, BOSSES, DIFFICULTIES } from './data/stages.js';
import { evaluateAchievements } from './data/achievements.js';
import { SpatialGrid } from './spatial.js';
import { drawBiomeFloor, drawAmbientAtmosphere } from './biomes.js';
import { preloadSprites, drawShinigami, drawEnemy } from './sprites.js';
import {
  spawnDeathBurst, updateFx, drawZonesAndSummons,
  drawProjectiles, drawFx, drawAnimeScreenOverlay, drawOffscreenPointer,
} from './fx.js';
import { updateWeaponsSystem, applyStatus } from './weapons.js';
import { activateHeroUltimate, updateHeroUltimate } from './abilities.js';
import { UltimateManager } from './ultimates/manager.js';

function makeSeededRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Game {
  constructor(canvas, sfx, account, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sfx = sfx;
    this.cinematics = new CinematicManager();
    this.ultimates = new UltimateManager(this);
    this.tutorial = new TutorialManager(account, ui);
    this.hazards = new StageHazardManager();
    this._lastRenderMs = performance.now();
    this.account = account;
    this.ui = ui;

    this.grid = new SpatialGrid(64);
    this.running = false;
    this.pauseReasons = new Set();
    this.rafId = null;
    this.lastTime = 0;

    this.speedMul = account.settings.gameSpeed || 1;
    this.zoom = account.settings.cameraZoom || 1.0;
    this.activePointers = new Map();
    this.pinchStartDist = 0;
    this.pinchStartZoom = 1.0;

    this.keys = {};
    this.joy = { active: false, id: null, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };

    this.resize();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.running && !this.isPaused()) {
        this.addPause('manual');
        this.ui.showPause(this);
      }
    });
    this.bindInputs();
    preloadSprites();
  }

  isPaused() { return this.pauseReasons.size > 0; }
  addPause(reason) { this.pauseReasons.add(reason); }
  removePause(reason) {
    this.pauseReasons.delete(reason);
    if (!this.isPaused()) this.lastTime = performance.now();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (!this.running) return;
      this.keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!this.isPaused()) this.triggerDash();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        if (!this.isPaused()) this.triggerBankaiUltimate();
      } else if (e.code === 'KeyT') {
        e.preventDefault();
        if (!this.isPaused()) this.cycleSpeed();
      } else if (e.code === 'KeyE') {
        if (!this.isPaused() && this.pendingLevelUps.length > 0) this.openNextQueuedLevelUp();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!this.pauseReasons.has('levelup') && !this.pauseReasons.has('result')) {
          this.toggleManualPause();
        }
      }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    this.canvas.addEventListener('wheel', (e) => {
      if (!this.running || this.isPaused()) return;
      e.preventDefault();
      this.setZoom(this.zoom + (e.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: false });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.running || this.isPaused()) return;
      this.sfx.init();
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 2) {
        this.joy.active = false;
        this.joy.dx = 0; this.joy.dy = 0;
        const pts = [...this.activePointers.values()];
        this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        this.pinchStartZoom = this.zoom;
      } else if (this.activePointers.size === 1) {
        this.joy.active = true;
        this.joy.id = e.pointerId;
        this.joy.sx = e.clientX; this.joy.sy = e.clientY;
        this.joy.cx = e.clientX; this.joy.cy = e.clientY;
        this.joy.dx = 0; this.joy.dy = 0;
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (this.activePointers.size === 2 && this.pinchStartDist > 0) {
        const pts = [...this.activePointers.values()];
        const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (curDist > 10) this.setZoom(this.pinchStartZoom * (curDist / this.pinchStartDist));
        return;
      }
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      this.joy.cx = e.clientX; this.joy.cy = e.clientY;
      const dx = this.joy.cx - this.joy.sx, dy = this.joy.cy - this.joy.sy;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) { this.joy.dx = dx / dist; this.joy.dy = dy / dist; }
      else { this.joy.dx = 0; this.joy.dy = 0; }
    });
    const endJoy = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) this.pinchStartDist = 0;
      if (this.joy.active && e.pointerId === this.joy.id) {
        this.joy.active = false;
        this.joy.dx = 0; this.joy.dy = 0;
      }
    };
    window.addEventListener('pointerup', endJoy);
    window.addEventListener('pointercancel', endJoy);
  }

  start(customSeed = null, opts = null) {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.pauseReasons.clear();

    this.runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const todayStr = new Date().toISOString().slice(0, 10);
    this.dailyDate = todayStr;
    const seedKey = customSeed || (this.account.gameMode === 'dailySeed' ? `daily_${todayStr}` : null);
    this.rand = seedKey ? makeSeededRng(String(seedKey)) : Math.random;
    this.choiceTokenSeq = 0;
    this.activeChoiceToken = 0;
    this.rewardedSp = 0;
    this.rewardedOrbs = 0;
    this.resultShown = false;

    if (opts?.heroId) this.account.selectedHero = opts.heroId;
    this.hero = HEROES.find(h => h.id === this.account.selectedHero) || HEROES[0];
    this.heroId = this.hero.id;
    this.stage = STAGES.find(s => s.id === this.account.selectedStage) || STAGES[0];
    this.diff = DIFFICULTIES.find(d => d.id === this.account.selectedDiff) || DIFFICULTIES[0];
    this.mode = opts?.mode || this.account.gameMode || 'story';
    this.noUpgrade = this.mode === 'noUpgrade';
    this.isAbyss = this.mode === 'abyss';
    this.abyssFloor = this.isAbyss ? Math.max(1, this.account.abyss?.selectedFloor || 1) : 0;
    this.abyssHpMul = this.isAbyss ? Math.pow(1.16, this.abyssFloor - 1) : 1;
    this.abyssDmgMul = this.isAbyss ? Math.min(4.8, 1 + (this.abyssFloor - 1) * 0.10) : 1;
    this.abyssSpdMul = this.isAbyss ? Math.min(1.42, 1 + (this.abyssFloor - 1) * 0.015) : 1;
    this.abyssGoalTime = this.isAbyss ? 180 : 300;

    this.heroStars = this.noUpgrade ? 0 : ((this.account.stars && this.account.stars[this.hero.id]) || 0);
    const permHp = this.noUpgrade ? 0 : ((this.account.perm.hp || 0) * 14 + (this.account.transcendPerm?.hp || 0) * 25);
    const maxHp = Math.round(this.hero.hp + permHp + (this.heroStars >= 1 ? 20 : 0));

    this.player = {
      x: 0, y: 0, vx: 0, vy: 0, facingX: 1,
      walkPhase: 0, swingPhase: 0, animState: 'idle', animTimer: 0, animClock: 0, animFrame: 0, attackStyle: 'horizontalSlash', attackContract: null,
      hp: maxHp, maxHp, shield: 0, shieldTimer: 12,
      speed: this.hero.speed,
      lv: 1, xp: 0, xpNeed: 24,
      invuln: 0, dashCd: 0, dashMaxCd: 2.4, dashTime: 0, dashDx: 1, dashDy: 0,
      shunpoBuffTimer: 0, grimmjowHasteTimer: 0, rukiaStillTimer: 0, yoruichiDist: 0,
    };

    this.weapons = [];
    this.passives = {};
    this.banished = new Set();
    this.dmgByWeapon = {};
    this.statusDmg = 0;
    this.dmgTaken = 0;
    this.dashUses = 0;
    this.ultUsesThisRun = 0;
    this.ultFinisherFired = false;
    this.aizenDecoy = null;
    this.levelUpOpenCount = 0;
    this.pendingLevelUps = [];
    this.modalChoiceLock = false;

    this.enemies = [];
    this.activeBosses = [];
    this.projectiles = [];
    this.enemyProjs = [];
    this.zones = [];
    this.summons = [];
    this.gems = [];
    this.chests = [];
    this.items = [];
    this.fx = [];
    this.floatTexts = [];
    this.afterimages = [];

    this.elapsed = 0;
    this.kills = 0;
    this.killStreak = 0;
    this.maxKillStreak = 0;
    this.streakTimer = 0;
    this.bossKills = 0;
    this.tookHitDuringBoss = false;
    this.combo = 0;
    this.comboTimer = 0;
    this.runSp = 0;
    this.runOrbs = 0;
    this.spawnTimer = 0;
    this.itemSpawnTimer = 18;
    this.eliteTimer = 28;
    this.bossIdx = 0;
    this.finalBossSpawned = false;
    this.finalBossDefeated = false;
    this.finalShowdown = false;
    this.nextEndlessBossTime = 315;
    this.bossRushTimer = 12;
    this.endless = this.mode === 'endless';
    this.isTraining = this.mode === 'training';
    this.wave = 1;
    this.biomeShiftIdx = STAGES.findIndex(st => st.id === this.stage.id);
    this.reviveLeft = (!this.noUpgrade && this.account.awakenings?.hogyokuRevive) ? 1 : 0;
    this.rerollsLeft = 1 + (!this.noUpgrade && this.account.awakenings?.quickStart ? 1 : 0);

    this.shake = 0;
    this.hitstop = 0;
    this.cutinTimer = 0;
    this.orbitAngle = 0;
    this.hudTimer = 0;
    this.minimapTimer = 0;
    this.isMoving = false;
    this.ultimates?.expire('startRun');
    this.ultUnlocked = this.isTraining ? true : false;
    this.ultCharge = this.isTraining ? 100 : 0;
    this.ultHeroFormOverride = null;
    this.ultEnvEffect = null;
    this.ultTimer = 0;
    this.ultCooldown = 0;
    this.ultMaxTimer = 12;
    this.ultTick = 0;
    this.ultPhase = 0;

    // Starting weapon + Limit Break start level bonus
    this.addWeapon(this.hero.startWeapon, true);
    if (this.heroStars >= 2) this.addWeapon(this.hero.startWeapon, true);
    if (this.heroStars >= 5) this.addWeapon(this.hero.startWeapon, true);

    this.running = true;
    this.ui.onGameStart(this);
    this.sfx.init();
    this.cinematics.applySettings(this.account.settings);
    this.cinematics.stop(null);
    this.hazards.reset(this.stage?.hazard || null);
    this.tutorial.account = this.account;
    this.tutorial.startIfNeeded();
    this.lastUnlockedProgression = null;
    this.sfx.preloadCore?.(this.heroId);
    this.sfx.playVoice?.(this.heroId, 'start_1', { priority: 6 });
    this.sfx.startBgm(() => this.running && !this.isPaused(), this.stage?.biome || 'karakura', this.isAbyss);

    // 1st Awakening: immediate level-up choice on launch
    if (!this.noUpgrade && this.account.awakenings?.quickStart) {
      this.enqueueLevelUp('1단계 각성 · 초기 강화 선택');
    }

    this.lastTime = performance.now();
    const loop = (now) => {
      try {
        const dt = Math.min(Math.max(0, (now - this.lastTime) / 1000), 0.05);
        this.lastTime = now;
        if (this.running && !this.isPaused()) {
          if (this.hitstop > 0) {
            this.hitstop = Math.max(0, this.hitstop - dt);
          } else {
            const steps = this.speedMul >= 3 ? 3 : this.speedMul > 1.25 ? 2 : 1;
            const stepDt = (dt * this.speedMul) / steps;
            for (let sIdx = 0; sIdx < steps; sIdx++) {
              if (!this.running || this.isPaused()) break;
              this.update(stepDt);
            }
          }
        }
        if (this.running) {
          this.render();
        }
      } catch (err) {
        console.error('[Game Loop Error Recovered]', err);
      } finally {
        if (this.running) {
          this.rafId = requestAnimationFrame(loop);
        }
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  dispose() {
    this.ultimates?.dispose?.();
    this.cinematics?.dispose?.();
    this.sfx?.stopBgm?.(0.1);
  }

  stopToLobby() {
    this.running = false;
    this.pauseReasons.clear();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.ultimates?.expire('stopToLobby');
    this.cinematics?.stop(this);
    this.sfx.stopBgm();
    this.ui.onReturnLobby();
  }

  setZoom(val) {
    this.zoom = Math.max(0.55, Math.min(1.55, Math.round(val * 100) / 100));
    this.account.settings.cameraZoom = this.zoom;
    this.ui.saveAccount();
    this.ui.updateZoomLabel(this.zoom);
  }

  cycleSpeed() {
    const order = [1, 1.5, 2, 3];
    const idx = order.indexOf(this.speedMul);
    this.speedMul = order[(idx + 1) % order.length];
    this.account.settings.gameSpeed = this.speedMul;
    this.ui.saveAccount();
    this.ui.updateSpeedButton(this.speedMul);
  }

  toggleManualPause() {
    if (!this.running) return;
    if (this.pauseReasons.has('manual')) {
      this.removePause('manual');
      this.ui.hidePause();
    } else {
      this.addPause('manual');
      this.ui.showPause(this);
    }
  }

  // ==================== EXACT STAT FORMULAS (MATCHING LOBBY 1:1) ====================
  _perm(k) { return this.noUpgrade ? 0 : (this.account.perm[k] || 0); }
  _tPerm(k) { return this.noUpgrade ? 0 : (this.account.transcendPerm?.[k] || 0); }
  hasAwakening(id) { return !this.noUpgrade && !!(this.account.awakenings && this.account.awakenings[id]); }

  getAtkMul() {
    const starAtk = (this.heroStars >= 1 ? 0.12 : 0) + (this.heroStars >= 5 ? 0.35 : 0);
    // Asymptotic infinite transcendence scaling so endgame stays rewarding without breaking balance
    const tAtk = this._tPerm('atk') > 0 ? Math.log2(1 + this._tPerm('atk')) * 0.18 : 0;
    let mul = this.hero.dmgMul * (1 + this._perm('atk') * 0.05 + starAtk + tAtk) * (1 + (this.passives.reiatsu || 0) * 0.14);

    // Character-specific passives!
    if (this.hero.id === 'ichigo') {
      if (this.player.shunpoBuffTimer > 0) mul *= 1.35;
      mul *= (1 + Math.min(0.30, this.combo * 0.006));
    } else if (this.hero.id === 'kenpachi') {
      const lostPct = Math.max(0, 1 - this.player.hp / Math.max(1, this.player.maxHp));
      mul *= (1 + Math.min(0.70, lostPct * 0.9));
    } else if (this.hero.id === 'urahara' && this.player.shield > 0) {
      mul *= 1.20;
    }
    return mul;
  }

  getCritChance() {
    let c = 0.14 + this._perm('crit') * 0.02 + (this.passives.critFocus || 0) * 0.07;
    if (this.hero.id === 'rukia' && this.player.rukiaStillTimer > 0.6) c += 0.25;
    return Math.min(0.95, c);
  }

  getCritDmgMul() {
    let m = 1.75 + this._perm('critDmg') * 0.10 + (this.passives.keenEdge || 0) * 0.25;
    if (this.hero.id === 'uryu') m += 0.40;
    return m;
  }

  getCdMul() {
    // Attack speed reduces cooldown smoothly: cdMul = 1 / (1 + atkSpdBonus), clamped >= 0.35
    const tSpd = this._tPerm('atkSpd') > 0 ? Math.log2(1 + this._tPerm('atkSpd')) * 0.08 : 0;
    let atkSpd = this._perm('atkSpd') * 0.03 + (this.passives.haste || 0) * 0.10 + tSpd;
    if (this.ultTimer > 0 && this.hero.id === 'ichigo') atkSpd += 0.45;
    if (this.hero.id === 'grimmjow') {
      const close = this.grid.query(this.player.x, this.player.y, 140);
      if (close.length > 0) atkSpd += 0.25;
    }
    return Math.max(0.35, 1 / (1 + atkSpd));
  }

  getAreaMul() {
    let a = 1 + this._perm('area') * 0.03 + (this.passives.area || 0) * 0.15;
    if (this.hero.id === 'rukia' && this.player.rukiaStillTimer > 0.6) a *= 1.20;
    return a;
  }

  getBonusProj() {
    const pLv = this._perm('proj');
    return (pLv >= 10 ? 2 : pLv >= 5 ? 1 : 0) + (this.passives.multiReishi || 0);
  }

  getAbyssFloorModifier(floor = this.abyssFloor) {
    if (!floor || floor < 1) return '';
    if (floor % 50 === 0) return '영왕의 축복 (50층 돌파 보상)';
    if (floor % 25 === 0) return '심연 수호자 출현';
    if (floor % 10 === 0) return '영압 폭풍 (적 가속·고보상)';
    if (floor % 5 === 0) return '특수 보스 결전층';
    return `심연 ${floor}층`;
  }

  isFeverActive() { return this.killStreak >= 50 && this.streakTimer > 0; }

  getMoveSpeed() {
    let spd = this.player.speed * (1 + this._perm('spd') * 0.025 + (this.passives.shunpoMastery || 0) * 0.09);
    if (this.ultTimer > 0 && (this.hero.id === 'ichigo' || this.hero.id === 'yoruichi' || this.hero.id === 'grimmjow')) spd *= 1.32;
    if (this.player.grimmjowHasteTimer > 0) spd *= 1.20;
    if (this.isFeverActive()) spd *= 1.10;
    return spd;
  }

  getMagnetRadius() {
    return 98 * (1 + this._perm('magnet') * 0.10 + (this.passives.soulHarvest || 0) * 0.25);
  }

  getDefMul() {
    let red = this._perm('def') * 0.02 + (this.passives.reiatsuBarrier || 0) * 0.07;
    if (this.ultTimer > 0 && this.hero.id === 'kenpachi') red += 0.35;
    if (this.ultTimer > 0 && this.hero.id === 'yamamoto') red += 0.25;
    return Math.max(0.25, 1 - red);
  }

  getStatusMul() {
    return 1 + this._perm('status') * 0.06 + (this.passives.soulResonance || 0) * 0.22;
  }

  addUltCharge(raw) {
    if (this.isFeverActive()) raw *= 1.20;
    if (!this.ultUnlocked || this.ultTimer > 0 || this.ultCharge >= 100) return;
    const mul = (this.heroStars >= 4 ? 1.35 : 1.0)
      * (1 + this._perm('ultChg') * 0.05 + (this.passives.spiritCycle || 0) * 0.22);
    this.ultCharge = Math.min(100, this.ultCharge + raw * mul);
  }

  // ==================== WEAPONS, PASSIVES & LEVEL-UP QUEUE ====================
  addWeapon(id, silent = false) {
    const def = WEAPONS[id];
    if (!def) return;
    const existing = this.weapons.find(w => w.id === id);
    if (existing) {
      if (existing.lv < 5) existing.lv++;
      if (existing.id === this.hero.startWeapon && existing.lv >= 5 && !this.ultUnlocked) {
        this.ultUnlocked = true;
        this.ultCharge = 100;
      }
    } else if (this.weapons.length < MAX_WEAPONS) {
      this.weapons.push({ id, lv: 1, evo: false, evoLv: 1, cd: 0.16 });
      if (!this.dmgByWeapon[id]) this.dmgByWeapon[id] = 0;
      if (!this.account.codex.weapons.includes(id)) this.account.codex.weapons.push(id);
    }
    if (!silent) this.ui.updateHud(this);
  }

  evolveWeapon(id) {
    const w = this.weapons.find(x => x.id === id);
    if (!w || w.evo) return;
    w.evo = true;
    w.evoLv = 1;
    w.cd = 0.05;
    if (!this.account.codex.evos.includes(id)) this.account.codex.evos.push(id);
    if (id === this.hero.startWeapon) {
      this.ultUnlocked = true;
      this.ultCharge = 100;
    }
    const def = WEAPONS[id];
    if (this.account.settings.showCutin !== false) {
      this.ui.showCutin(this.hero.portrait, '卍解 · 초월 진화', def.evoName);
      this.cutinTimer = 2.0;
    }
    this.hitstop = 0.12;
    this.shake = 14 * (this.account.settings.shakeIntensity ?? 1);
    this.sfx.bankai();
    this.fx.push({ type: 'ring', x: this.player.x, y: this.player.y, r: 18, maxR: 320, color: def.evoColor, life: 0.5, maxLife: 0.5 });
    this.ui.updateHud(this);
  }

  addPassive(id) {
    const p = PASSIVES[id];
    if (!p) return;
    const cur = this.passives[id] || 0;
    if (cur < p.maxLv) {
      this.passives[id] = cur + 1;
      if (!this.account.codex.passives.includes(id)) this.account.codex.passives.push(id);
      if (id === 'resonance') {
        this.player.maxHp += 24;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 24);
      }
    }
    this.ui.updateHud(this);
  }

  canEvolve(w) { return !w.evo && w.lv >= 5; }
  hasEvoSynergy(w) { return (this.passives[WEAPONS[w.id].passive] || 0) >= 1; }
  hasBankaiActive() { return this.ultTimer > 0; }

  triggerHeroAttackAnim(wDef, evolved = false) {
    if (!this.player) return;
    const isHeavy = !!(evolved || wDef?.behavior === 'meleeCleave' || wDef?.behavior === 'beam' || wDef?.behavior === 'meteor' || wDef?.behavior === 'executeMark');
    const contract = resolveAttackStyleContract(
      this.hero?.id || 'ichigo',
      wDef?.id || this.hero?.startWeapon,
      wDef?.behavior || 'slashWave',
      'swing',
      isHeavy ? 1.25 : 1.0,
      isHeavy
    );
    this.player.attackContract = contract;
    this.player.attackStyle = contract.animationType;
    if (this.ultTimer > 0) {
      this.player.animState = 'awakening';
      this.player.swingPhase = Math.max(this.player.swingPhase, 1.0);
      return;
    }
    if (this.player.dashTime > 0) return;
    // Smooth non-jittering transition: do not reset animClock mid-swing if already swinging!
    const nextState = isHeavy ? 'heavy' : 'attack';
    if (this.player.animState !== nextState) {
      this.player.animState = nextState;
      this.player.animClock = 0;
    }
    this.player.animTimer = Math.max(this.player.animTimer || 0, isHeavy ? 0.34 : 0.24);
    this.player.swingPhase = Math.max(this.player.swingPhase, isHeavy ? 1.15 : 0.85);
    this.sfx?.playWeaponSwingSfx?.(wDef?.id, { heavy: isHeavy, heroId: this.hero?.id });
  }

  triggerDash() {
    if (this.player.dashCd > 0) return;
    let dx = this.player.vx, dy = this.player.vy;
    const mag = Math.hypot(dx, dy);
    if (mag > 0.1) { dx /= mag; dy /= mag; } else { dx = this.player.facingX; dy = 0; }
    this.player.dashDx = dx; this.player.dashDy = dy;
    this.player.dashTime = 0.16;
    this.player.invuln = Math.max(this.player.invuln, this.heroStars >= 3 ? 0.45 : 0.30);
    const cdRed = Math.max(0.35, 1 - this._perm('dashCd') * 0.03 - (this.passives.shunpoMastery || 0) * 0.10)
      * (this.heroStars >= 3 ? 0.75 : 1.0)
      * (this.hero.id === 'yoruichi' ? 0.70 : 1.0)
      * (this.ultTimer > 0 && this.hero.id === 'ichigo' ? 0.50 : 1.0);
    this.player.dashCd = Math.max(0.45, this.player.dashMaxCd * cdRed);
    this.player.shunpoBuffTimer = 2.5;
    this.dashUses++;
    this.tutorial?.onShunpoUsed();
    this.sfx.dash();
    this.fx.push({ type: 'ring', x: this.player.x, y: this.player.y, r: 8, maxR: 58, color: this.hero.color, life: 0.24, maxLife: 0.24 });
  }

  triggerBankaiUltimate() {
    if (!this.ultUnlocked || this.ultTimer > 0 || this.ultCharge < 100) return;
    activateHeroUltimate(this);
    this.tutorial?.onBankaiUsed();
  }

  // ==================== MAIN UPDATE LOOP ====================
  update(dt) {
    const rawDt = dt;
    if (this.cinematics?.active) {
      this.cinematics.update(rawDt, this);
      // Visual cinematics animate independently so full/short/minimal yield identical combat outcomes
    }
    this.elapsed += dt;
    if (this.ultCooldown > 0) this.ultCooldown = Math.max(0, this.ultCooldown - dt);
    if (this.streakTimer > 0) { this.streakTimer -= dt; if (this.streakTimer <= 0) this.killStreak = 0; }
    this.orbitAngle += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 38);
    if (this.player.swingPhase > 0) this.player.swingPhase = Math.max(0, this.player.swingPhase - dt * 14);
    if (this.player.shunpoBuffTimer > 0) this.player.shunpoBuffTimer = Math.max(0, this.player.shunpoBuffTimer - dt);
    if (this.player.grimmjowHasteTimer > 0) this.player.grimmjowHasteTimer = Math.max(0, this.player.grimmjowHasteTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.cutinTimer > 0) {
      this.cutinTimer -= dt;
      if (this.cutinTimer <= 0) this.ui.hideCutin();
    }

    // Passive HP regen & Ulquiorra Super-Regeneration
    const regen = (this.passives.resonance || 0) * 0.9 + (this.hero.id === 'ulquiorra' ? 1.6 : 0);
    if (regen > 0 && this.player.hp < this.player.maxHp) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + regen * dt);
    }

    // Reiatsu Barrier periodic shield
    const barLv = this.passives.reiatsuBarrier || 0;
    if (barLv > 0) {
      this.player.shieldTimer -= dt;
      if (this.player.shieldTimer <= 0) {
        this.player.shieldTimer = 12;
        this.player.shield = Math.max(this.player.shield, barLv * 12);
      }
    }

    // Movement
    let ix = 0, iy = 0;
    if (this.keys.KeyW || this.keys.ArrowUp) iy -= 1;
    if (this.keys.KeyS || this.keys.ArrowDown) iy += 1;
    if (this.keys.KeyA || this.keys.ArrowLeft) ix -= 1;
    if (this.keys.KeyD || this.keys.ArrowRight) ix += 1;
    if (this.joy.active && (this.joy.dx !== 0 || this.joy.dy !== 0)) { ix = this.joy.dx; iy = this.joy.dy; }
    const len = Math.hypot(ix, iy);
    if (len > 0) { ix /= len; iy /= len; }

    if (this.player.dashCd > 0) this.player.dashCd = Math.max(0, this.player.dashCd - dt);
    if (this.player.invuln > 0) this.player.invuln = Math.max(0, this.player.invuln - dt);

    const prevX = this.player.x, prevY = this.player.y;
    if (this.player.dashTime > 0) {
      this.player.dashTime -= dt;
      const dashSpd = this.getMoveSpeed() * 3.3;
      this.player.x += this.player.dashDx * dashSpd * dt;
      this.player.y += this.player.dashDy * dashSpd * dt;
      this.afterimages.push({ x: this.player.x, y: this.player.y, facingX: this.player.facingX, life: 0.2, maxLife: 0.2 });
    } else {
      const spd = this.getMoveSpeed();
      this.player.vx = ix * spd; this.player.vy = iy * spd;
      this.player.x += this.player.vx * dt; this.player.y += this.player.vy * dt;
      if (Math.abs(ix) > 0.05) this.player.facingX = ix > 0 ? 1 : -1;
      this.isMoving = len > 0.05;
      if (this.isMoving) this.player.walkPhase += dt * 13;
    }

    // Hero movement passives (Rukia still gauge & Yoruichi lightning trail)
    if (!this.isMoving) this.player.rukiaStillTimer += dt;
    else this.player.rukiaStillTimer = 0;

    if (this.hero.id === 'yoruichi') {
      this.player.yoruichiDist += Math.hypot(this.player.x - prevX, this.player.y - prevY);
      if (this.player.yoruichiDist >= 165) {
        this.player.yoruichiDist = 0;
        if (this.zones.length < 10) {
          this.zones.push({ weaponId: this.hero.startWeapon, x: this.player.x, y: this.player.y, radius: 68, dmg: 22 * this.getAtkMul(), color: '#facc15', life: 1.8, maxLife: 1.8, tick: 0, slow: 0.35 });
        }
      }
    }

    this.hazards?.update(dt, this);
    // v2.7.2 FPS-independent articulated animation state machine & frame clock
    if (this.ultTimer > 0) {
      this.player.animState = 'awakening';
    } else if (this.player.dashTime > 0) {
      if (this.player.animState !== 'dash') this.player.animClock = 0;
      this.player.animState = 'dash';
    } else if (this.player.animTimer > 0) {
      this.player.animTimer -= dt;
      if (this.player.animTimer <= 0) {
        this.player.animState = this.isMoving ? 'run' : 'idle';
        this.player.animClock = 0;
      }
    } else {
      const baseState = this.isMoving ? 'run' : 'idle';
      if (this.player.animState !== baseState) {
        this.player.animState = baseState;
        this.player.animClock = 0;
      }
    }
    this.player.animClock = (this.player.animClock || 0) + dt;
    const _fps = ANIM_FPS[this.player.animState] || 10;
    const _cnt = ANIM_FRAME_COUNTS[this.player.animState] || 4;
    this.player.animFrame = Math.floor(this.player.animClock * _fps) % _cnt;
    if (this.isMoving) this.tutorial?.onPlayerMove(Math.hypot(this.player.vx, this.player.vy) * dt);
    this.updateSpawning(dt);

    this.grid.clear();
    for (let i = 0; i < this.enemies.length; i++) this.grid.insert(this.enemies[i]);

    updateWeaponsSystem(this, dt);
    updateHeroUltimate(this, dt);
    this.updateZonesAndSummons(dt);
    this.updateProjectiles(dt);
    this.updateEnemyProjs(dt);
    this.updateEnemies(dt);
    this.updatePickups(dt);
    updateFx(this.fx, dt);

    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const t = this.floatTexts[i];
      t.y -= (t.crit ? 40 : 26) * dt;
      t.life -= dt;
      if (t.life <= 0) this.floatTexts.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }

    // FIXED (Project 1-3): Story victory requires 300s AND Final Boss Defeated!
    if (!this.endless && this.mode !== 'bossRush') {
      if (this.elapsed >= this.abyssGoalTime && !this.finalBossSpawned) {
        const pool = this.stage.bossPool;
        const allIds = Object.keys(BOSSES);
        const finalId = this.isAbyss ? allIds[(this.abyssFloor * 3) % allIds.length] : pool[pool.length - 1];
        const baseDef = BOSSES[finalId];
        const tag = this.isAbyss
          ? (this.abyssFloor % 25 === 0 ? `[심연 수호자 ${this.abyssFloor}F] ` : this.abyssFloor % 5 === 0 ? `[특수 보스 ${this.abyssFloor}F] ` : `[심연 ${this.abyssFloor}F] `)
          : '';
        this.spawnBoss({ ...baseDef, name: tag + baseDef.name }, true);
      }
      if (this.elapsed >= this.abyssGoalTime && this.finalBossSpawned) {
        if (this.finalBossDefeated) {
          this.endRun(true);
          return;
        } else if (!this.finalShowdown) {
          this.finalShowdown = true;
          this.ui.showCutin(this.hero.portrait, '결전 단계 · FINAL SHOWDOWN', '최종 보스를 처치하여 전장을 정화하라!');
          this.cutinTimer = 2.2;
        }
      }
    } else if (this.mode === 'bossRush' && this.bossKills >= 6) {
      this.endRun(true);
      return;
    }

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) {
      this.hudTimer = 0.1;
      this.ui.updateHud(this);
    }
  }

  updateSpawning(dt) {
    const newWave = Math.floor(this.elapsed / 30) + 1;
    if (newWave > this.wave) {
      this.wave = newWave;
      if (this.endless && this.wave > 1 && (this.wave - 1) % 4 === 0) {
        this.biomeShiftIdx = (this.biomeShiftIdx + 1) % STAGES.length;
        this.stage = STAGES[this.biomeShiftIdx];
        this.ui.showCutin(this.hero.portrait, `∞ WAVE ${this.wave} · 차원 전환`, this.stage.name);
        this.cutinTimer = 2.0;
      }
    }

    // Boss Rush mode spawns a boss every 25s
    if (this.mode === 'bossRush') {
      this.bossRushTimer -= dt;
      if (this.bossRushTimer <= 0 && this.activeBosses.length < 2) {
        this.bossRushTimer = 25;
        const allIds = Object.keys(BOSSES);
        const pickId = allIds[(this.bossIdx++) % allIds.length];
        this.spawnBoss(BOSSES[pickId], false);
      }
    } else {
      const pool = this.stage.bossPool;
      const bossTimes = [60, 150, 240];
      if (this.bossIdx < bossTimes.length && this.elapsed >= bossTimes[this.bossIdx]) {
        const bId = pool[Math.min(pool.length - 1, this.bossIdx)];
        const isFinal = this.bossIdx === bossTimes.length - 1;
        this.spawnBoss(BOSSES[bId], isFinal);
        this.bossIdx++;
      } else if (this.endless && this.bossIdx >= bossTimes.length && this.elapsed >= this.nextEndlessBossTime && this.activeBosses.length < 2) {
        this.nextEndlessBossTime = this.elapsed + 75;
        const allIds = Object.keys(BOSSES);
        const base = BOSSES[allIds[Math.floor(this.rand() * allIds.length)]];
        const scale = Math.max(1.25, 1 + (this.elapsed - 240) / 140);
        this.spawnBoss({ ...base, name: '각성 ' + base.name, hp: Math.max(500, Math.round(base.hp * scale)) }, false);
      }
    }

    this.eliteTimer -= dt;
    if (this.eliteTimer <= 0 && this.enemies.length < 105) {
      this.eliteTimer = Math.max(16, (30 - this.wave * 0.5) / (this.diff.eliteRate || 1));
      this.spawnElite();
    }

    const rate = Math.max(0.16, (0.76 - this.elapsed * 0.0017) / this.stage.spawnMul);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 100) {
      this.spawnTimer = rate;
      const batch = this.elapsed > 180 ? 3 : this.elapsed > 75 ? 2 : 1;
      for (let b = 0; b < batch; b++) this.spawnMob();
    }

    this.itemSpawnTimer -= dt;
    if (this.itemSpawnTimer <= 0 && this.items.length < 8) {
      this.itemSpawnTimer = 20 + this.rand() * 6;
      const ang = this.rand() * Math.PI * 2;
      const d = 240 + this.rand() * 170;
      const roll = this.rand();
      const kind = roll < 0.48 ? 'heal' : roll < 0.86 ? 'magnet' : 'bomb';
      this.items.push({ kind, x: this.player.x + Math.cos(ang) * d, y: this.player.y + Math.sin(ang) * d, pulse: 0 });
    }
  }

  spawnMob() {
    const angle = this.rand() * Math.PI * 2;
    const dist = (Math.max(this.width, this.height) * 0.56) / Math.max(0.55, this.zoom) + 80;
    const x = this.player.x + Math.cos(angle) * dist;
    const y = this.player.y + Math.sin(angle) * dist;
    const t = this.elapsed;
    const scaleHp = (1 + t / 54) * this.stage.hpMul * this.diff.hpMul * this.abyssHpMul;
    const scaleSpd = Math.min(1.75, this.stage.spdMul * (this.diff.spdMul || 1) * this.abyssSpdMul);

    const roll = this.rand();
    let type = 'hollow', hp = 28 * scaleHp, speed = 88 * scaleSpd, radius = 15, dmg = 10 * this.diff.dmgMul, xp = 4;
    if (t > 45 && roll < 0.22) { type = 'runner'; hp = 22 * scaleHp; speed = 136 * scaleSpd; radius = 13; dmg = 12 * this.diff.dmgMul; xp = 5; }
    else if (t > 90 && roll < 0.4) { type = 'menos'; hp = 100 * scaleHp; speed = 64 * scaleSpd; radius = 23; dmg = 18 * this.diff.dmgMul; xp = 12; }
    else if (t > 135 && roll < 0.56) { type = 'arrancar'; hp = 68 * scaleHp; speed = 114 * scaleSpd; radius = 16; dmg = 16 * this.diff.dmgMul; xp = 9; }

    this.enemies.push({
      type, x, y, hp: Math.max(10, hp), maxHp: Math.max(10, hp), speed, radius, dmg, xp,
      slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0,
      confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: this.rand() * 100,
    });
  }

  spawnElite() {
    const angle = this.rand() * Math.PI * 2;
    const dist = (Math.max(this.width, this.height) * 0.54) / Math.max(0.55, this.zoom) + 60;
    const scaleHp = (1 + this.elapsed / 42) * this.stage.hpMul * this.diff.hpMul;
    const hp = Math.max(120, Math.round(320 * scaleHp));
    this.enemies.push({
      type: 'arrancar', elite: true,
      x: this.player.x + Math.cos(angle) * dist, y: this.player.y + Math.sin(angle) * dist,
      hp, maxHp: hp, speed: 112 * this.stage.spdMul, radius: 24, dmg: 20 * this.diff.dmgMul, xp: 28,
      color: '#fbbf24', slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0,
      confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: false, dead: false, seed: this.rand() * 100,
    });
  }

  spawnBoss(def, isFinal = false) {
    if (!def) return;
    const angle = this.rand() * Math.PI * 2;
    const dist = 390;
    const hp = Math.max(400, Math.round(def.hp * this.stage.hpMul * this.diff.hpMul * this.abyssHpMul));
    const boss = {
      type: 'boss', bossId: def.id, name: def.name,
      patterns: def.patterns || ['charge', 'cero'], phases: def.phases || 1, phase: 1,
      isFinal,
      x: this.player.x + Math.cos(angle) * dist, y: this.player.y + Math.sin(angle) * dist,
      hp, maxHp: hp, speed: def.speed * Math.min(1.5, this.stage.spdMul * (this.diff.spdMul || 1)),
      radius: def.radius, dmg: def.dmg * this.diff.dmgMul, xp: 65, color: def.color,
      slowTimer: 0, slowFactor: 1, frozenTimer: 0, burnTimer: 0, burnStacks: 0, burnDps: 0,
      confuseTimer: 0, markTimer: 0, chillStacks: 0, hitFlash: 0, boss: true, dead: false, seed: this.rand() * 100,
      skillCd: 2.2, pendingAng: null, pendingPattern: null, telegraphTimer: 0,
    };
    if (isFinal) this.finalBossSpawned = true;
    this.tookHitDuringBoss = false;
    this.enemies.push(boss);
    this.activeBosses.push(boss);
    if (this.account.settings.showCutin !== false) {
      this.ui.showCutin(this.hero.portrait, isFinal ? '⚠ 최종 보스 출현' : '⚠ 보스 출현', def.name);
      this.cutinTimer = 2.1;
    }
    this.shake = 12 * (this.account.settings.shakeIntensity ?? 1);
    this.sfx.playBossEvent?.('spawn') || this.sfx.bossWarn();
    this.ui.showBossWarning?.(def, isFinal);
  }

  findNearestEnemy(x, y, maxRange = 640) {
    let best = null, bestD = maxRange * maxRange;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.dead || e.hp <= 0) continue;
      const d2 = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d2 < bestD) { bestD = d2; best = e; }
    }
    return best;
  }

  updateZonesAndSummons(dt) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      if (z.life <= 0) { this.zones.splice(i, 1); continue; }
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.35;
        const near = this.grid.query(z.x, z.y, z.radius + 20);
        for (const e of near) {
          if (e.dead || e.hp <= 0) continue;
          const dx = z.x - e.x, dy = z.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d <= z.radius + e.radius) {
            if (z.pull && !e.boss && d > 8) { e.x += (dx / d) * z.pull * 0.25; e.y += (dy / d) * z.pull * 0.25; }
            if (z.burn) applyStatus(this, e, 'burn');
            if (z.chill) applyStatus(this, e, 'chill');
            if (z.slow || this.hero.id === 'urahara') {
              const cc = e.boss ? BOSS_CC_MUL : 1;
              e.slowTimer = Math.max(e.slowTimer, 0.8 * cc);
              e.slowFactor = Math.min(e.slowFactor, 1 - (z.slow || 0.3) * cc);
            }
            this.damageEnemy(e, z.dmg, z.weaponId, z.color, z.x, z.y);
          }
        }
      }
    }

    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i];
      s.life -= dt;
      if (s.life <= 0) { this.summons.splice(i, 1); continue; }
      const tgt = this.findNearestEnemy(s.x, s.y, 480);
      if (tgt) {
        const dx = tgt.x - s.x, dy = tgt.y - s.y;
        const d = Math.hypot(dx, dy) || 1;
        s.x += (dx / d) * 280 * dt;
        s.y += (dy / d) * 280 * dt;
        if (d < tgt.radius + 18) {
          const near = this.grid.query(s.x, s.y, s.radius + 20);
          for (const e of near) {
            if (e.dead || e.hp <= 0) continue;
            if (Math.hypot(e.x - s.x, e.y - s.y) <= s.radius + e.radius) {
              if (s.burn) applyStatus(this, e, 'burn');
              if (s.confuse) applyStatus(this, e, 'confuse');
              this.damageEnemy(e, s.dmg, s.weaponId, s.color, s.x, s.y);
            }
          }
          this.fx.push({ type: 'explosion', x: s.x, y: s.y, r: s.radius, color: s.color, life: 0.3, maxLife: 0.3 });
          this.summons.splice(i, 1);
        }
      }
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.life <= 0) { this.projectiles.splice(i, 1); continue; }
      if (p.homing) {
        const tgt = this.findNearestEnemy(p.x, p.y, 360);
        if (tgt) {
          const desired = Math.atan2(tgt.y - p.y, tgt.x - p.x);
          const spd = Math.hypot(p.vx, p.vy);
          p.vx += (Math.cos(desired) * spd - p.vx) * Math.min(1, dt * 6.8);
          p.vy += (Math.sin(desired) * spd - p.vy) * Math.min(1, dt * 6.8);
          p.angle = Math.atan2(p.vy, p.vx);
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;

      const candidates = this.grid.query(p.x, p.y, p.radius + 36);
      for (const e of candidates) {
        if (e.dead || e.hp <= 0 || p.hitSet.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + p.radius) {
          p.hitSet.add(e);
          if (p.burn) applyStatus(this, e, 'burn');
          if (p.chill) applyStatus(this, e, 'chill');
          if (p.confuse) applyStatus(this, e, 'confuse', p.confuse / 2.5);
          if (p.mirrorBurstRad) {
            const mRad = p.mirrorBurstRad;
            const mNear = this.grid.query(e.x, e.y, mRad + 16);
            for (const s of mNear) {
              if (s !== e && !s.dead && s.hp > 0 && Math.hypot(s.x - e.x, s.y - e.y) <= mRad + s.radius) {
                applyStatus(this, s, 'confuse', (p.confuse || 2.5) / 2.5);
                this.damageEnemy(s, p.dmg * 0.65, p.weaponId, p.color, e.x, e.y);
              }
            }
            this.fx.push({ type: 'mirrorShatter', x: e.x, y: e.y, r: mRad, color: p.color || '#e879f9', life: 0.34, maxLife: 0.34 });
          }
          const pierceBonus = this.hero.id === 'uryu' ? (1 + p.hitSet.size * 0.10) : 1.0;
          this.damageEnemy(e, p.dmg * pierceBonus, p.weaponId, p.color, p.x, p.y, 1.0, !!p.guaranteedCrit);
          if (p.reiatsuBurstOnHit) this.ultimates?.onHit(e, p.dmg, { proj: p });

          if (p.kind === 'iceOrb') {
            const splash = this.grid.query(p.x, p.y, p.blastRadius + 24);
            for (const s of splash) {
              if (s.dead || s.hp <= 0) continue;
              if (Math.hypot(s.x - p.x, s.y - p.y) <= p.blastRadius + s.radius) {
                applyStatus(this, s, 'chill');
                if (s !== e) this.damageEnemy(s, p.dmg * 0.72, p.weaponId, p.color, p.x, p.y);
              }
            }
            this.fx.push({ type: 'ring', x: p.x, y: p.y, r: 12, maxR: p.blastRadius, color: p.color, life: 0.3, maxLife: 0.3 });
          }

          p.pierce--;
          if (p.pierce <= 0) { this.projectiles.splice(i, 1); break; }
        }
      }
    }
  }

  updateEnemyProjs(dt) {
    for (let i = this.enemyProjs.length - 1; i >= 0; i--) {
      const ep = this.enemyProjs[i];
      ep.life -= dt;
      if (ep.life <= 0) { this.enemyProjs.splice(i, 1); continue; }
      ep.x += ep.vx * dt; ep.y += ep.vy * dt;
      if (Math.hypot(ep.x - this.player.x, ep.y - this.player.y) < ep.radius + 14) {
        this.hurtPlayer(ep.dmg);
        this.enemyProjs.splice(i, 1);
      }
    }
  }

  updateEnemies(dt) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead || e.hp <= 0) { this.enemies.splice(i, 1); continue; }

      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.slowTimer > 0) { e.slowTimer -= dt; if (e.slowTimer <= 0) e.slowFactor = 1; }
      if (e.frozenTimer > 0) e.frozenTimer -= dt;
      if (e.bossFreezeImmunity > 0) e.bossFreezeImmunity -= dt;
      if (e.defShredTimer > 0) { e.defShredTimer -= dt; if (e.defShredTimer <= 0) e.defShred = 0; }
      if (e.confuseTimer > 0) e.confuseTimer -= dt;
      if (e.markTimer > 0) e.markTimer -= dt;

      // Burn DoT
      if (e.bleedTimer > 0) {
        e.bleedTimer -= dt;
        const bdmg = (e.bleedDps || 16) * dt;
        if (bdmg > 0) {
          e.hp -= bdmg;
          if (e.hp <= 0 && !e.dead) {
            this.damageEnemy(e, 1, 'dot', '#f43f5e', this.player.x, this.player.y, 0);
            if (e.dead) continue;
          }
        }
      }
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        const bDmg = e.burnDps * Math.max(1, e.burnStacks * 0.5) * dt;
        if (bDmg > 0.5) {
          this.statusDmg += bDmg;
          this.damageEnemy(e, bDmg, null, '#f97316');
          if (e.dead) continue;
        }
      }

      // Boss 2-Phase transition at 50% HP
      if (e.boss && e.phases >= 2 && e.phase === 1 && e.hp <= e.maxHp * 0.5) {
        e.phase = 2;
        e.speed *= 1.18;
        this.fx.push({ type: 'ring', x: e.x, y: e.y, r: 20, maxR: 260, color: e.color, life: 0.5, maxLife: 0.5 });
        this.shake = 12 * (this.account.settings.shakeIntensity ?? 1);
      }

      const dx = this.player.x - e.x, dy = this.player.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (e.frozenTimer <= 0) {
        if (e.confuseTimer > 0) {
          // Confused enemy attacks nearest other enemy!
          const nearAlly = this.grid.query(e.x, e.y, 120).find(o => o !== e && !o.dead && o.hp > 0);
          if (nearAlly) {
            const cx = nearAlly.x - e.x, cy = nearAlly.y - e.y, cd = Math.hypot(cx, cy) || 1;
            e.x += (cx / cd) * e.speed * 0.85 * dt;
            e.y += (cy / cd) * e.speed * 0.85 * dt;
            if (cd < e.radius + nearAlly.radius + 4 && (!e._confHit || this.elapsed - e._confHit > 0.5)) {
              e._confHit = this.elapsed;
              this.damageEnemy(nearAlly, e.dmg * 1.4, this.hero.startWeapon, '#c084fc', e.x, e.y);
            }
          } else {
            e.x -= (dx / dist) * e.speed * 0.55 * dt;
            e.y -= (dy / dist) * e.speed * 0.55 * dt;
          }
        } else {
          const spd = e.speed * e.slowFactor;
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
        }
      }

      // Boss Telegraphed Multi-Pattern Attacks
      if (e.boss) {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            const ang = e.pendingAng;
            const pat = e.pendingPattern;
            if (pat === 'charge' || pat === 'blink') {
              const jump = pat === 'blink' ? 190 : 140;
              e.x += Math.cos(ang) * jump; e.y += Math.sin(ang) * jump;
              this.fx.push({ type: 'ring', x: e.x, y: e.y, r: 10, maxR: 88, color: e.color, life: 0.3, maxLife: 0.3 });
            } else if (pat === 'respira' || pat === 'poisonNova') {
              // Expanding decay/toxic zone + radial bolts
              const cnt = e.phase === 2 ? 10 : 7;
              for (let s = 0; s < cnt; s++) {
                const a = ang + (s / cnt) * Math.PI * 2;
                this.enemyProjs.push({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, radius: 11, dmg: e.dmg * 0.78, color: e.color, life: 3.0 });
              }
              this.fx.push({ type: 'ring', x: e.x, y: e.y, r: 24, maxR: 220, color: e.color, life: 0.65, maxLife: 0.65 });
              if (Math.hypot(this.player.x - e.x, this.player.y - e.y) < 170) this.hurtPlayer(e.dmg * 0.7);
            } else if (pat === 'pierceRay') {
              // Ultra-fast narrow telegraphed piercing beam (Gin / Bazz-B / Haschwalth)
              this.fx.push({ type: 'beam', x: e.x, y: e.y, angle: ang, length: 420, width: 26, color: e.color, life: 0.28, maxLife: 0.28 });
              const cos = Math.cos(ang), sin = Math.sin(ang);
              const rx = this.player.x - e.x, ry = this.player.y - e.y;
              const along = rx * cos + ry * sin;
              if (along > 0 && along < 420 && Math.abs(-rx * sin + ry * cos) < 22) this.hurtPlayer(e.dmg * 1.15);
            } else if (pat === 'kurohitsugi' || pat === 'holyRain') {
              // Fair delayed box/pillar detonation at the telegraphed spot (dodgeable with Shunpo!)
              const tx = (typeof e.pendingTx === 'number') ? e.pendingTx : this.player.x;
              const ty = (typeof e.pendingTy === 'number') ? e.pendingTy : this.player.y;
              this.fx.push({ type: pat === 'kurohitsugi' ? 'kurohitsugi' : 'explosion', x: tx, y: ty, r: 95, color: e.color, life: 0.5, maxLife: 0.5 });
              if (Math.hypot(this.player.x - tx, this.player.y - ty) < 88) this.hurtPlayer(e.dmg * 0.95);
            } else if (pat === 'ring') {
              const cnt = e.phase === 2 ? 10 : 7;
              for (let s = 0; s < cnt; s++) {
                const a = ang + (s / cnt) * Math.PI * 2;
                this.enemyProjs.push({ x: e.x, y: e.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, radius: 9, dmg: e.dmg * 0.8, color: e.color, life: 2.6 });
              }
            } else {
              const shots = (pat === 'oscuras' || pat === 'ceroMetralleta' || pat === 'holyRain') ? 5 : 3;
              for (let s = 0; s < shots; s++) {
                const a = ang + (s - (shots - 1) / 2) * 0.22;
                this.enemyProjs.push({ x: e.x, y: e.y, vx: Math.cos(a) * 305, vy: Math.sin(a) * 305, radius: 10, dmg: e.dmg * 0.85, color: e.color, life: 2.7 });
              }
            }
            this.sfx.boom();
          }
        } else {
          e.skillCd -= dt;
          if (e.skillCd <= 0) {
            e.skillCd = e.phase === 2 ? 2.1 : 2.8;
            e.pendingAng = Math.atan2(dy, dx);
            e.pendingPattern = e.patterns[Math.floor(this.rand() * e.patterns.length)];
            e.telegraphTimer = 0.6;
            e.telegraphMax = 0.6;
            e.pendingTx = this.player.x;
            e.pendingTy = this.player.y;
            this.sfx.playBossEvent?.('telegraph', { vol: 0.65 });
            this.tutorial?.onBossTelegraphSeen();
            this.fx.push({ type: 'telegraph', x: e.x, y: e.y, angle: e.pendingAng, length: 340, color: e.color, life: 0.6, maxLife: 0.6 });
          }
        }
      }

      // Crowd separation
      const near = this.grid.query(e.x, e.y, e.radius * 2);
      for (let j = 0; j < near.length; j++) {
        const o = near[j];
        if (o === e || o.dead) continue;
        const sx = e.x - o.x, sy = e.y - o.y;
        const sd = Math.hypot(sx, sy);
        const minD = e.radius + o.radius;
        if (sd > 0.1 && sd < minD) {
          const push = (minD - sd) * 0.32;
          e.x += (sx / sd) * push * dt * 10;
          e.y += (sy / sd) * push * dt * 10;
        }
      }

      if (dist < e.radius + 14) this.hurtPlayer(e.dmg * (e.weakenFactor || 1));
      const despawnDist = Math.max(1600, (Math.max(this.width, this.height) * 0.72) / Math.max(0.55, this.zoom) + 420);
      if (!e.boss && dist > despawnDist) this.enemies.splice(i, 1);
    }
  }

  damageEnemy(e, amount, weaponId, color, srcX = null, srcY = null, kbMul = 1.0, forceCrit = false) {
    if (!e || e.dead || e.hp <= 0) return false;

    // Positional & Status Hero Passives
    let mult = 1.0;
    const distToPlayer = Math.hypot(e.x - this.player.x, e.y - this.player.y);
    if (this.hero.id === 'byakuya' && distToPlayer >= 110 && distToPlayer <= 340) mult *= 1.22;
    else if (this.hero.id === 'yamamoto' && distToPlayer <= 155) mult *= 1.28;
    else if (this.hero.id === 'ulquiorra' && distToPlayer >= 230) mult *= 1.25;
    else if (this.hero.id === 'aizen' && e.confuseTimer > 0) mult *= 1.30;
    else if (this.hero.id === 'shunsui' && (e.hp / e.maxHp) <= 0.35) mult *= 1.60;
    if (e.defShred > 0) mult *= (1 + e.defShred);

    const isCrit = forceCrit || (this.hero.id === 'shunsui' && e.markTimer > 0) || this.rand() < this.getCritChance();
    const dmg = Math.max(1, Math.round(amount * mult * (isCrit ? this.getCritDmgMul() : 1.0) * (0.94 + this.rand() * 0.12)));
    e.hp -= dmg;
    e.hitFlash = 0.09;
    if (weaponId) this.dmgByWeapon[weaponId] = (this.dmgByWeapon[weaponId] || 0) + dmg;
    if (this.ultimates?.active && weaponId !== 'dot') this.ultimates.onHit(e, dmg, { weaponId });
    const isDot = (weaponId === 'burn' || weaponId === 'status' || weaponId === 'poison' || weaponId === 'dot');
    if (!isDot) {
      const isHeavyHit = dmg >= 95 || String(weaponId || '').includes('finisher');
      const hitAng = srcX !== null ? Math.atan2(e.y - srcY, e.x - srcX) : Math.atan2(e.y - this.player.y, e.x - this.player.x);
      spawnHitImpact(this.fx, e.x, e.y, {
        color: color || this.hero.color,
        crit: isCrit,
        heavy: isHeavyHit,
        boss: !!e.boss,
        angle: hitAng,
        quality: this.account.settings.quality || 'high',
        reducedFlash: !!this.account.settings.reducedFlash,
        intensity: this.account.settings.hitEffectIntensity ?? 1.0,
        heroId: this.hero?.id || 'ichigo',
        dist: distToPlayer,
      });
      const pan = Math.max(-0.8, Math.min(0.8, (e.x - this.player.x) / 520));
      this.sfx.playWeaponHitSfx?.(weaponId, { heroId: this.hero?.id || 'ichigo', crit: isCrit, heavy: isHeavyHit, boss: !!e.boss, dist: distToPlayer, pan });
      if ((isCrit && e.boss) || isHeavyHit) {
        const hs = (isCrit && e.boss ? 0.032 : 0.018) * (this.account.settings.hitstopIntensity ?? 1.0);
        if (hs > 0.005) this.hitstop = Math.max(this.hitstop, hs);
      }
    }

    if (!e.boss && srcX !== null) {
      const kdx = e.x - srcX, kdy = e.y - srcY;
      const kd = Math.hypot(kdx, kdy) || 1;
      e.x += (kdx / kd) * (isCrit ? 11 : 5) * kbMul;
      e.y += (kdy / kd) * (isCrit ? 11 : 5) * kbMul;
    }

    if (this.account.settings.showDmgText !== false && this.floatTexts.length < 28) {
      this.floatTexts.push({
        x: e.x + (Math.random() - 0.5) * 16, y: e.y - e.radius,
        text: isCrit ? `${dmg}!` : String(dmg),
        color: isCrit ? '#fbbf24' : (color || '#fff'), crit: isCrit, life: isCrit ? 0.55 : 0.42,
      });
    }

    if (e.hp <= 0) {
      e.dead = true;
      const idx = this.enemies.indexOf(e);
      if (idx !== -1) this.enemies.splice(idx, 1);
      this.kills++;
      this.ultimates?.onEnemyKill(e);
      this.killStreak++;
      this.tutorial?.onAutoAttackKill();
      this.streakTimer = 4.2;
      if (this.killStreak > this.maxKillStreak) this.maxKillStreak = this.killStreak;
      if (this.killStreak === 50 || this.killStreak === 100 || this.killStreak === 250 || this.killStreak === 500) {
        this.floatTexts.push({ x: this.player.x, y: this.player.y - 54, text: `${this.killStreak} COMBO! 영압 피버!`, color: '#fbbf24', life: 1.25, maxLife: 1.25, crit: true });
      }
      this.combo++;
      this.comboTimer = 2.6;
      if (this.hero.id === 'grimmjow') this.player.grimmjowHasteTimer = 2.0;
      this.addUltCharge(e.boss ? 42 : 2.8);

      // Toshiro passive: frozen enemy shatter explosion!
      if (this.hero.id === 'toshiro' && e.frozenTimer > 0) {
        const near = this.grid.query(e.x, e.y, 110);
        for (const t of near) if (!t.dead && t.hp > 0) this.damageEnemy(t, 38 * this.getAtkMul(), this.hero.startWeapon, '#67e8f9', e.x, e.y);
        this.fx.push({ type: 'ring', x: e.x, y: e.y, r: 10, maxR: 110, color: '#e0f2fe', life: 0.28, maxLife: 0.28 });
      }
      // Yamamoto passive: burning enemy flame spread!
      if (this.hero.id === 'yamamoto' && e.burnTimer > 0) {
        const near = this.grid.query(e.x, e.y, 105);
        for (const t of near) if (!t.dead && t.hp > 0) applyStatus(this, t, 'burn');
      }

      if (this.account.settings.quality !== 'low') {
        spawnDeathBurst(this.fx, e.x, e.y, e.boss ? e.color : (color || '#38bdf8'), e.boss ? 16 : 4);
      }

      const greed = 1 + this._perm('greed') * 0.08;
      if (e.boss) {
        this.bossKills++;
        if (e.isFinal) this.finalBossDefeated = true;
        if (!this.tookHitDuringBoss) this.account.stats.noHitBossKills++;
        if (!this.account.codex.bosses.includes(e.bossId)) this.account.codex.bosses.push(e.bossId);
        const bIdx = this.activeBosses.indexOf(e);
        if (bIdx !== -1) this.activeBosses.splice(bIdx, 1);
        this.chests.push({ x: e.x, y: e.y, pulse: 0 });
        this.runSp += Math.round(55 * this.stage.spMul * this.diff.spMul * greed);
        this.runOrbs += 1;
        this.shake = 14 * (this.account.settings.shakeIntensity ?? 1);
        this.hitstop = 0.1;
        this.sfx.boom();
      } else {
        const xpMul = greed * (1 + (this.passives.soulHarvest || 0) * 0.15);
        this.gems.push({ x: e.x, y: e.y, xp: Math.max(1, Math.round(e.xp * xpMul)), big: e.xp >= 9 });
        if (this.rand() < 0.08) this.runSp += 1;
        if (e.elite) {
          this.runOrbs += 1;
          this.runSp += Math.round(18 * greed);
          this.items.push({ kind: this.rand() < 0.5 ? 'heal' : 'magnet', x: e.x, y: e.y, pulse: 0 });
        } else if (this.items.length < 10 && this.rand() < 0.016) {
          const rItem = this.rand();
          this.items.push({ kind: rItem < 0.5 ? 'heal' : rItem < 0.85 ? 'magnet' : 'bomb', x: e.x, y: e.y, pulse: 0 });
        }
      }
      return true;
    }
    return false;
  }

  hurtPlayer(rawDmg) {
    if (this.player.invuln > 0) return;
    let dmg = Math.max(1, Math.round(rawDmg * this.getDefMul()));
    if (this.player.shield > 0) {
      const absorbed = Math.min(this.player.shield, dmg);
      this.player.shield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg <= 0) { this.player.invuln = 0.3; return; }

    if (this.activeBosses.length > 0) this.tookHitDuringBoss = true;
    this.dmgTaken += dmg;
    this.player.hp -= dmg;
    this.ultimates?.onPlayerDamaged(dmg);
    this.player.invuln = 0.45;
    this.shake = 7 * (this.account.settings.shakeIntensity ?? 1);
    this.sfx.hit(); this.sfx.playVoice?.(this.heroId, 'hit_1', { priority: 1, duck: false });

    if (this.player.hp <= 0) {
      if (this.reviveLeft > 0) {
        this.reviveLeft--;
        this.player.hp = Math.round(this.player.maxHp * 0.6);
        this.player.invuln = 2.6;
        this.hitstop = 0.18;
        this.sfx.bankai();
        this.ui.showCutin(this.hero.portrait, '붕옥 각성 · REVIVE', '죽음을 초월하여 부활!');
        this.cutinTimer = 2.2;
        this.fx.push({ type: 'ring', x: this.player.x, y: this.player.y, r: 20, maxR: 380, color: '#a855f7', life: 0.55, maxLife: 0.55 });
        return;
      }
      this.player.hp = 0;
      this.endRun(false);
    }
  }

  updatePickups(dt) {
    const mag = this.getMagnetRadius();
    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      const dx = this.player.x - g.x, dy = this.player.y - g.y;
      const d = Math.hypot(dx, dy);
      if (g.magnetized || d < mag) {
        const pull = (g.magnetized ? 760 : 410) * dt;
        g.x += (dx / (d || 1)) * pull; g.y += (dy / (d || 1)) * pull;
      }
      if (d < 24) {
        this.gems.splice(i, 1);
        this.gainXp(g.xp);
        this.sfx.gem();
        this.tutorial?.onGemCollected?.();
      }
    }

    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.pulse += dt * 5;
      if (Math.hypot(this.player.x - it.x, this.player.y - it.y) < 34) {
        this.items.splice(i, 1);
        if (it.kind === 'heal') {
          const healAmt = Math.round(this.player.maxHp * 0.35);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmt);
          this.sfx.levelUp();
        } else if (it.kind === 'magnet') {
          for (const g of this.gems) g.magnetized = true;
          this.sfx.dash();
        } else if (it.kind === 'bomb') {
          this.sfx.boom();
          this.fx.push({ type: 'ring', x: this.player.x, y: this.player.y, r: 16, maxR: 420, color: '#f97316', life: 0.45, maxLife: 0.45 });
          for (let j = this.enemies.length - 1; j >= 0; j--) {
            const en = this.enemies[j];
            if (!en.dead && Math.hypot(en.x - this.player.x, en.y - this.player.y) < 460) {
              this.damageEnemy(en, en.boss ? 260 * this.getAtkMul() : en.maxHp + 10, this.hero.startWeapon, '#fb923c', this.player.x, this.player.y);
            }
          }
        }
      }
    }

    for (let i = this.chests.length - 1; i >= 0; i--) {
      const c = this.chests[i];
      c.pulse += dt * 4.5;
      if (Math.hypot(this.player.x - c.x, this.player.y - c.y) < 36) {
        this.chests.splice(i, 1);
        this.openBossChest();
      }
    }
  }

  // FIXED (Project 1-2 & 2-1): Zero lost level-ups + smoother XP curve (~12-16 level-ups in 5 min!)
  gainXp(amount) {
    this.player.xp += amount;
    while (this.player.xp >= this.player.xpNeed) {
      this.player.xp -= this.player.xpNeed;
      this.player.lv++;
      // Tuned XP curve: fast early (Lv.1-5), comfortable mid/late (10-18 popups in 5m)
      this.player.xpNeed = Math.round(24 + this.player.lv * 18 + this.player.lv * this.player.lv * 3.1);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 12);
      this.enqueueLevelUp(`영압 각성 · Lv.${this.player.lv}`);
    }
  }

  openBossChest() {
    const evoReady = this.weapons.find(w => this.canEvolve(w));
    if (evoReady) {
      this.evolveWeapon(evoReady.id);
      this.runSp += 30;
      return;
    }
    this.runSp += 30;
    this.enqueueLevelUp('영압 보물상자 획득! (+30 SP)', true);
  }

  enqueueLevelUp(title, forceModal = false) {
    const mode = this.account.settings.upgradeMode || 'instant';
    if (!forceModal && mode === 'auto') {
      const choices = this.buildUpgradeChoices();
      const hasEvo = choices.some(c => c.kind === 'evo');
      const hasNew = choices.some(c => c.kind === 'weaponNew');
      const shouldStop = (hasEvo && this.account.settings.autoStopOnEvo !== false)
        || (hasNew && this.account.settings.autoStopOnNewWeapon !== false);
      if (!shouldStop) {
        const preset = this.account.settings.autoPreset || 'recommended';
        const sigId = this.hero?.startWeapon;
        const sigPassive = WEAPONS[sigId]?.passive;
        const prefMap = {
          bankai: [sigId, 'spiritCycle', sigPassive, 'soulHarvest', 'reiatsu'].filter(Boolean),
          attack: ['reiatsu', 'critFocus', 'keenEdge', 'multiReishi'],
          survival: ['resonance', 'reiatsuBarrier', 'shunpoMastery'],
          speed: ['haste', 'shunpoMastery', 'multiReishi'],
          area: ['area', 'reiatsu', 'multiReishi'],
          ultimate: ['spiritCycle', 'soulHarvest', 'reiatsu', 'soulResonance'],
          recommended: [],
        };
        const prefs = prefMap[preset] || [];
        const autoPick = (preset === 'bankai'
          ? (choices.find(c => c.id === sigId && (c.kind === 'weaponUp' || c.kind === 'evo'))
            || choices.find(c => c.kind === 'evo')
            || choices.find(c => prefs.includes(c.id)))
          : (choices.find(c => c.kind === 'evo')
            || choices.find(c => prefs.includes(c.id))))
          || choices.find(c => c.kind === 'weaponUp')
          || choices.find(c => c.kind === 'passive')
          || choices[0];
        if (autoPick) autoPick.apply();
        this.ui.updateHud(this);
        return;
      }
    }

    this.pendingLevelUps.push(title);
    if (mode === 'queued' && !forceModal) {
      this.ui.updateHud(this);
      return;
    }
    if (!this.pauseReasons.has('levelup') && !this.pauseReasons.has('result')) {
      this.openNextQueuedLevelUp();
    }
  }

  openNextQueuedLevelUp() {
    if (this.pendingLevelUps.length === 0) {
      this.removePause('levelup');
      this.ui.hideLevelUp();
      return;
    }
    const title = this.pendingLevelUps.shift();
    this.addPause('levelup');
    this.choiceTokenSeq++;
    this.activeChoiceToken = this.choiceTokenSeq;
    this.levelUpOpenCount++;
    this.sfx.levelUp();
    const choices = this.buildUpgradeChoices();
    if (!choices || choices.length === 0) {
      this.removePause('levelup');
      this.ui.hideLevelUp();
      return;
    }
    this.ui.showLevelUp(this, choices, title, this.activeChoiceToken);
  }

  resolveLevelUpChoice(applyFn, tokenId = null) {
    if (tokenId !== null && tokenId !== this.activeChoiceToken) return false;
    if (this.activeChoiceToken === 0) return false;
    this.activeChoiceToken = 0;
    applyFn();
    this.tutorial?.onLevelUpPicked();
    this.ui.updateHud(this);
    if (this.pendingLevelUps.length > 0 && this.account.settings.upgradeMode !== 'queued') {
      this.openNextQueuedLevelUp();
    } else if (this.pendingLevelUps.length > 0 && this.account.settings.upgradeMode === 'queued') {
      this.openNextQueuedLevelUp();
    } else {
      this.removePause('levelup');
      this.ui.hideLevelUp();
    }
    return true;
  }

  buildUpgradeChoices() {
    const pool = [];
    const canTranscend = !this.noUpgrade && !!this.account.awakenings?.trueBankai;

    for (const w of this.weapons) {
      const def = WEAPONS[w.id];
      if (!def) continue;
      if (this.canEvolve(w)) {
        pool.push({
          id: `evo_${w.id}`, kind: 'evo', badge: '卍解 · 초월 진화',
          icon: def.evoIcon, title: def.evoName, desc: def.evoDesc,
          syn: this.hasEvoSynergy(w) ? `시너지 보너스 활성 (${(PASSIVES[def.passive]?.name || '영압 증폭')})` : `Lv.5 달성! (${(PASSIVES[def.passive]?.name || '영압 증폭')} 보유 시 시너지 강화)`,
          apply: () => this.evolveWeapon(w.id),
        });
      } else if (w.evo && canTranscend && (w.evoLv || 1) < 5) {
        const nextLv = (w.evoLv || 1) + 1;
        pool.push({
          id: `tr_${w.id}`, kind: 'evo', badge: `진·만해 한계돌파 +${nextLv}`,
          icon: def.evoIcon, title: `${def.evoName} +${nextLv}`,
          desc: `초월 피해량 +${(nextLv - 2) * 18}% → +${(nextLv - 1) * 18}%`,
          syn: '3단계 각성 · 진·만해 한계돌파',
          apply: () => { w.evoLv = nextLv; },
        });
      } else if (w.lv < 5) {
        const curSt = def.levels[w.lv - 1], nxtSt = def.levels[w.lv];
        pool.push({
          id: w.id, kind: 'weaponUp', badge: `무기 Lv.${w.lv} → ${w.lv + 1}`,
          icon: def.icon, title: def.name,
          desc: `${def.desc} (피해 ${curSt.dmg} → ${nxtSt.dmg})`,
          syn: `진화 시너지: ${(PASSIVES[def.passive]?.name || '영압 증폭')}`,
          apply: () => this.addWeapon(w.id),
        });
      }
    }

    if (this.weapons.length < MAX_WEAPONS) {
      for (const def of Object.values(WEAPONS)) {
        if (def.owner !== this.hero.id || this.banished.has(def.id)) continue;
        if (this.weapons.some(w => w.id === def.id)) continue;
        pool.push({
          id: def.id, kind: 'weaponNew', badge: '신규 전용 무기',
          icon: def.icon, title: def.name, desc: def.desc,
          syn: `진화 시너지: ${(PASSIVES[def.passive]?.name || '영압 증폭')}`,
          banishable: true,
          apply: () => this.addWeapon(def.id),
        });
      }
    }

    const pCount = Object.keys(this.passives).length;
    for (const p of Object.values(PASSIVES)) {
      if (this.banished.has(p.id)) continue;
      const cur = this.passives[p.id] || 0;
      if (cur >= p.maxLv || (cur === 0 && pCount >= MAX_PASSIVES)) continue;
      pool.push({
        id: p.id, kind: 'passive', badge: cur === 0 ? '신규 패시브' : `패시브 Lv.${cur} → ${cur + 1}`,
        icon: p.icon, title: p.name,
        desc: `${p.desc} (${cur === 0 ? '신규' : p.statLine(cur)} → ${p.statLine(cur + 1)})`,
        syn: '전투 한정 강화',
        banishable: cur === 0,
        apply: () => this.addPassive(p.id),
      });
    }

    const evos = pool.filter(x => x.kind === 'evo');
    const rest = pool.filter(x => x.kind !== 'evo');
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    const picked = [...evos, ...rest].slice(0, 3);
    while (picked.length < 3) {
      picked.push({
        id: 'heal_fallback', kind: 'heal', badge: '영압 회복', icon: '💚',
        title: '사신 응급 치유', desc: '최대 체력의 35% 회복 및 +15 SP 획득', syn: '',
        apply: () => { this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * 0.35)); this.runSp += 15; },
      });
    }
    return picked;
  }

  // PROJECT 1: Complete idempotent runId delta settlement for ALL rewards, kills, bossKills, ultUses, mastery, & mode records!
  endRun(victory) {
    if (this.resultShown) return;
    this.resultShown = true;
    this.addPause('result');
    this.ultimates?.expire(victory ? 'victory' : 'defeat');
    this.cinematics?.stop(this);
    this.sfx.stopBgm();
    if (this.isTraining) {
      this.ui.showResult?.(this, victory, 0, 0, []);
      return;
    }

    const prev = this.account.rewardedRuns[this.runId] || {
      sp: 0, orbs: 0, kills: 0, bossKills: 0, ultUses: 0, masteryXp: 0,
      runsCounted: 0, clearsCounted: 0, storyBonusGranted: false, storyUnlockApplied: false,
    };

    const greed = 1 + this._perm('greed') * 0.08;
    const clearBonusSp = (victory || prev.storyBonusGranted) ? Math.round(100 * this.stage.spMul * this.diff.spMul) : 0;
    const clearBonusOrbs = (victory || prev.storyBonusGranted) ? 2 : 0;
    const abyssMilestoneOrbs = (this.isAbyss && victory && this.abyssFloor % 50 === 0) ? 10 : (this.isAbyss && victory && this.abyssFloor % 5 === 0) ? 2 : 0;
    const dailyBonusSp = (this.mode === 'dailySeed' && victory && !this.account.dailyRewardedDates[this.dailyDate]) ? 150 : 0;
    if (dailyBonusSp > 0) this.account.dailyRewardedDates[this.dailyDate] = true;

    const totalSpEarned = Math.round((this.runSp + Math.floor(this.elapsed * 0.4 * this.stage.spMul * this.diff.spMul) + Math.floor(this.kills * 0.25) + clearBonusSp + dailyBonusSp) * greed);
    const totalOrbsEarned = this.runOrbs + clearBonusOrbs + abyssMilestoneOrbs;
    const totalMasteryXp = Math.round(this.elapsed * 0.5 + this.kills * 0.1 + ((victory || prev.storyBonusGranted) ? 120 : 0));

    const deltaSp = Math.max(0, totalSpEarned - prev.sp);
    const deltaOrbs = Math.max(0, totalOrbsEarned - prev.orbs);
    const deltaKills = Math.max(0, this.kills - prev.kills);
    const deltaBossKills = Math.max(0, this.bossKills - prev.bossKills);
    const deltaUlts = Math.max(0, this.ultUsesThisRun - prev.ultUses);
    const deltaMasteryXp = Math.max(0, totalMasteryXp - prev.masteryXp);
    const deltaRuns = prev.runsCounted === 0 ? 1 : 0;
    const deltaClears = (victory && prev.clearsCounted === 0) ? 1 : 0;
    let unlockedProg = null;
    if (victory && this.mode === 'story' && !prev.storyUnlockApplied) {
      unlockedProg = applyStoryStageClear(this.account, this.stage.id, this.diff.id, this.elapsed, this.kills);
      this.lastUnlockedProgression = unlockedProg;
    }
    this.tutorial?.onBattleEnd();

    this.account.sp += deltaSp;
    this.account.orbs += deltaOrbs;
    this.account.stats.totalKills += deltaKills;
    this.account.stats.totalBossKills += deltaBossKills;
    this.account.stats.totalBankaiUses += deltaUlts;
    this.account.stats.totalRuns += deltaRuns;
    this.account.stats.totalClears += deltaClears;

    this.account.rewardedRuns[this.runId] = {
      sp: prev.sp + deltaSp,
      orbs: prev.orbs + deltaOrbs,
      kills: prev.kills + deltaKills,
      bossKills: prev.bossKills + deltaBossKills,
      ultUses: prev.ultUses + deltaUlts,
      masteryXp: prev.masteryXp + deltaMasteryXp,
      runsCounted: prev.runsCounted + deltaRuns,
      clearsCounted: prev.clearsCounted + deltaClears,
      storyBonusGranted: prev.storyBonusGranted || victory,
      storyUnlockApplied: prev.storyUnlockApplied || (victory && this.mode === 'story'),
    };

    const totDmg = Object.values(this.dmgByWeapon).reduce((a, b) => a + b, 0);
    if (this.elapsed > this.account.stats.bestTime) this.account.stats.bestTime = Math.floor(this.elapsed);
    if (this.endless && this.elapsed > this.account.stats.bestEndlessTime) this.account.stats.bestEndlessTime = Math.floor(this.elapsed);
    if (this.kills > this.account.stats.bestKills) this.account.stats.bestKills = this.kills;
    if (totDmg > this.account.stats.bestDmg) this.account.stats.bestDmg = Math.round(totDmg);

    // Separate Mode Records (Project 11)
    const mr = this.account.modeRecords && this.account.modeRecords[this.mode];
    if (mr) {
      if (this.elapsed > mr.bestTime) mr.bestTime = Math.floor(this.elapsed);
      if (this.kills > mr.bestKills) mr.bestKills = this.kills;
      mr.clears += deltaClears;
      if (this.mode === 'dailySeed') mr.lastDate = this.dailyDate;
    }

    // Real Infinite Abyss progression (Project 3)
    if (this.isAbyss && victory && this.account.abyss) {
      const fl = this.abyssFloor;
      if (fl > this.account.abyss.highestClearedFloor) {
        this.account.abyss.highestClearedFloor = fl;
        this.account.stats.abyssCleared = fl;
      }
      if (fl >= this.account.abyss.maxUnlockedFloor) {
        this.account.abyss.maxUnlockedFloor = fl + 1;
        this.account.abyss.selectedFloor = fl + 1;
      }
      if (fl > (this.account.abyss.heroBestFloor[this.hero.id] || 0)) {
        this.account.abyss.heroBestFloor[this.hero.id] = fl;
      }
      const prevRec = this.account.abyss.floorRecords[fl] || { bestTime: 999999, clears: 0 };
      this.account.abyss.floorRecords[fl] = {
        bestTime: Math.min(prevRec.bestTime, Math.floor(this.elapsed)),
        clears: prevRec.clears + deltaClears,
      };
    }

    const hm = this.account.mastery[this.hero.id];
    if (hm) {
      hm.runs += deltaRuns;
      hm.kills += deltaKills;
      hm.clears += deltaClears;
      if (this.elapsed > hm.bestTime) hm.bestTime = Math.floor(this.elapsed);
      hm.xp += deltaMasteryXp;
      while (hm.xp >= hm.lv * 180 && hm.lv < 50) { hm.xp -= hm.lv * 180; hm.lv++; }
    }
    const hr = this.account.heroRecords[this.hero.id];
    if (hr) {
      if (this.elapsed > hr.bestTime) hr.bestTime = Math.floor(this.elapsed);
      if (this.kills > hr.bestKills) hr.bestKills = this.kills;
      if (totDmg > hr.bestDmg) hr.bestDmg = Math.round(totDmg);
      hr.clears += deltaClears;
    }

    if (victory && !this.isAbyss) {
      const nextDiff = DIFFICULTIES.find(d => d.req === this.diff.id);
      if (nextDiff && !this.account.unlockedDiffs.includes(nextDiff.id)) {
        this.account.unlockedDiffs.push(nextDiff.id);
      }
    }

    const newAchs = evaluateAchievements(this.account);
    this.ui.saveAccount();
    this.ui.showResult(this, victory, deltaSp, deltaOrbs, newAchs);
  }

  enterEndlessFromVictory() {
    this.endless = true;
    this.resultShown = false;
    this.removePause('result');
    this.sfx.startBgm(() => this.running && !this.isPaused());
    this.ui.showCutin(this.hero.portrait, '∞ ENDLESS MODE', '무한 전장 돌입!');
    this.cutinTimer = 2.0;
  }

  // ==================== 60FPS RENDER ====================
  render() {
    const ctx = this.ctx;
    const w = this.width, h = this.height;
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const z = this.zoom * (this.cinematics?.cameraZoomMul || 1.0);
    const viewW = w / z, viewH = h / z;
    const camX = this.player.x - viewW / 2 + shakeX;
    const camY = this.player.y - viewH / 2 + shakeY;

    ctx.save();
    ctx.scale(z, z);
    ctx.translate(-camX, -camY);

    drawBiomeFloor(ctx, this.stage.id, camX, camY, viewW, viewH);
    drawZonesAndSummons(ctx, this.zones, this.summons, this.elapsed);
    this.hazards?.drawWorld(ctx, this);
    // v2.6 Crisp Ground Danger Telegraphs for Boss Patterns (dodgeable with Shunpo!)
    for (const b of this.activeBosses) {
      if (b.dead || b.hp <= 0 || !(b.telegraphTimer > 0)) continue;
      const maxT = b.telegraphMax || 0.7;
      const prog = Math.max(0, Math.min(1, 1 - b.telegraphTimer / maxT));
      const pat = b.pendingPattern;
      ctx.save();
      if (pat === 'pierceRay') {
        ctx.translate(b.x, b.y);
        ctx.rotate(b.pendingAng || 0);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + prog * 0.22})`;
        ctx.fillRect(0, -16, 420, 32);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, -16, 420 * prog, 32);
      } else if (pat === 'kurohitsugi' || pat === 'holyRain') {
        const tx = b.pendingTx ?? b.x, ty = b.pendingTy ?? b.y;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.12 + prog * 0.24})`;
        ctx.beginPath(); ctx.arc(tx, ty, 88 * prog, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = pat === 'kurohitsugi' ? '#c084fc' : '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(tx, ty, 88, 0, Math.PI * 2); ctx.stroke();
      } else if (pat === 'respira' || pat === 'poisonNova') {
        ctx.fillStyle = `rgba(147, 51, 234, ${0.12 + prog * 0.20})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, 170 * prog, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = b.color || '#a855f7';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, 170, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    const cullPad = 90;
    const minX = camX - cullPad, maxX = camX + viewW + cullPad;
    const minY = camY - cullPad, maxY = camY + viewH + cullPad;

    for (const g of this.gems) {
      if (g.x < minX || g.x > maxX || g.y < minY || g.y > maxY) continue;
      ctx.fillStyle = g.big ? '#c084fc' : '#38bdf8';
      const r = g.big ? 6 : 4;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y - r); ctx.lineTo(g.x + r, g.y); ctx.lineTo(g.x, g.y + r); ctx.lineTo(g.x - r, g.y);
      ctx.closePath(); ctx.fill();
    }

    for (const it of this.items) {
      if (it.x < minX || it.x > maxX || it.y < minY || it.y > maxY) continue;
      const col = it.kind === 'heal' ? '#22c55e' : it.kind === 'magnet' ? '#38bdf8' : '#f97316';
      const icon = it.kind === 'heal' ? '✚' : it.kind === 'magnet' ? '🧲' : '💥';
      ctx.save();
      ctx.translate(it.x, it.y + Math.sin(it.pulse) * 3);
      ctx.fillStyle = col + '33';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, 1);
      ctx.restore();
    }

    for (const c of this.chests) {
      const s = 16 + Math.sin(c.pulse) * 3;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(c.x - s / 2, c.y - s / 2, s, s);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('卍', c.x, c.y + 4);
    }

    for (const a of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.35;
      drawShinigami(ctx, this.hero, a.x, a.y, a.facingX, 0, true, false, false, 0, 0);
      ctx.restore();
    }

    // Orbiting weapons
    for (const ow of this.weapons) {
      const def = WEAPONS[ow.id];
      if (!def || def.behavior !== 'orbit') continue;
      const st = ow.evo ? def.evoStats : def.levels[ow.lv - 1];
      const blades = Math.min(12, st.blades + Math.floor(this.getBonusProj() * 0.5));
      const rad = st.radius * this.getAreaMul();
      const rot = this.orbitAngle * st.rotSpeed;
      const col = ow.evo ? def.evoColor : def.color;
      for (let b = 0; b < blades; b++) {
        const ang = rot + (b * Math.PI * 2) / blades;
        const bx = this.player.x + Math.cos(ang) * rad, by = this.player.y + Math.sin(ang) * rad;
        ctx.save();
        ctx.translate(bx, by); ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(6, 4); ctx.lineTo(0, 12); ctx.lineTo(-6, 4); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    for (const e of this.enemies) {
      if (e.x < minX || e.x > maxX || e.y < minY || e.y > maxY) continue;
      drawEnemy(ctx, e, this.elapsed, this.player.x);
      if (e.elite) {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.radius + 5, 0, Math.PI * 2); ctx.stroke();
      }
    }

    this.cinematics?.drawWorldLayer(ctx, this);
    drawShinigami(ctx, this.hero, this.player.x, this.player.y, this.player.facingX, this.player.walkPhase, this.isMoving, this.hasBankaiActive(), this.ultTimer > 0, this.player.invuln, this.player.swingPhase, {
      animState: this.player.animState || (this.isMoving ? 'run' : 'idle'),
      animTimer: this.player.animTimer || 0,
      animClock: this.player.animClock || 0,
      animFrame: this.player.animFrame || 0,
      attackStyle: this.player.attackStyle || 'horizontalSlash',
      attackContract: this.player.attackContract || null,
      dashTime: this.player.dashTime || 0,
      heroFormOverride: this.ultHeroFormOverride || null,
    });

    // Shield ring if active
    if (this.player.shield > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(this.player.x, this.player.y, 32, 0, Math.PI * 2); ctx.stroke();
    }

    // Player HP bar
    const hpPct = Math.max(0, this.player.hp / this.player.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(this.player.x - 22, this.player.y + 28, 44, 5);
    ctx.fillStyle = hpPct > 0.35 ? '#22c55e' : '#ef4444';
    ctx.fillRect(this.player.x - 22, this.player.y + 28, 44 * hpPct, 5);

    drawProjectiles(ctx, this.projectiles, this.enemyProjs, this.elapsed);
    drawFx(ctx, this.fx);

    if (this.account.settings.showDmgText !== false) {
      ctx.textAlign = 'center';
      for (const ft of this.floatTexts) {
        ctx.font = ft.crit ? '900 15px Inter, sans-serif' : '800 12px Inter, sans-serif';
        ctx.fillStyle = ft.color;
        ctx.globalAlpha = Math.min(1, ft.life * 2.2);
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    if (this.player && this.player.hp > 0 && (this.player.hp / this.player.maxHp) < 0.28) {
      const pulse = 0.14 + Math.abs(Math.sin(this.elapsed * 6.5)) * 0.18;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 28;
      ctx.strokeRect(0, 0, w, h);
    }
    drawAmbientAtmosphere(ctx, this.stage.id, w, h, this.elapsed, this.account.settings.quality || 'high');
    drawAnimeScreenOverlay(ctx, this.hero, w, h, this.elapsed, this.player.dashTime > 0, this.ultTimer, !!this.account.settings.reducedFlash);

    for (const b of this.activeBosses) {
      if (!b.dead && b.hp > 0) drawOffscreenPointer(ctx, this.player.x, this.player.y, b.x, b.y, w, h, '#ef4444', 'BOSS', this.zoom);
    }
    for (const c of this.chests) drawOffscreenPointer(ctx, this.player.x, this.player.y, c.x, c.y, w, h, '#fbbf24', '卍 상자', this.zoom);

    if (this.joy.active) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(this.joy.sx, this.joy.sy, 42, 0, Math.PI * 2); ctx.stroke();
      const dx = this.joy.cx - this.joy.sx, dy = this.joy.cy - this.joy.sy;
      const dist = Math.min(36, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.beginPath(); ctx.arc(this.joy.sx + Math.cos(ang) * dist, this.joy.sy + Math.sin(ang) * dist, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    const _nowMs = performance.now();
    const _realRenderDt = Math.max(0.004, Math.min(0.1, (_nowMs - (this._lastRenderMs || _nowMs)) / 1000 || 0.016));
    this._lastRenderMs = _nowMs;
    this.cinematics?.drawScreenOverlay(ctx, w, h, this, _realRenderDt);

    this.minimapTimer -= 0.016;
    if (this.minimapTimer <= 0) {
      this.minimapTimer = 0.16;
      this.ui.renderMinimap(this);
    }
  }
}
