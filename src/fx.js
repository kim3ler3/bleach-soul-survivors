
// PROJECT 8 & 11: Real Hit-Impact FX System (Normal / Heavy / Crit / Boss / 14 Hero Attributes)
export function spawnHitImpact(fxList, x, y, opts = {}) {
  const quality = opts.quality || 'high';
  const cap = quality === 'low' ? 70 : 190;
  if (fxList.length > cap) return;
  const intensity = opts.intensity ?? 1.0;
  const reducedFlash = !!opts.reducedFlash;
  const isCrit = !!opts.crit;
  const isHeavy = !!opts.heavy;
  const isBoss = !!opts.boss;
  const color = opts.color || '#38bdf8';
  const dirAng = typeof opts.angle === 'number' ? opts.angle : (Math.random() * Math.PI * 2);

  // v2.7.2 PROJECT 6: Distance attenuation & radius/len/thick alignment
  const dist = opts.dist ?? 0;
  const distAtten = dist > 560 ? 0.45 : (dist > 340 ? 0.72 : 1.0);
  const slashRadius = (isCrit ? 52 : isBoss ? 46 : isHeavy ? 44 : 30) * intensity * distAtten;
  const slashThick = (isCrit ? 7.5 : isHeavy ? 6.2 : 4.2) * Math.min(1.4, intensity);

  // 1. Directional impact slash streak (passes both radius & len so renderer always matches!)
  fxList.push({
    type: 'slash',
    x, y,
    angle: dirAng,
    radius: slashRadius,
    len: slashRadius,
    thick: slashThick,
    intensity,
    heroId: opts.heroId || null,
    crit: isCrit,
    heavy: isHeavy,
    boss: isBoss,
    color: isCrit ? '#fef08a' : (reducedFlash ? color : color),
    life: isCrit ? 0.18 : isHeavy ? 0.15 : 0.12,
    maxLife: isCrit ? 0.18 : isHeavy ? 0.15 : 0.12,
  });

  // 2. Core flash ring (scaled down under reducedFlash)
  if (!reducedFlash || isCrit || isBoss) {
    fxList.push({
      type: 'ring',
      x, y,
      r: 4,
      maxR: (isCrit ? 46 : isBoss ? 38 : isHeavy ? 34 : 20) * intensity,
      color: isCrit ? '#fbbf24' : color,
      life: 0.18,
      maxLife: 0.18,
    });
  }

  // 3. Directional metallic / elemental sparks (reduced count on low quality, preserved readability)
  let sparkCount = isCrit ? 10 : isHeavy ? 8 : 5;
  if (quality === 'low') sparkCount = Math.max(2, Math.floor(sparkCount * 0.45));
  else if (quality === 'med') sparkCount = Math.max(3, Math.floor(sparkCount * 0.7));
  sparkCount = Math.round(sparkCount * Math.min(1.3, intensity));

  for (let i = 0; i < sparkCount; i++) {
    const spread = (Math.random() - 0.5) * (isCrit ? Math.PI * 2 : 1.4);
    const a = dirAng + spread;
    const spd = (isCrit ? 140 : 85) + Math.random() * 145;
    fxList.push({
      type: 'spark',
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: (isCrit ? 3.2 : 2.2) + Math.random() * 1.8,
      color: (i % 2 === 0 && !reducedFlash) ? '#ffffff' : color,
      life: 0.18 + Math.random() * 0.14,
      maxLife: 0.32,
    });
  }
}

// 60fps VFX Renderer (ZERO shadowBlur) supporting all 14 weapon visuals, zones, summons, & accessibility settings

export function spawnDeathBurst(fxList, x, y, color, count = 5) {
  if (fxList.length > 130) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 55 + Math.random() * 145;
    fxList.push({
      type: 'spark',
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 2.2 + Math.random() * 2.4,
      color,
      life: 0.30 + Math.random() * 0.2,
      maxLife: 0.5,
    });
  }
}

export function updateFx(fxList, dt) {
  for (let i = fxList.length - 1; i >= 0; i--) {
    const f = fxList[i];
    f.life -= dt;
    if (f.life <= 0) {
      fxList.splice(i, 1);
      continue;
    }
    if (f.type === 'spark') {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 0.92;
      f.vy *= 0.92;
    }
  }
}

export function drawZonesAndSummons(ctx, zones, summons, elapsed) {
  for (const z of zones) {
    const alpha = Math.min(1, z.life / Math.min(0.6, z.maxLife));
    ctx.save();
    ctx.globalAlpha = 0.25 * alpha;
    ctx.fillStyle = z.color;
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.72 * alpha;
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.radius, elapsed * 1.4, elapsed * 1.4 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const s of summons) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.fillStyle = s.color + '44';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawProjectiles(ctx, projectiles, enemyProjs, elapsed) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);

    if (p.kind === 'getsuga' || p.kind === 'cross') {
      const r = p.radius;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.evo ? 9 : 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-r * 0.42, 0, r, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.stroke();
      ctx.strokeStyle = p.evo ? '#ffffff' : '#e0f2fe';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-r * 0.45, 0, r * 0.94, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
    } else if (p.kind === 'petal') {
      const spin = Math.sin(elapsed * 18 + p.x * 0.05);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.3, Math.max(2.2, p.radius * 0.5 * Math.abs(spin)), 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'quincy_arrow') {
      const len = p.radius * 2.4;
      ctx.strokeStyle = p.color || '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len * 0.6, 0);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(len * 0.9, 0);
      ctx.lineTo(len * 0.25, -5.5);
      ctx.lineTo(len * 0.4, 0);
      ctx.lineTo(len * 0.25, 5.5);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'kyoka_shard') {
      const r = p.radius || 14;
      // Glowing violet reiatsu trail behind the mirror blade
      const tGrad = ctx.createLinearGradient(-r * 3.4, 0, r * 1.4, 0);
      tGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      tGrad.addColorStop(0.65, 'rgba(192, 132, 252, 0.72)');
      tGrad.addColorStop(1, 'rgba(245, 208, 254, 0.98)');
      ctx.strokeStyle = tGrad;
      ctx.lineWidth = r * 0.72;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 3.2, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
      // Razor diamond Kyoka Suigetsu mirror shard
      ctx.fillStyle = '#f5d0fe';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 1.6, 0);
      ctx.lineTo(0, -r * 0.68);
      ctx.lineTo(-r * 1.1, 0);
      ctx.lineTo(0, r * 0.68);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White specular mirror gleam
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(r * 0.25, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'iceOrb') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const ep of enemyProjs) {
    ctx.fillStyle = ep.color;
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, ep.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

const _fxRenderCounts = {};
export function resetFxRenderStats() {
  for (const k of Object.keys(_fxRenderCounts)) delete _fxRenderCounts[k];
}
export function getFxRenderStats() {
  return { ..._fxRenderCounts };
}

export function drawFx(ctx, fxList) {
  for (const f of fxList) {
    const t = 1 - f.life / f.maxLife;
    _fxRenderCounts[f.type] = (_fxRenderCounts[f.type] || 0) + 1;
    ctx.save();
    if (f.type === 'slash') {
      // v2.7.2 Directional Crescent Slash Renderer (reads f.len || f.radius, scales by crit/heavy/boss)
      const len = f.len || f.radius || 34;
      const thick = Math.max(2, (f.thick || (f.crit ? 7.5 : f.heavy ? 6 : 4.2)) * (1 - t * 0.52));
      const sweep = 0.85 + t * 0.35;
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle || 0);
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = f.color || '#ffffff';
      ctx.lineWidth = thick * 1.45;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-len * 0.22, 0, len * 0.58 * sweep, -0.88, 0.88);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.4, thick * 0.65);
      ctx.beginPath();
      ctx.arc(-len * 0.16, 0, len * 0.54 * sweep, -0.72, 0.72);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0, (1 - t) * 0.85);
      ctx.beginPath();
      ctx.moveTo(-len * 0.45, 0);
      ctx.lineTo(len * 0.45, 0);
      ctx.stroke();
    } else if (f.type === 'spark') {
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 1 - t;
      ctx.fillRect(f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    } else if (f.type === 'ring') {
      ctx.strokeStyle = f.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 4 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r + (f.maxR - f.r) * t, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.type === 'cleave') {
      ctx.translate(f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = (1 - t) * 0.36;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, f.r, f.angle - f.arc / 2, f.angle + f.arc / 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = f.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, f.r, f.angle - f.arc / 2, f.angle + f.arc / 2);
      ctx.stroke();
    } else if (f.type === 'beam') {
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = f.color;
      ctx.fillRect(0, -f.width / 2, f.length, f.width);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -f.width * 0.22, f.length, f.width * 0.44);
    } else if (f.type === 'explosion') {
      const r = f.r * (0.45 + t * 0.6);
      ctx.globalAlpha = (1 - t) * 0.48;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.type === 'mirrorShatter') {
      const rad = (f.r || 90) * (0.35 + t * 0.72);
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = f.color || '#e879f9';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(f.x, f.y, rad, 0, Math.PI * 2); ctx.stroke();
      // 6 flying diamond mirror shards
      ctx.fillStyle = '#f5d0fe';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + t * 1.2;
        const sx = f.x + Math.cos(a) * rad * 0.85;
        const sy = f.y + Math.sin(a) * rad * 0.85;
        ctx.save();
        ctx.translate(sx, sy); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(0, -4); ctx.lineTo(-8, 0); ctx.lineTo(0, 4); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (f.type === 'kurohitsugi') {
      const w = f.r * 1.25;
      const h = f.r * 1.75 * Math.min(1, t * 2.6 + 0.35);
      const dx = w * 0.26, dy = w * 0.15;
      const lx = f.x - w * 0.5, by = f.y + h * 0.22, ty = by - h;
      ctx.globalAlpha = Math.max(0, 1 - t * 0.72);
      // Right 3D face
      ctx.fillStyle = 'rgba(10, 3, 22, 0.94)';
      ctx.beginPath(); ctx.moveTo(lx + w, ty); ctx.lineTo(lx + w + dx, ty - dy); ctx.lineTo(lx + w + dx, by - dy); ctx.lineTo(lx + w, by); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2; ctx.stroke();
      // Top 3D face
      ctx.fillStyle = 'rgba(34, 10, 64, 0.92)';
      ctx.beginPath(); ctx.moveTo(lx, ty); ctx.lineTo(lx + dx, ty - dy); ctx.lineTo(lx + w + dx, ty - dy); ctx.lineTo(lx + w, ty); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e879f9'; ctx.stroke();
      // Front face + glowing cross lattice
      ctx.fillStyle = 'rgba(18, 5, 38, 0.95)';
      ctx.fillRect(lx, ty, w, h);
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.6; ctx.strokeRect(lx, ty, w, h);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(f.x, ty + 6); ctx.lineTo(f.x, by - 6); ctx.moveTo(lx + 6, ty + h * 0.5); ctx.lineTo(lx + w - 6, ty + h * 0.5); ctx.stroke();
    } else if (f.type === 'lightning') {
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      f.pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x + (Math.random() - 0.5) * 12, pt.y + (Math.random() - 0.5) * 12);
      });
      ctx.stroke();
    } else if (f.type === 'telegraph') {
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.fillStyle = f.color + '2c';
      ctx.strokeStyle = f.color + 'cc';
      ctx.lineWidth = 1.8;
      ctx.fillRect(0, -16, f.length || 340, 32);
      ctx.strokeRect(0, -16, f.length || 340, 32);
    }
    ctx.restore();
  }
}

export function drawAnimeScreenOverlay(ctx, hero, w, h, elapsed, dashActive, ultTimer, reducedFlash = false) {
  if (reducedFlash || (!dashActive && ultTimer <= 0)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const lineCount = ultTimer > 0 ? 32 : 18;
  const cx = w / 2, cy = h / 2;
  const outerR = Math.hypot(cx, cy);
  const innerR = Math.min(w, h) * (ultTimer > 0 ? 0.38 : 0.44);
  ctx.strokeStyle = ultTimer > 0 ? hero.color + '44' : 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < lineCount; i++) {
    const a = (i / lineCount) * Math.PI * 2;
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawOffscreenPointer(ctx, px, py, tx, ty, w, h, color, label, zoom = 1) {
  const sx = (tx - px) * zoom + w / 2;
  const sy = (ty - py) * zoom + h / 2;
  if (sx >= 24 && sx <= w - 24 && sy >= 24 && sy <= h - 24) return;
  const ang = Math.atan2(ty - py, tx - px);
  const pad = 34;
  const rx = w / 2 - pad, ry = h / 2 - pad;
  const cos = Math.cos(ang), sin = Math.sin(ang);
  const scale = Math.min(Math.abs(rx / (cos || 0.0001)), Math.abs(ry / (sin || 0.0001)));
  const ix = w / 2 + cos * scale, iy = h / 2 + sin * scale;

  ctx.save();
  ctx.translate(ix, iy);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(12, 0); ctx.lineTo(-8, -7); ctx.lineTo(-5, 0); ctx.lineTo(-8, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.font = '800 10px Inter, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(label, ix, iy - 12);
  ctx.restore();
}
