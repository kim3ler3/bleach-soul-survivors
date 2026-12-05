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

  yamamoto_idle: './assets/yamamoto_sprite.png',
  yamamoto_f0: './assets/yamamoto_f0.png',
  yamamoto_f1: './assets/yamamoto_f1.png',
  yamamoto_f2: './assets/yamamoto_f2.png',
  yamamoto_f3: './assets/yamamoto_f3.png',
  yamamoto_bankai: './assets/yamamoto_bankai.png',

  // Dedicated full-body anime battle sprites for all 10 new playable characters!
  kenpachi_idle: './assets/kenpachi_sprite.png',
  aizen_idle: './assets/aizen_sprite.png',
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
  if (isFormBankai && SPRITE_URLS[`${hero.id}_bankai`]) {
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
    if (hero.hasBespokeSprites && !isFormBankai) spriteKey = `${hero.id}_f3`;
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

  if (lungeX !== 0) ctx.translate(lungeX, 0);
  if (tilt !== 0) ctx.rotate(tilt);
  if (squashX !== 1 || squashY !== 1) ctx.scale(squashX, squashY);

  const baked = bakedVariants[spriteKey];
  if (baked) {
    const drawW = drawH * (baked.width / baked.height);
    ctx.drawImage(baked, -drawW / 2, -drawH + 29 + bob, drawW, drawH);
  } else {
    const img = getSprite(spriteKey);
    if (img && img.complete && img.naturalWidth > 0) {
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -drawW / 2, -drawH + 29 + bob, drawW, drawH);
    }
  }

  // Distinct per-hero attack-style visual choreography overlay (v2.7.1)
  if (animState === 'attack' || animState === 'heavy') {
    const heavy = animState === 'heavy';
    ctx.save();
    ctx.globalAlpha = heavy ? 0.85 : 0.62;
    ctx.strokeStyle = hero.color;
    ctx.lineWidth = heavy ? 4.2 : 2.6;
    ctx.lineCap = 'round';
    if (attackStyle === 'wide_cleave' || attackStyle === 'brutal_cleave' || attackStyle === 'flame_slam') {
      ctx.beginPath();
      ctx.arc(10, -8, heavy ? 34 : 26, -1.15, 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(12, -8, heavy ? 30 : 23, -0.95, 0.75);
      ctx.stroke();
    } else if (attackStyle === 'ice_thrust' || attackStyle === 'cera_lance' || attackStyle === 'arrow_draw' || attackStyle === 'holy_beam') {
      ctx.beginPath();
      ctx.moveTo(8, -10);
      ctx.lineTo(heavy ? 48 : 36, -10);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(heavy ? 48 : 36, -10, heavy ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (attackStyle === 'petal_wave' || attackStyle === 'fan_burst' || attackStyle === 'ill_snap') {
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.arc(18 + k * 6, -10 + k * 10, heavy ? 7 : 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // twin_spin, claw_rush, shunko_kick, thunder_surge
      ctx.beginPath();
      ctx.moveTo(4, -22); ctx.lineTo(32, -2);
      ctx.moveTo(4, 2); ctx.lineTo(32, -18);
      ctx.stroke();
    }
    ctx.restore();
  }

  _lastHeroRenderState = {
    heroId: hero.id,
    animState,
    attackStyle,
    spriteKey,
    drawH,
    tilt,
    lungeX,
    hasStyleOverlay,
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
