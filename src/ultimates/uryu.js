// Ishida Uryu — Quincy: Vollständig · Antithesis (Byakuya-Grade Licht Regen + Wing Lasers + Antithesis)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCorridor, getLivingEnemies } from './targeting.js';

export const uryuUltimate = {
  id: 'uryu',
  meta: {
    name: '완정체 · 안티테제 (完聖体・完全反立)',
    ultType: '퀸시 완전체',
    specialty: '영자 예속(스클라베 라이) · 정밀 관통 사격 · 피해 역전',
    originLore: '주변의 영자를 흡수해 거대한 영자 날개를 펼치고, 정밀 관통 화살과 사상 역전 능력 안티테제를 구사하는 퀸시의 최종 형태.',
    gameEffect: '스클라베 라이(영자 흡수), 10연 정밀 관통 영자 화살, 8기 영자 날개 독립 광선 사격, 안티테제 실피격 피해 역전(중복·무한반사 차단), 거대 응축 영자 화살 피니셔.',
    keySkills: ['스클라베 라이 (주변 영자 흡수)', '8기 영자 날개 독립 정밀 사격', '안티테제 (실피격 피해 역전)'],
    finisherName: '대형 응축 영자 화살 · 완전 관통',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.recordedDmg = 0;
    state.antithesisCd = 0;
    state.wingBeams = [];
    if (Array.isArray(game.gems)) {
      for (const g of game.gems) {
        if (Math.hypot(g.x - game.player.x, g.y - game.player.y) <= 560) g.magnetized = true;
      }
    }
    game.sfx?.playSfx?.('ult_uryu_reishi', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onPlayerDamaged(ctx, actualDmg) {
    const { state } = ctx;
    if (actualDmg <= 0) return;
    state.recordedDmg = Math.min(600, (state.recordedDmg || 0) + actualDmg);
  },

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    state.antithesisCd = Math.max(0, (state.antithesisCd || 0) - dt);
    if (state.recordedDmg > 0 && state.antithesisCd <= 0) {
      const targets = getLivingEnemies(game).filter(e => Math.hypot(e.x - game.player.x, e.y - game.player.y) <= 580).slice(0, 8);
      if (targets.length > 0) {
        const revDmg = Math.round(state.recordedDmg * 6.5 * game.getAtkMul());
        state.recordedDmg = 0;
        state.antithesisCd = 1.0;
        for (const t of targets) {
          dealUltDamage(game, t, revDmg, 'uryu_antithesis', '#e0f2fe', game.player.x, game.player.y, 0.4, true);
          state.wingBeams.push({ sx: game.player.x, sy: game.player.y, tx: t.x, ty: t.y, color: '#e0f2fe', life: 0.28, maxLife: 0.28 });
        }
        game.floatTexts?.push({ x: game.player.x, y: game.player.y - 48, text: '안티테제 역전!', color: '#7dd3fc', life: 0.85, maxLife: 0.85, crit: true });
      }
    }

    for (let i = state.wingBeams.length - 1; i >= 0; i--) {
      state.wingBeams[i].life -= dt;
      if (state.wingBeams[i].life <= 0) state.wingBeams.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 60);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const aim = getPrimaryAimAngle(game);

    // 1. 10-way precision piercing Quincy arrows
    for (let i = 0; i < 14; i++) {
      const a = aim + (i * Math.PI * 2) / 14 + Math.sin(game.ultPhase * 0.7) * 0.08;
      game.projectiles.push({
        kind: 'quincy_arrow', weaponId: sigId, evo: true,
        x: px, y: py, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900,
        angle: a, dmg: baseDmg * 0.92, pierce: 12, radius: 15, color: '#38bdf8', life: 1.0, hitSet: new Set(),
      });
    }

    // 2. 8 Independent Vollständig Wing laser beams targeting priority enemies
    const wingTargets = getLivingEnemies(game).filter(e => Math.hypot(e.x - px, e.y - py) <= 680).slice(0, 12);
    for (const t of wingTargets) {
      state.wingBeams.push({ sx: px, sy: py - 16, tx: t.x, ty: t.y, color: '#60a5fa', life: 0.22, maxLife: 0.22 });
      dealUltDamage(game, t, baseDmg * 0.78, sigId, '#60a5fa', px, py, 0.3);
    }
    game.sfx?.playSfx?.('quincy_arrow', { vol: 0.50, maxPoly: 2 });
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);
    const len = 780, halfW = 95;
    const baseDmg = Math.round(190 * game.getAtkMul());
    const hits = queryCorridor(game, px, py, ang, len, halfW);
    for (const e of hits) {
      dealUltDamage(game, e, Math.round(baseDmg * 1.55 * (e.boss ? 1.45 : 1.0)), 'uryu_finisher', '#60a5fa', px, py, 1.0, true);
    }
    game.sfx?.playSfx?.('ult_uryu_reishi', { vol: 1.0, maxPoly: 1 });
    return { kind: 'giant_quincy_arrow', x: px, y: py, ang, len, halfW, color: '#60a5fa', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();

    // Giant Reishi Wings + Floating Quincy Halo
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.85)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(px + side * 12, py - 10);
      ctx.lineTo(px + side * 95, py - 68 + Math.sin(t * 6) * 4);
      ctx.lineTo(px + side * 78, py + 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    for (const b of state.wingBeams) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = a;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(b.sx, b.sy); ctx.lineTo(b.tx, b.ty); ctx.stroke();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
