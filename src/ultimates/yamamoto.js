// Yamamoto Genryusai — Bankai: Zanka no Tachi (East + West + South active together -> North)
import { getUltBaseDamage, dealUltDamage, applyUltBurn } from './damage.js';
import { getPrimaryAimAngle, queryCorridor } from './targeting.js';

export const yamamotoUltimate = {
  id: 'yamamoto',
  meta: {
    name: '잔화태도 (残火太刀)',
    ultType: '만해',
    specialty: '열기 응축 · 동서남북 동시 지배 · 망자 군단',
    originLore: '모든 화염을 칼날에 응축시켜 전장의 수분을 말려버리는 총대장의 만해. 동(욱일인)·서(잔일옥의)·남(화화십만억사대장진)·북(천지회진)을 구사한다.',
    gameEffect: '서(초고열 근접 오라+피해 감소 25%) 상시 전개 + 동(전방 600px 소각 참격·열기 균열) + 남(불타는 망자 군단 최대 12기 돌격), 종료 시 북·천지회진 전장 양단.',
    keySkills: ['동 · 욱일인 (집중 소각)', '서 · 잔일옥의 (초고열 갑옷)', '남 · 화화십만억사대장진 (망자 군단)'],
    finisherName: '잔화태도 북 · 천지회진 (天地灰燼)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.heatCracks = [];
    state.undeadLegion = [];
    game.ultEnvEffect = { type: 'heat_haze', heroId: 'yamamoto', intensity: 1.0 };
    // Immediate South legion summon on release
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      state.undeadLegion.push({ x: game.player.x + Math.cos(a) * 95, y: game.player.y + Math.sin(a) * 95, life: 5.0, hitCd: 0 });
    }
    game.sfx?.playSfx?.('ult_yamamoto_heat', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 58);
    const sigId = game.hero.startWeapon;

    // West: Zanjitsu Gokui 260px continuous ultra-heat close aura
    const nearWest = game.grid?.query(game.player.x, game.player.y, 350) || [];
    for (const e of nearWest) {
      if (!e || e.dead || e.hp <= 0) continue;
      applyUltBurn(game, e, 1.6);
      if (Math.floor(game.elapsed * 4) !== Math.floor((game.elapsed - dt) * 4)) {
        dealUltDamage(game, e, baseDmg * 0.55, sigId, '#facc15', game.player.x, game.player.y, 0.15);
      }
    }

    // South: Burning Undead Legion (up to 12 fast warriors marching & incinerating)
    for (let i = state.undeadLegion.length - 1; i >= 0; i--) {
      const u = state.undeadLegion[i];
      u.life -= dt;
      u.hitCd -= dt;
      if (u.life <= 0) { state.undeadLegion.splice(i, 1); continue; }
      const tgt = game.findNearestEnemy?.(u.x, u.y, 520);
      if (tgt) {
        const dx = tgt.x - u.x, dy = tgt.y - u.y, d = Math.hypot(dx, dy) || 1;
        u.x += (dx / d) * 290 * dt;
        u.y += (dy / d) * 290 * dt;
        if (d < 54 && u.hitCd <= 0) {
          u.hitCd = 0.35;
          applyUltBurn(game, tgt, 1.5);
          dealUltDamage(game, tgt, baseDmg * 0.85, sigId, '#ef4444', u.x, u.y, 0.4);
        }
      }
    }

    for (let i = state.heatCracks.length - 1; i >= 0; i--) {
      state.heatCracks[i].life -= dt;
      if (state.heatCracks[i].life <= 0) state.heatCracks.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 64);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    // East: Kyokujitsujin concentrated 600px forward strike + ground crack every pulse
    const ang = getPrimaryAimAngle(game);
    const hits = queryCorridor(game, px, py, ang, 680, 95);
    for (const e of hits) {
      applyUltBurn(game, e, 2.2);
      dealUltDamage(game, e, baseDmg * 1.45, sigId, '#fef08a', px, py, 1.2);
    }
    const impX = hits[0]?.x ?? (px + Math.cos(ang) * 260);
    const impY = hits[0]?.y ?? (py + Math.sin(ang) * 260);
    state.heatCracks.push({ x: impX, y: impY, ang, life: 2.0, maxLife: 2.0 });
    if (state.heatCracks.length > 12) state.heatCracks.shift();
    game.fx.push({ type: 'beam', x: px, y: py, angle: ang, length: 600, width: 42, color: '#fef08a', life: 0.24, maxLife: 0.24 });

    // Maintain South legion up to 12
    const toSpawn = Math.min(4, 16 - state.undeadLegion.length);
    for (let i = 0; i < toSpawn; i++) {
      const a = (game.ultPhase * 1.3 + i * 2.1) % (Math.PI * 2);
      state.undeadLegion.push({ x: px + Math.cos(a) * 90, y: py + Math.sin(a) * 90, life: 4.5, hitCd: 0.1 });
    }
  },

  onHit() {},

  onFinisher(ctx) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);
    const baseDmg = Math.round(190 * game.getAtkMul());
    const len = 760, halfW = 145;
    const hits = queryCorridor(game, px, py, ang, len, halfW);
    for (const e of hits) {
      applyUltBurn(game, e, 2.5);
      dealUltDamage(game, e, Math.round(baseDmg * 1.55 * (e.boss ? 1.45 : 1.0)), 'yamamoto_finisher', '#fef08a', px, py, 1.5, true);
    }
    state.heatCracks.push({ x: px + Math.cos(ang) * 300, y: py + Math.sin(ang) * 300, ang, life: 1.8, maxLife: 1.8 });
    game.sfx?.playSfx?.('ult_yamamoto_heat', { vol: 1.0, maxPoly: 1 });
    return { kind: 'tenchi_kaijin', x: px, y: py, ang, len, halfW, color: '#f97316', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();

    const auraR = 350 + Math.sin(t * 14) * 12;
    const grad = ctx.createRadialGradient(px, py, 24, px, py, auraR);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    grad.addColorStop(0.55, 'rgba(249, 115, 22, 0.24)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(px, py, auraR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(px, py, auraR, 0, Math.PI * 2); ctx.stroke();

    for (const c of state.heatCracks) {
      const a = Math.max(0, c.life / c.maxLife);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.strokeStyle = `rgba(254, 240, 138, ${a})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(-25, -18); ctx.lineTo(35, 14); ctx.lineTo(100, -6); ctx.stroke();
      ctx.restore();
    }

    for (const u of state.undeadLegion) {
      const a = Math.min(1, u.life);
      ctx.save();
      ctx.globalAlpha = a * 0.92;
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(u.x, u.y - 13, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(u.x - 8, u.y - 4, 16, 22);
      ctx.strokeRect(u.x - 8, u.y - 4, 16, 22);
      ctx.restore();
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
