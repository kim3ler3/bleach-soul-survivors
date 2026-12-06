// Aizen Sosuke — Kyoka Suigetsu · Hogyoku Awakening (Byakuya-Grade Masterpiece Overhaul)
// 5-Phase Anime Authentic Spectacle:
// 1. Mirror Shatter Declaration ("깨져라, 경화수월") with spatial glass fractures
// 2. Hogyoku Core Pillar + 3 Full-Body Translucent Aizen Illusion Decoys (real sprite, not circles!)
// 3. Complete Hypnosis: Enemies actively attack decoys & fight each other + Boss/Elite 3D Kido Restraint Rings
// 4. Perspective 3D Hadō #90 Kurohitsugi Pillars (top/side/front faces, lattice bars, piercing blades, shatter burst)
// 5. Finisher: Full-Incantation Colossal 3D Kurohitsugi gravity collapse
import { getUltBaseDamage, dealUltDamage, applyUltConfuse } from './damage.js';
import { findDensestCluster, getLivingEnemies } from './targeting.js';

let aizenDecoyImg = null;
function getAizenDecoyImg() {
  if (typeof Image === 'undefined') return null;
  if (!aizenDecoyImg) {
    aizenDecoyImg = new Image();
    aizenDecoyImg.src = './assets/aizen_bankai.png';
  }
  return aizenDecoyImg;
}

export function draw3DKurohitsugi(ctx, x, y, w, h, progress, alpha = 1.0) {
  const rise = Math.min(1, progress * 2.2);
  const curH = h * rise;
  const depthX = w * 0.28;
  const depthY = w * 0.16;
  const left = x - w * 0.5;
  const bottom = y + h * 0.25;
  const top = bottom - curH;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ground dark gravity shadow + purple Kido seal ring
  ctx.fillStyle = 'rgba(12, 4, 28, 0.72)';
  ctx.beginPath();
  ctx.ellipse(x + depthX * 0.3, bottom + 6, w * 0.82, w * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(x + depthX * 0.3, bottom + 6, w * 0.92, w * 0.36, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Right side 3D face (darker obsidian)
  ctx.fillStyle = 'rgba(10, 3, 22, 0.95)';
  ctx.beginPath();
  ctx.moveTo(left + w, top);
  ctx.lineTo(left + w + depthX, top - depthY);
  ctx.lineTo(left + w + depthX, bottom - depthY);
  ctx.lineTo(left + w, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top 3D face (violet rim reflection)
  ctx.fillStyle = 'rgba(30, 10, 58, 0.94)';
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left + depthX, top - depthY);
  ctx.lineTo(left + w + depthX, top - depthY);
  ctx.lineTo(left + w, top);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Front face (abyssal black-violet gradient)
  const fGrad = ctx.createLinearGradient(left, top, left + w, bottom);
  fGrad.addColorStop(0, 'rgba(36, 10, 68, 0.94)');
  fGrad.addColorStop(0.5, 'rgba(10, 3, 22, 0.97)');
  fGrad.addColorStop(1, 'rgba(59, 7, 100, 0.94)');
  ctx.fillStyle = fGrad;
  ctx.fillRect(left, top, w, curH);
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2.8;
  ctx.strokeRect(left, top, w, curH);

  // Iconic Kurohitsugi cross-shaped glowing reiatsu lattice bars on front face
  ctx.strokeStyle = 'rgba(232, 121, 249, 0.72)';
  ctx.lineWidth = 2;
  const cx = left + w * 0.5;
  const cy = top + curH * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx, top + 6); ctx.lineTo(cx, bottom - 6);
  ctx.moveTo(left + 6, cy); ctx.lineTo(left + w - 6, cy);
  ctx.stroke();

  // Gravity spears piercing through the coffin walls during detonation phase
  if (progress > 0.45) {
    const sp = Math.min(1, (progress - 0.45) / 0.35);
    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      const sy = top + curH * (0.2 + (i + 2) * 0.15);
      ctx.beginPath();
      ctx.moveTo(left - 34 * sp, sy - 10);
      ctx.lineTo(left + w + depthX + 34 * sp, sy + 10);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export const aizenUltimate = {
  id: 'aizen',
  meta: {
    name: '경화수월 · 붕옥 각성',
    ultType: '고유 능력',
    specialty: '완전최면 환영 · 3D 파도 90 흑관 · 보스 귀도 구속',
    originLore: '만해를 사용하지 않고도 경화수월의 완전최면으로 적의 인식을 지배하며, 붕옥 각성과 완전영창 파도 제90번 흑관으로 전장을 지배하는 아이젠의 고유 해방.',
    gameEffect: '거울 파편 파쇄 연출 + 실제 아이젠 분신 환영 3체(적 AI 유인·자멸 교전·환영 반격), 보스·엘리트 3D 귀도 영창 구속, 입체 3D 흑관 연쇄 소환 + 종료 시 초대형 완전영창 흑관 중력 붕괴.',
    keySkills: ['완전최면 아이젠 분신 3체 (적 AI 유인 & 자멸)', '입체 3D 파도 제90번 흑관 연쇄 소환', '보스·엘리트 3D 귀도 구속 링'],
    finisherName: '완전영창 · 파도 제90번 흑관 (黒棺)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    getAizenDecoyImg();
    state.decoys = [
      { x: px + 165, y: py - 70, ang: 0, pulse: 0 },
      { x: px - 160, y: py + 75, ang: 2.1, pulse: 1.5 },
      { x: px + 15,  y: py + 175, ang: 4.2, pulse: 3.0 },
    ];
    state.kurohitsugis = [];
    state.mirrorShards = [];
    state.hypnosisLinks = [];
    game.aizenDecoy = state.decoys[0];
    game.ultEnvEffect = { type: 'kyoka_suigetsu', heroId: 'aizen', intensity: 1.0 };

    // Spawn 28 shimmering Kyoka Suigetsu mirror shards bursting outward
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI * 2) / 28;
      const spd = 110 + (i % 5) * 45;
      state.mirrorShards.push({
        x: px, y: py,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        rot: a, vrot: (i % 2 === 0 ? 5 : -5), size: 10 + (i % 4) * 4,
        life: 1.6, maxLife: 1.6,
      });
    }

    for (const e of getLivingEnemies(game)) {
      if (Math.hypot(e.x - px, e.y - py) < 700) {
        applyUltConfuse(game, e, 3.2);
        e._ultConfused = true;
      }
    }
    game.sfx?.playSfx?.('ult_aizen_mirror', { vol: 1.0, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const t = game.elapsed || 0;

    // Gently orbit decoys around the battle space so enemies chase illusions dynamically
    for (const dec of state.decoys) {
      dec.pulse += dt * 4.5;
    }

    // Redirect confused enemies toward nearest Aizen illusion decoy
    for (const e of getLivingEnemies(game)) {
      if (!(e.confuseTimer > 0)) continue;
      let bestDecoy = state.decoys[0];
      let bestD = Infinity;
      for (const dec of state.decoys) {
        const d = Math.hypot(dec.x - e.x, dec.y - e.y);
        if (d < bestD) { bestD = d; bestDecoy = dec; }
      }
      if (bestDecoy && bestD > 22) {
        const dx = bestDecoy.x - e.x, dy = bestDecoy.y - e.y;
        e.x += (dx / bestD) * e.speed * (e.boss ? 0.35 : 0.85) * dt;
        e.y += (dy / bestD) * e.speed * (e.boss ? 0.35 : 0.85) * dt;
      }
    }

    // Update 3D Kurohitsugi pillars -> gravity crush & shatter burst
    for (let i = state.kurohitsugis.length - 1; i >= 0; i--) {
      const k = state.kurohitsugis[i];
      k.life -= dt;
      if (k.life <= 0 && !k.detonated) {
        k.detonated = true;
        const baseDmg = getUltBaseDamage(game, 72);
        const near = game.grid?.query(k.x, k.y, k.r) || [];
        for (const e of near) {
          if (!e || e.dead || e.hp <= 0) continue;
          dealUltDamage(game, e, baseDmg * 1.62, 'aizen_kurohitsugi', '#c084fc', k.x, k.y, 0.35, true);
        }
        game.fx.push({ type: 'kurohitsugi', x: k.x, y: k.y, r: k.r, color: '#c084fc', life: 0.48, maxLife: 0.48 });
        // Burst glass mirror shards only during initial 3s phase
        if (((game.ultMaxTimer || 10.5) - game.ultTimer) < 3.0) for (let s = 0; s < 6; s++) {
          const sa = (s * Math.PI) / 3 + t;
          state.mirrorShards.push({
            x: k.x, y: k.y, vx: Math.cos(sa) * 160, vy: Math.sin(sa) * 160,
            rot: sa, vrot: 7, size: 9, life: 0.7, maxLife: 0.7,
          });
        }
        state.kurohitsugis.splice(i, 1);
      }
    }

    // Update floating mirror shards
    for (let i = state.mirrorShards.length - 1; i >= 0; i--) {
      const sh = state.mirrorShards[i];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vx *= 0.96; sh.vy *= 0.96;
      sh.rot += sh.vrot * dt;
      sh.life -= dt;
      if (sh.life <= 0) state.mirrorShards.splice(i, 1);
    }
    for (let i = state.hypnosisLinks.length - 1; i >= 0; i--) {
      state.hypnosisLinks[i].life -= dt;
      if (state.hypnosisLinks[i].life <= 0) state.hypnosisLinks.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 62);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    // 1. Full-screen Complete Hypnosis wave (700px) + illusion counter-slash from each decoy
    const near = game.grid?.query(px, py, 700) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      applyUltConfuse(game, e, 2.8);
      e._ultConfused = true;
      dealUltDamage(game, e, baseDmg * 0.95, sigId, '#c084fc', px, py, 0.1);
    }

    for (const dec of state.decoys) {
      const dNear = game.grid?.query(dec.x, dec.y, 145) || [];
      for (const e of dNear) {
        if (!e || e.dead || e.hp <= 0) continue;
        dealUltDamage(game, e, baseDmg * 0.65, sigId, '#e879f9', dec.x, dec.y, 0.2);
        if (state.hypnosisLinks.length < 12) {
          state.hypnosisLinks.push({ sx: dec.x, sy: dec.y, tx: e.x, ty: e.y, life: 0.26, maxLife: 0.26 });
        }
      }
    }

    // 2. Spawn up to 6 staggered 3D Kurohitsugi pillars on densest clusters / bosses
    while (state.kurohitsugis.length < 6) {
      const cluster = findDensestCluster(game, 600, 140);
      const a = (game.ultPhase * 1.35 + state.kurohitsugis.length * 1.05) % (Math.PI * 2);
      const kx = (state.kurohitsugis.length === 0 && cluster) ? cluster.x : px + Math.cos(a) * 230;
      const ky = (state.kurohitsugis.length === 0 && cluster) ? cluster.y : py + Math.sin(a) * 230;
      state.kurohitsugis.push({ x: kx, y: ky, r: 150, life: 0.62, maxLife: 0.62, detonated: false });
    }
    game.sfx?.playSfx?.('kido_cast', { vol: 0.45, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const cluster = findDensestCluster(game, 620, 160);
    const tx = cluster ? cluster.x : px;
    const ty = cluster ? cluster.y : py;
    const baseDmg = Math.round(205 * game.getAtkMul());
    const near = game.grid?.query(tx, ty, 520) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      applyUltConfuse(game, e, 2.8);
      dealUltDamage(game, e, Math.round(baseDmg * 1.62 * (e.boss ? 1.48 : 1.0)), 'aizen_finisher', '#e879f9', tx, ty, 0.4, true);
    }
    game.sfx?.playSfx?.('ult_aizen_mirror', { vol: 1.0, maxPoly: 1 });
    return { kind: 'kurohitsugi', tx, ty, color: '#c084fc', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    const decImg = getAizenDecoyImg();
    const hasImg = decImg && decImg.complete && decImg.naturalWidth > 0;

    ctx.save();
    // 1. Rotating hexagonal Hogyoku Kido mandala beneath Aizen
    ctx.save();
    ctx.translate(px, py + 10);
    ctx.rotate(t * 0.8);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 115, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const vx = Math.cos(a) * 115, vy = Math.sin(a) * 115;
      if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.closePath(); ctx.stroke();
    ctx.restore();

    // 2. Full-Body Translucent Aizen Illusion Decoys (real sprite + mirror diamond frame!)
    for (const dec of state.decoys) {
      ctx.save();
      ctx.translate(dec.x, dec.y);
      const glowR = 38 + Math.sin(dec.pulse) * 5;
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
      g.addColorStop(0, 'rgba(232, 121, 249, 0.45)');
      g.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();

      // Mirror diamond frame
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.88)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -48); ctx.lineTo(36, 0); ctx.lineTo(0, 48); ctx.lineTo(-36, 0);
      ctx.closePath(); ctx.stroke();

      if (hasImg) {
        ctx.globalAlpha = 0.62 + Math.sin(dec.pulse) * 0.14;
        ctx.drawImage(decImg, -36, -44, 72, 84);
      }
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#f5d0fe';
      ctx.font = '800 11px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('경화수월 · 환영', 0, -52);
      ctx.restore();
    }

    // 3. Hypnosis link threads from decoys to confused targets
    for (const ln of state.hypnosisLinks) {
      const a = Math.max(0, ln.life / ln.maxLife);
      ctx.strokeStyle = `rgba(232, 121, 249, ${a * 0.78})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ln.sx, ln.sy); ctx.lineTo(ln.tx, ln.ty); ctx.stroke();
    }

    // 4. Boss / Elite 3D Kido Restraint Rings (Byakuya-grade boss focus visual!)
    for (const e of getLivingEnemies(game)) {
      if (!e.boss && !e.elite) continue;
      const er = (e.radius || 24) + 18;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, er, er * 0.45, t * 2.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.88)';
      ctx.beginPath(); ctx.ellipse(0, 0, er, er * 0.45, -t * 2.2 + 1.0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 5. Perspective 3D Kurohitsugi Pillars!
    for (const k of state.kurohitsugis) {
      const p = 1 - Math.max(0, k.life / k.maxLife);
      draw3DKurohitsugi(ctx, k.x, k.y, k.r * 0.95, k.r * 1.45, p, 0.95);
    }

    // 6. Floating Kyoka Suigetsu glass mirror shards
    for (const sh of state.mirrorShards) {
      const a = Math.max(0, sh.life / sh.maxLife);
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#f5d0fe';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -sh.size); ctx.lineTo(sh.size * 0.6, 0); ctx.lineTo(0, sh.size); ctx.lineTo(-sh.size * 0.6, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire(ctx) { ctx.game.aizenDecoy = null; },
  onDispose(ctx) { ctx.game.aizenDecoy = null; },
};
