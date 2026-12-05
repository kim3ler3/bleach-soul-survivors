// 14 Character-Specific R Ultimate Modules (Bankai / Resurrección / Quincy Vollständig / Kyoka Suigetsu)
// Each ability defines: activation effect, periodic active combat logic, & unique ending finisher!
import { applyStatus } from './weapons.js';
import { spawnDeathBurst } from './fx.js';

export function activateHeroUltimate(game) {
  const h = game.hero;
  // v2.7.3 PROJECT 5: Restored classic Bankai duration (10.5s + heroStars>=4 + ultDur + spiritCycle)
  const durBonus = (game.heroStars >= 4 ? 4 : 0)
    + game._perm('ultDur') * 0.5
    + (game.passives.spiritCycle || 0) * 1.2;

  game.ultCharge = 0;
  game.ultTimer = 10.5 + durBonus;
  game.ultCooldown = 0;
  game.ultFinisherFired = false;
  game.aizenDecoy = (h.id === 'aizen') ? { x: game.player.x + 110, y: game.player.y - 40 } : null;
  game.ultMaxTimer = game.ultTimer;
  game.ultTick = 0;
  game.ultPhase = 0;
  game.ultUsesThisRun++;
  game.hitstop = 0.14;
  game.shake = 18 * (game.account.settings.shakeIntensity ?? 1);
  if (game.cinematics) { game.cinematics.start(h.id, game); } else { game.sfx.bankai(h.id); }

  // Keep base weapon in Shikai permanently; temporary Bankai empowerment runs strictly while ultTimer > 0

  if (game.account.settings.showCutin !== false) {
    game.ui.showCutin(h.portrait, h.ultKicker, h.ultName);
    game.cutinTimer = 2.0;
  }

  game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 24, maxR: 420, color: h.color, life: 0.55, maxLife: 0.55 });
  spawnDeathBurst(game.fx, game.player.x, game.player.y, h.color, 20);

  // Character-specific activation bursts
  if (h.id === 'aizen') {
    for (const e of game.enemies) {
      if (e.hp > 0 && Math.hypot(e.x - game.player.x, e.y - game.player.y) < 580) {
        applyStatus(game, e, 'confuse', 2.2);
      }
    }
  } else if (h.id === 'urahara') {
    game.player.shield = Math.max(game.player.shield || 0, Math.round(game.player.maxHp * 0.45));
  } else if (h.id === 'rukia') {
    for (const e of game.enemies) {
      if (e.hp > 0 && Math.hypot(e.x - game.player.x, e.y - game.player.y) < 520) {
        applyStatus(game, e, 'chill', 1.5);
        applyStatus(game, e, 'chill', 1.5);
        applyStatus(game, e, 'chill', 1.5);
      }
    }
  }

  game.ui.updateHud(game);
}

export function updateHeroUltimate(game, dt) {
  if (game.ultTimer <= 0) return;

  game.ultTimer -= dt;
  game.ultTick -= dt;

  const h = game.hero;
  const ultPower = 1 + game._tPerm('ultPower') * 0.06;
  const baseDmg = 56 * game.getAtkMul() * ultPower;
  const sigId = h.startWeapon;

  if (game.ultTick <= 0) {
    game.ultTick = 0.32;
    game.ultPhase++;

    if (h.id === 'ichigo') {
      // Rapid 3-way Black Getsuga crescents + speed surge
      const ang = (game.ultPhase * 0.9) % (Math.PI * 2);
      for (let i = 0; i < 3; i++) {
        const a = ang + (i * Math.PI * 2) / 3;
        game.projectiles.push({
          kind: 'getsuga', weaponId: sigId, evo: true,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(a) * 640, vy: Math.sin(a) * 640,
          angle: a, dmg: baseDmg * 1.15, pierce: 8, radius: 34, color: '#ef4444', life: 0.95, hitSet: new Set(),
        });
      }
    } else if (h.id === 'byakuya') {
      // Byakuya 20s Bankai: Phase 1 (first 5s) = Full-screen Petal Storm (slice + Bleed + Slow)
      //                     Phase 2 (next 15s) = All-direction Homing Petal Storm (360deg homing blades)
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
            game.damageEnemy(e, Math.round(baseDmg * 0.42), sigId, '#f472b6', game.player.x, game.player.y, 0.25);
          }
        }
      } else {
        // Phase 2 (15s): All-direction 360deg homing Senbonzakura blades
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
    } else if (h.id === 'toshiro') {
      // Daiguren Hyorinmaru freezing domain + bonus vs frozen
      const near = game.grid.query(game.player.x, game.player.y, 430);
      for (const e of near) {
        if (e.hp <= 0) continue;
        applyStatus(game, e, 'chill');
        const bonus = e.frozenTimer > 0 ? 1.55 : 1.0;
        game.damageEnemy(e, baseDmg * 0.9 * bonus, sigId, '#67e8f9', game.player.x, game.player.y);
      }
    } else if (h.id === 'yamamoto') {
      // Zanka no Tachi cycling East (focused beam) / West (close aura) / South (flame summon)
      const mode = game.ultPhase % 3;
      if (mode === 0) {
        const near = game.grid.query(game.player.x, game.player.y, 240);
        for (const e of near) {
          if (e.hp <= 0) continue;
          applyStatus(game, e, 'burn', 1.4);
          game.damageEnemy(e, baseDmg * 1.35, sigId, '#facc15', game.player.x, game.player.y);
        }
      } else if (mode === 1) {
        const tgt = game.findNearestEnemy(game.player.x, game.player.y, 580);
        const a = tgt ? Math.atan2(tgt.y - game.player.y, tgt.x - game.player.x) : 0;
        game.fx.push({ type: 'beam', x: game.player.x, y: game.player.y, angle: a, length: 480, width: 46, color: '#f97316', life: 0.25, maxLife: 0.25 });
        const cos = Math.cos(a), sin = Math.sin(a);
        for (const e of game.enemies) {
          if (e.hp <= 0) continue;
          const rx = e.x - game.player.x, ry = e.y - game.player.y;
          const along = rx * cos + ry * sin;
          if (along > 0 && along < 480 && Math.abs(-rx * sin + ry * cos) <= 28 + e.radius) {
            applyStatus(game, e, 'burn', 1.5);
            game.damageEnemy(e, baseDmg * 1.4, sigId, '#f97316', game.player.x, game.player.y);
          }
        }
      } else if (game.summons.length < 10) {
        game.summons.push({ weaponId: sigId, x: game.player.x, y: game.player.y, dmg: baseDmg * 1.3, radius: 110, color: '#ef4444', life: 3.5, burn: true });
      }
    } else if (h.id === 'kenpachi') {
      // Berserk 360 cleave + lifesteal
      const near = game.grid.query(game.player.x, game.player.y, 230);
      for (const e of near) {
        if (e.hp <= 0) continue;
        const killed = game.damageEnemy(e, baseDmg * 1.45, sigId, '#eab308', game.player.x, game.player.y, 2.0);
        if (killed) game.player.hp = Math.min(game.player.maxHp, game.player.hp + 2);
      }
      game.fx.push({ type: 'cleave', x: game.player.x, y: game.player.y, angle: game.ultPhase, arc: Math.PI * 2, r: 220, color: '#facc15', life: 0.18, maxLife: 0.18 });
    } else if (h.id === 'aizen') {
      if (game.aizenDecoy) {
        for (const e of game.enemies) {
          if (e.dead || e.hp <= 0 || !(e.confuseTimer > 0)) continue;
          const dx = game.aizenDecoy.x - e.x, dy = game.aizenDecoy.y - e.y;
          const d = Math.hypot(dx, dy) || 1;
          e.x += (dx / d) * e.speed * 0.65 * dt;
          e.y += (dy / d) * e.speed * 0.65 * dt;
        }
      }
      // Kyoka Suigetsu mass confusion + gravity crush
      const near = game.grid.query(game.player.x, game.player.y, 440);
      for (const e of near) {
        if (e.hp <= 0) continue;
        applyStatus(game, e, 'confuse');
        game.damageEnemy(e, baseDmg * 0.95, sigId, '#c084fc', game.player.x, game.player.y);
      }
    } else if (h.id === 'urahara') {
      // Reconstruction domain: heals player + shreds nearby enemies
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 3.5);
      const near = game.grid.query(game.player.x, game.player.y, 350);
      for (const e of near) {
        if (e.hp <= 0) continue;
        game.damageEnemy(e, baseDmg * 1.05, sigId, '#ef4444', game.player.x, game.player.y);
      }
    } else if (h.id === 'rukia') {
      // Absolute Zero mist freezing & shattering
      const near = game.grid.query(game.player.x, game.player.y, 420);
      for (const e of near) {
        if (e.hp <= 0) continue;
        applyStatus(game, e, 'chill');
        game.damageEnemy(e, baseDmg * 1.1, sigId, '#e0f2fe', game.player.x, game.player.y);
      }
    } else if (h.id === 'yoruichi') {
      // Raijin lightning trail along player path
      if (game.zones.length < 10) {
        game.zones.push({ weaponId: sigId, x: game.player.x, y: game.player.y, radius: 110, dmg: baseDmg * 0.8, color: '#facc15', life: 2.2, maxLife: 2.2, tick: 0, slow: 0.5 });
      }
    } else if (h.id === 'ulquiorra') {
      // Segunda Etapa Lanza barrage + 3x regen
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 3);
      if (game.enemies.length > 0) {
        const e = game.enemies[Math.floor(game.rand() * game.enemies.length)];
        if (e) {
          const rad = 165;
          const near = game.grid.query(e.x, e.y, rad + 20);
          for (const t of near) if (t.hp > 0 && Math.hypot(t.x - e.x, t.y - e.y) <= rad + t.radius) game.damageEnemy(t, baseDmg * 1.45, sigId, '#10b981', e.x, e.y);
          game.fx.push({ type: 'explosion', x: e.x, y: e.y, r: rad, color: '#10b981', life: 0.35, maxLife: 0.35 });
        }
      }
    } else if (h.id === 'uryu') {
      // Licht Regen piercing arrow rain
      for (let i = 0; i < 8; i++) {
        const a = (game.ultPhase * 0.5) + (i * Math.PI * 2) / 8;
        game.projectiles.push({
          kind: 'getsuga', weaponId: sigId, evo: true,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(a) * 760, vy: Math.sin(a) * 760,
          angle: a, dmg: baseDmg * 0.85, pierce: 10, radius: 16, color: '#38bdf8', life: 1.0, hitSet: new Set(),
        });
      }
    } else if (h.id === 'shunsui') {
      // Karamatsu Shinju 4-Act escalating execute pressure
      const act = Math.min(4, Math.floor((1 - game.ultTimer / Math.max(1, game.ultMaxTimer)) * 4) + 1);
      const near = game.grid.query(game.player.x, game.player.y, 440);
      for (const e of near) {
        if (e.hp <= 0) continue;
        applyStatus(game, e, 'mark');
        const exec = act === 4 && !e.boss && (e.hp / e.maxHp) < 0.38;
        game.damageEnemy(e, exec ? e.hp + 10 : baseDmg * (0.7 + act * 0.25), sigId, '#fb7185', game.player.x, game.player.y);
      }
    } else if (h.id === 'grimmjow') {
      // Pantera claw shockwaves
      const a = (game.ultPhase * 1.1) % (Math.PI * 2);
      for (let i = 0; i < 4; i++) {
        const ang = a + (i * Math.PI) / 2;
        game.projectiles.push({
          kind: 'getsuga', weaponId: sigId, evo: true,
          x: game.player.x, y: game.player.y,
          vx: Math.cos(ang) * 660, vy: Math.sin(ang) * 660,
          angle: ang, dmg: baseDmg * 1.1, pierce: 7, radius: 30, color: '#3b82f6', life: 0.9, hitSet: new Set(),
        });
      }
    } else if (h.id === 'renji') {
      // Soo Zabimaru giant whip-cleave & cannon
      const near = game.grid.query(game.player.x, game.player.y, 290);
      for (const e of near) {
        if (e.hp <= 0) continue;
        game.damageEnemy(e, baseDmg * 1.2, sigId, '#dc2626', game.player.x, game.player.y, 2.2);
      }
      game.fx.push({ type: 'ring', x: game.player.x, y: game.player.y, r: 40, maxR: 290, color: '#ef4444', life: 0.26, maxLife: 0.26 });
    }
  }

  // PROJECT 5: Pure-logic Character Signature Finisher (Decoupled from CinematicManager!)
  // Fires ONCE at ultTimer <= 0.65 regardless of cinematicMode (full/short/minimal)!
  if (game.ultTimer <= 0.65 && !game.ultFinisherFired) {
    game.ultFinisherFired = true;
    const vis = executeHeroFinisher(game, h);
    if (game.cinematics?.triggerFinisherVisual) {
      game.cinematics.triggerFinisherVisual(vis, game);
    }
  }
  if (game.ultTimer <= 0) {
    game.ultTimer = 0;
    game.aizenDecoy = null;
  }
}

export function executeHeroFinisher(game, h) {
  const atk = game.getAtkMul();
  const px = game.player.x, py = game.player.y;
  const baseDmg = Math.round(155 * atk);
  const heroId = h.id;
  const color = h.color || '#ef4444';
  const enemies = game.enemies || [];
  const bossOrNearest = enemies.find(e => !e.dead && e.hp > 0 && e.boss) || game.findNearestEnemy?.(px, py, 750) || enemies[0];
  const dirAng = bossOrNearest ? Math.atan2(bossOrNearest.y - py, bossOrNearest.x - px) : (game.player.facingX >= 0 ? 0 : Math.PI);

  const hitCorridor = (len, halfW, dmgMul, status = null, kind = 'corridor') => {
    const cos = Math.cos(dirAng), sin = Math.sin(dirAng);
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e || e.dead || e.hp <= 0) continue;
      const rx = e.x - px, ry = e.y - py;
      const along = rx * cos + ry * sin;
      const perp = Math.abs(-rx * sin + ry * cos);
      if (along >= -30 && along <= len && perp <= halfW + (e.radius || 16)) {
        const d = Math.round(baseDmg * dmgMul * (e.boss ? 1.45 : 1.0));
        game.damageEnemy(e, d, `${heroId}_finisher`, color, px, py, 1.4, true);
        if (status === 'burn') { e.burnTimer = 4.5; e.burnDps = Math.max(e.burnDps || 0, 35 * atk); }
      }
    }
    return { kind, x: px, y: py, ang: dirAng, len, halfW, color, t: 0 };
  };

  if (heroId === 'byakuya') return hitCorridor(560, 76, 1.38, null, 'hakuteiken');
  if (heroId === 'ichigo') return hitCorridor(600, 95, 1.32, null, 'corridor');
  if (heroId === 'yamamoto') return hitCorridor(620, 105, 1.42, 'burn', 'corridor');
  if (heroId === 'grimmjow') return hitCorridor(480, 125, 1.28, null, 'corridor');
  if (heroId === 'renji') return hitCorridor(660, 68, 1.35, 'burn', 'corridor');
  if (heroId === 'kenpachi') {
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e || e.dead || e.hp <= 0) continue;
      const d = Math.hypot(e.x - px, e.y - py);
      const aDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - py, e.x - px) - dirAng), Math.cos(Math.atan2(e.y - py, e.x - px) - dirAng)));
      if (d <= 360 && aDiff <= 1.25) {
        game.damageEnemy(e, Math.round(baseDmg * 1.55), 'kenpachi_finisher', color, px, py, 2.0, true);
      }
    }
    return { kind: 'cone', x: px, y: py, ang: dirAng, r: 360, color, t: 0 };
  }
  if (heroId === 'toshiro' || heroId === 'rukia') {
    const rad = heroId === 'rukia' ? 420 : 350;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e || e.dead || e.hp <= 0) continue;
      if (Math.hypot(e.x - px, e.y - py) <= rad) {
        const bonus = e.frozenTimer > 0 ? 1.55 : 1.15;
        e.frozenTimer = Math.max(e.frozenTimer || 0, e.boss ? 1.2 : 3.2);
        game.damageEnemy(e, Math.round(baseDmg * bonus), `${heroId}_finisher`, '#e0f2fe', px, py, 0.8, true);
      }
    }
    return { kind: 'frost', x: px, y: py, r: rad, color, t: 0 };
  }
  if (heroId === 'yoruichi') {
    const targets = enemies.filter(e => !e.dead && e.hp > 0 && Math.hypot(e.x - px, e.y - py) <= 460).slice(0, 6);
    const pts = [{ x: px, y: py }];
    for (const t of targets) {
      pts.push({ x: t.x, y: t.y });
      game.damageEnemy(t, Math.round(baseDmg * 1.45), 'yoruichi_finisher', '#facc15', px, py, 1.0, true);
    }
    return { kind: 'chain', pts, color: '#facc15', t: 0 };
  }
  if (heroId === 'ulquiorra') {
    const tx = bossOrNearest ? bossOrNearest.x : px + Math.cos(dirAng) * 260;
    const ty = bossOrNearest ? bossOrNearest.y : py + Math.sin(dirAng) * 260;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e || e.dead || e.hp <= 0) continue;
      if (Math.hypot(e.x - tx, e.y - ty) <= 300) {
        game.damageEnemy(e, Math.round(baseDmg * 1.50), 'ulquiorra_finisher', '#10b981', tx, ty, 1.8, true);
      }
    }
    return { kind: 'lanza', sx: px, sy: py, tx, ty, r: 300, color: '#10b981', t: 0 };
  }
  if (heroId === 'aizen') {
    const tx = bossOrNearest ? bossOrNearest.x : px;
    const ty = bossOrNearest ? bossOrNearest.y : py;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (!e || e.dead || e.hp <= 0) continue;
      if (Math.hypot(e.x - tx, e.y - ty) <= 320) {
        e.confuseTimer = Math.max(e.confuseTimer || 0, 3.0);
        game.damageEnemy(e, Math.round(baseDmg * 1.40), 'aizen_finisher', '#c084fc', tx, ty, 0.5, true);
      }
    }
    return { kind: 'kurohitsugi', tx, ty, color: '#c084fc', t: 0 };
  }
  if (heroId === 'urahara') {
    game.player.shield = Math.min(game.player.maxHp, (game.player.shield || 0) + Math.round(game.player.maxHp * 0.25));
    return hitCorridor(460, 110, 1.25, null, 'corridor');
  }
  if (heroId === 'uryu') {
    const targets = enemies.filter(e => !e.dead && e.hp > 0 && Math.hypot(e.x - px, e.y - py) <= 560).slice(0, 10);
    const pts = [];
    for (const t of targets) {
      pts.push({ x: t.x, y: t.y });
      game.damageEnemy(t, Math.round(baseDmg * 1.35), 'uryu_finisher', '#60a5fa', px, py, 0.6, true);
    }
    return { kind: 'arrows', x: px, y: py, pts, color: '#60a5fa', t: 0 };
  }
  return hitCorridor(580, 90, 1.45, null, 'corridor');
}
