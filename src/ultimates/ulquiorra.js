// Ulquiorra Cifer — Resurrección: Segunda Etapa (Byakuya-Grade Cero Oscuras + Lanza Bombardment)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { findDensestCluster, getPrimaryAimAngle, queryCorridor } from './targeting.js';

export const ulquiorraUltimate = {
  id: 'ulquiorra',
  meta: {
    name: '세군다 에타파 (이계층 해방)',
    ultType: '레스렉시온',
    specialty: '흑허섬 직선 광선 · 원거리 영압창 폭격 · 란사 델 렐람파고',
    originLore: '아란칼 중 유일하게 도달한 이계층 해방. 검은 영압의 비가 내리는 가운데 흑허섬과 파괴적인 영압창 란사 델 렐람파고를 투척한다.',
    gameEffect: '검은 영압의 비 & 초속 재생 3배, 680px 흑허섬 직선 광선과 다중 영압창 폭격 동시 발동 + 잔류 영압 영역, 종료 시 란사 델 렐람파고 투척 대폭발.',
    keySkills: ['흑허섬 (680px 고밀도 직선 광선)', '다중 영압창 폭격 & 잔류 영압 영역', '초속 재생 3배'],
    finisherName: '란사 델 렐람파고 (雷霆の槍)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.spears = [];
    state.scorchZones = [];
    state.beams = [];
    game.ultEnvEffect = { type: 'black_rain', heroId: 'ulquiorra', intensity: 1.0 };
    game.sfx?.playSfx?.('ult_ulquiorra_lanza', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 7 * dt);

    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;

    for (let i = state.spears.length - 1; i >= 0; i--) {
      const sp = state.spears[i];
      sp.t += dt / sp.dur;
      if (sp.t >= 1) {
        const rad = 195;
        const near = game.grid?.query(sp.tx, sp.ty, rad + 20) || [];
        for (const e of near) {
          if (!e || e.dead || e.hp <= 0) continue;
          if (Math.hypot(e.x - sp.tx, e.y - sp.ty) <= rad + (e.radius || 16)) {
            dealUltDamage(game, e, baseDmg * 1.48, sigId, '#10b981', sp.tx, sp.ty, 1.2);
          }
        }
        game.fx.push({ type: 'ring', x: sp.tx, y: sp.ty, r: 22, maxR: rad, color: '#10b981', life: 0.4, maxLife: 0.4 });
        if (state.scorchZones.length < 8) {
          state.scorchZones.push({ x: sp.tx, y: sp.ty, r: 145, life: 2.5, maxLife: 2.5, tick: 0 });
        }
        state.spears.splice(i, 1);
      }
    }

    for (let i = state.scorchZones.length - 1; i >= 0; i--) {
      const z = state.scorchZones[i];
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.40;
        const near = game.grid?.query(z.x, z.y, z.r) || [];
        for (const e of near) {
          if (!e || e.dead || e.hp <= 0) continue;
          dealUltDamage(game, e, baseDmg * 0.60, sigId, '#34d399', z.x, z.y, 0.1);
        }
      }
      if (z.life <= 0) state.scorchZones.splice(i, 1);
    }

    for (let i = state.beams.length - 1; i >= 0; i--) {
      state.beams[i].life -= dt;
      if (state.beams[i].life <= 0) state.beams.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 62);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);

    // 1. Cero Oscuras 680px beam every pulse
    const hits = queryCorridor(game, px, py, ang, 720, 88);
    for (const e of hits) {
      dealUltDamage(game, e, baseDmg * 1.18, sigId, '#10b981', px, py, 0.8);
    }
    state.beams.push({ x: px, y: py, ang, len: 680, life: 0.28, maxLife: 0.28 });

    // 2. Simultaneous 2 Lanza spears thrown at distant clusters
    for (let k = 0; k < 3; k++) {
      const cluster = findDensestCluster(game, 600, 150);
      const a = ang + (k === 0 ? 0.35 : -0.35);
      const tx = (k === 0 && cluster) ? cluster.x : px + Math.cos(a) * 300;
      const ty = (k === 0 && cluster) ? cluster.y : py + Math.sin(a) * 300;
      state.spears.push({ sx: px, sy: py, tx, ty, t: 0, dur: 0.24 });
    }
    game.sfx?.playSfx?.('cero_fire', { vol: 0.60, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const cluster = findDensestCluster(game, 620, 160);
    const ang = getPrimaryAimAngle(game);
    const tx = cluster ? cluster.x : px + Math.cos(ang) * 260;
    const ty = cluster ? cluster.y : py + Math.sin(ang) * 260;
    const rad = 380;
    const baseDmg = Math.round(190 * game.getAtkMul());
    const near = game.grid?.query(tx, ty, rad + 20) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      if (Math.hypot(e.x - tx, e.y - ty) <= rad + (e.radius || 16)) {
        dealUltDamage(game, e, Math.round(baseDmg * 1.58 * (e.boss ? 1.45 : 1.0)), 'ulquiorra_finisher', '#10b981', tx, ty, 1.8, true);
      }
    }
    game.sfx?.playSfx?.('ult_ulquiorra_lanza', { vol: 1.0, maxPoly: 1 });
    return { kind: 'lanza', sx: px, sy: py, tx, ty, r: rad, color: '#10b981', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { state } = rctx;
    if (!state) return;
    ctx.save();
    for (const z of state.scorchZones) {
      const a = Math.min(1, z.life / z.maxLife);
      ctx.fillStyle = `rgba(16, 185, 129, ${0.15 * a})`;
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.60 * a})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const b of state.beams) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.ang);
      ctx.fillStyle = `rgba(6, 78, 59, ${0.88 * a})`;
      ctx.fillRect(0, -30, b.len, 60);
      ctx.fillStyle = `rgba(16, 185, 129, ${0.95 * a})`;
      ctx.fillRect(0, -12, b.len, 24);
      ctx.restore();
    }
    for (const sp of state.spears) {
      const x = sp.sx + (sp.tx - sp.sx) * sp.t;
      const y = sp.sy + (sp.ty - sp.sy) * sp.t;
      const ang = Math.atan2(sp.ty - sp.sy, sp.tx - sp.sx);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
