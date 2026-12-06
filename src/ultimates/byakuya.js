// Kuchiki Byakuya — Bankai: Senbonzakura Kageyoshi (BENCHMARK REFERENCE)
import { getUltBaseDamage, dealUltDamage } from './damage.js';
import { getPrimaryAimAngle, queryCorridor } from './targeting.js';

export const byakuyaUltimate = {
  id: 'byakuya',
  meta: {
    name: '천본앵경엄 (千本櫻景嚴)',
    ultType: '만해',
    specialty: '전방위 꽃잎 군집 · 집중 피니셔',
    originLore: '참백도를 지면에 떨어뜨려 양쪽에서 수천 개의 거대한 칼날을 솟아오르게 한 뒤, 수억 개의 벚꽃 칼날로 분해하여 적을 포위·절단하는 기술.',
    gameEffect: '초반 4초 화면 전체 벚꽃 폭풍(출혈·감속) → 이후 360도 유도 벚꽃 칼날 군집 및 호위 칼날 → 종료 시 종경·백제검 집중 참격.',
    keySkills: ['참백도 지면 흡수 & 거대 검 소환', '전방위 벚꽃 폭풍 (출혈/감속)', '360° 유도 꽃잎 군집'],
    finisherName: '종경 · 백제검 (終景・白帝剣)',
  },

  onActivate(ctx) {
    ctx.state.stormPhaseDone = false;
    ctx.game.sfx?.playSfx?.('katana_sink_water', { vol: 0.9, maxPoly: 1 });
  },

  onTransform(ctx) {
    ctx.game.sfx?.playSfx?.('giant_blade_rise', { vol: 0.95, maxPoly: 1 });
  },

  onUpdate(ctx, dt) {
    const { game, state } = ctx;
    const elapsed = (game.ultMaxTimer || 10.5) - game.ultTimer;
    if (elapsed >= 4.0 && !state.stormPhaseDone) {
      state.stormPhaseDone = true;
    }
  },

  onAttack(ctx) {
    const { game } = ctx;
    const baseDmg = getUltBaseDamage(game, 56);
    const sigId = game.hero.startWeapon;
    const ultElapsed = (game.ultMaxTimer || 10.5) - game.ultTimer;

    if (ultElapsed < 4.0) {
      const screenR = Math.max(680, (Math.max(game.width || 1280, game.height || 720) * 0.68) / Math.max(0.55, game.zoom || 1.0));
      for (let ei = game.enemies.length - 1; ei >= 0; ei--) {
        const e = game.enemies[ei];
        if (!e || e.dead || e.hp <= 0) continue;
        if (Math.hypot(e.x - game.player.x, e.y - game.player.y) <= screenR) {
          e.slowTimer = Math.max(e.slowTimer || 0, 1.3);
          e.slowFactor = Math.min(e.slowFactor || 1, 0.58);
          e.bleedTimer = Math.max(e.bleedTimer || 0, 2.5);
          e.bleedDps = Math.max(e.bleedDps || 0, baseDmg * 0.60);
          dealUltDamage(game, e, baseDmg * 0.42, sigId, '#f472b6', game.player.x, game.player.y, 0.25);
        }
      }
      game.sfx?.playSfx?.('sakura_swirl', { vol: 0.32, maxPoly: 2 });
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (game.ultPhase * 0.7) + (i * Math.PI * 2) / 6;
        game.projectiles.push({
          kind: 'petal', weaponId: sigId, evo: true, homing: true,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(a) * 540, vy: Math.sin(a) * 540,
          angle: a, dmg: baseDmg * 0.72, pierce: 3, radius: 13, color: '#f472b6', life: 1.35, hitSet: new Set(),
        });
      }
    }
  },

  onHit() {},

  onFinisher(ctx) {
    const { game } = ctx;
    const px = game.player.x, py = game.player.y;
    const dirAng = getPrimaryAimAngle(game);
    const baseDmg = Math.round(155 * game.getAtkMul());
    const hits = queryCorridor(game, px, py, dirAng, 560, 76);
    for (const e of hits) {
      const d = Math.round(baseDmg * 1.38 * (e.boss ? 1.45 : 1.0));
      dealUltDamage(game, e, d, 'byakuya_finisher', '#f472b6', px, py, 1.4, true);
    }
    game.sfx?.playSfx?.('sakura_metallic_storm', { vol: 0.95, maxPoly: 1 });
    return { kind: 'hakuteiken', x: px, y: py, ang: dirAng, len: 560, halfW: 76, color: '#f472b6', t: 0 };
  },

  onExpire() {},
  onDispose() {},
};
