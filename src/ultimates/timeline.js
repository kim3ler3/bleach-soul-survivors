// Frame-driven Ultimate Timeline Helper (v2.8.0)
// Keeps combat timings strictly deterministic and independent of cinematicMode (full/short/minimal).

export function computeUltimatePhase(elapsed, maxDuration) {
  const dur = Math.max(1, maxDuration || 10.5);
  const progress = Math.max(0, Math.min(1, elapsed / dur));
  return {
    elapsed,
    progress,
    isDeclaration: elapsed < 0.35,
    isFinisherWindow: (dur - elapsed) <= 0.65,
  };
}
