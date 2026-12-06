// Shared Ultimate Combat Damage & Status Helpers (v2.8.0)
import { applyStatus } from '../weapons.js';

export function getUltPower(game) {
  return 1 + (game._tPerm?.('ultPower') || 0) * 0.06;
}

export function getUltBaseDamage(game, scale = 56) {
  return scale * game.getAtkMul() * getUltPower(game);
}

export function dealUltDamage(game, target, amount, weaponId, color, srcX, srcY, kbMul = 0.8, forceCrit = false) {
  if (!target || target.dead || target.hp <= 0) return false;
  return game.damageEnemy(target, Math.max(1, Math.round(amount)), weaponId, color, srcX, srcY, kbMul, forceCrit);
}

/**
 * Applies chill stacks or freeze with Boss Freeze Resistance:
 * Bosses get reduced freeze duration and a post-freeze immunity window so they
 * can never be permanently stun-locked for the entire Bankai duration.
 */
export function applyUltChill(game, target, stacks = 1, freezeDur = 2.0) {
  if (!target || target.dead || target.hp <= 0) return false;
  if (target.boss) {
    if ((target.bossFreezeImmunity || 0) > 0) {
      target.slowTimer = Math.max(target.slowTimer || 0, 1.0);
      target.slowFactor = Math.min(target.slowFactor || 1, 0.72);
      return false;
    }
    target.chillStacks = (target.chillStacks || 0) + stacks;
    target.slowTimer = Math.max(target.slowTimer || 0, 1.2);
    target.slowFactor = Math.min(target.slowFactor || 1, 0.72);
    if (target.chillStacks >= 4) {
      target.chillStacks = 0;
      target.frozenTimer = Math.max(target.frozenTimer || 0, Math.min(1.1, freezeDur * 0.5));
      target.bossFreezeImmunity = 4.2;
      return true;
    }
    return false;
  }

  target.chillStacks = (target.chillStacks || 0) + stacks;
  const chillSlow = Math.max(0.35, 1 - target.chillStacks * 0.18);
  target.slowTimer = Math.max(target.slowTimer || 0, 1.5);
  target.slowFactor = Math.min(target.slowFactor || 1, chillSlow);
  if (target.chillStacks >= 3 && !(target.frozenTimer > 0)) {
    target.chillStacks = 0;
    const ccMul = 1 + (game.passives?.soulResonance || 0) * 0.12;
    target.frozenTimer = Math.max(target.frozenTimer || 0, freezeDur * ccMul);
    return true;
  }
  return false;
}

export function applyUltBurn(game, target, strength = 1.4) {
  if (!target || target.dead || target.hp <= 0) return;
  applyStatus(game, target, 'burn', strength);
}

export function applyUltConfuse(game, target, duration = 2.8) {
  if (!target || target.dead || target.hp <= 0) return;
  const dur = target.boss ? Math.min(1.4, duration * 0.45) : duration;
  target.confuseTimer = Math.max(target.confuseTimer || 0, dur);
}

export function applyDefShred(target, shred = 0.28, duration = 3.0) {
  if (!target || target.dead || target.hp <= 0) return;
  target.defShred = Math.max(target.defShred || 0, shred);
  target.defShredTimer = Math.max(target.defShredTimer || 0, duration);
}
