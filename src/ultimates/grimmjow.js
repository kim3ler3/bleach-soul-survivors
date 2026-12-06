// Grimmjow Jaegerjaquez — Resurrección: Pantera (Byakuya-Grade Predatory Claw Frenzy & Desgarron)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCone, queryCorridor } from './targeting.js';

export const grimmjowUltimate = {
  id: 'grimmjow',
  meta: {
    name: '판테라 (표왕 해방)',
    ultType: '레스렉시온',
    specialty: '야수 발톱 연격 · 교차 발톱 · 데스가론',
    originLore: '야수의 포효와 함께 표왕 판테라를 해방해 초고속 발톱 연격과 거대한 푸른 영압 발톱 데스가론으로 적을 찢어버리는 제6 에스파다.',
    gameEffect: '공격·이동속도 강화, 전방위 야수 발톱 연격 & 교차 X자 발톱 참격, 연속 처치 야수 본능 중첩(최대 15스택 상한), 종료 시 양손 거대 데스가론 다중 참격.',
    keySkills: ['전방위 발톱 연격 & 교차 X자 발톱', '야수 본능 (처치 시 공속/피해 중첩, 상한 적용)', '고속 근접 돌진'],
    finisherName: '데스가론 (豹王の爪 · 10연 발톱참)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.instinctStacks = 0;
    state.instinctTimer = 0;
    state.clawMarks = [];
    game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 24, maxR: 460, color: '#3b82f6', life: 0.45, maxLife: 0.45 });
    game.sfx?.playSfx?.('ult_grimmjow_roar', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onEnemyKill(ctx) {
    const { state } = ctx;
    state.instinctStacks = Math.min(15, (state.instinctStacks || 0) + 1);
    state.instinctTimer = 3.5;
  },

  onUpdate(ctx, dt) {
    const { state } = ctx;
    if (state.instinctTimer > 0) {
      state.instinctTimer -= dt;
      if (state.instinctTimer <= 0) state.instinctStacks = 0;
    }
    for (let i = state.clawMarks.length - 1; i >= 0; i--) {
      state.clawMarks[i].life -= dt;
      if (state.clawMarks[i].life <= 0) state.clawMarks.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const aim = getPrimaryAimAngle(game);
    const instinctMul = 1 + Math.min(0.65, (state.instinctStacks || 0) * 0.043);

    // 1. Wide 300px predatory claw frenzy around Grimmjow
    const nearHits = game.grid?.query(px, py, 400) || [];
    for (const e of nearHits) {
      if (!e || e.dead || e.hp <= 0) continue;
      dealUltDamage(game, e, baseDmg * 1.15 * instinctMul, sigId, '#3b82f6', px, py, 1.0);
    }

    // 2. 3 Cross-Claw X-slash corridors slicing forward & diagonally
    for (const off of [-0.85, -0.35, 0, 0.35, 0.85]) {
      const a = aim + off;
      const cx = px + Math.cos(a) * 150, cy = py + Math.sin(a) * 150;
      state.clawMarks.push({ x: cx, y: cy, ang: a, r: 145, life: 0.30, maxLife: 0.30 });
      const corrHits = queryCorridor(game, px, py, a, 380, 82);
      for (const e of corrHits) {
        dealUltDamage(game, e, baseDmg * 0.85 * instinctMul, sigId, '#06b6d4', px, py, 0.8);
      }
    }
    game.sfx?.playSfx?.('foley_slash_03', { vol: 0.55, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);
    const len = 620, halfW = 175;
    const baseDmg = Math.round(190 * game.getAtkMul());
    const hits = queryCorridor(game, px, py, ang, len, halfW);
    for (const e of hits) {
      dealUltDamage(game, e, Math.round(baseDmg * 1.55 * (e.boss ? 1.45 : 1.0)), 'grimmjow_finisher', '#3b82f6', px, py, 1.8, true);
    }
    game.sfx?.playSfx?.('ult_grimmjow_roar', { vol: 1.0, maxPoly: 1 });
    return { kind: 'desgarron', x: px, y: py, ang, len, halfW, color: '#3b82f6', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    ctx.save();
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, py, 82, 0, Math.PI * 2); ctx.stroke();

    for (const cm of state.clawMarks) {
      const a = Math.max(0, cm.life / cm.maxLife);
      ctx.save();
      ctx.translate(cm.x, cm.y);
      ctx.rotate(cm.ang);
      ctx.strokeStyle = `rgba(59, 130, 246, ${a})`;
      ctx.lineWidth = 6;
      for (const dy of [-28, 0, 28]) {
        ctx.beginPath(); ctx.moveTo(-85, dy - 18); ctx.lineTo(85, dy + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-85, dy + 18); ctx.lineTo(85, dy - 18); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
