// 14 Distinct Weapon Combat Behaviors + Status Effects (Burn, Chill->Freeze, Confuse, Execute Mark, Traps, Summons, Beams, Cleaves)
import { WEAPONS } from './data/weapons.js';
import { BOSS_CC_MUL } from './data/stages.js';

export function applyStatus(game, target, statusType, strength = 1.0) {
  if (!target || target.hp <= 0) return;
  const statusMul = game.getStatusMul();
  const ccMul = target.boss ? BOSS_CC_MUL : 1.0;

  if (statusType === 'burn') {
    target.burnStacks = Math.min(8, (target.burnStacks || 0) + 1);
    target.burnTimer = Math.max(target.burnTimer || 0, 3.2 * statusMul);
    target.burnDps = Math.max(target.burnDps || 0, 12 * game.getAtkMul() * statusMul * strength);
  } else if (statusType === 'chill') {
    target.chillStacks = (target.chillStacks || 0) + 1;
    target.slowTimer = Math.max(target.slowTimer || 0, 2.4 * statusMul * ccMul);
    target.slowFactor = Math.min(target.slowFactor || 1, 1 - 0.55 * ccMul);
    // Toshiro passive: 3 chill stacks = full freeze!
    if (target.chillStacks >= 3 && !target.frozenTimer) {
      target.chillStacks = 0;
      target.frozenTimer = 2.0 * statusMul * ccMul;
      game.fx.push({ type: 'ring', x: target.x, y: target.y, r: 8, maxR: 44, color: '#e0f2fe', life: 0.25, maxLife: 0.25 });
    }
  } else if (statusType === 'confuse') {
    target.confuseTimer = Math.max(target.confuseTimer || 0, 2.6 * statusMul * ccMul * strength);
  } else if (statusType === 'mark') {
    target.markTimer = Math.max(target.markTimer || 0, 4.5 * statusMul);
  }
}

export function updateWeaponsSystem(game, dt) {
  const atkMul = game.getAtkMul();
  const cdMul = game.getCdMul();
  const areaMul = game.getAreaMul();
  const bonusProj = game.getBonusProj();
  const ultActive = game.ultTimer > 0;

  for (const w of game.weapons) {
    const def = WEAPONS[w.id];
    if (!def) continue;
    const st = w.evo ? def.evoStats : def.levels[Math.min(4, Math.max(0, w.lv - 1))];
    const synMul = game.hasAwakening('bankaiSync') ? 1.50 : 1.35;
    const synBonus = w.evo && game.hasEvoSynergy(w) ? synMul : 1.0;
    const transcendMul = w.evo ? (1 + ((w.evoLv || 1) - 1) * 0.18) : 1.0;
    const dmgVal = st.dmg * atkMul * synBonus * transcendMul;
    const col = w.evo ? def.evoColor : def.color;

    // 1. ORBITING WEAPONS
    if (def.behavior === 'orbit') {
      const blades = Math.min(12, st.blades + Math.floor(bonusProj * 0.5));
      const rad = st.radius * areaMul;
      const rot = game.orbitAngle * st.rotSpeed;
      for (let b = 0; b < blades; b++) {
        const a = rot + (b * Math.PI * 2) / blades;
        const bx = game.player.x + Math.cos(a) * rad;
        const by = game.player.y + Math.sin(a) * rad;
        const nearby = game.grid.query(bx, by, 32 * areaMul);
        for (const e of nearby) {
          if (e.hp <= 0) continue;
          if (e._orbitHit && game.elapsed - e._orbitHit < 0.22) continue;
          if (Math.hypot(e.x - bx, e.y - by) < e.radius + 18 * areaMul) {
            e._orbitHit = game.elapsed;
            if (st.burn) applyStatus(game, e, 'burn');
            if (st.chill) applyStatus(game, e, 'chill');
            const killed = game.damageEnemy(e, dmgVal, w.id, col, bx, by);
            if (killed && st.lifesteal) {
              game.player.hp = Math.min(game.player.maxHp, game.player.hp + 1.8);
            }
          }
        }
      }
      continue;
    }

    w.cd -= dt;
    if (w.cd > 0) continue;
    // Enforce minimum attack interval (0.14s) for stability
    const ultCdBoost = (ultActive && (game.hero.id === 'ichigo' || game.hero.id === 'kenpachi' || game.hero.id === 'grimmjow')) ? 0.65 : 1.0;
    w.cd = Math.max(0.14, st.cd * cdMul * ultCdBoost);
    game.triggerHeroAttackAnim?.(def, !!w.evo);
    if (game.sfx?.playWeaponSfx) {
      game.sfx.playWeaponSfx({ id: w.id, kind: def.kind, evolved: !!w.evolved }, 'fire', { vol: 0.58 });
      const wIdx = Math.max(1, Math.min(6, game.weapons.indexOf(w) + 1));
      game.sfx.playVoice?.(game.heroId, w.evolved ? `evo_${wIdx}` : `skill_${wIdx}`, { priority: 2, duck: false });
    }
    game.player.swingPhase = Math.PI;

    // 2. SLASH WAVE (Linear Crescent / Piercing Arrow)
    if (def.behavior === 'slashWave') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 780);
      const baseAng = target
        ? Math.atan2(target.y - game.player.y, target.x - game.player.x)
        : (game.player.facingX > 0 ? 0 : Math.PI);
      const cnt = st.count + Math.floor(bonusProj * 0.6);
      for (let i = 0; i < cnt; i++) {
        const ang = baseAng + (i - (cnt - 1) / 2) * 0.20;
        game.projectiles.push({
          kind: 'getsuga', weaponId: w.id, evo: w.evo,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(ang) * st.speed, vy: Math.sin(ang) * st.speed,
          angle: ang, dmg: dmgVal, pierce: st.pierce,
          radius: 23 * (st.area || 1) * areaMul, color: col, life: 1.35,
          burn: !!st.burn, chill: !!st.chill, hitSet: new Set(),
        });
      }
      game.sfx.slash();
    }
    // 3. CROSS SLASH (X-shaped intersecting dual crescent)
    else if (def.behavior === 'crossSlash') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 700);
      const baseAng = target ? Math.atan2(target.y - game.player.y, target.x - game.player.x) : 0;
      const cnt = st.count + Math.floor(bonusProj * 0.4);
      for (let c = 0; c < cnt; c++) {
        const a0 = baseAng + c * 0.45;
        for (const offset of [-0.32, 0.32]) {
          const ang = a0 + offset;
          game.projectiles.push({
            kind: 'cross', weaponId: w.id, evo: w.evo,
            x: game.player.x, y: game.player.y,
            vx: Math.cos(ang) * st.speed, vy: Math.sin(ang) * st.speed,
            angle: ang, dmg: dmgVal * 0.72, pierce: st.pierce,
            radius: 26 * (st.area || 1) * areaMul, color: col, life: 1.15,
            guaranteedCrit: !!st.guaranteedCrit, hitSet: new Set(),
          });
        }
      }
      game.sfx.slash();
    }
    // 4. MELEE CLEAVE (Wide close-range sweeping arc + heavy knockback)
    else if (def.behavior === 'meleeCleave') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 400);
      const baseAng = target
        ? Math.atan2(target.y - game.player.y, target.x - game.player.x)
        : (game.player.facingX > 0 ? 0 : Math.PI);
      const rad = st.radius * areaMul;
      const halfArc = (st.arc || 2.2) / 2;
      const nearby = game.grid.query(game.player.x, game.player.y, rad + 40);
      let hits = 0;
      for (const e of nearby) {
        if (e.hp <= 0) continue;
        const dx = e.x - game.player.x, dy = e.y - game.player.y;
        const d = Math.hypot(dx, dy);
        if (d <= rad + e.radius) {
          let diff = Math.abs(Math.atan2(dy, dx) - baseAng);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (halfArc >= Math.PI || diff <= halfArc) {
            hits++;
            const killed = game.damageEnemy(e, dmgVal, w.id, col, game.player.x, game.player.y, 1.8);
            if (killed && ultActive && game.hero.id === 'kenpachi') {
              game.player.hp = Math.min(game.player.maxHp, game.player.hp + 2.5);
            }
          }
        }
      }
      // Renji passive: 3+ simultaneous cleave hits bonus ult charge
      if (hits >= 3 && game.hero.id === 'renji') game.addUltCharge(5);
      game.fx.push({ type: 'cleave', x: game.player.x, y: game.player.y, angle: baseAng, arc: st.arc || 2.2, r: rad, color: col, life: 0.22, maxLife: 0.22 });
      game.sfx.slash();
    }
    // 5. PETAL FAN (Multi-projectile spread / homing storm)
    else if (def.behavior === 'petalFan') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 700);
      const baseAng = target ? Math.atan2(target.y - game.player.y, target.x - game.player.x) : game.rand() * Math.PI * 2;
      const cnt = st.count + bonusProj;
      const arc = w.evo ? Math.PI * 2 : 0.96;
      for (let i = 0; i < cnt; i++) {
        const ang = w.evo ? baseAng + (i / cnt) * Math.PI * 2 : baseAng + (i - (cnt - 1) / 2) * (arc / Math.max(1, cnt - 1));
        game.projectiles.push({
          kind: 'petal', weaponId: w.id, evo: w.evo, homing: !!st.homing,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(ang) * st.speed, vy: Math.sin(ang) * st.speed,
          angle: ang, dmg: dmgVal, pierce: st.pierce,
          radius: 10 * (st.area || 1) * areaMul, color: col, life: w.evo ? 1.7 : 1.15,
          hitSet: new Set(),
        });
      }
      game.sfx.sakura();
    }
    // 6. ICE ORB (Exploding chill/freeze projectile)
    else if (def.behavior === 'iceOrb') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 720);
      const baseAng = target ? Math.atan2(target.y - game.player.y, target.x - game.player.x) : game.rand() * Math.PI * 2;
      const cnt = st.count + Math.floor(bonusProj * 0.5);
      for (let i = 0; i < cnt; i++) {
        const ang = baseAng + (i - (cnt - 1) / 2) * 0.36;
        game.projectiles.push({
          kind: 'iceOrb', weaponId: w.id, evo: w.evo,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(ang) * st.speed, vy: Math.sin(ang) * st.speed,
          angle: ang, dmg: dmgVal, pierce: st.pierce || 2,
          radius: 15 * areaMul, blastRadius: st.radius * areaMul,
          slow: st.slow, color: col, life: 1.65, hitSet: new Set(),
        });
      }
      game.sfx.ice();
    }
    // 7. METEOR / PILLAR DROP (AoE targeted blast)
    else if (def.behavior === 'meteor') {
      if (game.enemies.length === 0) continue;
      const cnt = st.count + Math.floor(bonusProj * 0.5);
      for (let i = 0; i < cnt; i++) {
        if (game.enemies.length === 0) break;
        const e = game.enemies[Math.floor(game.rand() * game.enemies.length)];
        if (!e) break;
        const tx = e.x, ty = e.y;
        const rad = st.radius * areaMul;
        const nearby = game.grid.query(tx, ty, rad + 30);
        for (const t of nearby) {
          if (t.hp <= 0) continue;
          if (Math.hypot(t.x - tx, t.y - ty) <= rad + t.radius) {
            if (st.burn) applyStatus(game, t, 'burn');
            if (st.freeze) applyStatus(game, t, 'chill');
            game.damageEnemy(t, dmgVal, w.id, col, tx, ty);
          }
        }
        game.fx.push({
          type: st.kurohitsugi ? 'kurohitsugi' : 'explosion',
          x: tx, y: ty, r: rad, color: col, life: 0.42, maxLife: 0.42,
        });
      }
      game.sfx.boom();
    }
    // 8. CHAIN ATTACK (Lightning / Light-bind jumping targets)
    else if (def.behavior === 'chain') {
      const first = game.findNearestEnemy(game.player.x, game.player.y, st.range * areaMul);
      if (!first) continue;
      const chains = st.chains + bonusProj;
      const visited = new Set([first]);
      const pts = [{ x: game.player.x, y: game.player.y }, { x: first.x, y: first.y }];
      if (st.chill) applyStatus(game, first, 'chill');
      if (st.slow) {
        const cc = first.boss ? BOSS_CC_MUL : 1;
        first.slowTimer = Math.max(first.slowTimer || 0, 1.8 * cc);
        first.slowFactor = Math.min(first.slowFactor || 1, 1 - st.slow * cc);
      }
      game.damageEnemy(first, dmgVal, w.id, col, game.player.x, game.player.y);
      let cur = first;
      for (let c = 1; c < chains; c++) {
        let nxt = null, bestD = 250 * areaMul;
        for (const e of game.enemies) {
          if (e.hp <= 0 || visited.has(e)) continue;
          const d = Math.hypot(e.x - cur.x, e.y - cur.y);
          if (d < bestD) { bestD = d; nxt = e; }
        }
        if (!nxt) break;
        visited.add(nxt);
        pts.push({ x: nxt.x, y: nxt.y });
        if (st.chill) applyStatus(game, nxt, 'chill');
        game.damageEnemy(nxt, dmgVal * 0.9, w.id, col, cur.x, cur.y);
        cur = nxt;
      }
      game.fx.push({ type: 'lightning', pts, color: col, life: 0.24, maxLife: 0.24 });
      game.sfx.zap();
    }
    // 9. TRAP ZONE (Persistent ground hazard/barrier pulling/chilling/burning enemies)
    else if (def.behavior === 'trapZone') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 440);
      const tx = target ? target.x : game.player.x;
      const ty = target ? target.y : game.player.y;
      if (game.zones.length < 10) {
        game.zones.push({
          weaponId: w.id, x: tx, y: ty,
          radius: st.radius * areaMul,
          dmg: dmgVal, color: col,
          life: st.duration || 3.4, maxLife: st.duration || 3.4,
          tick: 0, pull: st.pull || 0,
          burn: !!st.burn, chill: !!st.chill, slow: st.slow || 0,
        });
      }
      game.sfx.ice();
    }
    // 10. SUMMON (Autonomous spirit warrior / decoy chasing enemies and exploding)
    else if (def.behavior === 'summon') {
      const cnt = st.count + Math.floor(bonusProj * 0.4);
      for (let i = 0; i < cnt && game.summons.length < 10; i++) {
        const a = game.rand() * Math.PI * 2;
        game.summons.push({
          weaponId: w.id,
          x: game.player.x + Math.cos(a) * 34,
          y: game.player.y + Math.sin(a) * 34,
          dmg: dmgVal, radius: st.radius * areaMul,
          color: col, life: 4.5,
          burn: !!st.burn, confuse: st.confuse || 0,
        });
      }
      game.sfx.dash();
    }
    // 11. ILLUSION CONFUSE (Aizen / Shunsui mind disruption wave)
    else if (def.behavior === 'illusionConfuse') {
      const cnt = st.count + Math.floor(bonusProj * 0.6) + (ultActive ? 2 : 0);
      const nearest = game.findNearestEnemy(game.player.x, game.player.y, 700);
      const baseAng = nearest ? Math.atan2(nearest.y - game.player.y, nearest.x - game.player.x) : (game.player.facingX >= 0 ? 0 : Math.PI);
      // Visible violet Kyoka Suigetsu sword-release crescent at Aizen's blade
      game.fx.push({ type: 'slash', x: game.player.x + Math.cos(baseAng) * 26, y: game.player.y + Math.sin(baseAng) * 26, angle: baseAng, len: 68, thick: 7, color: '#e879f9', life: 0.22, maxLife: 0.22 });
      for (let i = 0; i < cnt; i++) {
        const spread = cnt > 1 ? ((i / (cnt - 1)) - 0.5) * 0.72 : 0;
        const a = baseAng + spread;
        const spd = 610 + (i % 2) * 55;
        game.projectiles.push({
          kind: 'kyoka_shard', weaponId: w.id, evo: w.evolved, homing: true,
          x: game.player.x + Math.cos(a) * 18, y: game.player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
          angle: a, dmg: dmgVal, pierce: w.evolved ? 4 : 2,
          radius: (w.evolved ? 18 : 14) * Math.min(1.4, areaMul),
          color: col, life: 1.55, hitSet: new Set(),
          confuse: st.confuse || 2.5,
          mirrorBurstRad: st.radius * areaMul * 0.85,
        });
      }
      game.sfx.playSfx?.('ult_aizen_mirror', { vol: 0.32, maxPoly: 2 });
    }
    // 12. BEAM (High-output Cero / Kido / Quincy instant piercing laser line)
    else if (def.behavior === 'beam') {
      const target = game.findNearestEnemy(game.player.x, game.player.y, 700);
      const ang = target ? Math.atan2(target.y - game.player.y, target.x - game.player.x) : (game.player.facingX > 0 ? 0 : Math.PI);
      const len = st.length * areaMul;
      const halfW = (st.width * areaMul) / 2;
      const cos = Math.cos(ang), sin = Math.sin(ang);
      for (const e of game.enemies) {
        if (e.hp <= 0) continue;
        const rx = e.x - game.player.x, ry = e.y - game.player.y;
        const along = rx * cos + ry * sin;
        if (along < 0 || along > len) continue;
        const perp = Math.abs(-rx * sin + ry * cos);
        if (perp <= halfW + e.radius) {
          if (st.burn) applyStatus(game, e, 'burn');
          if (st.chill) applyStatus(game, e, 'chill');
          game.damageEnemy(e, dmgVal, w.id, col, game.player.x, game.player.y);
        }
      }
      game.fx.push({ type: 'beam', x: game.player.x, y: game.player.y, angle: ang, length: len, width: st.width * areaMul, color: col, life: 0.28, maxLife: 0.28 });
      game.sfx.boom();
    }
    // 13. DASH STRIKE (Afterimage teleport slashes around nearest enemies)
    else if (def.behavior === 'dashStrike') {
      const strikes = st.strikes + Math.floor(bonusProj * 0.5);
      const rad = st.radius * areaMul;
      for (let i = 0; i < strikes; i++) {
        const target = game.findNearestEnemy(game.player.x + (game.rand() - 0.5) * 180, game.player.y + (game.rand() - 0.5) * 180, 460);
        if (!target) break;
        const tx = target.x, ty = target.y;
        const near = game.grid.query(tx, ty, rad + 20);
        for (const t of near) {
          if (t.hp <= 0) continue;
          if (Math.hypot(t.x - tx, t.y - ty) <= rad + t.radius) {
            if (st.chill) applyStatus(game, t, 'chill');
            game.damageEnemy(t, dmgVal, w.id, col, tx, ty);
          }
        }
        game.fx.push({ type: 'ring', x: tx, y: ty, r: 8, maxR: rad, color: col, life: 0.24, maxLife: 0.24 });
      }
      game.sfx.dash();
    }
    // 14. EXECUTE MARK (High-precision snipe that marks & executes low-HP targets!)
    else if (def.behavior === 'executeMark') {
      const cnt = st.count + Math.floor(bonusProj * 0.5);
      const range = st.range * areaMul;
      const cands = game.enemies.filter(e => e.hp > 0 && Math.hypot(e.x - game.player.x, e.y - game.player.y) <= range);
      cands.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
      for (let i = 0; i < Math.min(cnt, cands.length); i++) {
        const t = cands[i];
        applyStatus(game, t, 'mark');
        const hpRatio = t.hp / Math.max(1, t.maxHp);
        const exec = !t.boss && st.executePct && hpRatio <= st.executePct;
        const finalDmg = exec ? t.hp + 10 : dmgVal * (hpRatio < 0.4 ? 1.55 : 1.0);
        game.damageEnemy(t, finalDmg, w.id, col, game.player.x, game.player.y);
        game.fx.push({ type: 'lightning', pts: [{ x: game.player.x, y: game.player.y }, { x: t.x, y: t.y }], color: col, life: 0.2, maxLife: 0.2 });
      }
      game.sfx.zap();
    }
  }
}
