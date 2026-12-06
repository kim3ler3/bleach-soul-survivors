// Zaraki Kenpachi — Unofficial Bankai Demon Release (NO invented official Bankai name)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCone, getLivingEnemies } from './targeting.js';

export const kenpachiUltimate = {
  id: 'kenpachi',
  meta: {
    name: '고유 만해 (해방 형태)',
    ultType: '만해',
    specialty: '거대 대검 근접 참격 · 지면 균열 · 광폭화',
    originLore: '만해의 진명이 공개되지 않은 자라키 켄파치의 순수 해방 형태. 붉은 피부와 귀신의 모습으로 거대한 칼을 휘둘러 지면째 적을 양단한다.',
    gameEffect: '피해 감소 +35%, 적 밀집도·연속 처치에 따른 광폭화, 360° 지면 붕괴 충격파 + 거대 대검 광역 참격과 지면 균열·강력 넉백·경직, 종료 시 대지 양단 내려베기.',
    keySkills: ['광역 근접 참격 & 지면 균열', '적 밀집도·연속 처치 광폭화', '고경직 & 강력 넉백 (보스 경직 저항)'],
    finisherName: '대지 양단 내려베기',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.groundCracks = [];
    state.berserkStacks = 0;
    state.cleaveArcs = [];
    const px = game.player.x, py = game.player.y;
    game.fx.push({ type: 'ring', x: px, y: py, r: 24, maxR: 460, color: '#dc2626', life: 0.5, maxLife: 0.5 });
    for (const e of getLivingEnemies(game)) {
      if (Math.hypot(e.x - px, e.y - py) <= 400) {
        dealUltDamage(game, e, getUltBaseDamage(game, 55), 'kenpachi_release', '#f59e0b', px, py, e.boss ? 0.2 : 2.8);
      }
    }
    game.sfx?.playSfx?.('ult_kenpachi_slam', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { state } = ctx;
    for (let i = state.groundCracks.length - 1; i >= 0; i--) {
      state.groundCracks[i].life -= dt;
      if (state.groundCracks[i].life <= 0) state.groundCracks.splice(i, 1);
    }
    for (let i = state.cleaveArcs.length - 1; i >= 0; i--) {
      state.cleaveArcs[i].life -= dt;
      if (state.cleaveArcs[i].life <= 0) state.cleaveArcs.splice(i, 1);
    }
  },

  onEnemyKill(ctx) {
    ctx.state.berserkStacks = Math.min(25, (ctx.state.berserkStacks || 0) + 1);
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const aim = getPrimaryAimAngle(game);

    const nearDensity = (game.grid?.query(px, py, 340) || []).length;
    const berserkMul = 1 + Math.min(0.75, nearDensity * 0.025 + (state.berserkStacks || 0) * 0.025);

    // 1. Massive frontal giant cleaver swing (360px reach, 200-deg arc)
    const cleaveR = 440;
    const halfArc = 1.75;
    const hits = queryCone(game, px, py, aim, cleaveR, halfArc);
    for (const e of hits) {
      if (!e.boss) {
        e.slowTimer = Math.max(e.slowTimer || 0, 0.55);
        e.slowFactor = Math.min(e.slowFactor || 1, 0.30);
      }
      const killed = dealUltDamage(game, e, baseDmg * 1.42 * berserkMul, sigId, '#f59e0b', px, py, e.boss ? 0.15 : 2.8);
      if (killed) game.player.hp = Math.min(game.player.maxHp, game.player.hp + 2);
    }

    // 2. Surrounding 320px earth-shattering reiatsu tremor
    const ringHits = game.grid?.query(px, py, 440) || [];
    for (const e of ringHits) {
      if (!e || e.dead || e.hp <= 0) continue;
      dealUltDamage(game, e, baseDmg * 0.95 * berserkMul, sigId, '#dc2626', px, py, e.boss ? 0.1 : 1.6);
    }

    state.cleaveArcs.push({ x: px, y: py, ang: aim, r: cleaveR, arc: halfArc * 2, life: 0.25, maxLife: 0.25 });
    state.groundCracks.push({
      x: px + Math.cos(aim) * 170, y: py + Math.sin(aim) * 170,
      ang: aim, len: 260, life: 1.8, maxLife: 1.8,
    });
    if (state.groundCracks.length > 14) state.groundCracks.shift();
    game.sfx?.playSfx?.('foley_heavy_01', { vol: 0.65, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    const dirAng = getPrimaryAimAngle(game);
    const baseDmg = Math.round(190 * game.getAtkMul());
    const hits = queryCone(game, px, py, dirAng, 480, 1.45);
    for (const e of hits) {
      const d = Math.round(baseDmg * (e.boss ? 1.80 : 1.60));
      dealUltDamage(game, e, d, 'kenpachi_finisher', '#f59e0b', px, py, e.boss ? 0.15 : 2.5, true);
    }
    state.groundCracks.push({ x: px + Math.cos(dirAng) * 240, y: py + Math.sin(dirAng) * 240, ang: dirAng, len: 420, life: 1.8, maxLife: 1.8 });
    game.sfx?.playSfx?.('ult_kenpachi_slam', { vol: 1.0, maxPoly: 1 });
    return { kind: 'kenpachi_slam', x: px, y: py, ang: dirAng, r: 480, color: '#f59e0b', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();
    // Towering crimson-gold demon reiatsu aura
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px, py, 95 + Math.sin(t * 16) * 10, 0, Math.PI * 2); ctx.stroke();

    for (const c of state.groundCracks) {
      const a = Math.max(0, c.life / c.maxLife);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.strokeStyle = `rgba(245, 158, 11, ${a * 0.95})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-c.len * 0.4, 0);
      ctx.lineTo(-c.len * 0.1, -24);
      ctx.lineTo(c.len * 0.2, 18);
      ctx.lineTo(c.len * 0.5, 0);
      ctx.stroke();
      ctx.restore();
    }
    for (const arc of state.cleaveArcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.strokeStyle = `rgba(250, 204, 21, ${a})`;
      ctx.lineWidth = 24 * a;
      ctx.beginPath();
      ctx.arc(arc.x, arc.y, arc.r * 0.85, arc.ang - arc.arc * 0.5, arc.ang + arc.arc * 0.5);
      ctx.stroke();
      ctx.strokeStyle = `rgba(220, 38, 38, ${a})`;
      ctx.lineWidth = 8 * a;
      ctx.beginPath();
      ctx.arc(arc.x, arc.y, arc.r * 0.95, arc.ang - arc.arc * 0.5, arc.ang + arc.arc * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
