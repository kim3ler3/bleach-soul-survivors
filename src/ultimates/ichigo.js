// Kurosaki Ichigo — Bankai: Tensa Zangetsu (천쇄참월) — Overhauled Spectacle & Power
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCorridor, getLivingEnemies } from './targeting.js';

export const ichigoUltimate = {
  id: 'ichigo',
  meta: {
    name: '천쇄참월 (天鎖斬月)',
    ultType: '만해',
    specialty: '초고속 참격 · 관통 흑적 월아천충',
    originLore: '참월의 모든 힘을 검은 도신에 압축하여 초고속 기동과 고밀도 검은 월아천충을 구사하는 만해. (무월은 별도 초월 각성으로 분리)',
    gameEffect: '공속 +45%·이속 +35%·순보 쿨감 50%, 전방위 초승달 흑적 월아천충(관통 영압 폭발), 다중 고속 일섬 & 잔상, 종료 시 전장을 가르는 거대 흑적 월아천충.',
    keySkills: ['흑적 초승달 월아천충 (관통 영압 폭발)', '다중 고속 일섬 & 검은 영압 오라', '이동 경로 고속 잔상'],
    finisherName: '진 · 거대 흑적 월아천충',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.slashTraces = [];
    state.afterimageTimer = 0;
    state.transcendentMugetsuHook = false;
    const px = game.player.x, py = game.player.y;
    game.fx.push({ type: 'ring', x: px, y: py, r: 24, maxR: 480, color: '#ef4444', life: 0.55, maxLife: 0.55 });
    for (const e of getLivingEnemies(game)) {
      if (Math.hypot(e.x - px, e.y - py) <= 440) {
        dealUltDamage(game, e, getUltBaseDamage(game, 55), 'ichigo_release', '#ef4444', px, py, 2.2);
      }
    }
    game.sfx?.playSfx?.('ult_ichigo_getsuga', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    state.afterimageTimer = (state.afterimageTimer || 0) - dt;
    if (state.afterimageTimer <= 0 && game.isMoving) {
      state.afterimageTimer = 0.06;
      game.fx.push({
        type: 'afterimage', x: game.player.x, y: game.player.y,
        facingX: game.player.facingX, color: '#ef4444', life: 0.30, maxLife: 0.30,
      });
    }
    for (let i = state.slashTraces.length - 1; i >= 0; i--) {
      state.slashTraces[i].life -= dt;
      if (state.slashTraces[i].life <= 0) state.slashTraces.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const aim = getPrimaryAimAngle(game);

    // 1. 5-way sweeping Black-Red Crescent Getsuga Tensho (piercing + reiatsu explosion)
    const offsets = [-0.55, -0.25, 0, 0.25, 0.55, Math.PI * 0.5, Math.PI, -Math.PI * 0.5];
    for (const off of offsets) {
      const a = aim + off;
      game.projectiles.push({
        kind: 'getsuga', weaponId: sigId, evo: true,
        crescent: true, reiatsuBurstOnHit: true,
        x: px + Math.cos(a) * 20, y: py + Math.sin(a) * 20,
        vx: Math.cos(a) * 820, vy: Math.sin(a) * 820,
        angle: a, dmg: baseDmg * 1.18, pierce: 14, radius: 48,
        color: '#ef4444', coreColor: '#111827', life: 1.0, hitSet: new Set(),
      });
    }

    // 2. Multi-target high-speed Shunpo dash-slashes (일섬) across up to 4 enemy clusters
    const near = (game.grid?.query(px, py, 640) || []).filter(e => !e.dead && e.hp > 0);
    const picked = near.slice(0, 8);
    for (const target of picked) {
      const sa = Math.atan2(target.y - py, target.x - px);
      const len = Math.min(420, Math.hypot(target.x - px, target.y - py) + 90);
      state.slashTraces.push({
        x1: px - Math.cos(sa) * 24, y1: py - Math.sin(sa) * 24,
        x2: px + Math.cos(sa) * len, y2: py + Math.sin(sa) * len,
        life: 0.26, maxLife: 0.26,
      });
      const lineHits = queryCorridor(game, px, py, sa, len, 58);
      for (const e of lineHits) {
        dealUltDamage(game, e, baseDmg * 0.95, sigId, '#ef4444', px, py, 0.6);
      }
    }
    if (picked.length > 0) game.sfx?.playSfx?.('foley_slash_01', { vol: 0.55, maxPoly: 2 });
  },

  onHit(ctx, target, dmg, info) {
    const { game } = ctx;
    if (info?.proj?.reiatsuBurstOnHit && target) {
      game.fx.push({ type: 'explosion', x: target.x, y: target.y, r: 72, color: '#ef4444', life: 0.24, maxLife: 0.24 });
    }
  },

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const dirAng = getPrimaryAimAngle(game);
    const baseDmg = Math.round(185 * game.getAtkMul());
    const len = 760, halfW = 140;
    const hits = queryCorridor(game, px, py, dirAng, len, halfW);
    for (const e of hits) {
      const d = Math.round(baseDmg * 1.50 * (e.boss ? 1.45 : 1.0));
      dealUltDamage(game, e, d, 'ichigo_finisher', '#ef4444', px, py, 1.8, true);
      game.fx.push({ type: 'explosion', x: e.x, y: e.y, r: 85, color: '#ef4444', life: 0.34, maxLife: 0.34 });
    }
    game.sfx?.playSfx?.('ult_ichigo_getsuga', { vol: 1.0, maxPoly: 1 });
    return { kind: 'giant_getsuga', x: px, y: py, ang: dirAng, len, halfW, color: '#ef4444', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();
    // Swirling compressed black-red reiatsu aura
    for (let i = 0; i < 6; i++) {
      const a = t * 6.5 + (i * Math.PI * 2) / 6;
      const ox = px + Math.cos(a) * 64, oy = py + Math.sin(a) * 64;
      ctx.strokeStyle = i % 2 === 0 ? '#ef4444' : '#111827';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(ox, oy, 14, a - 1, a + 1); ctx.stroke();
    }
    if (state?.slashTraces?.length) {
      for (const tr of state.slashTraces) {
        const a = Math.max(0, tr.life / tr.maxLife);
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 18 * a;
        ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 6 * a;
        ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
      }
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
