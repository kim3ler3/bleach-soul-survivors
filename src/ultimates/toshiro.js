// Hitsugaya Toshiro — Bankai: Daiguren Hyorinmaru (Byakuya-Grade Spectacle & Power)
import { getUltBaseDamage, dealUltDamage, applyUltChill } from './damage.js';
import { findDensestCluster, getPrimaryAimAngle, getLivingEnemies, queryCorridor } from './targeting.js';

export const toshiroUltimate = {
  id: 'toshiro',
  meta: {
    name: '대홍련빙륜환 (大紅蓮氷輪丸)',
    ultType: '만해',
    specialty: '빙결 지형 · 거대 얼음 용 · 빙천백화장 · 성인 각성',
    originLore: '하늘의 수분을 지배해 거대한 얼음 용과 눈보라를 일으키고, 빙결 지형과 빙천백화장으로 적을 얼음 기둥에 가두며, 빙화 소멸 시 완성된 성인 형태로 각성하는 만해.',
    gameEffect: '전 화면 확장형 빙결 지형 + 곡선 궤도 다중 거대 얼음 용 + 빙천백화장(적 위 얼음꽃→얼음 기둥) + 후반 성인 토시로 각성 + 종료 시 사계빙결 거대 균열 파쇄.',
    keySkills: ['확장형 빙결 지형 (냉기 중첩→완전 빙결)', '다중 거대 얼음 용 곡선 돌진', '빙천백화장 (적 위 얼음꽃 성장)', '완성된 대홍련빙륜환 (성인 각성)'],
    finisherName: '사계빙결 · 거대 균열 파쇄',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.domainRadius = 480;
    state.maxDomainRadius = 720;
    state.iceDragons = [];
    state.icePillars = [];
    state.iceTrails = [];
    state.adultForm = false;
    state.dragonCd = 0.2;
    state.snowCd = 0.25;
    game.ultEnvEffect = { type: 'blizzard', heroId: 'toshiro', intensity: 1.0 };

    // Spawn 2 dramatic spiraling Ice Dragons immediately on activation
    this._spawnIceDragon(ctx, true, 0);
    this._spawnIceDragon(ctx, true, Math.PI);
    game.sfx?.playSfx?.('ult_toshiro_dragon', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  _spawnIceDragon(ctx, spiralInit = false, angleOffset = 0) {
    const { game, state } = ctx;
    const px = game.player.x, py = game.player.y;
    const cluster = findDensestCluster(game, 620, 160);
    const tx = cluster ? cluster.x : px + Math.cos(game.ultPhase * 1.4 + angleOffset) * 320;
    const ty = cluster ? cluster.y : py + Math.sin(game.ultPhase * 1.4 + angleOffset) * 320;
    const midAng = Math.atan2(ty - py, tx - px) + (state.iceDragons.length % 2 === 0 ? 0.72 : -0.72);
    const dist = Math.max(220, Math.hypot(tx - px, ty - py));
    state.iceDragons.push({
      sx: px, sy: py,
      cx: px + Math.cos(midAng) * dist * 0.55,
      cy: py + Math.sin(midAng) * dist * 0.55,
      tx: tx + Math.cos(Math.atan2(ty - py, tx - px)) * 110,
      ty: ty + Math.sin(Math.atan2(ty - py, tx - px)) * 110,
      t: 0,
      dur: spiralInit ? 1.35 : 1.45,
      spiralInit,
      angleOffset,
      hitSet: new Set(),
      trailTimer: 0,
      segments: Array.from({ length: 12 }, () => ({ x: px, y: py })),
    });
  },

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const dur = Math.max(1, game.ultMaxTimer || 10.5);
    const elapsed = dur - game.ultTimer;
    const progress = Math.min(1, Math.max(0, elapsed / dur));

    // Core System 4: Adult Toshiro at 48% elapsed
    if (progress >= 0.48 && !state.adultForm) {
      state.adultForm = true;
      state.maxDomainRadius = 720;
      game.ultHeroFormOverride = 'toshiro_adult_bankai';
      game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 24, maxR: 580, color: '#e0f2fe', life: 0.5, maxLife: 0.5 });
      game.floatTexts?.push({
        x: game.player.x, y: game.player.y - 54,
        text: '완성된 대홍련빙륜환!', color: '#7dd3fc', life: 1.15, maxLife: 1.15, crit: true,
      });
      game.sfx?.playSfx?.('ult_toshiro_shatter', { vol: 0.9, maxPoly: 1 });
    }

    state.domainRadius = Math.min(state.maxDomainRadius, state.domainRadius + dt * 180);

    // Core System 2: Summon 2 Ice Dragons periodically for massive battlefield presence
    state.dragonCd -= dt;
    if (state.dragonCd <= 0) {
      state.dragonCd = state.adultForm ? 1.15 : 1.45;
      this._spawnIceDragon(ctx, false, 0);
      if (state.adultForm) this._spawnIceDragon(ctx, false, Math.PI * 0.8);
      game.sfx?.playSfx?.('ult_toshiro_dragon', { vol: 0.72, maxPoly: 1 });
    }

    const baseDmg = getUltBaseDamage(game, 62);
    const sigId = game.hero.startWeapon;

    for (let i = state.iceDragons.length - 1; i >= 0; i--) {
      const d = state.iceDragons[i];
      d.t += dt / d.dur;
      const u = Math.min(1, d.t);
      let hx, hy;
      if (d.spiralInit) {
        const ang = u * Math.PI * 3.4 + (d.angleOffset || 0);
        const rad = 50 + u * 210;
        hx = game.player.x + Math.cos(ang) * rad;
        hy = game.player.y + Math.sin(ang) * rad;
      } else {
        const inv = 1 - u;
        hx = inv * inv * d.sx + 2 * inv * u * d.cx + u * u * d.tx;
        hy = inv * inv * d.sy + 2 * inv * u * d.cy + u * u * d.ty;
      }

      d.segments[0] = { x: hx, y: hy };
      for (let s = d.segments.length - 1; s >= 1; s--) {
        const prev = d.segments[s - 1];
        const cur = d.segments[s];
        cur.x += (prev.x - cur.x) * Math.min(1, dt * 22);
        cur.y += (prev.y - cur.y) * Math.min(1, dt * 22);
      }

      d.trailTimer -= dt;
      if (d.trailTimer <= 0 && state.iceTrails.length < 48) {
        d.trailTimer = 0.11;
        state.iceTrails.push({ x: hx, y: hy, r: 78, life: 3.2, maxLife: 3.2 });
      }

      const near = game.grid?.query(hx, hy, 105) || [];
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0 || d.hitSet.has(e)) continue;
        d.hitSet.add(e);
        const wasFrozen = e.frozenTimer > 0;
        applyUltChill(game, e, 2, 2.2);
        const mult = wasFrozen ? 1.90 : 1.35;
        dealUltDamage(game, e, baseDmg * mult * (state.adultForm ? 1.25 : 1.0), sigId, '#38bdf8', hx, hy, 1.1);
        if (wasFrozen) game.sfx?.playSfx?.('ult_toshiro_shatter', { vol: 0.55, maxPoly: 2 });
      }

      if (d.t >= 1) state.iceDragons.splice(i, 1);
    }

    // Core System 3: Hyoten Hyakkaso — snow grows ice flowers ON up to 14 enemies -> ice pillars
    state.snowCd -= dt;
    if (state.snowCd <= 0) {
      state.snowCd = 0.34;
      const near = game.grid?.query(game.player.x, game.player.y, state.domainRadius) || [];
      let grownCount = 0;
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        if (!e.iceFlower) {
          e.iceFlower = { progress: 0.50, petals: 6 };
          grownCount++;
        } else {
          e.iceFlower.progress = Math.min(1, e.iceFlower.progress + 0.50);
          e.iceFlower.petals = Math.min(8, e.iceFlower.petals + 2);
          if (e.iceFlower.progress >= 1 && state.icePillars.length < 28) {
            applyUltChill(game, e, 3, 2.4);
            dealUltDamage(game, e, baseDmg * 1.28, sigId, '#bae6fd', e.x, e.y, 0.2);
            state.icePillars.push({ x: e.x, y: e.y, r: (e.radius || 18) + 16, life: 1.5, maxLife: 1.5 });
            e.iceFlower = null;
          }
        }
        if (grownCount >= 22) break;
      }
      if (grownCount > 0) game.sfx?.playSfx?.('ult_toshiro_icegrow', { vol: 0.45, maxPoly: 2 });
    }

    for (let i = state.iceTrails.length - 1; i >= 0; i--) {
      state.iceTrails[i].life -= dt;
      if (state.iceTrails[i].life <= 0) state.iceTrails.splice(i, 1);
    }
    for (let i = state.icePillars.length - 1; i >= 0; i--) {
      state.icePillars[i].life -= dt;
      if (state.icePillars[i].life <= 0) state.icePillars.splice(i, 1);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 58);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;

    const near = game.grid?.query(px, py, state.domainRadius) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      applyUltChill(game, e, 1, 2.0);
      const bonus = e.frozenTimer > 0 ? 1.55 : 1.0;
      dealUltDamage(game, e, baseDmg * 1.05 * bonus * (state.adultForm ? 1.30 : 1.0), sigId, '#67e8f9', px, py, 0.2);
    }

    if (state.adultForm) {
      const aim = getPrimaryAimAngle(game);
      const hits = queryCorridor(game, px, py, aim, 480, 120);
      for (const e of hits) {
        applyUltChill(game, e, 2, 2.2);
        dealUltDamage(game, e, baseDmg * 1.1, sigId, '#e0f2fe', px, py, 0.9);
      }
      game.fx.push({ type: 'cleave', x: px, y: py, angle: aim, arc: 1.6, r: 280, color: '#bae6fd', life: 0.24, maxLife: 0.24 });
    }
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const ang = getPrimaryAimAngle(game);
    const baseDmg = Math.round(185 * game.getAtkMul());
    const len = 660, halfW = 200;
    const hits = queryCorridor(game, px, py, ang, len, halfW);
    for (const e of hits) {
      const wasFrozen = e.frozenTimer > 0 || e.chillStacks > 0;
      applyUltChill(game, e, 3, 2.4);
      const mult = wasFrozen ? 1.80 : 1.35;
      dealUltDamage(game, e, Math.round(baseDmg * mult * (e.boss ? 1.45 : 1.0)), 'toshiro_finisher', '#e0f2fe', px, py, 0.9, true);
      e.iceFlower = null;
    }
    game.sfx?.playSfx?.('ult_toshiro_shatter', { vol: 1.0, maxPoly: 1 });
    return { kind: 'shikai_hyoketsu', x: px, y: py, ang, len, halfW, color: '#7dd3fc', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;

    ctx.save();
    // Expanding frozen ground domain with radial ice crystal spokes
    const domGrad = ctx.createRadialGradient(px, py, 30, px, py, state.domainRadius);
    domGrad.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
    domGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.16)');
    domGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = domGrad;
    ctx.beginPath(); ctx.arc(px, py, state.domainRadius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, state.domainRadius, 0, Math.PI * 2); ctx.stroke();

    for (const tr of state.iceTrails) {
      const a = Math.max(0, tr.life / tr.maxLife);
      ctx.fillStyle = `rgba(125, 211, 252, ${0.26 * a})`;
      ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const e of getLivingEnemies(game)) {
      if (!e.iceFlower) continue;
      const p = e.iceFlower.progress;
      const r = (e.radius || 18) * (0.85 + p * 0.85);
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1.8;
      for (let k = 0; k < e.iceFlower.petals; k++) {
        const ka = (k * Math.PI * 2) / e.iceFlower.petals + t * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ka - 0.18) * r * 0.6, Math.sin(ka - 0.18) * r * 0.6);
        ctx.lineTo(Math.cos(ka) * r, Math.sin(ka) * r);
        ctx.lineTo(Math.cos(ka + 0.18) * r * 0.6, Math.sin(ka + 0.18) * r * 0.6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    for (const pil of state.icePillars) {
      const a = Math.min(1, pil.life / pil.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.88;
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pil.x - pil.r * 0.75, pil.y + 10);
      ctx.lineTo(pil.x - pil.r * 0.35, pil.y - pil.r * 2.4);
      ctx.lineTo(pil.x + pil.r * 0.35, pil.y - pil.r * 2.4);
      ctx.lineTo(pil.x + pil.r * 0.75, pil.y + 10);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    const wingScale = state.adultForm ? 1.55 : 1.15;
    ctx.strokeStyle = '#e0f2fe';
    ctx.fillStyle = state.adultForm ? 'rgba(186, 230, 253, 0.45)' : 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(px + side * 12, py - 6);
      ctx.lineTo(px + side * 74 * wingScale, py - 50 * wingScale + Math.sin(t * 7) * 5);
      ctx.lineTo(px + side * 52 * wingScale, py + 16 * wingScale);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    for (const d of state.iceDragons) {
      const segs = d.segments;
      for (let s = segs.length - 1; s >= 0; s--) {
        const seg = segs[s];
        const frac = 1 - s / segs.length;
        const rad = 12 + frac * 22;
        ctx.fillStyle = s === 0 ? '#e0f2fe' : `rgba(56, 189, 248, ${0.50 + frac * 0.45})`;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s === 0 ? 2.8 : 1.6;
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, rad, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      if (segs.length >= 2) {
        const h0 = segs[0], h1 = segs[1];
        const ha = Math.atan2(h0.y - h1.y, h0.x - h1.x);
        ctx.save();
        ctx.translate(h0.x, h0.y);
        ctx.rotate(ha);
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(40, 0);
        ctx.lineTo(-12, -26);
        ctx.lineTo(-28, -32);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-28, 32);
        ctx.lineTo(-12, 26);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0284c7';
        ctx.beginPath(); ctx.arc(10, -7, 4, 0, Math.PI * 2); ctx.arc(10, 7, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  },

  onExpire(ctx) { ctx.game.ultHeroFormOverride = null; },
  onDispose(ctx) { ctx.game.ultHeroFormOverride = null; },
};
