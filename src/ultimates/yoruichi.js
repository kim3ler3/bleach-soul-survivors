// Shihoin Yoruichi — Shunko: Raijin Senkei (Byakuya-Grade Lightning Blitz, Safe Afterimages)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getLivingEnemies } from './targeting.js';

export const yoruichiUltimate = {
  id: 'yoruichi',
  meta: {
    name: '순홍 · 뇌수전형 (瞬閧・雷獣戦形)',
    ultType: '고유 변신',
    specialty: '초고속 체술 · 연쇄 번개 · 잔상 타격',
    originLore: '만해가 공개되지 않은 요루이치의 순홍 극의 형태. 전신에 뇌전을 두르고 고속 정권·연속 발차기·연쇄 번개로 전장을 질주한다.',
    gameEffect: '이동속도·순보 효율 강화, 고속 정권·발차기 체술 타격, 이동 경로 연쇄 번개, 플레이어를 위험 지역으로 이동시키지 않는 6연 안전 잔상 번개 웹, 다중 잔상 천뢰 피니셔.',
    keySkills: ['고속 정권 & 연속 발차기 (번개 충격)', '이동 경로 연쇄 번개 아크', '6연 안전 분리형 고속 공격 잔상'],
    finisherName: '다중 잔상 · 뇌수 천뢰 일섬',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.afterimageStrikes = [];
    state.lightningArcs = [];
    state.martialImpacts = [];
    state.lastTrailX = game.player.x;
    state.lastTrailY = game.player.y;
    game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 24, maxR: 460, color: '#facc15', life: 0.45, maxLife: 0.45 });
    game.sfx?.playSfx?.('ult_yoruichi_thunder', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;

    const moved = Math.hypot(px - state.lastTrailX, py - state.lastTrailY);
    if (moved >= 64) {
      const baseDmg = getUltBaseDamage(game, 52);
      const near = game.grid?.query(px, py, 220).filter(e => !e.dead && e.hp > 0) || [];
      for (const tgt of near.slice(0, 3)) {
        state.lightningArcs.push({ x1: state.lastTrailX, y1: state.lastTrailY, x2: tgt.x, y2: tgt.y, life: 0.28, maxLife: 0.28 });
        dealUltDamage(game, tgt, baseDmg * 0.9, game.hero.startWeapon, '#facc15', px, py, 0.5);
      }
      state.lastTrailX = px;
      state.lastTrailY = py;
    }

    for (let i = state.afterimageStrikes.length - 1; i >= 0; i--) {
      state.afterimageStrikes[i].life -= dt;
      if (state.afterimageStrikes[i].life <= 0) state.afterimageStrikes.splice(i, 1);
    }
    for (let i = state.lightningArcs.length - 1; i >= 0; i--) {
      state.lightningArcs[i].life -= dt;
      if (state.lightningArcs[i].life <= 0) state.lightningArcs.splice(i, 1);
    }
    for (let i = state.martialImpacts.length - 1; i >= 0; i--) {
      state.martialImpacts[i].life -= dt;
      if (state.martialImpacts[i].life <= 0) state.martialImpacts.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 62);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    // 1. Rapid martial punches & kicks on up to 6 nearby enemies
    const near = game.grid?.query(px, py, 290).filter(e => !e.dead && e.hp > 0) || [];
    for (let i = 0; i < Math.min(6, near.length); i++) {
      const t = near[i];
      const ang = Math.atan2(t.y - py, t.x - px);
      state.martialImpacts.push({ x: t.x, y: t.y, ang, isKick: i % 2 === 1, life: 0.24, maxLife: 0.24 });
      dealUltDamage(game, t, baseDmg * 1.18, sigId, '#facc15', px, py, 0.9);
      game.fx.push({ type: 'ring', x: t.x, y: t.y, r: 8, maxR: 76, color: '#a855f7', life: 0.22, maxLife: 0.22 });
    }

    // 2. 6 Safe afterimage lightning blitzes across 560px (player NEVER teleports!)
    const targets = getLivingEnemies(game).filter(e => Math.hypot(e.x - px, e.y - py) <= 660).slice(0, 10);
    let prevX = px, prevY = py;
    for (const t of targets) {
      state.afterimageStrikes.push({ x: t.x, y: t.y, life: 0.34, maxLife: 0.34 });
      state.lightningArcs.push({ x1: prevX, y1: prevY, x2: t.x, y2: t.y, life: 0.28, maxLife: 0.28 });
      dealUltDamage(game, t, baseDmg * 1.25, sigId, '#c084fc', prevX, prevY, 0.6);
      prevX = t.x; prevY = t.y;
    }
    if (targets.length > 0 || near.length > 0) game.sfx?.playSfx?.('ult_yoruichi_thunder', { vol: 0.48, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    const baseDmg = Math.round(185 * game.getAtkMul());
    const targets = getLivingEnemies(game).filter(e => Math.hypot(e.x - px, e.y - py) <= 580).slice(0, 12);
    const pts = [{ x: px, y: py }];
    for (const t of targets) {
      pts.push({ x: t.x, y: t.y });
      state.afterimageStrikes.push({ x: t.x, y: t.y, life: 0.60, maxLife: 0.60 });
      state.martialImpacts.push({ x: t.x, y: t.y, ang: Math.atan2(t.y - py, t.x - px), isKick: true, life: 0.45, maxLife: 0.45 });
      dealUltDamage(game, t, Math.round(baseDmg * 1.50 * (t.boss ? 1.45 : 1.0)), 'yoruichi_finisher', '#facc15', px, py, 1.0, true);
    }
    game.sfx?.playSfx?.('ult_yoruichi_thunder', { vol: 1.0, maxPoly: 1 });
    return { kind: 'chain', pts, color: '#facc15', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();
    // Crackling purple-gold Shunko halo
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, 72 + Math.sin(t * 20) * 6, 0, Math.PI * 2); ctx.stroke();

    for (const arc of state.lightningArcs) {
      const a = Math.max(0, arc.life / arc.maxLife);
      ctx.strokeStyle = `rgba(250, 204, 21, ${a})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const mx = (arc.x1 + arc.x2) * 0.5 + (arc.y2 - arc.y1) * 0.16;
      const my = (arc.y1 + arc.y2) * 0.5 - (arc.x2 - arc.x1) * 0.16;
      ctx.lineTo(mx, my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
    }
    for (const ai of state.afterimageStrikes) {
      const a = Math.max(0, ai.life / ai.maxLife);
      ctx.fillStyle = `rgba(168, 85, 247, ${a * 0.52})`;
      ctx.strokeStyle = `rgba(250, 204, 21, ${a * 0.9})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ai.x, ai.y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const imp of state.martialImpacts) {
      const a = Math.max(0, imp.life / imp.maxLife);
      ctx.save();
      ctx.translate(imp.x, imp.y);
      ctx.rotate(imp.ang);
      ctx.strokeStyle = `rgba(250, 204, 21, ${a})`;
      ctx.lineWidth = imp.isKick ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, (1 - a) * 42 + 14, -0.9, 0.9);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
