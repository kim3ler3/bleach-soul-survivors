// Urahara Kisuke — Bankai: Kannonbiraki Benihime Aratame (Byakuya-Grade Giant Benihime & Multi-Seam Lattice)
import { getUltBaseDamage, dealUltDamage, applyDefShred } from './damage.js';
import { findDensestCluster, getPrimaryAimAngle, queryCorridor } from './targeting.js';

let benihimeImg = null;
function getBenihimeImg() {
  if (typeof Image === 'undefined') return null;
  if (!benihimeImg) {
    benihimeImg = new Image();
    benihimeImg.src = './assets/urahara_benihime_giant.png';
  }
  return benihimeImg;
}

export const uraharaUltimate = {
  id: 'urahara',
  meta: {
    name: '관음개홍희개 (観音開紅姫改メ)',
    ultType: '만해',
    specialty: '거대 홍희 소환 · 공간 절개 · 재구성 · 자기 봉합',
    originLore: '거대한 여성형 홍희를 소환해 닿은 모든 것을 절개하고 재구성·봉합하는 우라하라 키스케의 만해.',
    gameEffect: '260px 거대 홍희가 우라하라와 연동 이동하며 전 화면 12개 공간 절개선 격자(지속 피해+방어 약화 35% 재구성), 자기 봉합(회복/보호막), 다중 공간 통로 관통, 다중 봉합선 동시 절개 피니셔.',
    keySkills: ['거대 홍희 소환 & 연동', '다중 공간 절개선 격자 (방어 약화)', '자기 봉합 (체력 회복/보호막)'],
    finisherName: '홍희 · 다중 공간 봉합 절개',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.seams = [];
    state.benihimeX = game.player.x - (game.player.facingX || 1) * 52;
    state.benihimeY = game.player.y - 72;
    game.player.shield = Math.max(game.player.shield || 0, Math.round(game.player.maxHp * 0.50));
    getBenihimeImg();
    game.sfx?.playSfx?.('ult_urahara_stitch', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const targetX = game.player.x - (game.player.facingX || 1) * 52;
    const targetY = game.player.y - 72;
    state.benihimeX += (targetX - state.benihimeX) * Math.min(1, dt * 6.5);
    state.benihimeY += (targetY - state.benihimeY) * Math.min(1, dt * 6.5);

    for (let i = state.seams.length - 1; i >= 0; i--) {
      state.seams[i].life -= dt;
      if (state.seams[i].life <= 0) state.seams.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 60);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 6);
    if ((game.player.shield || 0) < game.player.maxHp * 0.25) {
      game.player.shield = Math.min(game.player.maxHp, (game.player.shield || 0) + Math.round(game.player.maxHp * 0.10));
    }

    // Spawn 2 spatial stitch seams per pulse up to 12 across dense clusters
    for (let k = 0; k < 2; k++) {
      if (state.seams.length >= 16) state.seams.shift();
      const cluster = findDensestCluster(game, 540, 140);
      const a = (game.ultPhase * 1.1 + k * Math.PI) % (Math.PI * 2);
      const sx = (k === 0 && cluster) ? cluster.x : px + Math.cos(a) * 200;
      const sy = (k === 0 && cluster) ? cluster.y : py + Math.sin(a) * 200;
      state.seams.push({ x: sx, y: sy, ang: (game.ultPhase * 0.9 + k * 0.8) % Math.PI, len: 220, life: 2.8, maxLife: 2.8 });
    }

    // Damage & Restructure along all active seams + 3 spatial corridors
    const hitOnce = new Set();
    for (const s of state.seams) {
      const near = game.grid?.query(s.x, s.y, 175) || [];
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0 || hitOnce.has(e)) continue;
        hitOnce.add(e);
        applyDefShred(e, 0.35, 3.5);
        e._ultShred = true;
        dealUltDamage(game, e, baseDmg * 1.05, sigId, '#fb7185', s.x, s.y, 0.15);
      }
    }

    const aim = getPrimaryAimAngle(game);
    for (const off of [-1.2, -0.5, 0, 0.5, 1.2, Math.PI]) {
      const corrHits = queryCorridor(game, px, py, aim + off, 480, 72);
      for (const e of corrHits) {
        applyDefShred(e, 0.35, 3.5);
        e._ultShred = true;
        dealUltDamage(game, e, baseDmg * 0.65, sigId, '#22c55e', px, py, 0.2);
      }
    }
    game.sfx?.playSfx?.('ult_urahara_stitch', { vol: 0.42, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    const baseDmg = Math.round(190 * game.getAtkMul());
    game.player.shield = Math.min(game.player.maxHp, (game.player.shield || 0) + Math.round(game.player.maxHp * 0.30));

    const near = game.grid?.query(px, py, 600) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      applyDefShred(e, 0.40, 4.0);
      dealUltDamage(game, e, Math.round(baseDmg * 1.50 * (e.boss ? 1.45 : 1.0)), 'urahara_finisher', '#fb7185', px, py, 0.8, true);
    }
    const pts = state.seams.map(s => ({ x: s.x, y: s.y, ang: s.ang, len: s.len }));
    game.sfx?.playSfx?.('ult_urahara_stitch', { vol: 1.0, maxPoly: 1 });
    return { kind: 'benihime_seams', x: px, y: py, pts, r: 580, color: '#fb7185', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    ctx.save();

    const img = getBenihimeImg();
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.90;
      const sz = 250; // Towering colossal Benihime!
      ctx.translate(state.benihimeX, state.benihimeY);
      if ((game.player.facingX || 1) < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }

    for (const s of state.seams) {
      const a = Math.min(1, s.life / s.maxLife);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.strokeStyle = `rgba(251, 113, 133, ${a})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-s.len / 2, 0); ctx.lineTo(s.len / 2, 0); ctx.stroke();
      ctx.strokeStyle = `rgba(253, 224, 71, ${a * 0.95})`;
      ctx.lineWidth = 2.4;
      for (let x = -s.len / 2 + 16; x < s.len / 2; x += 22) {
        ctx.beginPath(); ctx.moveTo(x - 7, -11); ctx.lineTo(x + 7, 11); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
