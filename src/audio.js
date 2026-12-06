// BLEACH: SOUL SURVIVORS v2.1 — Studio AudioBuffer Sound Engine (PROJECT 16)
// Zero legacy arcade oscillator bleeps. Plays real OGG/MP3/WAV AudioBuffers with:
// - Preloading & AudioBuffer caching (Vite assets + single-file Base64 fallback + Custom Soundpacks)
// - Master DynamicsCompressor limiter (anti-clipping)
// - Separate buses: Master, BGM, Combat SFX, Character Voice, Boss Voice, UI SFX
// - Automatic Audio Ducking when voices or Bankai cinematics play
// - Stereo panning & distance attenuation
// - Per-key polyphony limiting & Voice priority system (Bankai never interrupted by skill voices)
// - 16 BGM themes with smooth crossfade + Bankai BGM override/revert
// - Complete 84-weapon & 84-evolution stage SFX routing

import { SoundpackManager } from './soundpack.js';

export const BGM_THEMES = {
  lobby:        { file: 'assets/audio/bgm/lobby.ogg',        loop: true },
  select:       { file: 'assets/audio/bgm/select.ogg',       loop: true },
  upgrade:      { file: 'assets/audio/bgm/upgrade.ogg',      loop: true },
  karakura:     { file: 'assets/audio/bgm/karakura.ogg',     loop: true },
  hueco_mundo:  { file: 'assets/audio/bgm/hueco_mundo.ogg',  loop: true },
  soul_society: { file: 'assets/audio/bgm/soul_society.ogg', loop: true },
  las_noches:   { file: 'assets/audio/bgm/las_noches.ogg',   loop: true },
  muken:        { file: 'assets/audio/bgm/muken.ogg',        loop: true },
  palace:       { file: 'assets/audio/bgm/palace.ogg',       loop: true },
  boss_normal:  { file: 'assets/audio/bgm/boss_normal.ogg',  loop: true },
  boss_espada:  { file: 'assets/audio/bgm/boss_espada.ogg',  loop: true },
  boss_final:   { file: 'assets/audio/bgm/boss_final.ogg',   loop: true },
  abyss:        { file: 'assets/audio/bgm/abyss.ogg',        loop: true },
  bankai:       { file: 'assets/audio/bgm/bankai.ogg',       loop: true },
  bankai_ichigo:    { file: 'assets/audio/bgm/bankai_ichigo.ogg', loop: true },
  bankai_byakuya:    { file: 'assets/audio/bgm/bankai_byakuya.ogg', loop: true },
  bankai_toshiro:    { file: 'assets/audio/bgm/bankai_toshiro.ogg', loop: true },
  bankai_yamamoto:    { file: 'assets/audio/bgm/bankai_yamamoto.ogg', loop: true },
  bankai_kenpachi:    { file: 'assets/audio/bgm/bankai_kenpachi.ogg', loop: true },
  bankai_rukia:    { file: 'assets/audio/bgm/bankai_rukia.ogg', loop: true },
  bankai_shunsui:    { file: 'assets/audio/bgm/bankai_shunsui.ogg', loop: true },
  bankai_urahara:    { file: 'assets/audio/bgm/bankai_urahara.ogg', loop: true },
  bankai_aizen:    { file: 'assets/audio/bgm/bankai_aizen.ogg', loop: true },
  bankai_yoruichi:    { file: 'assets/audio/bgm/bankai_yoruichi.ogg', loop: true },
  bankai_ulquiorra:    { file: 'assets/audio/bgm/bankai_ulquiorra.ogg', loop: true },
  bankai_uryu:    { file: 'assets/audio/bgm/bankai_uryu.ogg', loop: true },
  bankai_grimmjow:    { file: 'assets/audio/bgm/bankai_grimmjow.ogg', loop: true },
  bankai_renji:    { file: 'assets/audio/bgm/bankai_renji.ogg', loop: true },
  victory:      { file: 'assets/audio/bgm/victory.ogg',      loop: false },
  defeat:       { file: 'assets/audio/bgm/defeat.ogg',       loop: false },
};

export const SFX_FILES = {
  sword_slash_1: 'assets/audio/sfx/sword_slash_1.ogg',
  sword_slash_2: 'assets/audio/sfx/sword_slash_2.ogg',
  sword_slash_3: 'assets/audio/sfx/sword_slash_3.ogg',
  heavy_cleave:  'assets/audio/sfx/heavy_cleave.ogg',
  metal_clash_1: 'assets/audio/sfx/metal_clash_1.ogg',
  metal_clash_2: 'assets/audio/sfx/metal_clash_2.ogg',
  heavy_hit_1:   'assets/audio/sfx/heavy_hit_1.ogg',
  heavy_hit_2:   'assets/audio/sfx/heavy_hit_2.ogg',
  crit_impact:   'assets/audio/sfx/crit_impact.ogg',
  reiatsu_charge:'assets/audio/sfx/reiatsu_charge.ogg',
  energy_explosion_1: 'assets/audio/sfx/energy_explosion_1.ogg',
  energy_explosion_2: 'assets/audio/sfx/energy_explosion_2.ogg',
  sakura_swirl:  'assets/audio/sfx/sakura_swirl.ogg',
  katana_sink_water: 'assets/audio/sfx/katana_sink_water.ogg',
  giant_blade_rise: 'assets/audio/sfx/giant_blade_rise.ogg',
  sakura_metallic_storm: 'assets/audio/sfx/sakura_metallic_storm.ogg',
  ice_form:      'assets/audio/sfx/ice_form.ogg',
  ice_shatter:   'assets/audio/sfx/ice_shatter.ogg',
  fire_burst_1:  'assets/audio/sfx/fire_burst_1.ogg',
  fire_burst_2:  'assets/audio/sfx/fire_burst_2.ogg',
  lightning_arc: 'assets/audio/sfx/lightning_arc.ogg',
  kido_cast:     'assets/audio/sfx/kido_cast.ogg',
  shunpo_dash:   'assets/audio/sfx/shunpo_dash.ogg',
  shield_hit:    'assets/audio/sfx/shield_hit.ogg',
  shield_break:  'assets/audio/sfx/shield_break.ogg',
  cero_charge:   'assets/audio/sfx/cero_charge.ogg',
  cero_fire:     'assets/audio/sfx/cero_fire.ogg',
  quincy_arrow:  'assets/audio/sfx/quincy_arrow.ogg',
  evo_release:   'assets/audio/sfx/evo_release.ogg',
  bankai_generic:'assets/audio/sfx/bankai_generic.ogg',
  bankai_fire:   'assets/audio/sfx/bankai_fire.ogg',
  bankai_ice:    'assets/audio/sfx/bankai_ice.ogg',
  bankai_sakura: 'assets/audio/sfx/bankai_sakura.ogg',
  ult_ichigo_getsuga:   'assets/audio/sfx/ult_ichigo_getsuga.ogg',
  ult_toshiro_dragon:   'assets/audio/sfx/ult_toshiro_dragon.ogg',
  ult_toshiro_icegrow:  'assets/audio/sfx/ult_toshiro_icegrow.ogg',
  ult_toshiro_shatter:  'assets/audio/sfx/ult_toshiro_shatter.ogg',
  ult_yamamoto_heat:    'assets/audio/sfx/ult_yamamoto_heat.ogg',
  ult_kenpachi_slam:    'assets/audio/sfx/ult_kenpachi_slam.ogg',
  ult_rukia_silence:    'assets/audio/sfx/ult_rukia_silence.ogg',
  ult_shunsui_koto:     'assets/audio/sfx/ult_shunsui_koto.ogg',
  ult_urahara_stitch:   'assets/audio/sfx/ult_urahara_stitch.ogg',
  ult_aizen_mirror:     'assets/audio/sfx/ult_aizen_mirror.ogg',
  ult_yoruichi_thunder: 'assets/audio/sfx/ult_yoruichi_thunder.ogg',
  ult_ulquiorra_lanza:  'assets/audio/sfx/ult_ulquiorra_lanza.ogg',
  ult_uryu_reishi:      'assets/audio/sfx/ult_uryu_reishi.ogg',
  ult_grimmjow_roar:    'assets/audio/sfx/ult_grimmjow_roar.ogg',
  ult_renji_zabimaru:   'assets/audio/sfx/ult_renji_zabimaru.ogg',
  boss_warning:  'assets/audio/sfx/boss_warning.ogg',
  boss_telegraph:'assets/audio/sfx/boss_telegraph.ogg',
  boss_phase:    'assets/audio/sfx/boss_phase.ogg',
  boss_defeat:   'assets/audio/sfx/boss_defeat.ogg',
  gem_pickup:    'assets/audio/sfx/gem_pickup.ogg',
  level_up:      'assets/audio/sfx/level_up.ogg',
  ui_click:      'assets/audio/sfx/ui_click.ogg',
  ui_upgrade:    'assets/audio/sfx/ui_upgrade.ogg',
  player_hurt:   'assets/audio/sfx/player_hurt.ogg',
  // v2.7.2 PROJECT 7: 34 brand-new 44.1kHz multi-layered DSP Foley OGGs
  foley_slash_01: 'assets/audio/sfx/foley_slash_01.ogg',
  foley_slash_02: 'assets/audio/sfx/foley_slash_02.ogg',
  foley_slash_03: 'assets/audio/sfx/foley_slash_03.ogg',
  foley_slash_04: 'assets/audio/sfx/foley_slash_04.ogg',
  foley_slash_05: 'assets/audio/sfx/foley_slash_05.ogg',
  foley_slash_06: 'assets/audio/sfx/foley_slash_06.ogg',
  foley_metal_01: 'assets/audio/sfx/foley_metal_01.ogg',
  foley_metal_02: 'assets/audio/sfx/foley_metal_02.ogg',
  foley_metal_03: 'assets/audio/sfx/foley_metal_03.ogg',
  foley_metal_04: 'assets/audio/sfx/foley_metal_04.ogg',
  foley_metal_05: 'assets/audio/sfx/foley_metal_05.ogg',
  foley_metal_06: 'assets/audio/sfx/foley_metal_06.ogg',
  foley_heavy_01: 'assets/audio/sfx/foley_heavy_01.ogg',
  foley_heavy_02: 'assets/audio/sfx/foley_heavy_02.ogg',
  foley_heavy_03: 'assets/audio/sfx/foley_heavy_03.ogg',
  foley_heavy_04: 'assets/audio/sfx/foley_heavy_04.ogg',
  foley_parry_01: 'assets/audio/sfx/foley_parry_01.ogg',
  foley_parry_02: 'assets/audio/sfx/foley_parry_02.ogg',
  foley_parry_03: 'assets/audio/sfx/foley_parry_03.ogg',
  foley_parry_04: 'assets/audio/sfx/foley_parry_04.ogg',
  foley_energy_01: 'assets/audio/sfx/foley_energy_01.ogg',
  foley_energy_02: 'assets/audio/sfx/foley_energy_02.ogg',
  foley_energy_03: 'assets/audio/sfx/foley_energy_03.ogg',
  foley_energy_04: 'assets/audio/sfx/foley_energy_04.ogg',
  foley_energy_05: 'assets/audio/sfx/foley_energy_05.ogg',
  foley_ice_01: 'assets/audio/sfx/foley_ice_01.ogg',
  foley_ice_02: 'assets/audio/sfx/foley_ice_02.ogg',
  foley_ice_03: 'assets/audio/sfx/foley_ice_03.ogg',
  foley_fire_01: 'assets/audio/sfx/foley_fire_01.ogg',
  foley_fire_02: 'assets/audio/sfx/foley_fire_02.ogg',
  foley_fire_03: 'assets/audio/sfx/foley_fire_03.ogg',
  foley_lightning_01: 'assets/audio/sfx/foley_lightning_01.ogg',
  foley_lightning_02: 'assets/audio/sfx/foley_lightning_02.ogg',
  foley_lightning_03: 'assets/audio/sfx/foley_lightning_03.ogg',
};

const VOICE_EVENT_TO_SLOT = {
  select_1: 'select', select_2: 'awaken',
  start_1: 'start', start_2: 'select',
  skill_1: 'skill1', skill_2: 'skill2', skill_3: 'skill1',
  skill_4: 'skill2', skill_5: 'skill1', skill_6: 'skill2',
  evo_1: 'skill2', evo_2: 'skill1', evo_3: 'skill2',
  evo_4: 'skill1', evo_5: 'skill2', evo_6: 'bankai',
  bankai_1: 'bankai', bankai_2: 'bankai',
  hit_1: 'hit', hit_2: 'hit',
  victory_1: 'victory', victory_2: 'victory',
  defeat_1: 'defeat',
  awaken_1: 'awaken',
};

const VOICE_FREQ_CONFIG = {
  off:    { prob: 0,    cdMs: 999999 },
  low:    { prob: 0.14, cdMs: 9500 },
  normal: { prob: 0.28, cdMs: 5500 },
  high:   { prob: 0.50, cdMs: 3200 },
};

const BIOME_TO_BGM = {
  karakura: 'karakura',
  hueco: 'hueco_mundo',
  soul: 'soul_society',
  lasnoches: 'las_noches',
  muken: 'muken',
  palace: 'palace',
};

function decodeBase64ToArrayBuffer(dataUri) {
  const b64 = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
  const bin = atob(b64);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

export class SoundEngine {
  constructor(settings = {}) {
    this.ctx = null;
    this.limiter = null;
    this.buses = {};
    this.buffers = new Map();     // cacheKey -> AudioBuffer
    this.cacheVersion = 0;
    this.pending = new Map();     // cacheKey -> Promise<AudioBuffer|null>
    this.activePerKey = new Map();// key -> Set<AudioBufferSourceNode>
    this.totalActiveSfx = 0;
    this.hitGroupLastMs = new Map();
    this.lastHitSfxKey = null;
    this.maxTotalSfx = 16;

    // BGM state
    this.currentBgmId = null;
    this.savedBgmId = null;
    this.bgmSource = null;
    this.bgmGain = null;
    this.bgmActiveCheck = null;

    // Voice priority & cooldown state
    this.activeVoice = null;      // { src, priority, endTime }
    this.lastSkillVoiceAt = 0;
    this.lastHitVoiceAt = 0;
    this.duckTimer = null;

    // Custom Soundpack manager
    this.soundpack = new SoundpackManager();
    this.soundpackReady = false;

    // Settings
    this.applySettings(settings);
    this._bindMobileUnlock();
  }

  applySettings(s = {}) {
    this.enabled = s.soundOn !== false;
    this.masterVol = typeof s.masterVol === 'number' ? s.masterVol : 0.9;
    this.bgmVol = typeof s.bgmVol === 'number' ? s.bgmVol : 0.65;
    this.sfxVol = typeof s.sfxVol === 'number' ? s.sfxVol : 0.85;
    this.voiceVol = typeof s.voiceVol === 'number' ? s.voiceVol : 0.95;
    this.bossVoiceVol = typeof s.bossVoiceVol === 'number' ? s.bossVoiceVol : 0.9;
    this.uiVol = typeof s.uiVol === 'number' ? s.uiVol : 0.8;
    this.voiceFreq = VOICE_FREQ_CONFIG[s.voiceFreq] ? s.voiceFreq : 'normal';
    this.bankaiBgmOn = s.bankaiBgmOn !== false;
    this.bgmSwitchOn = s.bgmSwitchOn !== false;
    this.soundpackId = s.soundpackId || 'builtin';

    if (this.soundpack && this.soundpack.activePackId !== this.soundpackId) {
      this.soundpack.setActivePack(this.soundpackId);
      this.clearCache();
    }
    this._syncBusGains();
    if (!this.enabled) this.stopBgm(0.15);
  }

  async initSoundpacks() {
    if (this.soundpackReady) return;
    await this.soundpack.init(this.soundpackId);
    this.soundpackReady = true;
  }

  clearCache() {
    this.cacheVersion++;
    this.buffers.clear();
    this.pending.clear();
  }

  invalidateCache(refreshBgm = true) {
    this.clearCache();
    if (refreshBgm && this.currentBgmId) {
      const cur = this.currentBgmId;
      this.currentBgmId = null;
      this.playBgm(cur, 0.35, true);
    }
  }

  _bindMobileUnlock() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend().catch(() => {});
        else if (this.enabled) this.ctx.resume().catch(() => {});
      });
    }
  }

  init() {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      // Master limiter prevents clipping during dense high-speed combat
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -6;
      this.limiter.knee.value = 12;
      this.limiter.ratio.value = 8;
      this.limiter.attack.value = 0.003;
      this.limiter.release.value = 0.16;

      this.buses.master = this.ctx.createGain();
      this.buses.bgm = this.ctx.createGain();
      this.buses.sfx = this.ctx.createGain();
      this.buses.voice = this.ctx.createGain();
      this.buses.bossVoice = this.ctx.createGain();
      this.buses.ui = this.ctx.createGain();

      // Ducking sub-bus for BGM & Combat SFX
      this.buses.duck = this.ctx.createGain();
      this.buses.duck.gain.value = 1.0;

      this.buses.bgm.connect(this.buses.duck);
      this.buses.sfx.connect(this.buses.duck);
      this.buses.duck.connect(this.buses.master);
      this.buses.voice.connect(this.buses.master);
      this.buses.bossVoice.connect(this.buses.master);
      this.buses.ui.connect(this.buses.master);

      this.buses.master.connect(this.limiter);
      this.limiter.connect(this.ctx.destination);
      this._syncBusGains();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _syncBusGains() {
    if (!this.ctx || !this.buses.master) return;
    const now = this.ctx.currentTime;
    const on = this.enabled ? 1 : 0;
    this.buses.master.gain.setTargetAtTime(this.masterVol * on, now, 0.02);
    this.buses.bgm.gain.setTargetAtTime(this.bgmVol * 0.52, now, 0.03);
    this.buses.sfx.gain.setTargetAtTime(this.sfxVol * 0.78, now, 0.02);
    this.buses.voice.gain.setTargetAtTime(this.voiceVol * 1.05, now, 0.02);
    this.buses.bossVoice.gain.setTargetAtTime(this.bossVoiceVol * 1.0, now, 0.02);
    this.buses.ui.gain.setTargetAtTime(this.uiVol * 0.85, now, 0.02);
  }

  duck(level = 0.35, holdSec = 1.6) {
    if (!this.ctx || !this.buses.duck) return;
    const now = this.ctx.currentTime;
    this.buses.duck.gain.cancelScheduledValues(now);
    this.buses.duck.gain.setTargetAtTime(Math.max(0.15, level), now, 0.04);
    if (this.duckTimer) clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => {
      if (this.ctx && this.buses.duck) {
        this.buses.duck.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.18);
      }
    }, Math.max(200, holdSec * 1000));
  }

  async _loadBuffer(cacheKey, url, category, key, heroId = null) {
    if (!this.init() || !this.ctx) return null;
    if (this.buffers.has(cacheKey)) return this.buffers.get(cacheKey);
    if (this.pending.has(cacheKey)) return this.pending.get(cacheKey);

    const loadVer = this.cacheVersion;
    const p = (async () => {
      try {
        let arrayBuf = null;
        // 1. Check custom user soundpack in IndexedDB first
        const override = this.soundpack.resolveBuffer(category, key, heroId);
        if (override) {
          arrayBuf = override.slice(0);
        }
        // 2. Check inline single-file HTML bundle data URI (window.__AUDIO_DATA__)
        if (!arrayBuf && typeof window !== 'undefined' && window.__AUDIO_DATA__) {
          const inlineUri = window.__AUDIO_DATA__[url] || window.__AUDIO_DATA__[cacheKey];
          if (inlineUri) arrayBuf = decodeBase64ToArrayBuffer(inlineUri);
        }
        // 3. Fetch from public/assets/audio/... in Vite / web hosting
        if (!arrayBuf && typeof fetch === 'function') {
          const res = await fetch(url);
          if (res.ok) arrayBuf = await res.arrayBuffer();
        }
        if (!arrayBuf) return null;
        const decoded = await this.ctx.decodeAudioData(arrayBuf);
        if (loadVer !== this.cacheVersion) return null;
        this.buffers.set(cacheKey, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        if (loadVer === this.cacheVersion) this.pending.delete(cacheKey);
      }
    })();

    this.pending.set(cacheKey, p);
    return p;
  }

  preloadCore(heroId = 'ichigo') {
    if (!this.enabled || typeof window === 'undefined') return;
    const coreSfx = ['sword_slash_1', 'heavy_cleave', 'heavy_hit_1', 'crit_impact', 'gem_pickup', 'level_up', 'shunpo_dash', 'ui_click'];
    for (const k of coreSfx) {
      this._loadBuffer(`sfx:${k}`, SFX_FILES[k], 'sfx', k);
    }
    this._loadBuffer(`voice:${heroId}:bankai`, `assets/audio/voices/${heroId}/bankai.ogg`, 'voices', 'bankai_1', heroId);
    this._loadBuffer(`voice:${heroId}:start`, `assets/audio/voices/${heroId}/start.ogg`, 'voices', 'start_1', heroId);
  }

  // Play an SFX AudioBuffer with polyphony limits, pitch/volume jitter, stereo pan & distance falloff
  playSfx(key, opts = {}) {
    if (!this.enabled || this.sfxVol <= 0.01) return;
    const url = SFX_FILES[key];
    if (!url) return;
    if (this.totalActiveSfx >= this.maxTotalSfx) return;

    const maxPoly = opts.maxPoly || 3;
    let set = this.activePerKey.get(key);
    if (!set) { set = new Set(); this.activePerKey.set(key, set); }
    if (set.size >= maxPoly) return;

    const busName = opts.bus || 'sfx';
    this._loadBuffer(`sfx:${key}`, url, 'sfx', key).then(buf => {
      if (!buf || !this.ctx || !this.enabled) return;
      if (set.size >= maxPoly || this.totalActiveSfx >= this.maxTotalSfx) return;

      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      // Micro pitch variation (±6% by default)
      const jitter = opts.pitchJitter !== undefined ? opts.pitchJitter : 0.06;
      const baseRate = opts.rate || 1.0;
      src.playbackRate.value = Math.max(0.5, Math.min(2.0, baseRate * (1 + (Math.random() * 2 - 1) * jitter)));

      // Distance attenuation + volume micro-variation
      const dist = opts.dist || 0;
      const distMul = dist > 0 ? Math.max(0.18, 1 / (1 + dist / 620)) : 1.0;
      const volJitter = 1 + (Math.random() * 2 - 1) * 0.07;
      const g = this.ctx.createGain();
      g.gain.value = Math.max(0.02, Math.min(1.5, (opts.vol ?? 0.75) * distMul * volJitter));

      src.connect(g);
      const targetBus = this.buses[busName] || this.buses.sfx;
      if (typeof this.ctx.createStereoPanner === 'function' && opts.pan) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.85, Math.min(0.85, opts.pan));
        g.connect(panner);
        panner.connect(targetBus);
      } else {
        g.connect(targetBus);
      }

      set.add(src);
      this.totalActiveSfx++;
      src.onended = () => {
        set.delete(src);
        this.totalActiveSfx = Math.max(0, this.totalActiveSfx - 1);
      };
      src.start(0);
    });
  }

  // Play Character or Boss Voice with priority protection & automatic ducking
  playVoice(heroId, eventKey, opts = {}) {
    if (!this.enabled) return false;
    const isBoss = heroId === 'boss';
    const volSetting = isBoss ? this.bossVoiceVol : this.voiceVol;
    if (volSetting <= 0.01) return false;

    const priority = opts.priority ?? (eventKey.startsWith('bankai') ? 10 : (isBoss ? 7 : 5));
    const nowMs = Date.now();

    // Never interrupt a higher-priority active voice (e.g., Bankai cannot be cut off by a normal skill)
    if (this.activeVoice && nowMs < this.activeVoice.endTime && priority < this.activeVoice.priority) {
      return false;
    }

    // Skill voice frequency & cooldown throttle so auto-attacks never spam
    if (eventKey.startsWith('skill_') || eventKey.startsWith('evo_')) {
      const cfg = VOICE_FREQ_CONFIG[this.voiceFreq] || VOICE_FREQ_CONFIG.normal;
      if (cfg.prob <= 0) return false;
      if (nowMs - this.lastSkillVoiceAt < cfg.cdMs) return false;
      if (!opts.force && Math.random() > (eventKey.startsWith('evo_') ? Math.min(0.75, cfg.prob * 1.4) : cfg.prob)) {
        return false;
      }
      this.lastSkillVoiceAt = nowMs;
    } else if (eventKey.startsWith('hit_')) {
      if (nowMs - this.lastHitVoiceAt < 4500) return false;
      if (Math.random() > 0.35) return false;
      this.lastHitVoiceAt = nowMs;
    }

    const slot = isBoss ? eventKey : (VOICE_EVENT_TO_SLOT[eventKey] || 'skill1');
    const url = `assets/audio/voices/${heroId}/${slot}.ogg`;
    const cacheKey = `voice:${heroId}:${eventKey}`;

    this._loadBuffer(cacheKey, url, 'voices', eventKey, heroId).then(buf => {
      if (!buf || !this.ctx || !this.enabled) return;
      const tNow = Date.now();
      if (this.activeVoice && tNow < this.activeVoice.endTime && priority < this.activeVoice.priority) return;
      if (this.activeVoice && this.activeVoice.src) {
        try { this.activeVoice.src.stop(); } catch {}
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = opts.vol ?? 1.0;
      src.connect(g);
      g.connect(isBoss ? this.buses.bossVoice : this.buses.voice);

      const durSec = buf.duration || 1.6;
      this.activeVoice = { src, priority, endTime: tNow + durSec * 1000 };
      if (opts.duck !== false) {
        this.duck(priority >= 9 ? 0.25 : 0.48, durSec + 0.25);
      }
      src.onended = () => {
        if (this.activeVoice && this.activeVoice.src === src) this.activeVoice = null;
      };
      src.start(0);
    });
    return true;
  }

  // BGM Playback with smooth crossfade
  playBgm(themeId, fadeSec = 0.85, force = false) {
    if (!this.enabled || this.bgmVol <= 0.01) return;
    if (!force && !this.bgmSwitchOn && this.currentBgmId && themeId !== 'bankai') return;
    const spec = BGM_THEMES[themeId] || BGM_THEMES.karakura;
    if (this.currentBgmId === themeId && this.bgmSource) return;

    this.currentBgmId = themeId;
    this._loadBuffer(`bgm:${themeId}`, spec.file, 'bgm', themeId).then(buf => {
      if (!buf || !this.ctx || !this.enabled || this.currentBgmId !== themeId) return;

      const now = this.ctx.currentTime;
      // Fade out previous BGM
      if (this.bgmSource && this.bgmGain) {
        const oldSrc = this.bgmSource;
        const oldGain = this.bgmGain;
        try {
          oldGain.gain.cancelScheduledValues(now);
          oldGain.gain.setValueAtTime(oldGain.gain.value, now);
          oldGain.gain.linearRampToValueAtTime(0.001, now + fadeSec);
          setTimeout(() => { try { oldSrc.stop(); } catch {} }, fadeSec * 1000 + 80);
        } catch {}
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = spec.loop !== false;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(1.0, now + fadeSec);
      src.connect(g);
      g.connect(this.buses.bgm);
      src.start(0);

      this.bgmSource = src;
      this.bgmGain = g;
    });
  }

  playBiomeBgm(biomeId, isAbyss = false) {
    if (isAbyss) return this.playBgm('abyss', 0.9, true);
    const id = BIOME_TO_BGM[biomeId] || 'karakura';
    this.playBgm(id, 0.9, true);
  }

  pushHeroBankaiBgm(heroId = 'ichigo') {
    if (!this.bankaiBgmOn) return;
    const HERO_BANKAI_BGM = {
      ulquiorra: 'boss_espada', grimmjow: 'boss_espada',
      aizen: 'boss_final', shunsui: 'boss_final',
      uryu: 'palace', rukia: 'palace',
      yamamoto: 'boss_normal', kenpachi: 'boss_normal',
    };
    const theme = HERO_BANKAI_BGM[heroId] || 'bankai';
    if (this.currentBgmId && !this.savedBgmId) {
      this.savedBgmId = this.currentBgmId;
    }
    // Custom soundpack bgm/bankai_<heroId> takes priority; otherwise use built-in per-hero Bankai BGM cue!
    const key = BGM_THEMES[`bankai_${heroId}`] ? `bankai_${heroId}` : theme;
    this.playBgm(key, 0.45, true);
  }

  pushBankaiBgm() { this.pushHeroBankaiBgm('ichigo'); }

  popBankaiBgm() {
    if (this.savedBgmId) {
      const restore = this.savedBgmId;
      this.savedBgmId = null;
      this.playBgm(restore, 0.9, true);
    }
  }

  pauseBgm() {
    if (this.ctx && this.ctx.state === 'running') {
      if (this.bgmGain) {
        this.bgmGain.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.08);
      }
    }
  }

  resumeBgm() {
    if (this.ctx && this.bgmGain) {
      this.bgmGain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.08);
    }
  }

  stopBgm(fadeSec = 0.4) {
    this.currentBgmId = null;
    if (this.bgmSource && this.bgmGain && this.ctx) {
      const now = this.ctx.currentTime;
      const oldSrc = this.bgmSource;
      const oldGain = this.bgmGain;
      this.bgmSource = null;
      this.bgmGain = null;
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0.001, now + fadeSec);
        setTimeout(() => { try { oldSrc.stop(); } catch {} }, fadeSec * 1000 + 60);
      } catch {}
    }
  }

  // Stage-separated Weapon & Evolution SFX Router (covers all 84 weapons & 84 evolutions)
  playWeaponSfx(weapon, stage = 'fire', opts = {}) {
    if (!weapon) return;
    const id = String(weapon.id || '');
    const kind = String(weapon.kind || '');
    const evo = !!weapon.evolved;
    const vol = (opts.vol ?? 0.68) * (evo ? 1.18 : 1.0);
    const baseOpts = { ...opts, vol };

    if (stage === 'explode') {
      if (id.includes('ice') || id.includes('toshiro') || id.includes('rukia')) return this.playSfx('ice_shatter', baseOpts);
      if (id.includes('fire') || id.includes('yama')) return this.playSfx('fire_burst_2', baseOpts);
      return this.playSfx(evo ? 'energy_explosion_2' : 'energy_explosion_1', baseOpts);
    }
    if (stage === 'hit') {
      if (kind === 'slash' || kind === 'whip') return this.playSfx('metal_clash_1', { ...baseOpts, vol: vol * 0.65 });
      return this.playSfx('heavy_hit_1', { ...baseOpts, vol: vol * 0.6 });
    }

    // Fire / release stage — textured by character & weapon archetype
    if (evo) this.playSfx('evo_release', { ...baseOpts, vol: vol * 0.42, maxPoly: 1 });

    if (id.startsWith('byakuya') || kind === 'orbit' || kind === 'swarm') {
      return this.playSfx('sakura_swirl', baseOpts);
    }
    if (id.startsWith('toshiro') || id.startsWith('rukia')) {
      return this.playSfx(kind === 'freezeRing' || kind === 'nova' ? 'ice_shatter' : 'ice_form', baseOpts);
    }
    if (id.startsWith('yamamoto')) {
      return this.playSfx(kind === 'meteor' || kind === 'nova' ? 'fire_burst_2' : 'fire_burst_1', baseOpts);
    }
    if (id.startsWith('yoruichi') || kind === 'chain') {
      return this.playSfx('lightning_arc', baseOpts);
    }
    if (id.startsWith('ulquiorra') || id.startsWith('grimmjow')) {
      if (kind === 'beam') return this.playSfx('cero_fire', baseOpts);
      if (kind === 'meteor' || kind === 'nova') return this.playSfx('energy_explosion_2', baseOpts);
      return this.playSfx('heavy_cleave', baseOpts);
    }
    if (id.startsWith('uryu')) {
      return this.playSfx(kind === 'beam' ? 'cero_fire' : 'quincy_arrow', baseOpts);
    }
    if (id.startsWith('aizen') || id.startsWith('urahara') || id.startsWith('shunsui')) {
      if (kind === 'aura' || kind === 'trap' || kind === 'pillar') return this.playSfx('kido_cast', baseOpts);
      if (kind === 'shield') return this.playSfx('shield_hit', baseOpts);
      return this.playSfx('sword_slash_2', baseOpts);
    }
    if (id.startsWith('kenpachi') || id.startsWith('renji')) {
      return this.playSfx(kind === 'nova' || kind === 'meteor' ? 'heavy_cleave' : 'metal_clash_2', baseOpts);
    }
    // Ichigo & default melee/wave
    if (kind === 'beam') return this.playSfx('cero_fire', baseOpts);
    if (kind === 'slash') return this.playSfx('heavy_cleave', baseOpts);
    return this.playSfx(Math.random() < 0.5 ? 'sword_slash_1' : 'sword_slash_3', baseOpts);
  }

  // Boss combat sound events (telegraph matches dangerous attacks)
  playBossEvent(event, opts = {}) {
    if (event === 'spawn') {
      this.playSfx('boss_warning', { vol: 0.95, maxPoly: 1 });
      this.playVoice('boss', 'spawn', { priority: 8 });
    } else if (event === 'telegraph') {
      this.playSfx('boss_telegraph', { vol: 0.85, maxPoly: 2, ...opts });
    } else if (event === 'charge') {
      this.playSfx('cero_charge', { vol: 0.9, maxPoly: 2, ...opts });
      this.playVoice('boss', 'charge', { priority: 7 });
    } else if (event === 'phase') {
      this.playSfx('boss_phase', { vol: 0.95, maxPoly: 1 });
      this.playVoice('boss', 'phase', { priority: 8 });
    } else if (event === 'defeat') {
      this.playSfx('boss_defeat', { vol: 1.0, maxPoly: 1 });
      this.playVoice('boss', 'defeat', { priority: 8 });
    } else if (event === 'attack') {
      this.playSfx('cero_fire', { vol: 0.78, maxPoly: 2, ...opts });
    }
  }

  // Bankai cinematic audio sequence
  playBankaiSequence(heroId, shortMode = false) {
    this.duck(0.22, shortMode ? 1.8 : 3.2);
    this.playVoice(heroId, 'bankai_1', { priority: 10, duck: true });
    this.playSfx('reiatsu_charge', { vol: 0.85, maxPoly: 1 });

    let elemSfx = 'bankai_generic';
    if (heroId === 'yamamoto') elemSfx = 'bankai_fire';
    else if (heroId === 'toshiro' || heroId === 'rukia') elemSfx = 'bankai_ice';
    else if (heroId === 'byakuya') elemSfx = 'bankai_sakura';

    this.playSfx(elemSfx, { vol: 1.0, maxPoly: 1 });
    this.pushHeroBankaiBgm(heroId);
  }


  // PROJECT 9: Real Hit-Confirmation SFX Router (separated from fire stage, ignores DoT, throttles 50-mob hits!)
  _pickFoleyPool(group, pool) {
    if (!this._foleyCursor) this._foleyCursor = new Map();
    const idx = (this._foleyCursor.get(group) || 0) % pool.length;
    this._foleyCursor.set(group, idx + 1);
    return pool[idx];
  }

  playWeaponSwingSfx(weaponId, opts = {}) {
    if (!this.enabled || this.sfxVol <= 0.01) return false;
    const nowMs = Date.now();
    const last = this.hitGroupLastMs.get('swing_whoosh') || 0;
    if (nowMs - last < 130) return false;
    this.hitGroupLastMs.set('swing_whoosh', nowMs);
    const pool = ['foley_slash_01', 'foley_slash_02', 'foley_slash_03', 'foley_slash_04', 'foley_slash_05', 'foley_slash_06'];
    const key = this._pickFoleyPool('swing_whoosh', pool);
    this.lastSwingSfxKey = key;
    this.playSfx(key, { vol: opts.heavy ? 0.44 : 0.30, maxPoly: 2 });
    return true;
  }

  playWeaponHitSfx(weaponId, opts = {}) {
    if (!this.enabled || this.sfxVol <= 0.01) return false;
    const wid = String(weaponId || '');
    const heroId = opts.heroId || '';
    // NEVER play sword-clash hit SFX on DoT / burn / poison ticks!
    if (wid === 'burn' || wid === 'status' || wid === 'poison' || wid === 'dot') return false;

    const isCrit = !!opts.crit;
    const isBoss = !!opts.boss;
    const isHeavy = !!opts.heavy;
    const isParry = !!opts.parry;

    // v2.7.2 PROJECT 7/8: Anti-repetition layered 44.1kHz Foley pools matched to hero & weapon!
    const POOLS = {
      slash:     ['foley_slash_01', 'foley_slash_02', 'foley_slash_03', 'foley_slash_04', 'foley_slash_05', 'foley_slash_06'],
      metal:     ['foley_metal_01', 'foley_metal_02', 'foley_metal_03', 'foley_metal_04', 'foley_metal_05', 'foley_metal_06'],
      heavy:     ['foley_heavy_01', 'foley_heavy_02', 'foley_heavy_03', 'foley_heavy_04'],
      parry:     ['foley_parry_01', 'foley_parry_02', 'foley_parry_03', 'foley_parry_04'],
      energy:    ['foley_energy_01', 'foley_energy_02', 'foley_energy_03', 'foley_energy_04', 'foley_energy_05'],
      ice:       ['foley_ice_01', 'foley_ice_02', 'foley_ice_03'],
      fire:      ['foley_fire_01', 'foley_fire_02', 'foley_fire_03'],
      lightning: ['foley_lightning_01', 'foley_lightning_02', 'foley_lightning_03'],
    };

    let group = 'metal';
    let key = '';
    if (isParry) {
      group = 'parry'; key = this._pickFoleyPool('parry', POOLS.parry);
    } else if (isCrit) {
      group = 'crit'; key = this._pickFoleyPool('crit', ['crit_impact', 'foley_parry_02', 'foley_energy_04']);
    } else if (heroId === 'yamamoto' || wid.includes('fire') || wid.includes('yama') || wid.includes('jokaku') || wid.includes('taimatsu') || wid.includes('enetsu') || wid.includes('itto')) {
      group = 'fire'; key = this._pickFoleyPool('fire', POOLS.fire);
    } else if (heroId === 'toshiro' || heroId === 'rukia' || wid.includes('ice') || wid.includes('hyorin') || wid.includes('toshiro') || wid.includes('rukia') || wid.includes('some') || wid.includes('tsugi')) {
      group = 'ice'; key = this._pickFoleyPool('ice', POOLS.ice);
    } else if (heroId === 'yoruichi' || wid.includes('shunko') || wid.includes('raijin') || wid.includes('thunder') || wid.includes('yoruichi')) {
      group = 'lightning'; key = this._pickFoleyPool('lightning', POOLS.lightning);
    } else if (heroId === 'byakuya' || wid.includes('byakuya') || wid.includes('senbon') || wid.includes('sakura') || wid.includes('gokei')) {
      group = 'petal'; key = this._pickFoleyPool('petal', ['foley_metal_03', 'foley_parry_01', 'foley_metal_05', 'sakura_swirl']);
    } else if (heroId === 'uryu' || heroId === 'ulquiorra' || heroId === 'aizen' || heroId === 'urahara' || wid.includes('uryu') || wid.includes('heilig') || wid.includes('cero') || wid.includes('kido')) {
      group = 'energy'; key = this._pickFoleyPool('energy', POOLS.energy);
    } else if (heroId === 'kenpachi' || wid.includes('kenpachi') || wid.includes('nozarashi') || wid.includes('kendo') || wid.includes('getsuga') || isHeavy) {
      group = 'heavy'; key = this._pickFoleyPool('heavy', POOLS.heavy);
    } else if (heroId === 'grimmjow' || wid.includes('pantera') || wid.includes('claw') || heroId === 'ichigo' || heroId === 'rukia' || heroId === 'renji' || heroId === 'shunsui') {
      group = 'slash'; key = this._pickFoleyPool('slash', POOLS.slash);
    } else {
      group = 'slash'; key = this._pickFoleyPool('slash', POOLS.slash);
    }

    // Per-group cooldown throttle (prevents audio clipping when hitting 50 enemies at once; boss/crit get tighter window!)
    const nowMs = Date.now();
    const cdMs = (isCrit || isBoss) ? 45 : 85;
    const last = this.hitGroupLastMs.get(group) || 0;
    if (nowMs - last < cdMs) return false;
    this.hitGroupLastMs.set(group, nowMs);
    this.lastHitSfxKey = key;

    const vol = (isCrit ? 0.76 : isBoss ? 0.72 : isHeavy ? 0.66 : 0.48);
    this.playSfx(key, { vol, dist: opts.dist || 0, pan: opts.pan || 0, maxPoly: isCrit || isBoss ? 3 : 2 });
    if (group === 'slash' && (isHeavy || isBoss || Math.random() < 0.35)) {
      const clashKey = this._pickFoleyPool('metal', POOLS.metal);
      this.playSfx(clashKey, { vol: vol * 0.52, dist: opts.dist || 0, pan: opts.pan || 0, maxPoly: 1 });
    }
    return true;
  }

  parry(opts) {
    const k = this._pickFoleyPool('parry', ['foley_parry_01', 'foley_parry_02', 'foley_parry_03', 'foley_parry_04']);
    this.playSfx(k, { vol: 0.72, ...opts });
  }

  // Backward-compatible convenience methods (zero oscillators!)
  slash(opts)  { const k = this._pickFoleyPool('swing', ['foley_slash_01', 'foley_slash_02', 'foley_slash_03', 'foley_slash_04', 'foley_slash_05', 'foley_slash_06']); this.playSfx(k, { vol: 0.56, ...opts }); }
  sakura(opts) { this.playSfx('sakura_swirl', { vol: 0.55, ...opts }); }
  ice(opts)    { this.playSfx('ice_form', { vol: 0.62, ...opts }); }
  boom(opts)   { this.playSfx('energy_explosion_1', { vol: 0.78, ...opts }); }
  zap(opts)    { this.playSfx('lightning_arc', { vol: 0.62, ...opts }); }
  dash(opts)   { this.playSfx('shunpo_dash', { vol: 0.72, ...opts }); }
  hit(opts)    { this.playSfx('player_hurt', { vol: 0.72, ...opts }); }
  crit(opts)   { this.playSfx('crit_impact', { vol: 0.65, ...opts }); }
  gem(opts)    { this.playSfx('gem_pickup', { vol: 0.34, maxPoly: 2, ...opts }); }
  levelUp()    { this.playSfx('level_up', { vol: 0.85, bus: 'ui', maxPoly: 1 }); }
  uiClick()    { this.playSfx('ui_click', { vol: 0.65, bus: 'ui', maxPoly: 2 }); }
  uiUpgrade()  { this.playSfx('ui_upgrade', { vol: 0.85, bus: 'ui', maxPoly: 1 }); }
  bankai(heroId = 'ichigo') { this.playBankaiSequence(heroId, false); }
  bossWarn()   { this.playBossEvent('spawn'); }
  startBgm(isActiveFn, biomeId = 'karakura', isAbyss = false) {
    this.bgmActiveCheck = isActiveFn;
    this.playBiomeBgm(biomeId, isAbyss);
  }
}
