// 6 Distinct Battle Biomes with cached procedural tile patterns, landmarks, and lightweight particles
const tileCache = new Map();

function hash2(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function getBiomePattern(ctx, stageId) {
  if (tileCache.has(stageId)) return tileCache.get(stageId);

  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const g = off.getContext('2d');

  if (stageId === 'karakura') {
    g.fillStyle = '#0c1019';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    g.strokeRect(0.5, 0.5, size - 1, size - 1);
    g.fillStyle = 'rgba(251, 191, 36, 0.08)';
    g.fillRect(126, 20, 4, 28);
    g.fillRect(126, 76, 4, 28);
  } else if (stageId === 'hueco') {
    g.fillStyle = '#151824';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(226, 232, 240, 0.07)';
    g.lineWidth = 2;
    for (let y = 16; y < size; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(64, y - 8, 192, y + 8, size, y);
      g.stroke();
    }
  } else if (stageId === 'seireitei') {
    g.fillStyle = '#140e18';
    g.fillRect(0, 0, size, size);
    for (let row = 0; row < 8; row++) {
      const offX = (row % 2) * 32;
      for (let col = -1; col <= 4; col++) {
        g.strokeStyle = 'rgba(244, 114, 182, 0.09)';
        g.strokeRect(col * 64 + offX + 0.5, row * 32 + 0.5, 63, 31);
      }
    }
  } else if (stageId === 'lasNoches') {
    g.fillStyle = '#0d1419';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(16, 185, 129, 0.09)';
    g.strokeRect(0.5, 0.5, 127, 127);
    g.strokeRect(128.5, 128.5, 127, 127);
    g.fillStyle = 'rgba(255, 255, 255, 0.025)';
    g.fillRect(0, 0, 128, 128);
    g.fillRect(128, 128, 128, 128);
  } else if (stageId === 'muken') {
    g.fillStyle = '#08060e';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(168, 85, 247, 0.1)';
    g.beginPath();
    g.arc(128, 128, 96, 0, Math.PI * 2);
    g.stroke();
  } else {
    // Soul Palace golden marble tiles
    g.fillStyle = '#141218';
    g.fillRect(0, 0, size, size);
    g.strokeStyle = 'rgba(251, 191, 36, 0.11)';
    g.lineWidth = 1.2;
    g.strokeRect(4, 4, 248, 248);
    g.beginPath();
    g.moveTo(0, 128); g.lineTo(128, 0); g.lineTo(256, 128); g.lineTo(128, 256); g.closePath();
    g.stroke();
  }

  const pat = ctx.createPattern(off, 'repeat');
  tileCache.set(stageId, pat);
  return pat;
}

export function drawBiomeFloor(ctx, stageId, camX, camY, w, h) {
  ctx.fillStyle = getBiomePattern(ctx, stageId);
  ctx.fillRect(camX, camY, w, h);

  const cell = 380;
  const minCx = Math.floor(camX / cell) - 1;
  const maxCx = Math.floor((camX + w) / cell) + 1;
  const minCy = Math.floor(camY / cell) - 1;
  const maxCy = Math.floor((camY + h) / cell) + 1;

  for (let cx = minCx; cx <= maxCx; cx++) {
    for (let cy = minCy; cy <= maxCy; cy++) {
      if (hash2(cx, cy) < 0.5) continue;
      const px = cx * cell + hash2(cx + 31, cy) * (cell - 80) + 40;
      const py = cy * cell + hash2(cx, cy + 57) * (cell - 80) + 40;

      if (stageId === 'karakura') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.beginPath(); ctx.arc(px, py, 64, 0, Math.PI * 2); ctx.fill();
      } else if (stageId === 'hueco' || stageId === 'lasNoches') {
        ctx.fillStyle = stageId === 'lasNoches' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(241, 245, 249, 0.14)';
        ctx.fillRect(px - 8, py - 24, 16, 28);
      } else if (stageId === 'muken') {
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px, py, 24, 0, Math.PI * 2); ctx.stroke();
      } else if (stageId === 'soulPalace') {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px - 16, py - 16, 32, 32);
      } else {
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
}

export function drawAmbientAtmosphere(ctx, stageId, w, h, elapsed, quality = 'high') {
  if (quality === 'low') return;
  ctx.save();
  const count = quality === 'med' ? 12 : 20;
  const col = stageId === 'seireitei' ? 'rgba(244, 114, 182, 0.35)'
    : stageId === 'hueco' ? 'rgba(226, 232, 240, 0.22)'
    : stageId === 'lasNoches' ? 'rgba(16, 185, 129, 0.28)'
    : stageId === 'muken' ? 'rgba(168, 85, 247, 0.28)'
    : stageId === 'soulPalace' ? 'rgba(251, 191, 36, 0.30)'
    : 'rgba(56, 189, 248, 0.24)';
  ctx.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const seed = i * 97.3;
    const x = (((seed * 19 + elapsed * -28) % w) + w) % w;
    const y = (((seed * 31 + elapsed * 32) % h) + h) % h;
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.restore();
}
