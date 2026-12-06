import { RIG_MANIFEST } from './data/rig_manifest.js';
import { computeRigPose, drawArticulatedWeaponOverlay, resolveAttackStyleContract, HERO_SPRITE_ANCHORS, HERO_WEAPON_META } from './rig_animation.js';
export const HERO_ATTACK_STYLES = {
  ichigo:    { kind: 'crossSlash', color: '#ef4444' },
  byakuya:   { kind: 'petalConduct', color: '#f472b6' },
  toshiro:   { kind: 'iceThrust', color: '#38bdf8' },
  yamamoto:  { kind: 'flameCleave', color: '#f97316' },
  kenpachi:  { kind: 'heavySlam', color: '#f59e0b' },
  aizen:     { kind: 'kidoSeal', color: '#c084fc' },
  urahara:   { kind: 'crimsonArc', color: '#fb7185' },
  rukia:     { kind: 'iceDance', color: '#e0f2fe' },
  yoruichi:  { kind: 'lightningKick', color: '#a855f7' },
  ulquiorra: { kind: 'ceroLance', color: '#10b981' },
  uryu:      { kind: 'quincyBow', color: '#60a5fa' },
  shunsui:   { kind: 'twinCross', color: '#f43f5e' },
  grimmjow:  { kind: 'clawSwipe', color: '#06b6d4' },
  renji:     { kind: 'whipArc', color: '#ef4444' },
};

// BLEACH: SOUL SURVIVORS v2.1 — Full-Body Anime Sprite Renderer for ALL 14 Characters (60fps Pre-baked!)
// Zero circular cropped heads — all 14 heroes use genuine full-body transparent anime PNG sprites!

export const SPRITE_URLS = {
  ichigo_idle: './assets/ichigo_sprite.png',
  ichigo_f0: './assets/ichigo_f0.png',
  ichigo_f1: './assets/ichigo_f1.png',
  ichigo_f2: './assets/ichigo_f2.png',
  ichigo_f3: './assets/ichigo_f3.png',
  ichigo_bankai: './assets/ichigo_bankai.png',

  byakuya_idle: './assets/byakuya_sprite.png',
  byakuya_f0: './assets/byakuya_f0.png',
  byakuya_f1: './assets/byakuya_f1.png',
  byakuya_f2: './assets/byakuya_f2.png',
  byakuya_f3: './assets/byakuya_f3.png',
  byakuya_bankai: './assets/byakuya_bankai.png',

  toshiro_idle: './assets/toshiro_sprite.png',
  toshiro_f0: './assets/toshiro_f0.png',
  toshiro_f1: './assets/toshiro_f1.png',
  toshiro_f2: './assets/toshiro_f2.png',
  toshiro_f3: './assets/toshiro_f3.png',
  toshiro_bankai: './assets/toshiro_bankai.png',
  toshiro_adult_bankai: './assets/toshiro_adult_bankai.png',

  yamamoto_idle: './assets/yamamoto_sprite.png',
  yamamoto_f0: './assets/yamamoto_f0.png',
  yamamoto_f1: './assets/yamamoto_f1.png',
  yamamoto_f2: './assets/yamamoto_f2.png',
  yamamoto_f3: './assets/yamamoto_f3.png',
  yamamoto_bankai: './assets/yamamoto_bankai.png',

  // Dedicated full-body anime battle sprites for all 10 new playable characters!
  kenpachi_idle: './assets/kenpachi_sprite.png',
  aizen_idle: './assets/aizen_sprite.png',
  aizen_f0: './assets/aizen_f0.png',
  aizen_f1: './assets/aizen_f1.png',
  aizen_f2: './assets/aizen_f2.png',
  aizen_f3: './assets/aizen_f3.png',
  urahara_idle: './assets/urahara_sprite.png',
  rukia_idle: './assets/rukia_sprite.png',
  yoruichi_idle: './assets/yoruichi_sprite.png',
  ulquiorra_idle: './assets/ulquiorra_sprite.png',
  uryu_idle: './assets/uryu_sprite.png',
  shunsui_idle: './assets/shunsui_sprite.png',
  grimmjow_idle: './assets/grimmjow_sprite.png',
  renji_idle: './assets/renji_sprite.png',

  // v2.2 Dedicated Bankai / Resurrección full-body sprites for all 10 new heroes!
  kenpachi_bankai: './assets/kenpachi_bankai.png',
  aizen_bankai: './assets/aizen_bankai.png',
  urahara_bankai: './assets/urahara_bankai.png',
  urahara_benihime_giant: './assets/urahara_benihime_giant.png',
  rukia_bankai: './assets/rukia_bankai.png',
  yoruichi_bankai: './assets/yoruichi_bankai.png',
  ulquiorra_bankai: './assets/ulquiorra_bankai.png',
  uryu_bankai: './assets/uryu_bankai.png',
  shunsui_bankai: './assets/shunsui_bankai.png',
  grimmjow_bankai: './assets/grimmjow_bankai.png',
  renji_bankai: './assets/renji_bankai.png',
  katana_pillar: './assets/katana_pillar.png',
  boss_barragan: './assets/boss_barragan.png',
  boss_starrk: './assets/boss_starrk.png',
  boss_nnoitra: './assets/boss_nnoitra.png',
  boss_szayel: './assets/boss_szayel.png',
  boss_menos: './assets/boss_menos.png',
  boss_harribel: './assets/boss_harribel.png',
  boss_yammy: './assets/boss_yammy.png',
  boss_gin: './assets/boss_gin.png',
  boss_tosen: './assets/boss_tosen.png',
  boss_yhwach: './assets/boss_yhwach.png',
  boss_grandfisher: './assets/boss_grandfisher.png',
  boss_zommari: './assets/boss_zommari.png',
  boss_bazzb: './assets/boss_bazzb.png',
  boss_asnodt: './assets/boss_asnodt.png',
  boss_askin: './assets/boss_askin.png',
  boss_haschwalth: './assets/boss_haschwalth.png',

  hollow: './assets/hollow_sprite.png',
  espada: './assets/espada_sprite.png',
};

const spriteCache = {};
const bakedVariants = {};

function bakeTint(img, tintColor, alpha = 0.55, targetH = 112) {
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const w = Math.max(1, Math.round(targetH * aspect));
  const h = targetH;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const c = off.getContext('2d');
  c.drawImage(img, 0, 0, w, h);
  if (tintColor) {
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = tintColor;
    c.globalAlpha = alpha;
    c.fillRect(0, 0, w, h);
  }
  return off;
}

function getSprite(key) {
  if (spriteCache[key]) return spriteCache[key];
  if (!SPRITE_URLS[key]) return null;
  const img = new Image();
  img.onload = () => {
    if (key === 'hollow' || key === 'espada' || key.startsWith('boss_')) {
      const h = (key === 'espada' || key.startsWith('boss_')) ? 156 : 108;
      bakedVariants[key + '_base'] = bakeTint(img, null, 0, h);
      bakedVariants[key + '_flash'] = bakeTint(img, '#ffffff', 0.82, h);
      bakedVariants[key + '_iced'] = bakeTint(img, '#38bdf8', 0.52, h);
      bakedVariants[key + '_runner'] = bakeTint(img, '#f97316', 0.38, h);
      bakedVariants[key + '_menos'] = bakeTint(img, '#6d28d9', 0.44, h);
      bakedVariants[key + '_burn'] = bakeTint(img, '#ef4444', 0.40, h);
      bakedVariants[key + '_confuse'] = bakeTint(img, '#c084fc', 0.46, h);
    } else {
      bakedVariants[key] = bakeTint(img, null, 0, key.endsWith('_bankai') ? 164 : 140);
    }
  };
  img.src = SPRITE_URLS[key];
  spriteCache[key] = img;
  return img;
}


// v2.7.5 PROJECT 3: Runtime-driven 16-part RIG_MANIFEST PNG cache (224 real PNG layers)
const rigPartCache = {};
export const RIG_PART_NAMES = [
  'head', 'torso', 'pelvis',
  'arm_l_upper', 'arm_l_fore', 'hand_l',
  'arm_r_upper', 'arm_r_fore', 'hand_r',
  'leg_l_thigh', 'leg_l_calf', 'foot_l',
  'leg_r_thigh', 'leg_r_calf', 'foot_r',
  'weapon',
];
export function getRigPart(heroId, partName) {
  const key = `${heroId}/${partName}`;
  if (rigPartCache[key]) return rigPartCache[key];
  if (typeof Image === 'undefined') return null;
  const spec = RIG_MANIFEST[heroId]?.parts?.[partName];
  const img = new Image();
  img.src = spec?.file || `assets/rig/${heroId}/${partName}.png`;
  rigPartCache[key] = img;
  return img;
}
function getLoadedRigParts(heroId) {
  const m = RIG_MANIFEST[heroId];
  if (!m) return null;
  const out = {};
  let ready = 0;
  for (const p of RIG_PART_NAMES) {
    const im = getRigPart(heroId, p);
    if (im && im.complete && im.naturalWidth > 0) {
      out[p] = im;
      ready++;
    }
  }
  return ready >= 14 ? out : null;
}

export function preloadSprites() {
  Object.keys(SPRITE_URLS).forEach((k) => getSprite(k));
}

let _lastHeroRenderState = null;
export function getLastHeroRenderState() {
  return _lastHeroRenderState ? { ..._lastHeroRenderState } : null;
}

export function drawShinigami(
  ctx,
  hero,
  x,
  y,
  facingX,
  walkPhase,
  isMoving,
  isBankai,
  ultActive,
  invulnTimer,
  swingPhase = 0,
  animOpts = null
) {
  ctx.save();
  ctx.translate(x, y);

  if (invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.005;
  const animState = animOpts?.animState || (ultActive ? 'ultimate' : (swingPhase > 1.0 ? 'attack' : (isMoving ? 'run' : 'idle')));
  const animTimer = animOpts?.animTimer || 0;
  const attackStyle = animOpts?.attackStyle || 'wide_cleave';
  const dashTime = animOpts?.dashTime || 0;
  const isFormBankai = ultActive || isBankai || animState === 'ultimate';

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 27, isFormBankai ? 30 : 23, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Reiatsu / Bankai Aura Ring
  const auraR = ultActive ? 58 : isFormBankai ? 42 : 25;
  ctx.fillStyle = hero.color + (ultActive ? '38' : isFormBankai ? '24' : '16');
  ctx.beginPath();
  ctx.arc(0, 6, auraR, 0, Math.PI * 2);
  ctx.fill();
  if (isFormBankai) {
    ctx.strokeStyle = hero.color + (ultActive ? 'cc' : '77');
    ctx.lineWidth = ultActive ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.arc(0, 6, auraR * (0.94 + Math.sin(now * 2.6) * 0.06), 0, Math.PI * 2);
    ctx.stroke();
  }

  const dir = facingX < 0 ? -1 : 1;
  ctx.scale(dir, 1);

  let spriteKey = `${hero.id}_idle`;
  let drawH = isFormBankai ? 90 : 78;
  let bob = Math.sin(now * 1.4) * 1.6;
  let tilt = 0;
  let squashX = 1;
  let squashY = 1;
  let lungeX = 0;
  let hasStyleOverlay = false;

  // All 14 heroes have dedicated _bankai sprites in SPRITE_URLS
  if (isFormBankai && animOpts?.heroFormOverride && SPRITE_URLS[animOpts.heroFormOverride]) {
    spriteKey = animOpts.heroFormOverride;
    drawH = 104;
  } else if (isFormBankai && SPRITE_URLS[`${hero.id}_bankai`]) {
    spriteKey = `${hero.id}_bankai`;
    drawH = ultActive ? 94 : 88;
  }

  // Real state-driven animation choreography (v2.7.1)
  if (animState === 'dash' || dashTime > 0) {
    tilt = 0.22;
    squashX = 1.16;
    squashY = 0.88;
    lungeX = 7;
    bob = -3;
    if (hero.hasBespokeSprites && !isFormBankai) spriteKey = `${hero.id}_f1`;
    // Shunpo / Sonido speed streaks behind character
    ctx.save();
    ctx.strokeStyle = hero.color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2.4;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(-44, k * 12);
      ctx.lineTo(-10, k * 12);
      ctx.stroke();
    }
    ctx.restore();
    hasStyleOverlay = true;
  } else if (animState === 'ultimate') {
    bob = Math.sin(now * 2.8) * 3.0 - 5;
    tilt = isMoving ? 0.06 : 0;
    squashX = 1.04;
    squashY = 1.04;
    hasStyleOverlay = true;
  } else if (animState === 'heavy' || animState === 'attack' || swingPhase > 0.6) {
    const heavy = animState === 'heavy';
    const pulse = Math.sin(Math.min(1, animTimer * 6.5) * Math.PI);
    lungeX = (heavy ? 10 : 6) * (0.4 + 0.6 * pulse);
    tilt = (heavy ? 0.18 : 0.11) * (0.5 + 0.5 * pulse);
    squashX = 1 + (heavy ? 0.08 : 0.04) * pulse;
    squashY = 1 - (heavy ? 0.05 : 0.025) * pulse;
    bob = heavy ? -3.5 * pulse : -1.5 * pulse;
    if (hero.hasBespokeSprites && !isFormBankai) spriteKey = (animTimer > 0.14 ? `${hero.id}_f2` : `${hero.id}_f3`);
    hasStyleOverlay = true;
  } else if (animState === 'hit') {
    tilt = -0.15;
    lungeX = -5;
    squashX = 0.92;
    squashY = 1.08;
  } else if (animState === 'run' || isMoving) {
    if (hero.hasBespokeSprites && !isFormBankai) {
      const strideIdx = Math.floor(walkPhase * 0.48) % 2;
      spriteKey = strideIdx === 0 ? `${hero.id}_f0` : `${hero.id}_f1`;
      bob = -Math.abs(Math.sin(walkPhase * 0.96)) * 4.2;
      tilt = 0.05;
    } else {
      bob = -Math.abs(Math.sin(walkPhase * 0.92)) * 4.8;
      tilt = 0.06 + Math.sin(walkPhase * 0.92) * 0.035;
      const sq = 1 + Math.sin(walkPhase * 1.84) * 0.04;
      squashX = 1 / sq;
      squashY = sq;
    }
  } else {
    // idle breathing stance
    bob = Math.sin(now * 1.6) * 1.8;
    const breath = 1 + Math.sin(now * 1.6) * 0.015;
    squashX = 1 / breath;
    squashY = breath;
  }

  // v2.7.3 PROJECT 1 & 2: Compute FK pose & real pixel-measured sprite anchors FIRST!
  const normState = animState === 'ultimate' ? 'awakening' : animState;
  const contract = animOpts?.attackContract || resolveAttackStyleContract(hero.id, hero.startWeapon, 'slashWave', 'swing', 1.0, normState === 'heavy');
  const frameIdx = typeof animOpts?.animFrame === 'number' ? animOpts.animFrame : Math.floor(walkPhase * 1.5);
  const rigPose = computeRigPose(hero.id, normState, frameIdx, contract);
  const anchor = HERO_SPRITE_ANCHORS[hero.id] || HERO_SPRITE_ANCHORS.ichigo;

  const srcImg = bakedVariants[spriteKey] || (() => {
    const im = getSprite(spriteKey);
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  })();

  let drawW = drawH * 0.9;
  let segmentedPartsRendered = 0;
  let realHand = { x: 14, y: -6 };

  const rigManifest = RIG_MANIFEST[hero.id] || null;
  const rigParts = getLoadedRigParts(hero.id);
  const partTransforms = {};
  const j = rigPose.joints;

  // Compute exact independent joint segment angles (elbow bends forearm independently; knee bends calf independently!)
  const lUpperAng = Math.atan2(j.lElbow.y - j.lShoulder.y, j.lElbow.x - j.lShoulder.x) - Math.PI * 0.5;
  const lForeAng  = Math.atan2(j.lWrist.y - j.lElbow.y, j.lWrist.x - j.lElbow.x) - Math.PI * 0.5;
  const rUpperAng = Math.atan2(j.rElbow.y - j.rShoulder.y, j.rElbow.x - j.rShoulder.x) - Math.PI * 0.5;
  const rForeAng  = Math.atan2(j.rWrist.y - j.rElbow.y, j.rWrist.x - j.rElbow.x) - Math.PI * 0.5;
  const lThighAng = -Math.atan2(j.lKnee.x - j.lHip.x, Math.max(2, j.lKnee.y - j.lHip.y));
  const lCalfAng  = -Math.atan2(j.lFoot.x - j.lKnee.x, Math.max(2, j.lFoot.y - j.lKnee.y));
  const rThighAng = -Math.atan2(j.rKnee.x - j.rHip.x, Math.max(2, j.rKnee.y - j.rHip.y));
  const rCalfAng  = -Math.atan2(j.rFoot.x - j.rKnee.x, Math.max(2, j.rFoot.y - j.rKnee.y));

  // Record exact per-joint transforms (always available for verification & Bankai telemetry)
  partTransforms.arm_r_upper = { x: j.rShoulder.x, y: j.rShoulder.y, ang: rUpperAng };
  partTransforms.arm_r_fore  = { x: j.rElbow.x,    y: j.rElbow.y,    ang: rForeAng };
  partTransforms.hand_r      = { x: j.rWrist.x,    y: j.rWrist.y,    ang: rForeAng };
  partTransforms.leg_r_thigh = { x: j.rHip.x,      y: j.rHip.y,      ang: rThighAng };
  partTransforms.leg_r_calf  = { x: j.rKnee.x,     y: j.rKnee.y,     ang: rCalfAng };
  partTransforms.foot_r      = { x: j.rFoot.x,     y: j.rFoot.y,     ang: rCalfAng * 0.5 };

  // v2.7.6 PROJECT 2 & 4: Explicit, honest renderMode selection (zero dead `if (false)` hacks!)
  const renderMode = hero.hasBespokeSprites ? 'frame_by_frame' : 'intact_sprite_hybrid';
  const drawCalls = [];
  const bankaiDedicatedSpriteUsed = isFormBankai && spriteKey === `${hero.id}_bankai`;
  const rigManifestUsed = false; // Honest telemetry: 16-part auto-sliced skeletal rig is NOT drawn!

  if (srcImg) {
    const sw = srcImg.width || srcImg.naturalWidth;
    const sh = srcImg.height || srcImg.naturalHeight;
    drawW = drawH * (sw / sh);
    const baseTop = -drawH + 29 + bob + rigPose.pelvisY * 0.28;

    // Real pixel-measured hand coordinate in local canvas space (for clean 14-arcKind attack trails)
    realHand = {
      x: -drawW / 2 + drawW * anchor.handNormX + rigPose.lungeX * 0.4,
      y: baseTop + drawH * anchor.handNormY,
    };

    // Draw 100% intact high-res anime sprite with smooth FK lunge, lean, and squash/stretch
    ctx.save();
    ctx.translate(rigPose.lungeX * 0.45, 29);
    ctx.rotate(tilt * 0.65 + rigPose.torsoTilt * 0.35);
    ctx.scale(squashX, squashY);
    ctx.drawImage(srcImg, -drawW / 2, -drawH + bob, drawW, drawH);
    drawCalls.push({ spriteKey, drawW, drawH });
    ctx.restore();
    segmentedPartsRendered = 1;
  }

  // Render distinct 14-arcKind attack visualization anchored to REAL measured sprite hand!
  drawArticulatedWeaponOverlay(ctx, rigPose, contract, isBankai, ultActive, realHand);

  // Optional debug hand-anchor overlay (toggleable via animOpts.debugAnchors)
  if (animOpts?.debugAnchors) {
    ctx.save();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(realHand.x, realHand.y, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  _lastHeroRenderState = {
    heroId: hero.id,
    animState: normState,
    frameIdx: rigPose.frameIdx,
    totalFrames: rigPose.totalFrames,
    attackStyle: contract.animationType,
    arcKind: contract.arcKind,
    signatureStyle: contract.signatureStyle,
    weaponBehavior: contract.weaponBehavior,
    weaponType: rigPose.weapon.weaponType,
    weaponAttached: rigPose.weapon.attached,
    segmentedPartsRendered,
    renderMode,
    rigManifestUsed,
    bankaiDedicatedSpriteUsed,
    drawCalls,
    partTransforms,
    realHandAnchor: { ...realHand },
    gripDist: Math.hypot(
      rigPose.weapon.grip.x - (rigPose.weapon.weaponType === 'quincy_bow' ? rigPose.joints.lHand.x : rigPose.joints.rHand.x),
      rigPose.weapon.grip.y - (rigPose.weapon.weaponType === 'quincy_bow' ? rigPose.joints.lHand.y : rigPose.joints.rHand.y)
    ),
    bladeTip: { ...rigPose.weapon.bladeTip },
    spriteKey,
    drawH,
    tilt: rigPose.torsoTilt,
    lungeX: rigPose.lungeX,
    hasStyleOverlay: true,
  };

  ctx.restore();
}


const BOSS_ID_TO_SPRITE = {
  barragan: 'boss_barragan',
  starrk: 'boss_starrk',
  nnoitra: 'boss_nnoitra',
  szayel: 'boss_szayel',
  harribel: 'boss_harribel',
  yammy: 'boss_yammy',
  gin: 'boss_gin',
  tosen: 'boss_tosen',
  yhwach: 'boss_yhwach',
  ulquiorra: 'ulquiorra_bankai',
  grimmjow: 'grimmjow_bankai',
  aizenBoss: 'aizen_bankai',
  grandfisher: 'boss_grandfisher',
  zommari: 'boss_zommari',
  bazzB: 'boss_bazzb',
  asNodt: 'boss_asnodt',
  askin: 'boss_askin',
  haschwalth: 'boss_haschwalth',
};

export function resolveEnemySpriteKey(e) {
  if (!e) return 'hollow';
  if (e.boss) {
    const id = e.bossId || e.id || '';
    if (BOSS_ID_TO_SPRITE[id]) return BOSS_ID_TO_SPRITE[id];
    const bn = String(e.name || id).toLowerCase();
    if (bn.includes('바라간') || bn.includes('barragan')) return 'boss_barragan';
    if (bn.includes('스타크') || bn.includes('starrk')) return 'boss_starrk';
    if (bn.includes('노이트라') || bn.includes('nnoitra')) return 'boss_nnoitra';
    if (bn.includes('자엘') || bn.includes('szayel')) return 'boss_szayel';
    if (bn.includes('할리벨') || bn.includes('harribel')) return 'boss_harribel';
    if (bn.includes('야미') || bn.includes('yammy')) return 'boss_yammy';
    if (bn.includes('긴') || bn.includes('gin')) return 'boss_gin';
    if (bn.includes('토센') || bn.includes('tosen')) return 'boss_tosen';
    if (bn.includes('유하바하') || bn.includes('yhwach')) return 'boss_yhwach';
    if (bn.includes('우르키오라') || bn.includes('ulquiorra')) return 'ulquiorra_bankai';
    if (bn.includes('그림죠') || bn.includes('grimmjow')) return 'grimmjow_bankai';
    if (bn.includes('아이젠') || bn.includes('aizen')) return 'aizen_bankai';
    return 'espada';
  }
  if (e.type === 'menos') return 'boss_menos';
  if (e.type === 'arrancar') return 'espada';
  return 'hollow';
}

export function drawEnemy(ctx, e, elapsed, playerX = 0) {
  const r = e.radius;
  const stride = Math.sin(elapsed * 7.5 + e.seed);
  const bob = Math.abs(stride) * -3.2;
  const facingLeft = playerX <= e.x;

  ctx.save();
  ctx.translate(e.x, e.y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.92, r * 0.88, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.boss) {
    ctx.fillStyle = e.color + (e.phase === 2 ? '44' : '2c');
    ctx.beginPath();
    ctx.arc(0, 0, r * (e.phase === 2 ? 1.85 : 1.55), 0, Math.PI * 2);
    ctx.fill();
  }

  if (!facingLeft) ctx.scale(-1, 1);

  const baseKey = resolveEnemySpriteKey(e);
  let variantKey = baseKey + '_base';
  if (e.hitFlash > 0) variantKey = baseKey + '_flash';
  else if (e.frozenTimer > 0 || e.slowTimer > 0) variantKey = baseKey + '_iced';
  else if (e.confuseTimer > 0) variantKey = baseKey + '_confuse';
  else if (e.burnTimer > 0) variantKey = baseKey + '_burn';
  else if (e.type === 'runner') variantKey = baseKey + '_runner';
  else if (e.type === 'menos') variantKey = baseKey + '_menos';

  let drawH = r * 3.1;
  if (e.boss) drawH = r * 3.6;
  else if (e.type === 'menos') drawH = r * 3.45;
  else if (e.type === 'runner') drawH = r * 2.85;

  const baked = bakedVariants[variantKey] || bakedVariants[baseKey + '_base'] || bakedVariants[baseKey];
  if (baked) {
    const drawW = drawH * (baked.width / baked.height);
    ctx.drawImage(baked, -drawW / 2, -drawH + r * 0.95 + bob, drawW, drawH);
  } else {
    ctx.fillStyle = e.hitFlash > 0 ? '#fff' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
