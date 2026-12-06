// Abarai Renji — True Bankai: Soo Zabimaru (Byakuya-Grade 14-Segment Coiling Whip + Hihio Slam)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCorridor, queryCone } from './targeting.js';

export const renjiUltimate = {
  id: 'renji',
  meta: {
    name: '쌍왕사미환 (双王蛇尾丸)',
    ultType: '진정한 만해',
    specialty: '다관절 신축 사미환 · 비비왕 넉백 · 사아철포',
    originLore: '오른팔의 뱀 머리 사왕과 왼팔의 거대한 원숭이 팔 비비왕을 두른 아바라이 렌지의 진정한 만해.',
    gameEffect: '14관절 신축·회전 사미환 채찍 광역 연참(380px) + 비비왕 거대 팔 동시 충격 넉백 + 뱀의 턱 적 포획, 종료 시 사아철포 거대 소각 포격.',
    keySkills: ['14관절 신축 사미환 광역 채찍', '비비왕 거대 팔 넉백 제압', '뱀의 턱 적 포획'],
    finisherName: '사아철포 (蛇牙鉄砲)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.whipProgress = 0;
    state.whipAngle = 0;
    state.monkeySlams = [];
    game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 24, maxR: 420, color: '#dc2626', life: 0.45, maxLife: 0.45 });
    game.sfx?.playSfx?.('ult_renji_zabimaru', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { state } = ctx;
    state.whipProgress = (state.whipProgress || 0) + dt * 5.8;
    for (let i = state.monkeySlams.length - 1; i >= 0; i--) {
      state.monkeySlams[i].life -= dt;
      if (state.monkeySlams[i].life <= 0) state.monkeySlams.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const aim = getPrimaryAimAngle(game);
    state.whipAngle = aim;

    // 1. Wide 380px sweeping multi-segment Zabimaru whip + snake jaw capture
    const whipHits = queryCorridor(game, px, py, aim, 480, 145);
    for (const e of whipHits) {
      dealUltDamage(game, e, baseDmg * 1.25, sigId, '#dc2626', px, py, 0.3);
      if (!e.boss) {
        const d = Math.hypot(e.x - px, e.y - py);
        if (d > 140) { e.x += (px - e.x) * 0.24; e.y += (py - e.y) * 0.24; }
      }
    }

    // 2. Simultaneous Giant Monkey Arm (Hihiō) 320px knockback shockwave
    const slamHits = game.grid?.query(px, py, 420) || [];
    for (const e of slamHits) {
      if (!e || e.dead || e.hp <= 0) continue;
      dealUltDamage(game, e, baseDmg * 1.05, sigId, '#f97316', px, py, e.boss ? 0.2 : 2.8);
    }
    state.monkeySlams.push({ x: px + Math.cos(aim) * 80, y: py + Math.sin(aim) * 80, r: 240, life: 0.28, maxLife: 0.28 });
    game.sfx?.playSfx?.('ult_renji_zabimaru', { vol: 0.55, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);
    const len = 720, halfW = 120;
    const baseDmg = Math.round(190 * game.getAtkMul());
    const hits = queryCorridor(game, px, py, ang, len, halfW);
    for (const e of hits) {
      e.burnTimer = 4.5;
      e.burnDps = Math.max(e.burnDps || 0, 42 * game.getAtkMul());
      dealUltDamage(game, e, Math.round(baseDmg * 1.55 * (e.boss ? 1.45 : 1.0)), 'renji_finisher', '#ef4444', px, py, 1.8, true);
    }
    game.sfx?.playSfx?.('ult_renji_zabimaru', { vol: 1.0, maxPoly: 1 });
    return { kind: 'zaga_teppo', x: px, y: py, ang, len, halfW, color: '#ef4444', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = state.whipProgress || 0;
    ctx.save();

    // 14-segment articulated extending Zabimaru
    const segCount = 14;
    const baseAng = state.whipAngle || 0;
    let curX = px, curY = py;
    const pts = [{ x: curX, y: curY }];
    for (let i = 1; i <= segCount; i++) {
      const wave = Math.sin(t * 2.5 - i * 0.55) * 0.28;
      const segLen = 30;
      const a = baseAng + wave;
      curX += Math.cos(a) * segLen;
      curY += Math.sin(a) * segLen;
      pts.push({ x: curX, y: curY, a });
    }
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillStyle = i === pts.length - 1 ? '#fef08a' : '#e2e8f0';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.2;
      const sz = i === pts.length - 1 ? 18 : 11;
      ctx.beginPath();
      ctx.moveTo(-sz, -sz * 0.6);
      ctx.lineTo(sz * 1.25, 0);
      ctx.lineTo(-sz, sz * 0.6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    for (const ms of state.monkeySlams) {
      const a = Math.max(0, ms.life / ms.maxLife);
      ctx.strokeStyle = `rgba(249, 115, 22, ${a})`;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(ms.x, ms.y, ms.r * (1 - a * 0.35), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
