// BLEACH: SOUL SURVIVORS v2.7.2 — True 14-Hero Articulated 2D Skeletal Rig & Unified Attack Contract
// PROJECT 3 (14-Hero 46-Keyframe Articulated Animation), PROJECT 4 (84-Weapon Behavior Contract),
// PROJECT 5 (Exact Hand-to-Weapon FK Anchor System)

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
  const torsoLen = 19;
  const shoulderBase = {
    x: pelvis.x + Math.sin(a.torsoTilt) * torsoLen,
    y: pelvis.y - Math.cos(a.torsoTilt) * torsoLen,
  };
  const head = {
    x: shoulderBase.x + Math.sin(a.torsoTilt * 0.7) * 9,
    y: shoulderBase.y - Math.cos(a.torsoTilt * 0.7) * 9,
  };

  const upperArm = 11;
  const foreArm = 11;
  const thigh = 12;
  const shin = 12;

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

  return {
    heroId: profile.heroId,
    animState: state,
    frameIdx: f,
    totalFrames,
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

// Render ONLY clean anime slash/energy arc trails during active attacks (never draw a duplicate floating stick-sword over the hero PNG!)
export function drawArticulatedWeaponOverlay(ctx, pose, contract, isBankai, ultActive) {
  const { weapon, profile, animState } = pose;
  const col = contract?.color || profile.colors.primary;
  const isAttacking = animState === 'attack' || animState === 'heavy';
  const heavy = animState === 'heavy' || contract?.isHeavy;

  // Never draw a duplicate floating weapon/arm next to the hero's real anime PNG sprite when idle/running!
  if (!isAttacking) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle, crisp anime slash motion-trail arc synchronized with the FK bladeTip pose
  const r = Math.min(34, Math.max(18, Math.hypot(weapon.bladeTip.x - weapon.grip.x, weapon.bladeTip.y - weapon.grip.y) * 0.72));
  const sweep = heavy ? 1.2 : 0.85;
  ctx.globalAlpha = heavy ? 0.65 : 0.42;
  ctx.strokeStyle = col;
  ctx.lineWidth = heavy ? 4.2 : 2.6;
  ctx.beginPath();
  ctx.arc(weapon.grip.x * 0.4, weapon.grip.y * 0.4, r, weapon.angle - sweep, weapon.angle + sweep * 0.3);
  ctx.stroke();

  ctx.globalAlpha = heavy ? 0.72 : 0.45;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = heavy ? 1.6 : 1.0;
  ctx.beginPath();
  ctx.arc(weapon.grip.x * 0.4, weapon.grip.y * 0.4, Math.max(14, r - 2.5), weapon.angle - sweep * 0.8, weapon.angle + sweep * 0.2);
  ctx.stroke();

  ctx.restore();
}
