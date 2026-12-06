// Kuchiki Rukia — Bankai: Hakka no Togame (Byakuya-Grade Absolute Zero Spectacle)
import { getUltBaseDamage, dealUltDamage, applyUltChill } from './damage.js';

export const rukiaUltimate = {
  id: 'rukia',
  meta: {
    name: '백하벌 (白霞罸)',
    ultType: '만해',
    specialty: '절대영도 오라 · 정적 · 동결 파쇄',
    originLore: '자신의 체온을 절대영도까지 낮추어 발밑에서 퍼지는 순백의 냉기로 닿는 모든 것을 순간 동결·분쇄하는 쿠치키 루키아의 만해.',
    gameEffect: '전장 색채 탈색 및 정적 연출, 루키아 중심 620px 절대영도 영역(강력한 이동 제한·냉기 누적·순간 동결·연쇄 파쇄), 종료 시 순백 빙결 파동 및 안전 해동.',
    keySkills: ['전장 색채 탈색 & 정적 오라', '620px 절대영도 영역', '순간 동결 & 파쇄 연쇄'],
    finisherName: '절대영도 · 순백 빙결 파동',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.auraRadius = 480;
    state.maxAuraRadius = 700;
    game.ultEnvEffect = { type: 'absolute_zero', heroId: 'rukia', intensity: 1.0 };
    game.sfx?.duck?.(0.15, 1.4);
    game.sfx?.playSfx?.('ult_rukia_silence', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    state.auraRadius = Math.min(state.maxAuraRadius, state.auraRadius + dt * 220);
    const near = game.grid?.query(game.player.x, game.player.y, state.auraRadius) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      e.slowTimer = Math.max(e.slowTimer || 0, 0.5);
      e.slowFactor = Math.min(e.slowFactor || 1, e.boss ? 0.62 : 0.25);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 62);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    const near = game.grid?.query(px, py, state.auraRadius) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      const frozeNow = applyUltChill(game, e, 2, 2.2);
      const mult = (e.frozenTimer > 0 || frozeNow) ? 1.55 : 1.05;
      dealUltDamage(game, e, baseDmg * 1.15 * mult, sigId, '#e0f2fe', px, py, 0.15);
    }
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const rad = 640;
    const baseDmg = Math.round(185 * game.getAtkMul());
    const near = game.grid?.query(px, py, rad) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      const wasFrozen = e.frozenTimer > 0;
      applyUltChill(game, e, 3, 2.3);
      const mult = wasFrozen ? 1.70 : 1.30;
      dealUltDamage(game, e, Math.round(baseDmg * mult * (e.boss ? 1.45 : 1.0)), 'rukia_finisher', '#ffffff', px, py, 0.6, true);
    }
    game.sfx?.playSfx?.('ult_toshiro_shatter', { vol: 1.0, maxPoly: 1 });
    return { kind: 'absolute_zero_wave', x: px, y: py, r: rad, color: '#ffffff', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();
    const grad = ctx.createRadialGradient(px, py, 16, px, py, state.auraRadius);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    grad.addColorStop(0.65, 'rgba(224, 242, 254, 0.26)');
    grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(px, py, state.auraRadius, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, state.auraRadius, 0, Math.PI * 2); ctx.stroke();

    // Radiating snowflake mandala centered on Rukia
    for (let i = 0; i < 6; i++) {
      const a = t * 0.4 + (i * Math.PI) / 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * state.auraRadius, py + Math.sin(a) * state.auraRadius);
      ctx.stroke();
    }
    ctx.restore();
  },

  onExpire(ctx) {
    const { game } = ctx;
    game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 40, maxR: 320, color: '#ffffff', life: 0.45, maxLife: 0.45 });
  },
  onDispose() {},
};
