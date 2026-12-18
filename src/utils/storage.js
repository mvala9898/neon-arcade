const STATS_KEY = 'neon_arcade_stats_v1';

const DEFAULT_STATS = {
  snakeBest: 0,
  game2048Best: 0,
  memoryBestScore: 0,
  tttWins: 0,
  tttDraws: 0,
  tttLosses: 0,
  gamesPlayed: 0,
};

export function loadArcadeStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveArcadeStats(updater) {
  const current = loadArcadeStats();
  const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function getTotalArcadeXP(stats) {
  return (
    stats.snakeBest * 5 +
    Math.floor(stats.game2048Best / 4) +
    stats.memoryBestScore +
    stats.tttWins * 50
  );
}
