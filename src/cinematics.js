import { WebGLParticleLayer } from './webgl_particles.js';
// BLEACH: SOUL SURVIVORS v2.2 — ANIME EXPERIENCE: Character Signature Cinematic Engine
// PROJECT 2 (5-Phase World-Space Byakuya Senbonzakura Kageyoshi)
// PROJECT 3 (13 Unique Hero Cinematics & Non-Generic Finishers)
// PROJECT 6 (Frame-Driven Data Timeline: ZERO setTimeout, Pause/Speed/Quit Safe, Mode-Parity Damage)

export const HERO_CINEMATICS = {
  byakuya: {
    kanji: '卍解', title: '천본앵경엄', sub: 'SENBONZAKURA KAGEYOSHI',
    finaleName: '종경 · 백제검', bgmCue: 'bankai_byakuya',
    moodBg: 'rgba(38, 6, 24, 0.36)', accent: '#f472b6', secondary: '#fbcfe8',
    cutinBg: ['#2a081c', '#831843'], type: 'byakuya_senbonzakura',
    zoomOut: 0.72,
  },
  ichigo: {
    kanji: '卍解', title: '천쇄참월', sub: 'TENSA ZANGETSU',
    finaleName: '진 · 검은 월아천충', bgmCue: 'bankai_ichigo',
    moodBg: 'rgba(18, 4, 8, 0.42)', accent: '#ef4444', secondary: '#111827',
    cutinBg: ['#09090b', '#7f1d1d'], type: 'ichigo_tensa',
    zoomOut: 0.74,
  },
  toshiro: {
    kanji: '卍解', title: '대홍련빙륜환', sub: 'DAIGUREN HYORINMARU',
    finaleName: '사계빙결 · 거대 균열 파쇄', bgmCue: 'bankai_toshiro',
    moodBg: 'rgba(6, 24, 48, 0.38)', accent: '#38bdf8', secondary: '#e0f2fe',
    cutinBg: ['#082f49', '#0284c7'], type: 'toshiro_hyorinmaru',
    zoomOut: 0.74,
  },
  yamamoto: {
    kanji: '卍解', title: '잔화태도', sub: 'ZANKA NO TACHI',
    finaleName: '잔화태도 북 · 천지회진', bgmCue: 'bankai_yamamoto',
    moodBg: 'rgba(48, 12, 4, 0.42)', accent: '#fb923c', secondary: '#fef08a',
    cutinBg: ['#431407', '#b91c1c'], type: 'yamamoto_zanka',
    zoomOut: 0.78,
  },
  kenpachi: {
    kanji: '卍解', title: '고유 만해', sub: 'KENPACHI · BANKAI',
    finaleName: '귀신 양단참', bgmCue: 'bankai_kenpachi',
    moodBg: 'rgba(42, 18, 4, 0.40)', accent: '#f59e0b', secondary: '#dc2626',
    cutinBg: ['#451a03', '#b45309'], type: 'kenpachi_nozarashi',
    zoomOut: 0.74,
  },
  aizen: {
    kanji: '崩玉', title: '경화수월 · 흑관', sub: 'KYOKA SUIGETSU · KUROHITSUGI',
    finaleName: '파도 제90번 · 완전영창 흑관', bgmCue: 'bankai_aizen',
    moodBg: 'rgba(24, 6, 44, 0.44)', accent: '#c084fc', secondary: '#4c1d95',
    cutinBg: ['#1e1b4b', '#6b21a8'], type: 'aizen_kurohitsugi',
    zoomOut: 0.78,
  },
  urahara: {
    kanji: '卍解', title: '관음개홍희 개', sub: 'KANNONBIRAKI BENIHIME ARATAME',
    finaleName: '홍희 · 공간 절개 봉합', bgmCue: 'bankai_urahara',
    moodBg: 'rgba(34, 8, 16, 0.38)', accent: '#fb7185', secondary: '#fde047',
    cutinBg: ['#14532d', '#9f1239'], type: 'urahara_benihime',
    zoomOut: 0.74,
  },
  rukia: {
    kanji: '卍解', title: '백하벌', sub: 'HAKKA NO TOGAME',
    finaleName: '절대영도 · 순백 빙결', bgmCue: 'bankai_rukia',
    moodBg: 'rgba(205, 232, 255, 0.30)', accent: '#e0f2fe', secondary: '#93c5fd',
    cutinBg: ['#1e3a8a', '#bae6fd'], type: 'rukia_hakka',
    zoomOut: 0.76,
  },
  yoruichi: {
    kanji: '瞬閧', title: '순홍 · 뇌수전형', sub: 'SHUNKO · RAIJIN SENKEI',
    finaleName: '흑뢰 · 초고속 연쇄격', bgmCue: 'bankai_yoruichi',
    moodBg: 'rgba(26, 10, 50, 0.38)', accent: '#a855f7', secondary: '#facc15',
    cutinBg: ['#3b0764', '#7e22ce'], type: 'yoruichi_shunko',
    zoomOut: 0.74,
  },
  ulquiorra: {
    kanji: '二階層', title: '세군다 에타파', sub: 'RESURRECCIÓN: SEGUNDA ETAPA',
    finaleName: '란사 델 렐람파고', bgmCue: 'bankai_ulquiorra',
    moodBg: 'rgba(4, 26, 16, 0.46)', accent: '#10b981', secondary: '#064e3b',
    cutinBg: ['#022c22', '#047857'], type: 'ulquiorra_segunda',
    zoomOut: 0.74,
  },
  uryu: {
    kanji: '完聖体', title: '완정체 · 안티테제', sub: 'VOLLSTÄNDIG · ANTITHESIS',
    finaleName: '대형 응축 영자 화살 · 완전 관통', bgmCue: 'bankai_uryu',
    moodBg: 'rgba(6, 24, 46, 0.38)', accent: '#60a5fa', secondary: '#e0f2fe',
    cutinBg: ['#0c4a6e', '#2563eb'], type: 'uryu_vollstandig',
    zoomOut: 0.74,
  },
  shunsui: {
    kanji: '卍解', title: '화천광골 고송심중', sub: 'KATEN KYOKOTSU: KARAMATSU SHINJU',
    finaleName: '종단 · 사절의 실', bgmCue: 'bankai_shunsui',
    moodBg: 'rgba(16, 8, 24, 0.48)', accent: '#f43f5e', secondary: '#94a3b8',
    cutinBg: ['#0f172a', '#881337'], type: 'shunsui_karamatsu',
    zoomOut: 0.74,
  },
  grimmjow: {
    kanji: '帰刃', title: '표왕 판테라', sub: 'GRIND, PANTERA',
    finaleName: '데스가론 · 십자 발톱참', bgmCue: 'bankai_grimmjow',
    moodBg: 'rgba(6, 24, 38, 0.40)', accent: '#06b6d4', secondary: '#cffafe',
    cutinBg: ['#083344', '#0e7490'], type: 'grimmjow_pantera',
    zoomOut: 0.74,
  },
  renji: {
    kanji: '卍解', title: '쌍왕 사미환', sub: 'SOO ZABIMARU',
    finaleName: '사아철포 · 쌍왕 섬멸', bgmCue: 'bankai_renji',
    moodBg: 'rgba(38, 8, 6, 0.40)', accent: '#ef4444', secondary: '#fb923c',
    cutinBg: ['#450a0a', '#b91c1c'], type: 'renji_zabimaru',
    zoomOut: 0.74,
  },
};

export const TIMELINE_EVENTS = [
  'declaration',
  'voiceStart',
  'weaponRelease',
  'transformationStart',
  'transformationImpact',
  'combatStart',
  'finaleStart',
  'finaleImpact',
  'restore',
];

export class CinematicManager {
  constructor() {
    this.active = false;
    this.heroId = null;
    this.spec = null;
    this.phase = 'idle'; // idle | declaration | transformation | shatter | combat | finale
    this.phaseTime = 0;
    this.totalTime = 0;
    this.declDur = 0.85;
    this.transDur = 1.05;
    this.shatterDur = 0.70;
    this.finaleTriggered = false;
    this.castCountByHero = {};
    this.mode = 'full'; // full | short | minimal
    this.autoShortAfterFirst = true;

    // Frame-driven timeline event log (ZERO setTimeout!)
    this.firedEvents = new Set();
    this.cameraZoomMul = 1.0;
    this.targetZoomMul = 1.0;
    this.timeScale = 1.0;

    // World-space Byakuya & hero visuals
    this.originX = 0;
    this.originY = 0;
    this.worldBlades = [];    // Actual world-coordinate katanas for Byakuya Phase 2 & 3
    this.worldPetals = [];    // World-space petals emitted directly from shattering blades!
    this.screenPetals = [];   // Layered foreground/background atmosphere petals
    this.homingStreams = [];  // Visual petal streams synced with actual combat hits
    this.finaleVisual = null; // Hero-specific directional/shaped finisher visual
    this.afterimages = [];
    this.aizenDecoy = null;   // Real decoy coordinates attracting confused enemies
    this.shunsuiAct = 1;      // 1..4 theatrical acts

    this.flashAlpha = 0;
    this.flashColor = '#ffffff';
    this.portraitImg = null;
    this.katanaImg = null;
    this.webgl = new WebGLParticleLayer();
    this.webglReady = false;
  }

  applySettings(settings = {}) {
    const m = settings.cinematicMode;
    this.mode = (m === 'full' || m === 'short' || m === 'minimal') ? m : 'full';
    this.autoShortAfterFirst = settings.cinematicAutoShort !== false;
  }

  getDensityScale(settings = {}) {
    const q = settings?.quality || 'high';
    if (q === 'low') return 0.4;
    if (q === 'med') return 0.7;
    return 1.0;
  }

  getEffectiveMode(heroId) {
    if (this.mode === 'minimal') return 'minimal';
    if (this.mode === 'short') return 'short';
    const prev = this.castCountByHero[heroId] || 0;
    if (this.autoShortAfterFirst && prev >= 1) return 'short';
    return 'full';
  }

  _fireEvent(evt, game) {
    if (this.firedEvents.has(evt)) return;
    this.firedEvents.add(evt);
    const sfx = game?.sfx;
    if (!sfx) return;

    if (evt === 'voiceStart') {
      sfx.duck?.(0.24, 2.8);
      sfx.playVoice?.(this.heroId, 'bankai_1', { priority: 10, duck: true });
    } else if (evt === 'weaponRelease') {
      sfx.playSfx?.(this.heroId === 'byakuya' ? 'katana_sink_water' : 'reiatsu_charge', { vol: 0.9, maxPoly: 1 });
    } else if (evt === 'transformationStart' && this.heroId === 'byakuya') {
      sfx.playSfx?.('giant_blade_rise', { vol: 0.95, maxPoly: 1 });
    } else if (evt === 'transformationImpact') {
      const elemSfx = this.heroId === 'yamamoto' ? 'bankai_fire'
        : (this.heroId === 'toshiro' || this.heroId === 'rukia') ? 'bankai_ice'
        : this.heroId === 'byakuya' ? 'bankai_sakura' : 'bankai_generic';
      sfx.playSfx?.(this.heroId === 'byakuya' ? 'sakura_metallic_storm' : elemSfx, { vol: 1.0, maxPoly: 1 });
      sfx.pushHeroBankaiBgm?.(this.heroId);
    } else if (evt === 'finaleImpact') {
      sfx.playSfx?.('evo_release', { vol: 1.0, maxPoly: 1 });
    } else if (evt === 'restore') {
      sfx.popBankaiBgm?.();
    }
  }

  start(heroId, game) {
    const spec = HERO_CINEMATICS[heroId] || HERO_CINEMATICS.ichigo;
    const effMode = this.getEffectiveMode(heroId);
    this.castCountByHero[heroId] = (this.castCountByHero[heroId] || 0) + 1;

    this.active = true;
    this.heroId = heroId;
    this.spec = spec;
    this.phase = 'declaration';
    this.phaseTime = 0;
    this.totalTime = 0;
    this.finaleTriggered = false;
    this.firedEvents = new Set();
    this.finaleVisual = null;
    this.aizenDecoy = null;
    this.shunsuiAct = 1;

    this.originX = game?.player?.x || 0;
    this.originY = game?.player?.y || 0;

    if (effMode === 'minimal') {
      this.declDur = 0.16;
      this.transDur = 0.0;
      this.shatterDur = 0.0;
    } else if (effMode === 'short') {
      this.declDur = 0.36;
      this.transDur = 0.42;
      this.shatterDur = 0.28;
    } else {
      this.declDur = 0.82;
      this.transDur = 1.05;
      this.shatterDur = 0.68;
    }

    const reducedFlash = !!game?.account?.settings?.reducedFlash;
    this.flashAlpha = reducedFlash ? 0.12 : (effMode === 'minimal' ? 0.25 : 0.65);
    this.flashColor = spec.accent;
    this.timeScale = effMode === 'full' ? 0.22 : (effMode === 'short' ? 0.50 : 1.0);
    this.targetZoomMul = effMode === 'minimal' ? 1.0 : (spec.zoomOut || 0.82);

    if (typeof Image !== 'undefined') {
      const pImg = new Image();
      pImg.src = `assets/${heroId}.png`;
      this.portraitImg = pImg;
      if (heroId === 'byakuya' && !this.katanaImg) {
        const kImg = new Image();
        kImg.src = 'assets/katana_pillar.png';
        this.katanaImg = kImg;
      }
    }

    const density = this.getDensityScale(game?.account?.settings);
    this._initWorldVisuals(heroId, density, game);

    // Fire Phase 1 timeline events immediately (frame-driven, zero setTimeout)
    this._fireEvent('declaration', game);
    this._fireEvent('voiceStart', game);
    this._fireEvent('weaponRelease', game);
    return effMode;
  }

  _initWorldVisuals(heroId, density, game) {
    this.worldBlades = [];
    this.worldPetals = [];
    this.screenPetals = [];
    this.homingStreams = [];
    this.afterimages = [];

    const px = this.originX, py = this.originY;

    if (heroId === 'byakuya') {
      // Phase 2: Two monumental rows of world-space giant katanas left & right of Byakuya
      // in 3 depth layers (far silhouettes, mid columns, foreground high-res katana sprites)
      const cols = Math.max(8, Math.round(14 * density));
      for (const side of [-1, 1]) {
        for (let i = 0; i < cols; i++) {
          for (let row = 0; row < 3; row++) {
            const layer = row; // 0=far, 1=mid, 2=foreground
            const distX = (72 + i * 44 + (row * 16)) * side;
            const distY = (row - 1) * 110 + ((i % 3) - 1) * 24;
            this.worldBlades.push({
              x: px + distX,
              y: py + distY,
              layer,
              delay: i * 0.045 + row * 0.05,
              h: (layer === 2 ? 230 : layer === 1 ? 180 : 135) + (i % 4) * 18,
              w: layer === 2 ? 32 : layer === 1 ? 22 : 14,
              rise: 0,
              shatterProg: 0,
              petalsSpawned: false,
            });
          }
        }
      }
      // Screen atmosphere petals (populated gradually during Phase 3 shatter!)
      const pCount = Math.max(40, Math.round(140 * density));
      for (let i = 0; i < pCount; i++) {
        this.screenPetals.push({
          nx: Math.random(), ny: Math.random(),
          vx: 0.16 + Math.random() * 0.28, vy: (Math.random() - 0.35) * 0.18,
          size: 2.5 + Math.random() * 5.0, rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9, depth: 0.5 + Math.random() * 0.9,
        });
      }
    } else if (heroId === 'aizen') {
      this.aizenDecoy = { x: px + 110, y: py - 40, life: 6.0 };
    } else {
      const pCount = Math.max(30, Math.round(85 * density));
      for (let i = 0; i < pCount; i++) {
        this.screenPetals.push({
          nx: Math.random(), ny: Math.random(),
          vx: (Math.random() - 0.5) * 0.25,
          vy: (heroId === 'yamamoto' || heroId === 'renji') ? -(0.16 + Math.random() * 0.25) : (0.10 + Math.random() * 0.22),
          size: 2.5 + Math.random() * 4.2, rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6, depth: 0.6 + Math.random() * 0.7,
        });
      }
    }
  }

  // Frame-driven timeline update (respects pause, speed, quit — ZERO setTimeout)
  update(realDt, game) {
    if (!this.active) {
      this.timeScale = 1.0;
      this.cameraZoomMul += (1.0 - this.cameraZoomMul) * Math.min(1, realDt * 6);
      return;
    }
    this.phaseTime += realDt;
    this.totalTime += realDt;
    this.flashAlpha = Math.max(0, this.flashAlpha - realDt * 2.2);

    const shakeScale = game?.account?.settings?.shakeIntensity ?? 1.0;
    const reducedFlash = !!game?.account?.settings?.reducedFlash;

    // Smooth camera zoom interpolation
    this.cameraZoomMul += (this.targetZoomMul - this.cameraZoomMul) * Math.min(1, realDt * 4.5);

    if (this.phase === 'declaration') {
      if (this.phaseTime >= this.declDur) {
        if (this.transDur > 0.01) {
          this.phase = 'transformation';
          this.phaseTime = 0;
          this.timeScale = 0.42;
          this._fireEvent('transformationStart', game);
          if (game) game.shake = Math.max(game.shake, 12 * shakeScale);
        } else {
          // Minimal mode jumps straight to combat while firing the same impact audio/BGM!
          this._fireEvent('transformationStart', game);
          this._fireEvent('transformationImpact', game);
          this._fireEvent('combatStart', game);
          this.phase = 'combat';
          this.phaseTime = 0;
          this.timeScale = 1.0;
          this.targetZoomMul = 1.0;
        }
      }
    } else if (this.phase === 'transformation') {
      // Animate world-space rising katanas for Byakuya
      if (this.heroId === 'byakuya') {
        for (const b of this.worldBlades) {
          const p = Math.max(0, Math.min(1, (this.phaseTime - b.delay) / 0.34));
          b.rise = 1 - Math.pow(1 - p, 3);
        }
      }
      if (this.phaseTime >= this.transDur) {
        this._fireEvent('transformationImpact', game);
        if (this.heroId === 'byakuya' && this.shatterDur > 0.01) {
          this.phase = 'shatter';
          this.phaseTime = 0;
          this.flashAlpha = reducedFlash ? 0.14 : 0.72;
          this.flashColor = '#fbcfe8';
          if (game) game.shake = Math.max(game.shake, 16 * shakeScale);
        } else {
          this._fireEvent('combatStart', game);
          this.phase = 'combat';
          this.phaseTime = 0;
          this.timeScale = 1.0;
          this.targetZoomMul = 1.0;
        }
      }
    } else if (this.phase === 'shatter') {
      // Phase 3 (Byakuya): Progressive top-to-bottom blade crack & petal emission from EXACT blade world coords!
      const prog = Math.min(1, this.phaseTime / Math.max(0.1, this.shatterDur));
      for (const b of this.worldBlades) {
        b.shatterProg = prog;
        const frontY = b.y - b.h * (1 - prog);
        if (this.worldPetals.length < 1400 && Math.random() < (b.layer === 2 ? 0.65 : 0.35)) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 75 + Math.random() * 210;
          this.worldPetals.push({
            x: b.x + (Math.random() - 0.5) * b.w * 0.8,
            y: frontY + (Math.random() - 0.5) * 14,
            vx: Math.cos(ang) * spd + 55,
            vy: Math.sin(ang) * spd - 35,
            size: 2.8 + Math.random() * 4.4,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 12,
            life: 2.4 + Math.random() * 1.5,
          });
        }
      }
      if (prog >= 1) {
        this._fireEvent('combatStart', game);
        this.phase = 'combat';
        this.phaseTime = 0;
        this.timeScale = 1.0;
        this.targetZoomMul = 1.0;
      }
    } else if (this.phase === 'combat') {
      this.timeScale = 1.0;
      this.targetZoomMul = 1.0;

      // Update Shunsui theatrical acts (1 -> 2 -> 3 -> 4)
      if (this.heroId === 'shunsui') {
        this.shunsuiAct = Math.min(4, 1 + Math.floor(this.phaseTime / 1.8));
      }
      // Aizen decoy attraction moved to abilities.js (pure combat logic; zero enemy mutations here!)
      // Byakuya Phase 4: Synchronized homing petal stream visual + damage
      if (this.heroId === 'byakuya' && game?.player && game.enemies?.length) {
        if (Math.floor(this.phaseTime * 4) !== Math.floor((this.phaseTime - realDt) * 4)) {
          const target = game.enemies.find(e => !e.dead && (e.boss || e.elite)) || game.enemies[0];
          if (target) {
            this.homingStreams.push({
              sx: game.player.x, sy: game.player.y,
              tx: target.x, ty: target.y,
              life: 0.35, maxLife: 0.35,
            });
            if (this.homingStreams.length > 8) this.homingStreams.shift();
          }
        }
      }
      // High-speed afterimages for Ichigo / Yoruichi / Grimmjow
      if ((this.heroId === 'ichigo' || this.heroId === 'yoruichi' || this.heroId === 'grimmjow') && game?.player && Math.random() < 0.35) {
        this.afterimages.push({ x: game.player.x, y: game.player.y, life: 0.28, maxLife: 0.28 });
        if (this.afterimages.length > 10) this.afterimages.shift();
      }

      // Finisher combat logic is now executed purely in abilities.js; cinematics handles visual/audio only!
      if (!game || game.ultTimer <= 0) {
        this.stop(game);
      }
    } else if (this.phase === 'finale') {
      if (this.finaleVisual) this.finaleVisual.t += realDt;
      if (!game || game.ultTimer <= 0) {
        this.stop(game);
      }
    }

    // Update world-space petals (flowing with player movement!)
    const pvx = game?.player?.vx || 0, pvy = game?.player?.vy || 0;
    for (let i = this.worldPetals.length - 1; i >= 0; i--) {
      const p = this.worldPetals[i];
      p.x += (p.vx - pvx * 0.15) * realDt;
      p.y += (p.vy - pvy * 0.15) * realDt;
      p.rot += p.vrot * realDt;
      p.life -= realDt;
      if (p.life <= 0) this.worldPetals.splice(i, 1);
    }
    for (const p of this.screenPetals) {
      p.nx = (p.nx + p.vx * realDt + 1) % 1;
      p.ny = (p.ny + p.vy * realDt + 1) % 1;
      p.rot += p.vrot * realDt;
    }
    for (let i = this.homingStreams.length - 1; i >= 0; i--) {
      this.homingStreams[i].life -= realDt;
      if (this.homingStreams[i].life <= 0) this.homingStreams.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= realDt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
  }

  // Pure visual/audio finisher trigger called by abilities.js executeHeroFinisher() (ZERO damage logic here!)
  triggerFinisherVisual(vis, game) {
    if (!this.active || this.finaleTriggered) return;
    this.finaleTriggered = true;
    this.phase = 'finale';
    this.phaseTime = 0;
    const reducedFlash = !!game?.account?.settings?.reducedFlash;
    this.flashAlpha = reducedFlash ? 0.14 : 0.58;
    this.flashColor = this.spec?.accent || '#ffffff';
    this.finaleVisual = vis;
    const shakeScale = game?.account?.settings?.shakeIntensity ?? 1.0;
    if (game) {
      game.shake = Math.max(game.shake, 20 * shakeScale);
      (game.floatTexts || []).push({
        x: game.player.x, y: game.player.y - 56,
        text: `${this.spec?.finaleName || '만해 피니셔'}!`,
        color: this.spec?.accent || '#fff', life: 1.2, maxLife: 1.2, crit: true,
      });
    }
    this._fireEvent('finaleStart', game);
    this._fireEvent('finaleImpact', game);
  }

  dispose() {
    this.stop(null);
    this.webgl?.dispose?.();
    this.webglReady = false;
  }

  stop(game) {
    if (!this.active) return;
    this.active = false;
    this.phase = 'idle';
    this.timeScale = 1.0;
    this.targetZoomMul = 1.0;
    this.cameraZoomMul = 1.0;
    this.worldBlades = [];
    this.worldPetals = [];
    this.screenPetals = [];
    this.homingStreams = [];
    this.afterimages = [];
    this.finaleVisual = null;
    this.aizenDecoy = null;
    this.webgl?.clear?.();
    this._fireEvent('restore', game);
  }

  // World-space layer rendered INSIDE camera transform (actual world coordinates!)
  drawWorldLayer(ctx, game) {
    if (!this.active || !game?.player) return;
    const px = game.player.x, py = game.player.y;
    const t = this.totalTime;

    ctx.save();
    if (this.heroId === 'byakuya') {
      // Phase 1: Zanpakuto sinking vertically into the ground + expanding reiatsu water ripples
      if (this.phase === 'declaration') {
        const p = Math.min(1, this.phaseTime / Math.max(0.1, this.declDur));
        for (let r = 0; r < 3; r++) {
          const rp = (p + r * 0.33) % 1;
          ctx.strokeStyle = `rgba(244, 114, 182, ${(1 - rp) * 0.7})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(px, py + 24, 24 + rp * 180, (24 + rp * 180) * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Sinking katana into the floor
        const sinkY = py - 50 + p * 74;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(px + 20, sinkY, 4, Math.max(0, 68 * (1 - p * 0.85)));
      }

      // Phase 2 & 3: World-space monumental katana columns rising & progressively shattering into petals!
      if (this.phase === 'transformation' || this.phase === 'shatter') {
        const useImg = this.katanaImg && this.katanaImg.complete && this.katanaImg.naturalWidth > 0;
        for (let layer = 0; layer <= 2; layer++) {
          for (const b of this.worldBlades) {
            if (b.layer !== layer || b.rise <= 0.01) continue;
            const curH = b.h * b.rise;
            const remFrac = 1 - b.shatterProg;
            if (remFrac <= 0.02) continue;

            // Ground emergence shockwave ring
            if (this.phase === 'transformation' && b.rise < 0.85) {
              ctx.strokeStyle = 'rgba(244, 114, 182, 0.5)';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.ellipse(b.x, b.y, 18 + b.rise * 26, 8 + b.rise * 10, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            ctx.save();
            ctx.globalAlpha = layer === 2 ? 0.96 : layer === 1 ? 0.68 : 0.38;
            // Progressive top-down clip during Phase 3 shatter!
            const drawH = curH * remFrac;
            const topY = b.y - drawH;
            if (useImg) {
              // True progressive top-to-bottom source-rect masking (zero vertical squashing!)
              const sw = this.katanaImg.naturalWidth;
              const sh = this.katanaImg.naturalHeight;
              const srcY = Math.floor(sh * b.shatterProg);
              const srcH = Math.max(1, sh - srcY);
              ctx.drawImage(this.katanaImg, 0, srcY, sw, srcH, b.x - b.w / 2, topY, b.w, drawH);
            } else {
              ctx.fillStyle = layer === 2 ? '#f1f5f9' : '#cbd5e1';
              ctx.fillRect(b.x - b.w * 0.25, topY, b.w * 0.5, drawH);
            }
            // Glowing pink shatter line at decomposition front
            if (b.shatterProg > 0.02) {
              ctx.fillStyle = '#fbcfe8';
              ctx.fillRect(b.x - b.w * 0.45, topY - 3, b.w * 0.9, 5);
            }
            ctx.restore();
          }
        }
      }

      // World-space petals emitted from actual blade locations
      ctx.fillStyle = '#f472b6';
      for (const p of this.worldPetals) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Phase 4: Orbiting guard petal cluster + boss/elite focus storm + synchronized homing petal streams
      if (this.phase === 'combat' || this.phase === 'finale') {
        for (let i = 0; i < 18; i++) {
          const ang = t * 4.5 + (i * Math.PI * 2) / 18;
          const rad = 52 + (i % 3) * 14;
          const ox = px + Math.cos(ang) * rad, oy = py + Math.sin(ang) * rad;
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(ang + 0.7);
          ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#f472b6';
          ctx.beginPath();
          ctx.ellipse(0, 0, 5.5, 2.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        for (const hs of this.homingStreams) {
          const p = 1 - hs.life / hs.maxLife;
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
          ctx.lineWidth = 4 * (hs.life / hs.maxLife);
          ctx.beginPath();
          ctx.moveTo(hs.sx + (hs.tx - hs.sx) * Math.max(0, p - 0.35), hs.sy + (hs.ty - hs.sy) * Math.max(0, p - 0.35));
          ctx.lineTo(hs.sx + (hs.tx - hs.sx) * p, hs.sy + (hs.ty - hs.sy) * p);
          ctx.stroke();
        }
        for (const e of game.enemies) {
          if (e.dead || (!e.boss && !e.elite)) continue;
          const er = e.radius || 22;
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.8)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(e.x, e.y, er + 16 + Math.sin(t * 9) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fbcfe8';
          for (let k = 0; k < 6; k++) {
            const a = t * 6.0 + (k * Math.PI * 2) / 6;
            ctx.beginPath();
            ctx.ellipse(e.x + Math.cos(a) * (er + 14), e.y + Math.sin(a) * (er + 14), 5, 2.2, a, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (this.heroId === 'uryu') {
      // Giant Quincy Pentacle on arena floor
      const R = 140;
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.68)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = t * 0.8 + (i * 4 * Math.PI) / 5;
        const x = px + Math.cos(a) * R, y = py + Math.sin(a) * R;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    if (this.heroId !== 'byakuya' && (this.phase === 'declaration' || this.phase === 'transformation')) {
      const p = Math.min(1, this.phaseTime / Math.max(0.1, this.phase === 'declaration' ? this.declDur : this.transDur));
      const ease = 1 - Math.pow(1 - p, 3);
      ctx.save();
      if (this.heroId === 'ichigo') {
        ctx.fillStyle = `rgba(239, 68, 68, ${0.28 * (1 - p * 0.4)})`;
        ctx.fillRect(px - 68 * ease, py - 520, 136 * ease, 560);
        ctx.fillStyle = 'rgba(17, 24, 39, 0.75)';
        ctx.fillRect(px - 34 * ease, py - 520, 68 * ease, 560);
      } else if (this.heroId === 'toshiro') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + t * 0.4;
          const r = 110 + ease * 150;
          const ix = px + Math.cos(a) * r, iy = py + Math.sin(a) * r;
          ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ix - 16, iy + 10); ctx.lineTo(ix, iy - 130 * ease); ctx.lineTo(ix + 16, iy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (this.heroId === 'yamamoto') {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.fillRect(px - 80 * ease, py - 540, 160 * ease, 580);
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * 320 * ease, py + Math.sin(a) * 320 * ease); ctx.stroke();
        }
      } else if (this.heroId === 'kenpachi') {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.25)';
        ctx.beginPath(); ctx.arc(px, py - 40, 180 * ease, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
        ctx.stroke();
      } else if (this.heroId === 'rukia') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath(); ctx.arc(px, py, 360 * ease, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4; ctx.stroke();
      } else if (this.heroId === 'shunsui') {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.85)';
        for (const side of [-1, 1]) {
          for (let i = 0; i < 4; i++) {
            const tx = px + side * (120 + i * 75);
            ctx.fillRect(tx - 12, py - 240 * ease, 24, 260 * ease);
          }
        }
      } else if (this.heroId === 'aizen') {
        // Phase 1/2: Kyoka Suigetsu mirror fractures + Hogyoku violet-white pillar + twin hexagonal seals
        ctx.fillStyle = `rgba(168, 85, 247, ${0.26 * (1 - p * 0.35)})`;
        ctx.fillRect(px - 72 * ease, py - 540, 144 * ease, 580);
        ctx.fillStyle = 'rgba(245, 208, 254, 0.42)';
        ctx.fillRect(px - 22 * ease, py - 540, 44 * ease, 580);
        ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(px, py, 160 * ease, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#c084fc'; ctx.fillStyle = 'rgba(192, 132, 252, 0.38)'; ctx.lineWidth = 2.5;
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI * 2) / 16 + ease * 0.45;
          const r = 75 + ease * 250;
          ctx.beginPath();
          ctx.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
          ctx.lineTo(px + Math.cos(a + 0.12) * (r + 65), py + Math.sin(a + 0.12) * (r + 65));
          ctx.lineTo(px + Math.cos(a - 0.09) * (r + 45), py + Math.sin(a - 0.09) * (r + 45));
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (this.heroId === 'yoruichi') {
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        for (let i = -2; i <= 2; i++) {
          const lx = px + i * 95;
          ctx.beginPath(); ctx.moveTo(lx, py - 420); ctx.lineTo(lx + 18, py - 200); ctx.lineTo(lx - 14, py - 80); ctx.lineTo(lx, py + 20); ctx.stroke();
        }
      } else if (this.heroId === 'ulquiorra') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)'; ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + side * 220 * ease, py - 180 * ease, px + side * 280 * ease, py + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (this.heroId === 'uryu') {
        ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(px, py - 40, 160 * ease, 0, Math.PI * 2); ctx.stroke();
      } else if (this.heroId === 'grimmjow') {
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 6;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + ease;
          ctx.beginPath(); ctx.arc(px, py, 90 + ease * 180, a - 0.3, a + 0.3); ctx.stroke();
        }
      } else if (this.heroId === 'renji') {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(px, py, 160 * ease, -0.8, 0.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(px, py, 160 * ease, Math.PI - 0.8, Math.PI + 0.8); ctx.stroke();
      }
      ctx.restore();
    }
    if (game?.ultimates?.drawWorldLayer) {
      game.ultimates.drawWorldLayer(ctx);
    }

    // Hero-specific Finisher World Visual
    if (this.finaleVisual) {
      const fv = this.finaleVisual;
      const alpha = Math.max(0, 1 - fv.t * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (fv.kind === 'hakuteiken') {
        // Luminous feathered white wings on Byakuya + tapered crescent white-pink piercing blade!
        ctx.save();
        ctx.translate(fv.x, fv.y);
        for (const side of [-1, 1]) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.quadraticCurveTo(side * 95, -95, side * 145, -35);
          ctx.quadraticCurveTo(side * 105, 10, side * 62, 26);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.rotate(fv.ang);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -fv.halfW * 0.55);
        ctx.quadraticCurveTo(fv.len * 0.65, -fv.halfW * 0.35, fv.len, 0);
        ctx.quadraticCurveTo(fv.len * 0.65, fv.halfW * 0.35, 0, fv.halfW * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      } else if (fv.kind === 'giant_getsuga') {
        ctx.translate(fv.x, fv.y);
        ctx.rotate(fv.ang);
        const prog = Math.min(1, fv.t * 3.2);
        const dist = fv.len * prog;
        ctx.strokeStyle = '#111827'; ctx.lineWidth = 26;
        ctx.beginPath(); ctx.arc(dist - 40, 0, fv.halfW, -1.1, 1.1); ctx.stroke();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(dist - 40, 0, fv.halfW, -1.1, 1.1); ctx.stroke();
      } else if (fv.kind === 'shikai_hyoketsu') {
        ctx.translate(fv.x, fv.y);
        ctx.rotate(fv.ang);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.fillRect(0, -fv.halfW, fv.len, fv.halfW * 2);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(fv.len * 0.35, -30); ctx.lineTo(fv.len * 0.7, 25); ctx.lineTo(fv.len, 0); ctx.stroke();
      } else if (fv.kind === 'tenchi_kaijin') {
        ctx.translate(fv.x, fv.y);
        ctx.rotate(fv.ang);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
        ctx.fillRect(0, -fv.halfW * 0.4, fv.len, fv.halfW * 0.8);
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 6;
        ctx.strokeRect(0, -fv.halfW * 0.4, fv.len, fv.halfW * 0.8);
      } else if (fv.kind === 'kenpachi_slam') {
        ctx.translate(fv.x, fv.y);
        ctx.rotate(fv.ang);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.42)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, fv.r, -1.25, 1.25); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5; ctx.stroke();
      } else if (fv.kind === 'absolute_zero_wave') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath(); ctx.arc(fv.x, fv.y, fv.r * Math.min(1, fv.t * 3.5), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4; ctx.stroke();
      } else if (fv.kind === 'shunsui_threads' && fv.pts) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
        for (const p of fv.pts) {
          ctx.beginPath(); ctx.moveTo(fv.x, fv.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      } else if (fv.kind === 'benihime_seams' && fv.pts) {
        for (const p of fv.pts) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
          ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(-p.len, 0); ctx.lineTo(p.len, 0); ctx.stroke();
          ctx.restore();
        }
      } else if (fv.kind === 'giant_quincy_arrow') {
        ctx.translate(fv.x, fv.y); ctx.rotate(fv.ang);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, -14, fv.len, 28);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.strokeRect(0, -14, fv.len, 28);
      } else if (fv.kind === 'desgarron') {
        ctx.translate(fv.x, fv.y); ctx.rotate(fv.ang);
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 10;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(0, i * 38); ctx.lineTo(fv.len, i * 52); ctx.stroke();
        }
      } else if (fv.kind === 'zaga_teppo') {
        ctx.translate(fv.x, fv.y); ctx.rotate(fv.ang);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.72)'; ctx.fillRect(0, -fv.halfW * 0.5, fv.len, fv.halfW);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4; ctx.strokeRect(0, -fv.halfW * 0.5, fv.len, fv.halfW);
      } else if (fv.kind === 'corridor') {
        ctx.translate(fv.x, fv.y);
        ctx.rotate(fv.ang);
        ctx.fillStyle = fv.color;
        ctx.fillRect(0, -fv.halfW * 0.45, fv.len, fv.halfW * 0.9);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, -fv.halfW * 0.45, fv.len, fv.halfW * 0.9);
      } else if (fv.kind === 'lanza') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.beginPath();
        ctx.arc(fv.tx, fv.ty, fv.r * Math.min(1, fv.t * 4), 0, Math.PI * 2);
        ctx.fill();
      } else if (fv.kind === 'kurohitsugi') {
        // Colossal Perspective 3D Full-Incantation Kurohitsugi Finisher + 12 Piercing Gravity Spears!
        const w = 240, h = 340 * Math.min(1, fv.t * 3.8 + 0.3);
        const dx = 68, dy = 38;
        const lx = fv.tx - w * 0.5, by = fv.ty + 90, ty = by - h;
        ctx.fillStyle = 'rgba(10, 3, 24, 0.94)';
        ctx.beginPath(); ctx.moveTo(lx + w, ty); ctx.lineTo(lx + w + dx, ty - dy); ctx.lineTo(lx + w + dx, by - dy); ctx.lineTo(lx + w, by); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = 'rgba(42, 12, 78, 0.94)';
        ctx.beginPath(); ctx.moveTo(lx, ty); ctx.lineTo(lx + dx, ty - dy); ctx.lineTo(lx + w + dx, ty - dy); ctx.lineTo(lx + w, ty); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f0abfc'; ctx.stroke();
        ctx.fillStyle = 'rgba(16, 4, 34, 0.96)';
        ctx.fillRect(lx, ty, w, h);
        ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 4; ctx.strokeRect(lx, ty, w, h);
        // 12 Piercing gravity spears
        ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 3.5;
        for (let i = 0; i < 6; i++) {
          const sy = ty + (h * (i + 0.5)) / 6;
          ctx.beginPath(); ctx.moveTo(lx - 55, sy - 14); ctx.lineTo(lx + w + dx + 55, sy + 14); ctx.stroke();
        }
      } else if (fv.kind === 'chain' && fv.pts?.length > 1) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fv.pts[0].x, fv.pts[0].y);
        for (let i = 1; i < fv.pts.length; i++) ctx.lineTo(fv.pts[i].x, fv.pts[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Screen-space Cinematic Overlay (ALWAYS rendered regardless of joystick/PC input!)
  drawScreenOverlay(ctx, w, h, game = null, renderDt = 0.016) {
    if (!this.active || !this.spec) return;
    ctx.save();

    ctx.fillStyle = this.spec.moodBg;
    ctx.fillRect(0, 0, w, h);

    // Screen atmosphere particles (for Byakuya, only after Phase 3 shatter begins!)
    const ultElapsedSec = game ? Math.max(0, (game.ultMaxTimer || 10.5) - (game.ultTimer || 0)) : this.totalTime;
    const aizenParticlesDone = (this.heroId === 'aizen' && ultElapsedSec >= 3.0);
    if (aizenParticlesDone) this.webgl?.clear?.();
    const showScreenParticles = !aizenParticlesDone && (this.heroId !== 'byakuya' || this.phase === 'shatter' || this.phase === 'combat' || this.phase === 'finale');
    if (!this.webglReady && typeof document !== 'undefined') {
      this.webglReady = true;
      this.webgl.init(document.getElementById?.('app') || document.body);
    }
    const qualitySetting = game?.account?.settings?.quality || 'high';
    const wglOpts = {
      quality: qualitySetting,
      heroId: this.heroId,
      colA: this.spec.accent,
      colB: this.spec.secondary,
      convergeAmt: (this.heroId === 'byakuya' && this.phase === 'finale') ? Math.min(1, this.phaseTime * 2.5) : 0,
      alpha: this.phase === 'finale' ? Math.max(0.25, 1 - this.phaseTime) : ((this.heroId === 'byakuya' && game && ((game.ultMaxTimer || 20) - game.ultTimer) >= 5.0) ? 0.30 : 0.85),
    };
    const usedWebgl = showScreenParticles && (() => {
      if (this.webgl.supported) this.webgl.resize(w, h);
      return this.webgl.render(renderDt, wglOpts);
    })();
    if (showScreenParticles && !usedWebgl) {
      const alpha = this.phase === 'finale' ? Math.max(0.2, 1 - this.phaseTime * 1.4) : 0.82;
      ctx.globalAlpha = alpha;
      for (const p of this.screenPetals) {
        const x = p.nx * w, y = p.ny * h;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot);
        ctx.fillStyle = this.heroId === 'byakuya' ? (p.size > 4.5 ? '#fbcfe8' : '#f472b6') : this.spec.accent;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    // Environmental screen effects per hero
    if (this.heroId === 'rukia' && this.phase !== 'declaration') {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.22)';
      ctx.fillRect(0, 0, w, h);
    } else if (this.heroId === 'yamamoto' && this.phase !== 'declaration') {
      ctx.fillStyle = `rgba(251, 146, 60, ${0.10 + Math.sin(this.totalTime * 12) * 0.04})`;
      ctx.fillRect(0, 0, w, h);
    } else if (this.heroId === 'toshiro' && this.phase !== 'declaration') {
      ctx.fillStyle = 'rgba(8, 47, 73, 0.20)';
      ctx.fillRect(0, 0, w, h);
    } else if (this.heroId === 'ulquiorra' && this.phase !== 'declaration') {
      ctx.fillStyle = 'rgba(2, 16, 12, 0.28)';
      ctx.fillRect(0, 0, w, h);
    }
    if (game?.ultimates?.drawOverlay) {
      game.ultimates.drawOverlay(ctx, w, h);
    }

    // Phase 1 Declaration: Diagonal Anime Portrait Cut-In
    if (this.phase === 'declaration') {
      const p = Math.min(1, this.phaseTime / Math.max(0.12, this.declDur * 0.35));
      const ease = 1 - Math.pow(1 - p, 3);
      const bandH = Math.min(132, h * 0.23);
      const cy = h * 0.35;

      ctx.save();
      ctx.translate(w * (1 - ease) * 0.35, 0);
      const grad = ctx.createLinearGradient(0, cy - bandH / 2, w, cy + bandH / 2);
      grad.addColorStop(0, this.spec.cutinBg[0]);
      grad.addColorStop(0.65, this.spec.cutinBg[1]);
      grad.addColorStop(1, 'rgba(0,0,0,0.92)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, cy - bandH * 0.55);
      ctx.lineTo(w, cy - bandH * 0.38);
      ctx.lineTo(w, cy + bandH * 0.55);
      ctx.lineTo(0, cy + bandH * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = this.spec.accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      if (this.portraitImg && this.portraitImg.complete && this.portraitImg.naturalWidth > 0) {
        const ps = bandH * 1.15;
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.62, cy - bandH * 0.52, w * 0.38, bandH * 1.04);
        ctx.clip();
        ctx.drawImage(this.portraitImg, w * 0.68, cy - ps * 0.48, ps, ps);
        ctx.restore();
      }

      ctx.fillStyle = this.spec.accent;
      ctx.font = `900 ${Math.round(bandH * 0.24)}px "Noto Sans KR", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(this.spec.kanji, w * 0.08, cy - bandH * 0.10);
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.round(bandH * 0.35)}px "Noto Sans KR", sans-serif`;
      ctx.fillText(this.spec.title, w * 0.08, cy + bandH * 0.24);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = `700 ${Math.round(bandH * 0.13)}px "Inter", sans-serif`;
      ctx.fillText(this.spec.sub, w * 0.08, cy + bandH * 0.40);
      ctx.restore();
    }

    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = Math.min(0.75, this.flashAlpha);
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
}
