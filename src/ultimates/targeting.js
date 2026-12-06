// Shared Spatial Targeting Helpers for Ultimates (v2.8.0)

export function getLivingEnemies(game) {
  return (game.enemies || []).filter(e => e && !e.dead && e.hp > 0);
}

export function findDensestCluster(game, maxDist = 520, clusterRadius = 150) {
  const px = game.player.x, py = game.player.y;
  const candidates = game.grid
    ? game.grid.query(px, py, maxDist).filter(e => !e.dead && e.hp > 0)
    : getLivingEnemies(game).filter(e => Math.hypot(e.x - px, e.y - py) <= maxDist);
  if (candidates.length === 0) return null;

  let best = candidates[0];
  let bestScore = -1;
  const step = candidates.length > 24 ? 2 : 1;
  for (let i = 0; i < candidates.length; i += step) {
    const c = candidates[i];
    const nearby = game.grid
      ? game.grid.query(c.x, c.y, clusterRadius).length
      : candidates.filter(o => Math.hypot(o.x - c.x, o.y - c.y) <= clusterRadius).length;
    const score = nearby + (c.boss ? 4 : c.elite ? 2 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return { x: best.x, y: best.y, target: best, count: bestScore };
}

export function getPrimaryAimAngle(game) {
  const px = game.player.x, py = game.player.y;
  const boss = (game.enemies || []).find(e => e && !e.dead && e.hp > 0 && e.boss);
  const nearest = boss || game.findNearestEnemy?.(px, py, 760);
  if (nearest) return Math.atan2(nearest.y - py, nearest.x - px);
  return game.player.facingX >= 0 ? 0 : Math.PI;
}

export function queryCorridor(game, ox, oy, angle, length, halfWidth) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const hits = [];
  for (const e of getLivingEnemies(game)) {
    const rx = e.x - ox, ry = e.y - oy;
    const along = rx * cos + ry * sin;
    const perp = Math.abs(-rx * sin + ry * cos);
    if (along >= -28 && along <= length && perp <= halfWidth + (e.radius || 16)) {
      hits.push(e);
    }
  }
  return hits;
}

export function queryCone(game, ox, oy, angle, radius, halfArcRad) {
  const hits = [];
  for (const e of getLivingEnemies(game)) {
    const d = Math.hypot(e.x - ox, e.y - oy);
    if (d > radius + (e.radius || 16)) continue;
    const a = Math.atan2(e.y - oy, e.x - ox);
    const diff = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
    if (diff <= halfArcRad) hits.push(e);
  }
  return hits;
}
