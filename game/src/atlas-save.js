// Guarded atlas progress: stars per chart and the furthest chart unlocked.
// Storage may be blocked (sandboxed frames) — the game must play regardless,
// so every access is wrapped and falls back to memory.

const SAVE_KEY = 'atlas-of-impossible-harbours-v1';
let memoryFallback = null;

export function loadAtlasProgress() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return normaliseProgress(JSON.parse(raw));
  } catch (error) {
    // Blocked storage: fall through to the in-memory copy.
  }
  return memoryFallback ? normaliseProgress(memoryFallback) : normaliseProgress(null);
}

export function recordChartStars(progress, chartIndex, stars) {
  const next = normaliseProgress(progress);
  next.stars[chartIndex] = Math.max(next.stars[chartIndex] || 0, stars);
  next.unlocked = Math.max(next.unlocked, Math.min(chartIndex + 1, 11));
  memoryFallback = next;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(next));
  } catch (error) {
    // Memory fallback already holds it for this session.
  }
  return next;
}

function normaliseProgress(value) {
  const stars = Array.isArray(value?.stars) ? value.stars.slice(0, 12) : [];
  while (stars.length < 12) stars.push(0);
  const unlocked = Number.isInteger(value?.unlocked)
    ? Math.max(0, Math.min(11, value.unlocked)) : 0;
  return { stars, unlocked };
}
