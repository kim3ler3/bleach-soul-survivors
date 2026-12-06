// Kyoraku Shunsui — Bankai: Katen Kyokotsu: Karamatsu Shinju (Byakuya-Grade 4-Act Theater)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getLivingEnemies } from './targeting.js';

export const ACT_NAMES = [
  '',
  '제1막 · 주저분담 (상처 공유)',
  '제2막 · 참괴의 욕 (검은 반점)',
  '제3막 · 단어연 (검은 수면)',
  '종막 · 사절의 실 (백색 단명사)',
];

export const shunsuiUltimate = {
  id: 'shunsui',
  meta: {
    name: '화천광골 고송심중 (花天狂骨枯松心中)',
    ultType: '만해',
    specialty: '4막 연극 규칙 · 상처 공유 · 수면 침식 · 사절 참수',
    originLore: '전장을 4막의 비극적 연극 무대로 바꾸어, 상처 공유·불치병·검은 심연·단명사 참수로 이어지는 쿄라쿠 슌스이의 만해.',
    gameEffect: 'HUD 4막 진행 표시. 1막(상처 공유 링크+실피해 반사) → 2막(전방위 검은 반점 침식·약화) → 3막(580px 검은 수면 와류·영압 침식) → 종막(백색 실 전 적 연결 참수).',
    keySkills: ['1막: 상처 공유 (실피해 반사)', '2막: 검은 반점 (침식/약화)', '3막: 검은 수면 (속박/영압)', '4막: 백색 실 수렴'],
    finisherName: '종막 · 사절의 실 (白糸 참수)',
  },

  onActivate(ctx) {
    const { game, state } = ctx;
    state.act = 1;
    state.sharedDamagePool = 0;
    game.ultEnvEffect = { type: 'karamatsu_theater', heroId: 'shunsui', act: 1 };
    game.sfx?.playSfx?.('ult_shunsui_koto', { vol: 0.95, maxPoly: 1 });
  },

  onTransform() {},

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const dur = Math.max(1, game.ultMaxTimer || 10.5);
    const progress = Math.min(0.999, Math.max(0, (dur - game.ultTimer) / dur));
    const newAct = Math.min(4, Math.floor(progress * 4) + 1);

    if (newAct !== state.act) {
      state.act = newAct;
      if (game.ultEnvEffect) game.ultEnvEffect.act = newAct;
      game.sfx?.playSfx?.('ult_shunsui_koto', { vol: 0.85, maxPoly: 1 });
      game.floatTexts?.push({
        x: game.player.x, y: game.player.y - 54,
        text: ACT_NAMES[newAct], color: '#fb7185', life: 1.15, maxLife: 1.15, crit: true,
      });
    }

    // Act 3: 580px dark abyssal water vortex pulls enemies slightly inward & slows them
    if (state.act === 3) {
      const near = game.grid?.query(game.player.x, game.player.y, 580) || [];
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        e.slowTimer = Math.max(e.slowTimer || 0, 0.5);
        e.slowFactor = Math.min(e.slowFactor || 1, e.boss ? 0.68 : 0.36);
      }
    }

    for (const e of getLivingEnemies(game)) {
      if ((e._ultSpotStacks || 0) > 0) {
        const dot = e._ultSpotStacks * 24 * game.getAtkMul() * dt;
        e.hp -= dot;
        if (e.hp <= 0 && !e.dead) {
          dealUltDamage(game, e, 1, 'dot', '#fb7185', game.player.x, game.player.y, 0);
        }
      }
    }
  },

  onPlayerDamaged(ctx, actualDmg) {
    const { game, state } = ctx;
    if (state.act !== 1 || actualDmg <= 0) return;
    const reflected = Math.min(550 * game.getAtkMul(), actualDmg * 5.0);
    const near = game.grid?.query(game.player.x, game.player.y, 520) || [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      dealUltDamage(game, e, reflected, 'shunsui_act1', '#fb7185', game.player.x, game.player.y, 0.2);
    }
  },

  onAttack(ctx) {
    const { game, state } = ctx;
    const baseDmg = getUltBaseDamage(game, 60);
    const sigId = game.hero.startWeapon;
    const px = game.player.x, py = game.player.y;
    const near = game.grid?.query(px, py, 680) || [];

    if (state.act === 1) {
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        e.markTimer = Math.max(e.markTimer || 0, 2.8);
        dealUltDamage(game, e, baseDmg * 1.25, sigId, '#fb7185', px, py, 0.15);
      }
    } else if (state.act === 2) {
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        e._ultSpotStacks = Math.min(6, (e._ultSpotStacks || 0) + 2);
        e.weakenFactor = 0.68;
        e.markTimer = Math.max(e.markTimer || 0, 2.8);
        dealUltDamage(game, e, baseDmg * 1.12, sigId, '#be123c', px, py, 0.15);
      }
    } else if (state.act === 3) {
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        e.markTimer = Math.max(e.markTimer || 0, 2.8);
        dealUltDamage(game, e, baseDmg * 1.28, sigId, '#4c1d95', px, py, 0.1);
      }
    } else {
      for (const e of near) {
        if (!e || e.dead || e.hp <= 0) continue;
        e._ultThreads = true;
        const exec = !e.boss && (e.hp / e.maxHp) < 0.50;
        dealUltDamage(game, e, exec ? e.hp + 10 : baseDmg * 1.45, sigId, '#ffffff', px, py, 0.2, true);
      }
    }
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const baseDmg = Math.round(195 * game.getAtkMul());
    const near = game.grid?.query(px, py, 640) || [];
    const pts = [];
    for (const e of near) {
      if (!e || e.dead || e.hp <= 0) continue;
      pts.push({ x: e.x, y: e.y });
      const d = Math.round(baseDmg * (e.boss ? 1.60 : 1.50));
      dealUltDamage(game, e, d, 'shunsui_finisher', '#ffffff', px, py, 0.3, true);
      e._ultThreads = false;
    }
    game.sfx?.playSfx?.('ult_shunsui_koto', { vol: 1.0, maxPoly: 1 });
    return { kind: 'shunsui_threads', x: px, y: py, pts: pts.slice(0, 32), color: '#ffffff', t: 0 };
  },

  drawWorld(ctx, rctx) {
    const { game, state } = rctx;
    if (!state) return;
    const px = game.player.x, py = game.player.y;
    const t = game.elapsed || 0;
    ctx.save();

    if (state.act >= 3) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
      ctx.beginPath(); ctx.ellipse(px, py + 12, 580, 340, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(px, py + 12, 200 + (t * 60) % 360, (200 + (t * 60) % 360) * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
    }

    for (const e of getLivingEnemies(game)) {
      if (state.act === 1) {
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.38)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(e.x, e.y); ctx.stroke();
      }
      if (e._ultSpotStacks > 0) {
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < Math.min(3, e._ultSpotStacks); k++) {
          ctx.beginPath(); ctx.arc(e.x + (k - 1) * 8, e.y - 6 + k * 4, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      if (state.act === 4 && e._ultThreads) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(e.x, e.y); ctx.stroke();
      }
    }
    ctx.restore();
  },

  drawOverlay(ctx, rctx) {
    const { state, w, h } = rctx;
    if (!state) return;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 9, 11, 0.52)';
    ctx.fillRect(0, 0, 32, h);
    ctx.fillRect(w - 32, 0, 32, h);

    const boxW = 300, bx = (w - boxW) / 2, by = h * 0.16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.8;
    ctx.fillRect(bx, by, boxW, 40);
    ctx.strokeRect(bx, by, boxW, 40);
    ctx.fillStyle = '#fda4af';
    ctx.font = '800 13px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ACT_NAMES[state.act] || '', w / 2, by + 18);
    for (let i = 1; i <= 4; i++) {
      ctx.fillStyle = i <= state.act ? '#fb7185' : 'rgba(255,255,255,0.2)';
      ctx.fillRect(bx + 18 + (i - 1) * 68, by + 26, 60, 6);
    }
    ctx.restore();
  },

  onExpire() {},
  onDispose() {},
};
