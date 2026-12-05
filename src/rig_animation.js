// BLEACH: SOUL SURVIVORS v2.7.2 — True 14-Hero Articulated 2D Skeletal Rig & Unified Attack Contract
// PROJECT 3 (14-Hero 46-Keyframe Articulated Animation), PROJECT 4 (84-Weapon Behavior Contract),
// PROJECT 5 (Exact Hand-to-Weapon FK Anchor System)


// Real pixel-measured body-segment & hand-anchor coordinates from public/assets/*_sprite.png (v2.7.3 PROJECT 1 & 2)

// v2.7.6 PROJECT 4: Per-hero measured skeletal bone lengths (replaces uniform 11/11/12/12 constants)
export const HERO_BONE_LENGTHS = {
  ichigo:    { torso: 19, upperArm: 11.5, foreArm: 11.2, thigh: 12.5, shin: 12.5 },
  byakuya:   { torso: 20, upperArm: 11.8, foreArm: 11.5, thigh: 13.0, shin: 13.0 },
  toshiro:   { torso: 15, upperArm:  9.2, foreArm:  9.0, thigh: 10.0, shin: 10.0 },
  yamamoto:  { torso: 21, upperArm: 12.6, foreArm: 12.0, thigh: 13.2, shin: 12.8 },
  kenpachi:  { torso: 23, upperArm: 13.8, foreArm: 13.2, thigh: 14.5, shin: 14.2 },
  aizen:     { torso: 20, upperArm: 12.0, foreArm: 11.6, thigh: 13.2, shin: 13.0 },
  urahara:   { torso: 19.5, upperArm: 11.6, foreArm: 11.4, thigh: 12.8, shin: 12.6 },
  rukia:     { torso: 15.5, upperArm: 9.4, foreArm:  9.2, thigh: 10.4, shin: 10.4 },
  yoruichi:  { torso: 17.5, upperArm: 10.6, foreArm: 10.4, thigh: 12.2, shin: 12.4 },
  ulquiorra: { torso: 18.5, upperArm: 11.0, foreArm: 10.8, thigh: 12.2, shin: 12.0 },
  uryu:      { torso: 19.0, upperArm: 11.4, foreArm: 11.2, thigh: 12.6, shin: 12.5 },
  shunsui:   { torso: 21.5, upperArm: 12.8, foreArm: 12.4, thigh: 13.6, shin: 13.4 },
  grimmjow:  { torso: 20.0, upperArm: 12.2, foreArm: 11.8, thigh: 13.0, shin: 12.8 },
  renji:     { torso: 20.5, upperArm: 12.4, foreArm: 12.0, thigh: 13.2, shin: 13.0 },
};

export const HERO_SPRITE_ANCHORS = {
  ichigo:    { waistRatio: 0.558, shoulderRatio: 0.299, handNormX: 0.696, handNormY: 0.425 },
  byakuya:   { waistRatio: 0.558, shoulderRatio: 0.299, handNormX: 0.657, handNormY: 0.475 },
  toshiro:   { waistRatio: 0.558, shoulderRatio: 0.299, handNormX: 0.646, handNormY: 0.463 },
  yamamoto:  { waistRatio: 0.558, shoulderRatio: 0.299, handNormX: 0.701, handNormY: 0.446 },
  kenpachi:  { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.757, handNormY: 0.482 },
  aizen:     { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.738, handNormY: 0.455 },
  urahara:   { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.593, handNormY: 0.445 },
  rukia:     { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.595, handNormY: 0.436 },
  yoruichi:  { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.737, handNormY: 0.436 },
  ulquiorra: { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.741, handNormY: 0.395 },
  uryu:      { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.773, handNormY: 0.468 },
  shunsui:   { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.764, handNormY: 0.458 },
  grimmjow:  { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.668, handNormY: 0.418 },
  renji:     { waistRatio: 0.557, shoulderRatio: 0.299, handNormX: 0.816, handNormY: 0.459 },
};

const _arcRenderStats = {};
export function resetArcRenderStats() {
  for (const k of Object.keys(_arcRenderStats)) delete _arcRenderStats[k];
}
export function getArcRenderStats() {
  return { ..._arcRenderStats };
}


// v2.7.4 Section 6: Explicit 6-Phase Attack Timing Curve
export const ATTACK_TIMING_PHASES = ['windup', 'anticipation', 'strike', 'impact', 'followThrough', 'recovery'];
export function getAttackTimingPhase(u) {
  const t = Math.max(0, Math.min(1, u));
  if (t < 0.16) return 'windup';
  if (t < 0.30) return 'anticipation';
  if (t < 0.50) return 'strike';
  if (t < 0.64) return 'impact';
  if (t < 0.84) return 'followThrough';
  return 'recovery';
}

export const HERO_WEAPON_META = {
  ichigo:    { weaponImage: 'assets/rig/ichigo/weapon.png',    gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.62, kind: 'cleaver' },
  byakuya:   { weaponImage: 'assets/rig/byakuya/weapon.png',   gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.54, kind: 'katana' },
  toshiro:   { weaponImage: 'assets/rig/toshiro/weapon.png',   gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.52, kind: 'katana' },
  yamamoto:  { weaponImage: 'assets/rig/yamamoto/weapon.png',  gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.64, kind: 'odachi' },
  kenpachi:  { weaponImage: 'assets/rig/kenpachi/weapon.png',  gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.68, kind: 'greatsword' },
  aizen:     { weaponImage: 'assets/rig/aizen/weapon.png',     gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.54, kind: 'katana' },
  urahara:   { weaponImage: 'assets/rig/urahara/weapon.png',   gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.54, kind: 'cane' },
  rukia:     { weaponImage: 'assets/rig/rukia/weapon.png',     gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.52, kind: 'katana' },
  yoruichi:  { weaponImage: 'assets/rig/yoruichi/weapon.png',  gripAnchor: [16, 18], bladeBase: [16, 18], bladeTip: [24, 18], weaponPivot: [16, 18], weaponScale: 0.45, kind: 'unarmed' },
  ulquiorra: { weaponImage: 'assets/rig/ulquiorra/weapon.png', gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.64, kind: 'lance' },
  uryu:      { weaponImage: 'assets/rig/uryu/weapon.png',      gripAnchor: [34, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [34, 18], weaponScale: 0.56, kind: 'bow' },
  shunsui:   { weaponImage: 'assets/rig/shunsui/weapon.png',   gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.54, kind: 'dual' },
  grimmjow:  { weaponImage: 'assets/rig/grimmjow/weapon.png',  gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [72, 18], weaponPivot: [16, 18], weaponScale: 0.48, kind: 'claws' },
  renji:     { weaponImage: 'assets/rig/renji/weapon.png',     gripAnchor: [16, 18], bladeBase: [22, 18], bladeTip: [88, 18], weaponPivot: [16, 18], weaponScale: 0.68, kind: 'whip' },
};

export const ANIM_FRAME_COUNTS = {
  idle: 4,
  run: 8,
  dash: 6,
  attack: 8,
  heavy: 8,
  hit: 4,
  awakening: 8,
};

export const ANIM_FPS = {
  idle: 6,
  run: 14,
  dash: 22,
  attack: 22,
  heavy: 16,
  hit: 16,
  awakening: 12,
};

// All 14 actual WEAPONS[].behavior values mapped to explicit animation choreography (zero generic fallback!)
export const BEHAVIOR_TO_ANIMATION = {
  slashWave:       { animationType: 'horizontalSlash',  arcKind: 'crescent',   intensity: 1.05 },
  crossSlash:      { animationType: 'crossCleave',      arcKind: 'xSlash',     intensity: 1.15 },
  meleeCleave:     { animationType: 'heavyOverhead',    arcKind: 'wideArc',    intensity: 1.25 },
  orbit:           { animationType: 'spinGuard',        arcKind: 'ringOrbit',  intensity: 0.95 },
  petalFan:        { animationType: 'petalConduct',     arcKind: 'petalWave',  intensity: 1.0  },
  iceOrb:          { animationType: 'frostCast',        arcKind: 'frostBurst', intensity: 1.0  },
  meteor:          { animationType: 'skySlam',          arcKind: 'pillarDrop', intensity: 1.3  },
  chain:           { animationType: 'rapidThrust',      arcKind: 'chainBolt',  intensity: 1.1  },
  trapZone:        { animationType: 'kidoSeal',         arcKind: 'sealCircle', intensity: 0.95 },
  summon:          { animationType: 'commandSummon',    arcKind: 'sigilWave',  intensity: 1.0  },
  illusionConfuse: { animationType: 'illusionSnap',     arcKind: 'mirrorWave', intensity: 1.05 },
  beam:            { animationType: 'pierceBeam',       arcKind: 'lanceRay',   intensity: 1.25 },
  dashStrike:      { animationType: 'lungeBlitz',       arcKind: 'blitzTrail', intensity: 1.2  },
  executeMark:     { animationType: 'finisherThrust',   arcKind: 'crossMark',  intensity: 1.3  },
};

export const HERO_RIG_PROFILES = {
  ichigo: {
    heroId: 'ichigo',
    weaponType: 'zangetsu_cleaver',
    twoHanded: true,
    bladeLen: 42,
    bladeWidth: 6.5,
    signatureStyle: 'ichigo_getsuga_slash',
    stanceLean: 0.08,
    swingDir: 1,
    colors: { primary: '#38bdf8', accent: '#ef4444', blade: '#1e293b', edge: '#f8fafc', aura: '#38bdf8' },
  },
  byakuya: {
    heroId: 'byakuya',
    weaponType: 'senbonzakura_remote',
    twoHanded: false,
    bladeLen: 36,
    bladeWidth: 3.2,
    signatureStyle: 'byakuya_petal_conduct',
    stanceLean: 0.02,
    swingDir: -1,
    colors: { primary: '#f472b6', accent: '#fbcfe8', blade: '#e2e8f0', edge: '#f472b6', aura: '#f472b6' },
  },
  toshiro: {
    heroId: 'toshiro',
    weaponType: 'hyorinmaru_ice_katana',
    twoHanded: false,
    bladeLen: 34,
    bladeWidth: 3.4,
    signatureStyle: 'toshiro_ice_thrust',
    stanceLean: 0.07,
    swingDir: 1,
    colors: { primary: '#38bdf8', accent: '#e0f2fe', blade: '#bae6fd', edge: '#ffffff', aura: '#7dd3fc' },
  },
  yamamoto: {
    heroId: 'yamamoto',
    weaponType: 'ryujin_odachi',
    twoHanded: true,
    bladeLen: 44,
    bladeWidth: 4.8,
    signatureStyle: 'yamamoto_flame_cleave',
    stanceLean: 0.05,
    swingDir: 1,
    colors: { primary: '#f97316', accent: '#fef08a', blade: '#fb923c', edge: '#fffbeb', aura: '#ea580c' },
  },
  kenpachi: {
    heroId: 'kenpachi',
    weaponType: 'nozarashi_greatsword',
    twoHanded: true,
    bladeLen: 48,
    bladeWidth: 7.5,
    signatureStyle: 'kenpachi_brutal_overhead',
    stanceLean: 0.14,
    swingDir: 1,
    colors: { primary: '#eab308', accent: '#fef08a', blade: '#94a3b8', edge: '#fde047', aura: '#facc15' },
  },
  aizen: {
    heroId: 'aizen',
    weaponType: 'kyoka_katana',
    twoHanded: false,
    bladeLen: 36,
    bladeWidth: 3.0,
    signatureStyle: 'aizen_kido_slash',
    stanceLean: 0.01,
    swingDir: -1,
    colors: { primary: '#a855f7', accent: '#e9d5ff', blade: '#e2e8f0', edge: '#c084fc', aura: '#9333ea' },
  },
  urahara: {
    heroId: 'urahara',
    weaponType: 'benihime_cane',
    twoHanded: false,
    bladeLen: 35,
    bladeWidth: 3.4,
    signatureStyle: 'urahara_cane_barrier',
    stanceLean: 0.04,
    swingDir: 1,
    colors: { primary: '#ef4444', accent: '#fca5a5', blade: '#cbd5e1', edge: '#f87171', aura: '#dc2626' },
  },
  rukia: {
    heroId: 'rukia',
    weaponType: 'sode_white_katana',
    twoHanded: false,
    bladeLen: 34,
    bladeWidth: 3.0,
    signatureStyle: 'rukia_hakuren_spin',
    stanceLean: 0.04,
    swingDir: -1,
    colors: { primary: '#7dd3fc', accent: '#ffffff', blade: '#f8fafc', edge: '#bae6fd', aura: '#38bdf8' },
  },
  yoruichi: {
    heroId: 'yoruichi',
    weaponType: 'shunko_unarmed',
    twoHanded: false,
    bladeLen: 16,
    bladeWidth: 4.0,
    signatureStyle: 'yoruichi_shunko_combo',
    stanceLean: 0.16,
    swingDir: 1,
    colors: { primary: '#facc15', accent: '#c084fc', blade: '#fde047', edge: '#ffffff', aura: '#eab308' },
  },
  ulquiorra: {
    heroId: 'ulquiorra',
    weaponType: 'murcielago_lance',
    twoHanded: false,
    bladeLen: 46,
    bladeWidth: 4.0,
    signatureStyle: 'ulquiorra_cero_lance',
    stanceLean: 0.03,
    swingDir: 1,
    colors: { primary: '#10b981', accent: '#6ee7b7', blade: '#34d399', edge: '#ecfdf5', aura: '#059669' },
  },
  uryu: {
    heroId: 'uryu',
    weaponType: 'quincy_bow',
    twoHanded: true,
    bladeLen: 38,
    bladeWidth: 3.2,
    signatureStyle: 'uryu_quincy_draw',
    stanceLean: 0.03,
    swingDir: 1,
    colors: { primary: '#60a5fa', accent: '#e0f2fe', blade: '#38bdf8', edge: '#ffffff', aura: '#2563eb' },
  },
  shunsui: {
    heroId: 'shunsui',
    weaponType: 'katen_dual_swords',
    twoHanded: false,
    dualWield: true,
    bladeLen: 36,
    bladeWidth: 4.4,
    signatureStyle: 'shunsui_twin_cross',
    stanceLean: 0.06,
    swingDir: -1,
    colors: { primary: '#f43f5e', accent: '#1e1b4b', blade: '#94a3b8', edge: '#fb7185', aura: '#e11d48' },
  },
  grimmjow: {
    heroId: 'grimmjow',
    weaponType: 'pantera_claws',
    twoHanded: false,
    dualWield: true,
    bladeLen: 22,
    bladeWidth: 4.5,
    signatureStyle: 'grimmjow_pantera_claw',
    stanceLean: 0.18,
    swingDir: 1,
    colors: { primary: '#0ea5e9', accent: '#bae6fd', blade: '#38bdf8', edge: '#ffffff', aura: '#0284c7' },
  },
  renji: {
    heroId: 'renji',
    weaponType: 'zabimaru_whip_sword',
    twoHanded: true,
    bladeLen: 52,
    bladeWidth: 5.5,
    signatureStyle: 'renji_zabimaru_whip',
    stanceLean: 0.11,
    swingDir: 1,
    colors: { primary: '#dc2626', accent: '#fb923c', blade: '#cbd5e1', edge: '#f87171', aura: '#b91c1c' },
  },
};

export function resolveAttackStyleContract(heroId, weaponId, weaponBehavior, attackPhase = 'swing', intensity = 1.0, isHeavy = false) {
  const profile = HERO_RIG_PROFILES[heroId] || HERO_RIG_PROFILES.ichigo;
  const mapped = BEHAVIOR_TO_ANIMATION[weaponBehavior];
  if (!mapped) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn(`[v2.7.2] Unmapped weapon behavior: "${weaponBehavior}" (hero=${heroId}, weapon=${weaponId})`);
    }
  }
  const bInfo = mapped || { animationType: 'horizontalSlash', arcKind: 'crescent', intensity: 1.0, unmapped: true };
  return {
    heroId: profile.heroId,
    weaponId: weaponId || 'unknown',
    weaponBehavior: weaponBehavior || 'slashWave',
    animationType: bInfo.animationType,
    arcKind: bInfo.arcKind,
    signatureStyle: profile.signatureStyle,
    weaponType: profile.weaponType,
    color: profile.colors.primary,
    accentColor: profile.colors.accent,
    attackPhase,
    intensity: (intensity || 1.0) * (bInfo.intensity || 1.0) * (isHeavy ? 1.35 : 1.0),
    isHeavy: !!isHeavy,
    unmapped: !!bInfo.unmapped,
  };
}

// Deterministic per-hero, per-state, per-frame articulated joint angles (46 distinct frames per hero!)
function getJointAngles(heroId, animState, frameIdx, totalFrames, contract) {
  const p = HERO_RIG_PROFILES[heroId] || HERO_RIG_PROFILES.ichigo;
  const u = totalFrames > 1 ? frameIdx / (totalFrames - 1) : 0; // 0..1 across frames
  const rad = u * Math.PI * 2;
  const heroSeed = Object.keys(HERO_RIG_PROFILES).indexOf(p.heroId) + 1;
  const styleBias = (heroSeed % 5) * 0.055;

  let torsoTilt = p.stanceLean;
  let pelvisY = 0;
  let lungeX = 0;
  let rShoulder = -0.35 + styleBias;
  let rElbow = 0.55;
  let rWrist = 0.15;
  let lShoulder = 0.35 - styleBias;
  let lElbow = 0.45;
  let lWrist = -0.1;
  let lHip = -0.15;
  let lKnee = 0.2;
  let rHip = 0.15;
  let rKnee = 0.2;
  let weaponAngleOffset = -0.35;
  let kickExtend = 0;
  let whipStretch = 1.0;

  if (animState === 'idle') {
    const breath = Math.sin(rad + heroSeed * 0.4);
    pelvisY = breath * 1.8;
    torsoTilt = p.stanceLean + breath * 0.03;
    rShoulder = -0.45 + breath * 0.12 + styleBias;
    rElbow = 0.65 - breath * 0.08;
    lShoulder = 0.35 - breath * 0.10;
    lElbow = 0.50 + breath * 0.06;
    if (p.weaponType === 'nozarashi_greatsword') { rShoulder = -1.65 + breath * 0.08; rElbow = 0.9; }
    if (p.weaponType === 'shunko_unarmed') { rShoulder = -0.85; rElbow = 1.35; lShoulder = -0.55; lElbow = 1.25; }
    if (p.weaponType === 'quincy_bow') { lShoulder = -0.95; lElbow = 0.15; rShoulder = -0.55; rElbow = 1.1; }
  } else if (animState === 'run') {
    const stride = Math.sin(rad);
    const lift = Math.abs(Math.cos(rad));
    pelvisY = -lift * 5.2;
    torsoTilt = p.stanceLean + 0.14 + Math.sin(rad * 2) * 0.035;
    lHip = stride * 0.72;
    rHip = -stride * 0.72;
    lKnee = Math.max(0.08, -stride * 0.85 + 0.35);
    rKnee = Math.max(0.08, stride * 0.85 + 0.35);
    rShoulder = -stride * 0.55 - 0.35;
    rElbow = 0.75 + stride * 0.25;
    lShoulder = stride * 0.55 + 0.2;
    lElbow = 0.75 - stride * 0.25;
    if (p.weaponType === 'nozarashi_greatsword') { rShoulder = -1.5 + stride * 0.18; }
    if (p.weaponType === 'senbonzakura_remote') { torsoTilt = 0.08; rShoulder = -0.25 + stride * 0.12; }
  } else if (animState === 'dash') {
    const burst = Math.sin(u * Math.PI);
    torsoTilt = 0.32 + burst * 0.18;
    pelvisY = -4 - burst * 3;
    lungeX = 6 + burst * 12;
    lHip = -0.65 - burst * 0.25;
    rHip = 0.55 + burst * 0.25;
    lKnee = 0.55;
    rKnee = 0.75;
    rShoulder = -1.15 - burst * 0.35;
    rElbow = 0.45;
    lShoulder = 0.75 + burst * 0.25;
    lElbow = 0.35;
  } else if (animState === 'attack' || animState === 'heavy') {
    const heavyMul = animState === 'heavy' ? 1.32 : 1.0;
    const animType = contract?.animationType || 'horizontalSlash';
    // 8-frame curve: 0..1 windup -> 2..4 strike apex -> 5..7 follow-through & recovery
    const swingCurve = u < 0.28
      ? -1.0 + (u / 0.28) * 0.3
      : (u < 0.65 ? -0.7 + ((u - 0.28) / 0.37) * 2.15 : 1.45 - ((u - 0.65) / 0.35) * 0.65);

    lungeX = Math.max(-4, swingCurve * 8.5 * heavyMul);
    torsoTilt = p.stanceLean + swingCurve * 0.18 * heavyMul;
    pelvisY = -Math.abs(swingCurve) * 2.8;
    rHip = 0.32 + swingCurve * 0.22;
    lHip = -0.35 - swingCurve * 0.18;
    rKnee = 0.32;
    lKnee = 0.25;

    // Distinct 14-hero & weapon-behavior choreography!
    if (p.weaponType === 'shunko_unarmed') {
      // Yoruichi: rapid punch + high spinning kick combo
      const isKick = frameIdx >= 3 && frameIdx <= 6;
      rShoulder = -1.2 + swingCurve * 1.15;
      rElbow = 1.1 - Math.max(0, swingCurve) * 0.95;
      lShoulder = -0.6 - swingCurve * 0.85;
      lElbow = 1.0;
      if (isKick) {
        kickExtend = 0.6 + Math.sin(((frameIdx - 3) / 3) * Math.PI) * 0.7;
        rHip = -1.35 * kickExtend;
        rKnee = 0.15;
        torsoTilt = -0.22 * kickExtend;
      }
    } else if (p.weaponType === 'quincy_bow') {
      // Uryu: left arm extends bow forward, right hand draws bowstring back & releases
      const draw = u < 0.55 ? u / 0.55 : Math.max(0, 1 - (u - 0.55) / 0.25);
      lShoulder = -1.48;
      lElbow = 0.08;
      rShoulder = -1.15 - draw * 0.55;
      rElbow = 1.35 + draw * 0.45;
      lungeX = -draw * 3 + (1 - draw) * 4;
      torsoTilt = -0.06 * draw;
      weaponAngleOffset = 0;
    } else if (p.weaponType === 'senbonzakura_remote') {
      // Byakuya: composed conducting hand gesture directing floating petal-blades
      rShoulder = -0.95 + Math.sin(u * Math.PI * 1.4) * 0.85;
      rElbow = 0.35 + Math.cos(u * Math.PI) * 0.3;
      lShoulder = 0.18;
      lElbow = 0.85;
      torsoTilt = 0.04 + swingCurve * 0.06;
    } else if (p.weaponType === 'zabimaru_whip_sword') {
      // Renji: extending whip-blade lash with full-body torque
      rShoulder = -1.8 + swingCurve * 1.55;
      rElbow = 0.65 - Math.max(0, swingCurve) * 0.55;
      lShoulder = -1.2 + swingCurve * 1.1;
      lElbow = 0.55;
      whipStretch = 1.0 + Math.max(0, swingCurve) * (animState === 'heavy' ? 1.15 : 0.72);
    } else if (p.weaponType === 'nozarashi_greatsword' || p.weaponType === 'ryujin_odachi' || animType === 'heavyOverhead') {
      // Kenpachi / Yamamoto: massive two-handed overhead cleave
      rShoulder = -2.35 + (swingCurve + 1.0) * 1.45 * heavyMul;
      rElbow = 0.45 - Math.max(0, swingCurve) * 0.3;
      lShoulder = rShoulder + 0.18;
      lElbow = rElbow + 0.12;
      weaponAngleOffset = -0.25 + swingCurve * 0.35;
    } else if (p.weaponType === 'katen_dual_swords' || p.weaponType === 'pantera_claws') {
      // Shunsui / Grimmjow: alternating dual-blade / claw cross-slash
      rShoulder = -1.45 + swingCurve * 1.45;
      rElbow = 0.55 - Math.abs(swingCurve) * 0.25;
      lShoulder = 0.65 - swingCurve * 1.55;
      lElbow = 0.55 - Math.abs(swingCurve) * 0.25;
      weaponAngleOffset = -0.2 + swingCurve * 0.4;
    } else if (animType === 'rapidThrust' || animType === 'pierceBeam' || animType === 'finisherThrust' || p.weaponType === 'hyorinmaru_ice_katana' || p.weaponType === 'murcielago_lance') {
      // Toshiro / Ulquiorra / thrust behaviors: linear forward thrust lunge
      const thrust = Math.max(0, Math.sin(u * Math.PI));
      rShoulder = -1.45 + (1 - thrust) * 0.55;
      rElbow = 0.95 - thrust * 0.88;
      lShoulder = 0.45;
      lElbow = 0.65;
      lungeX = thrust * 14 * heavyMul;
      weaponAngleOffset = 0.05;
    } else {
      // Ichigo, Rukia, Aizen, Urahara: crisp hero-angled horizontal/diagonal zanpakuto slash
      rShoulder = (-1.65 + styleBias) + swingCurve * 1.38 * heavyMul * p.swingDir;
      rElbow = 0.65 - Math.max(0, swingCurve) * 0.45;
      lShoulder = p.twoHanded ? rShoulder + 0.22 : (0.35 - swingCurve * 0.45);
      lElbow = p.twoHanded ? rElbow + 0.15 : 0.65;
      weaponAngleOffset = -0.3 + swingCurve * 0.38;
    }
  } else if (animState === 'hit') {
    // 4-frame asymmetric hit reaction: 0=impact snap, 1=deep recoil, 2=guard raise, 3=stabilize
    const recoilCurve = [0.65, 1.0, 0.45, 0.12][frameIdx % 4];
    const guardCurve  = [0.10, 0.35, 0.85, 0.55][frameIdx % 4];
    torsoTilt = -0.28 * recoilCurve - 0.04;
    lungeX = -8.5 * recoilCurve;
    pelvisY = 3.0 * recoilCurve;
    rShoulder = -0.85 - recoilCurve * 0.45 + guardCurve * 0.35;
    rElbow = 1.10 + guardCurve * 0.45;
    lShoulder = -0.50 - recoilCurve * 0.35 + guardCurve * 0.30;
    lElbow = 1.05 + guardCurve * 0.35;
  } else if (animState === 'awakening') {
    const surge = Math.sin(u * Math.PI);
    pelvisY = -5 - surge * 6;
    torsoTilt = -0.06 * surge;
    rShoulder = -2.15 + u * 0.45;
    rElbow = 0.25 + (1 - surge) * 0.35;
    lShoulder = -1.45 - surge * 0.35;
    lElbow = 0.45;
    lHip = -0.22;
    rHip = 0.22;
    weaponAngleOffset = -0.15;
  }

  return {
    torsoTilt, pelvisY, lungeX,
    rShoulder, rElbow, rWrist,
    lShoulder, lElbow, lWrist,
    lHip, lKnee, rHip, rKnee,
    weaponAngleOffset, kickExtend, whipStretch,
  };
}

// Forward Kinematics solver: guarantees hand === weapon grip (0px detachment!)
export function computeRigPose(heroId, animState = 'idle', frameIdx = 0, contract = null) {
  const profile = HERO_RIG_PROFILES[heroId] || HERO_RIG_PROFILES.ichigo;
  const state = ANIM_FRAME_COUNTS[animState] ? animState : 'idle';
  const totalFrames = ANIM_FRAME_COUNTS[state];
  const f = ((Math.floor(frameIdx) % totalFrames) + totalFrames) % totalFrames;
  const a = getJointAngles(profile.heroId, state, f, totalFrames, contract);

  // Skeleton proportions (in hero-local pixels, feet around y = +26, head around y = -28)
  const pelvis = { x: a.lungeX, y: 2 + a.pelvisY };
  const bones = HERO_BONE_LENGTHS[profile.heroId] || HERO_BONE_LENGTHS.ichigo;
  const torsoLen = bones.torso;
  const shoulderBase = {
    x: pelvis.x + Math.sin(a.torsoTilt) * torsoLen,
    y: pelvis.y - Math.cos(a.torsoTilt) * torsoLen,
  };
  const head = {
    x: shoulderBase.x + Math.sin(a.torsoTilt * 0.7) * (torsoLen * 0.46),
    y: shoulderBase.y - Math.cos(a.torsoTilt * 0.7) * (torsoLen * 0.46),
  };

  const upperArm = bones.upperArm;
  const foreArm = bones.foreArm;
  const thigh = bones.thigh;
  const shin = bones.shin;

  // Right arm (primary weapon hand)
  const rShoulder = { x: shoulderBase.x + 2, y: shoulderBase.y + 1 };
  const rElbow = {
    x: rShoulder.x + Math.cos(a.rShoulder) * upperArm,
    y: rShoulder.y + Math.sin(a.rShoulder) * upperArm,
  };
  const rForeAng = a.rShoulder + a.rElbow;
  const rWrist = {
    x: rElbow.x + Math.cos(rForeAng) * foreArm,
    y: rElbow.y + Math.sin(rForeAng) * foreArm,
  };
  const rHand = {
    x: rWrist.x + Math.cos(rForeAng + a.rWrist) * 3.5,
    y: rWrist.y + Math.sin(rForeAng + a.rWrist) * 3.5,
  };

  // Left arm (off-hand / two-handed support / bow arm / dual sword)
  const lShoulder = { x: shoulderBase.x - 3, y: shoulderBase.y + 1 };
  const lElbow = {
    x: lShoulder.x + Math.cos(a.lShoulder) * upperArm,
    y: lShoulder.y + Math.sin(a.lShoulder) * upperArm,
  };
  const lForeAng = a.lShoulder + a.lElbow;
  const lWrist = {
    x: lElbow.x + Math.cos(lForeAng) * foreArm,
    y: lElbow.y + Math.sin(lForeAng) * foreArm,
  };
  const lHand = {
    x: lWrist.x + Math.cos(lForeAng + a.lWrist) * 3.5,
    y: lWrist.y + Math.sin(lForeAng + a.lWrist) * 3.5,
  };

  // Legs
  const lHip = { x: pelvis.x - 3, y: pelvis.y + 2 };
  const lKnee = {
    x: lHip.x + Math.sin(a.lHip) * thigh,
    y: lHip.y + Math.cos(a.lHip) * thigh,
  };
  const lFoot = {
    x: lKnee.x + Math.sin(a.lHip - a.lKnee) * shin,
    y: lKnee.y + Math.cos(a.lHip - a.lKnee) * shin,
  };

  const rHip = { x: pelvis.x + 3, y: pelvis.y + 2 };
  const rKnee = {
    x: rHip.x + Math.sin(a.rHip) * thigh,
    y: rHip.y + Math.cos(a.rHip) * thigh,
  };
  const rFoot = {
    x: rKnee.x + Math.sin(a.rHip - a.rKnee) * shin,
    y: rKnee.y + Math.cos(a.rHip - a.rKnee) * shin,
  };

  // Weapon anchor strictly linked to hand grip(s) (PROJECT 5)
  const wAng = rForeAng + a.rWrist + a.weaponAngleOffset;
  const len = profile.bladeLen * a.whipStretch;
  let weapon;
  if (profile.weaponType === 'quincy_bow') {
    // Bow anchored in left hand, arrow nocked at right hand
    weapon = {
      weaponType: 'quincy_bow',
      attached: true,
      grip: { ...lHand },
      offGrip: { ...rHand },
      bladeBase: { x: lHand.x, y: lHand.y - 18 },
      bladeTip: { x: lHand.x + 26, y: lHand.y },
      bowBottom: { x: lHand.x, y: lHand.y + 18 },
      angle: 0,
    };
  } else if (profile.weaponType === 'shunko_unarmed') {
    // Unarmed martial arts: active strike point is right hand or extended kick foot
    const strikePt = a.kickExtend > 0.2 ? rFoot : rHand;
    weapon = {
      weaponType: 'shunko_unarmed',
      attached: true,
      grip: { ...rHand },
      offGrip: { ...lHand },
      bladeBase: { ...rWrist },
      bladeTip: { ...strikePt },
      kickExtend: a.kickExtend,
      angle: rForeAng,
    };
  } else if (profile.weaponType === 'senbonzakura_remote') {
    // Byakuya: hand conducts floating remote petal-blades orbiting forward of hand
    weapon = {
      weaponType: 'senbonzakura_remote',
      attached: true,
      grip: { ...rHand },
      offGrip: null,
      bladeBase: { x: rHand.x + Math.cos(wAng) * 14, y: rHand.y + Math.sin(wAng) * 14 },
      bladeTip: { x: rHand.x + Math.cos(wAng) * (14 + len), y: rHand.y + Math.sin(wAng) * (14 + len) },
      angle: wAng,
    };
  } else {
    // Swords, greatswords, cane, lance, dual blades, whip-sword: grip === rHand!
    const grip = { ...rHand };
    const offGrip = profile.twoHanded
      ? { x: grip.x - Math.cos(wAng) * 6, y: grip.y - Math.sin(wAng) * 6 }
      : (profile.dualWield ? { ...lHand } : null);
    const bladeBase = { x: grip.x + Math.cos(wAng) * 5, y: grip.y + Math.sin(wAng) * 5 };
    const bladeTip = { x: bladeBase.x + Math.cos(wAng) * len, y: bladeBase.y + Math.sin(wAng) * len };
    weapon = {
      weaponType: profile.weaponType,
      attached: true,
      twoHanded: !!profile.twoHanded,
      dualWield: !!profile.dualWield,
      grip,
      offGrip,
      bladeBase,
      bladeTip,
      offTip: profile.dualWield
        ? { x: lHand.x + Math.cos(lForeAng - 0.3) * (len * 0.85), y: lHand.y + Math.sin(lForeAng - 0.3) * (len * 0.85) }
        : null,
      whipStretch: a.whipStretch,
      angle: wAng,
    };
  }

  const uNorm = totalFrames > 1 ? f / (totalFrames - 1) : 0;
  const attackPhase = (state === 'attack' || state === 'heavy') ? getAttackTimingPhase(uNorm) : 'idle';
  const weaponMeta = HERO_WEAPON_META[profile.heroId] || HERO_WEAPON_META.ichigo;
  return {
    heroId: profile.heroId,
    animState: state,
    attackPhase,
    frameIdx: f,
    totalFrames,
    weaponMeta,
    torsoTilt: a.torsoTilt,
    pelvisY: a.pelvisY,
    lungeX: a.lungeX,
    joints: {
      pelvis, shoulderBase, head,
      rShoulder, rElbow, rWrist, rHand,
      lShoulder, lElbow, lWrist, lHand,
      lHip, lKnee, lFoot,
      rHip, rKnee, rFoot,
    },
    weapon,
    profile,
  };
}

// v2.7.3 PROJECT 3: All 14 distinct arcKind visualizers anchored to real measured sprite hand coords!
export function drawArticulatedWeaponOverlay(ctx, pose, contract, isBankai, ultActive, spriteHand = null) {
  const { weapon, profile, animState } = pose;
  const col = contract?.color || profile.colors.primary;
  const accent = contract?.accentColor || profile.colors.accent;
  const isAttacking = animState === 'attack' || animState === 'heavy';
  if (!isAttacking) return;

  const heavy = animState === 'heavy' || contract?.isHeavy;
  const intensity = Math.max(0.7, Math.min(1.8, contract?.intensity || 1.0));
  const arcKind = contract?.arcKind || 'crescent';
  _arcRenderStats[arcKind] = (_arcRenderStats[arcKind] || 0) + 1;

  // Use real pixel-measured sprite hand anchor when provided!
  const hx = spriteHand ? spriteHand.x : weapon.grip.x * 0.45;
  const hy = spriteHand ? spriteHand.y : weapon.grip.y * 0.45;
  const r = Math.min(44, Math.max(18, 24 * intensity * (heavy ? 1.25 : 1.0)));

  ctx.save();
  ctx.translate(hx, hy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = col;
  ctx.fillStyle = col;

  if (arcKind === 'xSlash') {
    // Crossed X-slash cleave (twin/cross weapons)
    ctx.globalAlpha = heavy ? 0.78 : 0.56;
    ctx.lineWidth = (heavy ? 4.4 : 2.8) * intensity;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(r * 0.9, r * 0.7);
    ctx.moveTo(-r * 0.7, r * 0.7); ctx.lineTo(r * 0.9, -r * 0.7);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (arcKind === 'wideArc') {
    // Heavy overhead wide cleave (Kenpachi / Yamamoto)
    ctx.globalAlpha = heavy ? 0.76 : 0.55;
    ctx.lineWidth = (heavy ? 6.0 : 4.0) * intensity;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, weapon.angle - 1.45, weapon.angle + 0.95);
    ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.98, weapon.angle - 1.25, weapon.angle + 0.8);
    ctx.stroke();
  } else if (arcKind === 'ringOrbit') {
    // Spinning 360-degree orbit guard ring
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.8 * intensity;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (arcKind === 'petalWave') {
    // Fan of sakura petal-blades (Byakuya)
    ctx.globalAlpha = 0.72;
    for (let k = -2; k <= 2; k++) {
      const a = weapon.angle + k * 0.28;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = k % 2 === 0 ? col : '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(r * 0.78, 0, 6.5 * intensity, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (arcKind === 'frostBurst') {
    // 6-point crystalline frost star (Toshiro / Rukia)
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.2 * intensity;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + pose.frameIdx * 0.15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
  } else if (arcKind === 'pillarDrop') {
    // Vertical sky-slam impact column (meteor/pillar)
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 5.0 * intensity;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 1.25);
    ctx.lineTo(r * 0.35, r * 0.85);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.0;
    ctx.stroke();
  } else if (arcKind === 'chainBolt') {
    // Jagged chain/lightning thrust zigzag (Yoruichi / chain)
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2.6 * intensity;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.45, -7);
    ctx.lineTo(r * 0.75, 7);
    ctx.lineTo(r * 1.35, -2);
    ctx.stroke();
  } else if (arcKind === 'sealCircle') {
    // Rotating Kido hex-seal ring (Urahara / trapZone)
    ctx.globalAlpha = 0.64;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) {
      const a = (k * Math.PI) / 3 + pose.frameIdx * 0.2;
      const px = Math.cos(a) * r * 0.85, py = Math.sin(a) * r * 0.85;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (arcKind === 'sigilWave') {
    // Summon twin-ring sigil pulse
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2); ctx.stroke();
  } else if (arcKind === 'mirrorWave') {
    // Kyoka Suigetsu shattering mirror shards (Aizen)
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = 2.0;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 10, -r * 0.7);
      ctx.lineTo(k * 10 + 14, 0);
      ctx.lineTo(k * 10, r * 0.7);
      ctx.stroke();
    }
  } else if (arcKind === 'lanceRay') {
    // Piercing linear lance/arrow/beam streak (Uryu / Ulquiorra)
    ctx.globalAlpha = 0.80;
    ctx.lineWidth = (heavy ? 5.2 : 3.2) * intensity;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 1.45, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(r * 1.45, 0, 3.8, 0, Math.PI * 2); ctx.fill();
  } else if (arcKind === 'blitzTrail') {
    // High-speed dash-strike parallel trails (Grimmjow / dashStrike)
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.6 * intensity;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, k * 8);
      ctx.lineTo(r * 1.15, k * 8);
      ctx.stroke();
    }
  } else if (arcKind === 'crossMark') {
    // Execution cross-reticle mark (executeMark)
    ctx.globalAlpha = 0.78;
    ctx.lineWidth = 2.8 * intensity;
    ctx.beginPath();
    ctx.arc(r * 0.45, 0, r * 0.52, 0, Math.PI * 2);
    ctx.moveTo(r * 0.45 - 12, -12); ctx.lineTo(r * 0.45 + 12, 12);
    ctx.moveTo(r * 0.45 - 12, 12); ctx.lineTo(r * 0.45 + 12, -12);
    ctx.stroke();
  } else {
    // Default 'crescent' horizontal slash arc
    const sweep = heavy ? 1.2 : 0.85;
    ctx.globalAlpha = heavy ? 0.68 : 0.46;
    ctx.lineWidth = (heavy ? 4.4 : 2.8) * intensity;
    ctx.beginPath();
    ctx.arc(0, 0, r, weapon.angle - sweep, weapon.angle + sweep * 0.3);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = heavy ? 1.6 : 1.0;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(12, r - 2.5), weapon.angle - sweep * 0.8, weapon.angle + sweep * 0.2);
    ctx.stroke();
  }

  ctx.restore();
}
