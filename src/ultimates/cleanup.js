// Guaranteed Resource & State Cleanup for Ultimates (v2.8.0)

export function cleanupUltimateWorldState(game) {
  if (!game) return;
  game.aizenDecoy = null;
  game.ultEnvEffect = null;
  game.ultHeroFormOverride = null;

  // Remove any ultimate-owned summons & zones
  if (Array.isArray(game.summons)) {
    for (let i = game.summons.length - 1; i >= 0; i--) {
      if (game.summons[i]?.fromUltimate) game.summons.splice(i, 1);
    }
  }
  if (Array.isArray(game.zones)) {
    for (let i = game.zones.length - 1; i >= 0; i--) {
      if (game.zones[i]?.fromUltimate) game.zones.splice(i, 1);
    }
  }

  // Restore enemy AI / ultimate-specific debuffs cleanly
  if (Array.isArray(game.enemies)) {
    for (const e of game.enemies) {
      if (!e) continue;
      if (e._ultConfused) {
        e.confuseTimer = 0;
        e._ultConfused = false;
      }
      if (e._ultThreads) e._ultThreads = false;
      if (e.iceFlower) e.iceFlower = null;
      if (e._ultShred) {
        e.defShred = 0;
        e.defShredTimer = 0;
        e._ultShred = false;
      }
      if (e._ultSpotStacks) {
        e._ultSpotStacks = 0;
        e.weakenFactor = 1;
      }
    }
  }

  // Restore camera & BGM if cinematics active
  if (game.cinematics?.active) {
    game.cinematics.stop(game);
  }
}
