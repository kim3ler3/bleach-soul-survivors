// BLEACH: SOUL SURVIVORS v2.1 — Strictly Validated Storage, Migration, Abyss & Mode-Separated Records
export const SAVE_KEY = 'bleach_soul_survivors_v2';
export const SAVE_VERSION = 270;

export const DEFAULT_HERO_IDS = [
  'ichigo', 'byakuya', 'toshiro', 'yamamoto',
  'kenpachi', 'aizen', 'urahara', 'rukia', 'yoruichi',
  'ulquiorra', 'uryu', 'shunsui', 'grimmjow', 'renji',
];

export const INITIAL_UNLOCKED_HEROES = ['ichigo', 'byakuya', 'toshiro', 'yamamoto'];

// Exact max level parity with PERM_DEFS in src/data/stages.js
export const PERM_MAX_MAP = {
  atk: 30, atkSpd: 20, hp: 30, def: 20, crit: 15, critDmg: 15,
  spd: 15, area: 15, proj: 10, magnet: 15, ultDur: 12, ultChg: 15,
  dashCd: 12, status: 15, greed: 15,
};

export const VALID_UPGRADE_MODES = ['instant', 'queued', 'auto'];
export const VALID_AUTO_PRESETS = ['recommended', 'bankai', 'attack', 'survival', 'speed', 'area', 'ultimate'];
export const VALID_QUALITIES = ['low', 'med', 'high', 'ultra', 'auto'];
export const VALID_GAME_MODES = ['story', 'endless', 'bossRush', 'dailySeed', 'noUpgrade', 'abyss'];
export const VALID_DIFF_IDS = ['normal', 'captain', 'extreme', 'trans1', 'trans3', 'trans5', 'sk1', 'sk5', 'abyss'];
export const STAGE_ORDER = ['karakura', 'hueco', 'seireitei', 'lasNoches', 'muken', 'soulPalace'];
export const STAGE_DISPLAY_NAMES = {
  karakura: '카라쿠라 마을',
  hueco: '웨코문드',
  seireitei: '소울 소사이어티',
  lasNoches: '라스 노체스',
  muken: '무간',
  soulPalace: '영왕궁',
};
export const STAGE_UNLOCK_RULES = {
  karakura:   { nextStage: 'hueco',      unlockMode: 'endless',   unlockDiff: 'captain' },
  hueco:      { nextStage: 'seireitei',  unlockMode: 'bossRush',  unlockDiff: 'extreme' },
  seireitei:  { nextStage: 'lasNoches',  unlockMode: 'dailySeed', unlockDiff: 'trans1' },
  lasNoches:  { nextStage: 'muken',      unlockMode: 'noUpgrade', unlockDiff: 'trans3' },
  muken:      { nextStage: 'soulPalace', unlockMode: null,        unlockDiff: 'trans5' },
  soulPalace: { nextStage: null,         unlockMode: 'abyss',     unlockDiff: 'sk1' },
};

// Single source of truth for unlock descriptions (v2.7.2 PROJECT 2)
export function getStageUnlockDescription(stageId) {
  const idx = STAGE_ORDER.indexOf(stageId);
  if (idx <= 0) return '기본 개방';
  const prevId = STAGE_ORDER[idx - 1];
  return `${STAGE_DISPLAY_NAMES[prevId] || prevId} 스토리 클리어 시 해금`;
}

export function getModeUnlockDescription(modeId) {
  if (modeId === 'story') return '기본 개방';
  for (const [stageId, rule] of Object.entries(STAGE_UNLOCK_RULES)) {
    if (rule.unlockMode === modeId) {
      return `${STAGE_DISPLAY_NAMES[stageId] || stageId} 스토리 클리어 시 해금`;
    }
  }
  return '스토리 진행 시 해금';
}

export function getDiffUnlockDescription(diffId) {
  if (diffId === 'normal') return '기본 개방';
  if (diffId === 'sk5') return '영왕의 시련 I(sk1) 난이도 클리어 시 해금';
  if (diffId === 'abyss') return '영왕의 시련 V(sk5) 난이도 클리어 시 해금';
  for (const [stageId, rule] of Object.entries(STAGE_UNLOCK_RULES)) {
    if (rule.unlockDiff === diffId) {
      return `${STAGE_DISPLAY_NAMES[stageId] || stageId} 스토리 클리어 시 해금`;
    }
  }
  return '이전 난이도 클리어 시 해금';
}

export function createDefaultAccount() {
  const stars = {};
  const mastery = {};
  const heroRecords = {};
  const heroBestFloor = {};
  for (const id of DEFAULT_HERO_IDS) {
    stars[id] = 0;
    mastery[id] = { xp: 0, lv: 1, runs: 0, clears: 0, kills: 0, bestTime: 0 };
    heroRecords[id] = { bestTime: 0, bestKills: 0, bestDmg: 0, clears: 0 };
    heroBestFloor[id] = 0;
  }

  return {
    saveVersion: SAVE_VERSION,
    sp: 220,
    orbs: 3,
    perm: {
      atk: 0, atkSpd: 0, hp: 0, def: 0, crit: 0, critDmg: 0,
      spd: 0, area: 0, proj: 0, magnet: 0, ultDur: 0, ultChg: 0,
      dashCd: 0, status: 0, greed: 0,
    },
    transcendPerm: { atk: 0, hp: 0, atkSpd: 0, ultPower: 0 },
    stars,
    mastery,
    heroRecords,
    awakenings: {
      quickStart: false,
      bankaiSync: false,
      trueBankai: false,
      hogyokuRevive: false,
    },
    abyss: {
      maxUnlockedFloor: 1,
      highestClearedFloor: 0,
      selectedFloor: 1,
      heroBestFloor,
      floorRecords: {}, // floorNum -> { bestTime, clears }
    },
    modeRecords: {
      story:     { bestTime: 0, bestKills: 0, clears: 0 },
      endless:   { bestTime: 0, bestKills: 0, clears: 0 },
      bossRush:  { bestTime: 0, bestKills: 0, clears: 0 },
      dailySeed: { bestTime: 0, bestKills: 0, clears: 0, lastDate: '' },
      noUpgrade: { bestTime: 0, bestKills: 0, clears: 0 },
      abyss:     { bestTime: 0, bestKills: 0, clears: 0 },
    },
    dailyRewardedDates: {}, // 'YYYY-MM-DD' -> true
    unlockedHeroes: [...INITIAL_UNLOCKED_HEROES],
    unlockedDiffs: ['normal'],
    unlockedStages: ['karakura'],
    unlockedModes: ['story'],
    clearedStages: [],
    stageRecords: {},
    tutorialVersion: 1,
    tutorialCompleted: false,
    tutorialSteps: {},
    legacyAccess: false,
    achievements: {},
    codex: {
      heroes: [...INITIAL_UNLOCKED_HEROES],
      weapons: ['getsuga', 'senbonzakura', 'hyorinmaru', 'ryujinJakka'],
      evos: [],
      passives: [],
      bosses: [],
    },
    stats: {
      totalKills: 0,
      totalBossKills: 0,
      totalBankaiUses: 0,
      totalRuns: 0,
      totalClears: 0,
      noHitBossKills: 0,
      bestTime: 0,
      bestEndlessTime: 0,
      bestKills: 0,
      bestDmg: 0,
      abyssCleared: 0,
    },
    settings: {
      soundOn: true,
      masterVol: 0.9,
      bgmVol: 0.65,
      sfxVol: 0.85,
      voiceVol: 0.95,
      bossVoiceVol: 0.9,
      uiVol: 0.8,
      voiceFreq: 'normal',
      bankaiBgmOn: true,
      bgmSwitchOn: true,
      soundpackId: 'builtin',
      cinematicMode: 'full',
      cinematicAutoShort: true,
      upgradeMode: 'instant',
      autoPreset: 'recommended',
      autoStopOnEvo: true,
      autoStopOnNewWeapon: true,
      shakeIntensity: 1.0,
      hitEffectIntensity: 1.0,
      hitstopIntensity: 1.0,
      showDmgText: true,
      reducedFlash: false,
      showCutin: true,
      quality: 'high',
      showAuxHud: true,
      gameSpeed: 1,
      cameraZoom: 1.0,
    },
    selectedHero: 'ichigo',
    selectedStage: 'karakura',
    selectedDiff: 'normal',
    gameMode: 'story',
    rewardedRuns: {}, // runId -> full delta settlement ledger
  };
}

function clampInt(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function clampFloat(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function migrateAndValidateAccount(rawObj) {
  const base = createDefaultAccount();
  if (!rawObj || typeof rawObj !== 'object') return base;

  base.sp = clampInt(rawObj.sp, 0, 999999999, base.sp);
  base.orbs = clampInt(rawObj.orbs, 0, 9999999, base.orbs);

  if (rawObj.perm && typeof rawObj.perm === 'object') {
    for (const k of Object.keys(base.perm)) {
      base.perm[k] = clampInt(rawObj.perm[k], 0, PERM_MAX_MAP[k] || 30, 0);
    }
  }
  if (rawObj.transcendPerm && typeof rawObj.transcendPerm === 'object') {
    for (const k of Object.keys(base.transcendPerm)) {
      // Allow up to 1,000,000 without arbitrary 9,999 truncation!
      base.transcendPerm[k] = clampInt(rawObj.transcendPerm[k], 0, 1000000, 0);
    }
  }
  if (rawObj.stars && typeof rawObj.stars === 'object') {
    for (const id of DEFAULT_HERO_IDS) base.stars[id] = clampInt(rawObj.stars[id], 0, 5, 0);
  }
  if (rawObj.mastery && typeof rawObj.mastery === 'object') {
    for (const id of DEFAULT_HERO_IDS) {
      if (rawObj.mastery[id]) {
        base.mastery[id] = {
          xp: clampInt(rawObj.mastery[id].xp, 0, 99999999, 0),
          lv: clampInt(rawObj.mastery[id].lv, 1, 50, 1),
          runs: clampInt(rawObj.mastery[id].runs, 0, 999999, 0),
          clears: clampInt(rawObj.mastery[id].clears, 0, 999999, 0),
          kills: clampInt(rawObj.mastery[id].kills, 0, 99999999, 0),
          bestTime: clampInt(rawObj.mastery[id].bestTime, 0, 999999, 0),
        };
      }
    }
  }
  if (rawObj.heroRecords && typeof rawObj.heroRecords === 'object') {
    for (const id of DEFAULT_HERO_IDS) {
      if (rawObj.heroRecords[id]) {
        base.heroRecords[id] = {
          bestTime: clampInt(rawObj.heroRecords[id].bestTime, 0, 999999, 0),
          bestKills: clampInt(rawObj.heroRecords[id].bestKills, 0, 9999999, 0),
          bestDmg: clampInt(rawObj.heroRecords[id].bestDmg, 0, 9999999999, 0),
          clears: clampInt(rawObj.heroRecords[id].clears, 0, 999999, 0),
        };
      }
    }
  }
  if (rawObj.awakenings && typeof rawObj.awakenings === 'object') {
    base.awakenings.quickStart = !!rawObj.awakenings.quickStart;
    base.awakenings.bankaiSync = base.awakenings.quickStart && !!rawObj.awakenings.bankaiSync;
    base.awakenings.trueBankai = base.awakenings.bankaiSync && !!rawObj.awakenings.trueBankai;
    base.awakenings.hogyokuRevive = base.awakenings.trueBankai && !!rawObj.awakenings.hogyokuRevive;
  }

  // Abyss progression
  if (rawObj.abyss && typeof rawObj.abyss === 'object') {
    base.abyss.maxUnlockedFloor = clampInt(rawObj.abyss.maxUnlockedFloor, 1, 999999, 1);
    base.abyss.highestClearedFloor = clampInt(rawObj.abyss.highestClearedFloor, 0, 999999, 0);
    base.abyss.selectedFloor = clampInt(rawObj.abyss.selectedFloor, 1, base.abyss.maxUnlockedFloor, 1);
    if (rawObj.abyss.heroBestFloor && typeof rawObj.abyss.heroBestFloor === 'object') {
      for (const id of DEFAULT_HERO_IDS) {
        base.abyss.heroBestFloor[id] = clampInt(rawObj.abyss.heroBestFloor[id], 0, 999999, 0);
      }
    }
    if (rawObj.abyss.floorRecords && typeof rawObj.abyss.floorRecords === 'object') {
      base.abyss.floorRecords = { ...rawObj.abyss.floorRecords };
    }
  }

  // Mode-separated records
  if (rawObj.modeRecords && typeof rawObj.modeRecords === 'object') {
    for (const m of VALID_GAME_MODES) {
      if (rawObj.modeRecords[m] && typeof rawObj.modeRecords[m] === 'object') {
        base.modeRecords[m] = {
          bestTime: clampInt(rawObj.modeRecords[m].bestTime, 0, 999999, 0),
          bestKills: clampInt(rawObj.modeRecords[m].bestKills, 0, 9999999, 0),
          clears: clampInt(rawObj.modeRecords[m].clears, 0, 999999, 0),
          ...(m === 'dailySeed' ? { lastDate: String(rawObj.modeRecords[m].lastDate || '') } : {}),
        };
      }
    }
  }
  if (rawObj.dailyRewardedDates && typeof rawObj.dailyRewardedDates === 'object') {
    base.dailyRewardedDates = Object.fromEntries(Object.entries(rawObj.dailyRewardedDates).slice(-30));
  }

  const unlockedSet = new Set(INITIAL_UNLOCKED_HEROES);
  if (Array.isArray(rawObj.unlockedHeroes)) {
    for (const id of rawObj.unlockedHeroes) if (DEFAULT_HERO_IDS.includes(id)) unlockedSet.add(id);
  }
  base.unlockedHeroes = [...unlockedSet];

  // Detect legacy pre-v2.7 saves (never lock out existing players!)
  const isLegacySave = (
    (rawObj.saveVersion && rawObj.saveVersion < 270) ||
    (!('legacyAccess' in rawObj) && (
      (Array.isArray(rawObj.unlockedStages) && rawObj.unlockedStages.length > 1) ||
      (rawObj.stats && rawObj.stats.totalRuns > 0) ||
      (Array.isArray(rawObj.unlockedHeroes) && rawObj.unlockedHeroes.length > 4)
    ))
  );
  base.legacyAccess = typeof rawObj.legacyAccess === 'boolean' ? rawObj.legacyAccess : isLegacySave;

  if (Array.isArray(rawObj.unlockedStages) && rawObj.unlockedStages.length > 0) {
    const valid = rawObj.unlockedStages.filter(id => STAGE_ORDER.includes(id));
    base.unlockedStages = [...new Set(['karakura', ...valid])];
  } else if (base.legacyAccess) {
    base.unlockedStages = [...STAGE_ORDER];
  }

  if (Array.isArray(rawObj.unlockedModes) && rawObj.unlockedModes.length > 0) {
    const valid = rawObj.unlockedModes.filter(m => VALID_GAME_MODES.includes(m));
    base.unlockedModes = [...new Set(['story', ...valid])];
  } else if (base.legacyAccess) {
    base.unlockedModes = [...VALID_GAME_MODES];
  }

  if (Array.isArray(rawObj.unlockedDiffs) && rawObj.unlockedDiffs.length > 0) {
    const mapped = rawObj.unlockedDiffs
      .map(d => d === 'king1' ? 'sk1' : (d === 'king5' ? 'sk5' : d))
      .filter(d => VALID_DIFF_IDS.includes(d));
    base.unlockedDiffs = [...new Set(['normal', ...mapped])];
  } else if (base.legacyAccess) {
    base.unlockedDiffs = ['normal', 'captain', 'extreme'];
  }

  if (Array.isArray(rawObj.clearedStages)) {
    base.clearedStages = [...new Set(rawObj.clearedStages.filter(id => STAGE_ORDER.includes(id)))];
  }
  if (rawObj.stageRecords && typeof rawObj.stageRecords === 'object') {
    base.stageRecords = { ...rawObj.stageRecords };
  }
  base.tutorialVersion = clampInt(rawObj.tutorialVersion, 1, 99, 1);
  base.tutorialCompleted = typeof rawObj.tutorialCompleted === 'boolean' ? rawObj.tutorialCompleted : base.legacyAccess;
  if (rawObj.tutorialSteps && typeof rawObj.tutorialSteps === 'object') {
    base.tutorialSteps = { ...rawObj.tutorialSteps };
  }
  if (rawObj.achievements && typeof rawObj.achievements === 'object') {
    base.achievements = { ...rawObj.achievements };
  }
  if (rawObj.codex && typeof rawObj.codex === 'object') {
    for (const k of Object.keys(base.codex)) {
      if (Array.isArray(rawObj.codex[k])) base.codex[k] = [...new Set([...base.codex[k], ...rawObj.codex[k]])];
    }
  }
  if (rawObj.stats && typeof rawObj.stats === 'object') {
    for (const k of Object.keys(base.stats)) {
      base.stats[k] = clampInt(rawObj.stats[k], 0, 9999999999, base.stats[k]);
    }
  }
  base.stats.abyssCleared = Math.max(base.stats.abyssCleared, base.abyss.highestClearedFloor);
  if (rawObj.bestTime > base.stats.bestTime) base.stats.bestTime = clampInt(rawObj.bestTime, 0, 999999, 0);
  if (rawObj.bestKills > base.stats.bestKills) base.stats.bestKills = clampInt(rawObj.bestKills, 0, 9999999, 0);

  // Strict field-by-field Settings validation (Project 13)
  const rs = (rawObj.settings && typeof rawObj.settings === 'object') ? rawObj.settings : {};
  base.settings.soundOn = typeof rs.soundOn === 'boolean' ? rs.soundOn : (typeof rawObj.soundOn === 'boolean' ? rawObj.soundOn : true);
  base.settings.masterVol = clampFloat(rs.masterVol, 0, 1, 0.9);
  base.settings.bgmVol = clampFloat(rs.bgmVol, 0, 1, 0.65);
  base.settings.sfxVol = clampFloat(rs.sfxVol, 0, 1, 0.85);
  base.settings.voiceVol = clampFloat(rs.voiceVol, 0, 1, 0.95);
  base.settings.bossVoiceVol = clampFloat(rs.bossVoiceVol, 0, 1, 0.9);
  base.settings.uiVol = clampFloat(rs.uiVol, 0, 1, 0.8);
  base.settings.voiceFreq = ['off', 'low', 'normal', 'high'].includes(rs.voiceFreq) ? rs.voiceFreq : 'normal';
  base.settings.bankaiBgmOn = typeof rs.bankaiBgmOn === 'boolean' ? rs.bankaiBgmOn : true;
  base.settings.bgmSwitchOn = typeof rs.bgmSwitchOn === 'boolean' ? rs.bgmSwitchOn : true;
  base.settings.soundpackId = (typeof rs.soundpackId === 'string' && rs.soundpackId.length > 0) ? rs.soundpackId : 'builtin';
  base.settings.cinematicMode = ['full', 'short', 'minimal'].includes(rs.cinematicMode) ? rs.cinematicMode : 'full';
  base.settings.cinematicAutoShort = typeof rs.cinematicAutoShort === 'boolean' ? rs.cinematicAutoShort : true;
  base.settings.upgradeMode = VALID_UPGRADE_MODES.includes(rs.upgradeMode) ? rs.upgradeMode : 'instant';
  base.settings.autoPreset = VALID_AUTO_PRESETS.includes(rs.autoPreset) ? rs.autoPreset : 'recommended';
  base.settings.autoStopOnEvo = typeof rs.autoStopOnEvo === 'boolean' ? rs.autoStopOnEvo : true;
  base.settings.autoStopOnNewWeapon = typeof rs.autoStopOnNewWeapon === 'boolean' ? rs.autoStopOnNewWeapon : true;
  base.settings.shakeIntensity = clampFloat(rs.shakeIntensity, 0, 1.5, 1.0);
  base.settings.hitEffectIntensity = clampFloat(rs.hitEffectIntensity, 0.2, 1.5, 1.0);
  base.settings.hitstopIntensity = clampFloat(rs.hitstopIntensity, 0, 1.5, 1.0);
  base.settings.showDmgText = typeof rs.showDmgText === 'boolean' ? rs.showDmgText : true;
  base.settings.reducedFlash = typeof rs.reducedFlash === 'boolean' ? rs.reducedFlash : false;
  base.settings.showCutin = typeof rs.showCutin === 'boolean' ? rs.showCutin : true;
  const normQ = rs.quality === 'medium' ? 'med' : rs.quality;
  base.settings.quality = VALID_QUALITIES.includes(normQ) ? normQ : 'high';
  base.settings.showAuxHud = typeof rs.showAuxHud === 'boolean' ? rs.showAuxHud : true;
  const spdVal = rs.gameSpeed ?? rawObj.gameSpeed;
  base.settings.gameSpeed = [1, 1.5, 2, 3].includes(spdVal) ? spdVal : 1;
  base.settings.cameraZoom = clampFloat(rs.cameraZoom ?? rawObj.cameraZoom, 0.55, 1.55, 1.0);

  base.selectedHero = base.unlockedHeroes.includes(rawObj.selectedHero) ? rawObj.selectedHero : 'ichigo';
  base.selectedStage = typeof rawObj.selectedStage === 'string' ? rawObj.selectedStage : 'karakura';
  base.selectedDiff = base.unlockedDiffs.includes(rawObj.selectedDiff) ? rawObj.selectedDiff : 'normal';
  base.gameMode = VALID_GAME_MODES.includes(rawObj.gameMode) ? rawObj.gameMode : 'story';

  if (rawObj.rewardedRuns && typeof rawObj.rewardedRuns === 'object') {
    base.rewardedRuns = Object.fromEntries(Object.entries(rawObj.rewardedRuns).slice(-40));
  }

  base.saveVersion = SAVE_VERSION;
  return base;
}

export function loadAccount() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('bleach_soul_survivors_v1');
    if (!raw) return createDefaultAccount();
    return migrateAndValidateAccount(JSON.parse(raw));
  } catch (_) {
    return createDefaultAccount();
  }
}

export function saveAccount(account) {
  try {
    account.saveVersion = SAVE_VERSION;
    localStorage.setItem(SAVE_KEY, JSON.stringify(account));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export function exportAccountJson(account) {
  return JSON.stringify(account, null, 2);
}

export function importAccountJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  return migrateAndValidateAccount(parsed);
}

// PROJECT 2 & 4: Strictly Story-Mode-Victory sequential unlock (idempotent per runId!)
export function applyStoryStageClear(account, stageId, diffId, elapsed, kills) {
  const unlocked = { stage: null, mode: null, diff: null };
  if (!account || !STAGE_ORDER.includes(stageId)) return unlocked;
  if (!Array.isArray(account.clearedStages)) account.clearedStages = [];
  if (!Array.isArray(account.unlockedStages)) account.unlockedStages = ['karakura'];
  if (!Array.isArray(account.unlockedModes)) account.unlockedModes = ['story'];
  if (!Array.isArray(account.unlockedDiffs)) account.unlockedDiffs = ['normal'];
  if (!account.stageRecords) account.stageRecords = {};

  if (!account.clearedStages.includes(stageId)) account.clearedStages.push(stageId);
  const rec = account.stageRecords[stageId] || { clears: 0, bestTime: 0, bestKills: 0 };
  rec.clears++;
  rec.bestTime = Math.max(rec.bestTime, Math.floor(elapsed || 0));
  rec.bestKills = Math.max(rec.bestKills, kills || 0);
  account.stageRecords[stageId] = rec;

  const rule = STAGE_UNLOCK_RULES[stageId];
  if (rule) {
    if (rule.nextStage && !account.unlockedStages.includes(rule.nextStage)) {
      account.unlockedStages.push(rule.nextStage);
      unlocked.stage = rule.nextStage;
    }
    if (rule.unlockMode && !account.unlockedModes.includes(rule.unlockMode)) {
      account.unlockedModes.push(rule.unlockMode);
      unlocked.mode = rule.unlockMode;
    }
    if (rule.unlockDiff && !account.unlockedDiffs.includes(rule.unlockDiff)) {
      account.unlockedDiffs.push(rule.unlockDiff);
      unlocked.diff = rule.unlockDiff;
    }
  }
  if (diffId === 'sk1' && !account.unlockedDiffs.includes('sk5')) {
    account.unlockedDiffs.push('sk5');
    unlocked.diff = 'sk5';
  } else if (diffId === 'sk5' && !account.unlockedDiffs.includes('abyss')) {
    account.unlockedDiffs.push('abyss');
    unlocked.diff = 'abyss';
  }
  return unlocked;
}
