// 14 Character-Specific R Ultimate Modules Facade (v2.8.0)
// Delegates to the modular src/ultimates/ architecture while preserving full backwards-compatible API.
import { UltimateManager } from './ultimates/manager.js';
import { getUltimateModule } from './ultimates/registry.js';

function ensureManager(game) {
  if (!game.ultimates) {
    game.ultimates = new UltimateManager(game);
  }
  return game.ultimates;
}

export function activateHeroUltimate(game) {
  return ensureManager(game).activate();
}

export function updateHeroUltimate(game, dt) {
  return ensureManager(game).update(dt);
}

export function executeHeroFinisher(game, h) {
  const mgr = ensureManager(game);
  const mod = getUltimateModule(h?.id || game.hero?.id);
  return mod?.onFinisher?.({ game, manager: mgr, state: mgr.state || {}, heroId: mod.id, activationId: mgr.activationId });
}
