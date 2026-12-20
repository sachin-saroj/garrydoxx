// Asset maturity statuses (Rule 12: never count PLANNED/PROTOTYPE/fallback as complete)
export const STATUS = Object.freeze({
  PLANNED: 'PLANNED',
  PROTOTYPE: 'PROTOTYPE',
  IMPLEMENTED: 'IMPLEMENTED',
  VISUALLY_VERIFIED: 'VISUALLY_VERIFIED',
  PRODUCTION_READY: 'PRODUCTION_READY',
});

export function strictResolve(byKey, key, category) {
  if (key === undefined || key === null || String(key).trim() === '') {
    throw new Error(`UNKNOWN_${category.toUpperCase()}: empty key`);
  }
  const hit = byKey.get(String(key).trim().toLowerCase());
  if (!hit) {
    throw new Error(`UNKNOWN_${category.toUpperCase()}: '${key}' is not defined in the ${category} library`);
  }
  return hit;
}

export function summarizeStatuses(items) {
  const counts = {
    PLANNED: 0,
    PROTOTYPE: 0,
    IMPLEMENTED: 0,
    VISUALLY_VERIFIED: 0,
    PRODUCTION_READY: 0,
  };
  for (const it of items) {
    const st = it.status || STATUS.PLANNED;
    counts[st] = (counts[st] || 0) + 1;
  }
  return counts;
}
