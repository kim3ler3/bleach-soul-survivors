// Independent Ultimate Lifecycle Manager (v2.8.0)
// Guarantees:
// - Unique activationId per cast
// - Isolated per-activation state (never leaks between heroes or repeat casts)
// - Exact single-fire finisher per activationId
// - Full cleanup on expire, death, restart, pause, or dispose
import { getUltimateModule } from './registry.js';
import { cleanupUltimateWorldState } from './cleanup.js';
import { spawnDeathBurst } from '../fx.js';

let _nextActivationId = 1;

export class UltimateManager {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.activationId = 0;
    this.heroId = null;
    this.mod = null;
    this.state = {};
    this.transformed = false;
    this.finisherFired = false;
    this.finisherActivationId = 0;
    this.totalDmgThisCast = 0;
  }

  _ctx() {
    return {
      game: this.game,
      manager: this,
      activationId: this.activationId,
      heroId: this.heroId,
      state: this.state,
    };
  }

  activate() {
    const g = this.game;
    const h = g.hero;
    if (!h) return;

    // If somehow still active, clean up previous cast completely first
    if (this.active) this.expire('re-activate');

    const durBonus = (g.heroStars >= 4 ? 4 : 0)
      + (g._perm?.('ultDur') || 0) * 0.5
      + (g.passives?.spiritCycle || 0) * 1.2;

    this.activationId = _nextActivationId++;
    this.active = true;
    this.heroId = h.id;
    this.mod = getUltimateModule(h.id);
    this.state = {}; // Fresh isolated state object
    this.transformed = false;
    this.finisherFired = false;
    this.finisherActivationId = 0;
    this.totalDmgThisCast = 0;

    g.ultCharge = 0;
    g.ultTimer = 10.5 + durBonus;
    g.ultMaxTimer = g.ultTimer;
    g.ultCooldown = 0;
    g.ultFinisherFired = false;
    g.ultTick = 0;
    g.ultPhase = 0;
    g.ultUsesThisRun = (g.ultUsesThisRun || 0) + 1;
    g.hitstop = 0.14;
    g.shake = 18 * (g.account?.settings?.shakeIntensity ?? 1);

    if (g.cinematics) {
      g.cinematics.start(h.id, g);
    } else {
      g.sfx?.bankai?.(h.id);
    }

    if (g.account?.settings?.showCutin !== false && g.ui?.showCutin) {
      g.ui.showCutin(h.portrait, h.ultKicker, h.ultName);
      g.cutinTimer = 2.0;
    }

    g.fx?.push({ type: 'ring', x: g.player.x, y: g.player.y, r: 24, maxR: 420, color: h.color, life: 0.55, maxLife: 0.55 });
    if (g.fx) spawnDeathBurst(g.fx, g.player.x, g.player.y, h.color, 20);

    this.mod?.onActivate?.(this._ctx());
    this.transformed = true;
    this.mod?.onTransform?.(this._ctx());

    g.ui?.updateHud?.(g);
  }

  update(dt) {
    const g = this.game;
    if (g.ultTimer <= 0) {
      if (this.active) this.expire('timer');
      return;
    }

    // Ensure manager is active even if test code set ultTimer manually
    if (!this.active && g.hero) {
      this.activationId = _nextActivationId++;
      this.active = true;
      this.heroId = g.hero.id;
      this.mod = getUltimateModule(g.hero.id);
      this.state = {};
      this.transformed = true;
      this.finisherFired = false;
      this.mod?.onActivate?.(this._ctx());
    }

    g.ultTimer -= dt;
    g.ultTick -= dt;

    const ctx = this._ctx();
    this.mod?.onUpdate?.(ctx, dt);

    if (g.ultTick <= 0) {
      g.ultTick = 0.32;
      g.ultPhase++;
      this.mod?.onAttack?.(ctx);
    }

    // Fire finisher EXACTLY ONCE per activationId at ultTimer <= 0.65
    if (g.ultTimer <= 0.65 && !g.ultFinisherFired && !this.finisherFired) {
      g.ultFinisherFired = true;
      this.finisherFired = true;
      this.finisherActivationId = this.activationId;
      const vis = this.mod?.onFinisher?.(ctx);
      if (vis && g.cinematics?.triggerFinisherVisual) {
        g.cinematics.triggerFinisherVisual(vis, g);
      }
    }

    if (g.ultTimer <= 0) {
      g.ultTimer = 0;
      this.expire('complete');
    }
  }

  onHit(target, dmg, info = {}) {
    if (!this.active) return;
    this.totalDmgThisCast += Math.max(0, dmg || 0);
    this.mod?.onHit?.(this._ctx(), target, dmg, info);
  }

  onPlayerDamaged(actualDmg) {
    if (!this.active || actualDmg <= 0) return;
    this.mod?.onPlayerDamaged?.(this._ctx(), actualDmg);
  }

  onEnemyKill(enemy) {
    if (!this.active) return;
    this.mod?.onEnemyKill?.(this._ctx(), enemy);
  }

  drawWorldLayer(ctx) {
    if (!this.active || !this.mod?.drawWorld) return;
    this.mod.drawWorld(ctx, { game: this.game, state: this.state, activationId: this.activationId });
  }

  drawOverlay(ctx, w, h) {
    if (!this.active || !this.mod?.drawOverlay) return;
    this.mod.drawOverlay(ctx, { game: this.game, state: this.state, w, h, activationId: this.activationId });
  }

  expire(reason = 'complete') {
    if (!this.active) {
      cleanupUltimateWorldState(this.game);
      return;
    }
    const ctx = this._ctx();
    try {
      this.mod?.onExpire?.(ctx, reason);
    } finally {
      this.active = false;
      this.game.ultTimer = 0;
      cleanupUltimateWorldState(this.game);
      this.state = {};
      this.mod = null;
      this.heroId = null;
    }
  }

  dispose() {
    if (this.active) {
      try {
        this.mod?.onDispose?.(this._ctx());
      } catch {}
    }
    this.expire('dispose');
  }
}
