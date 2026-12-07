export function nextSeqId(ids: string[], prefix: string, width: number): string {
  const max = ids.
  filter((id) => id.startsWith(prefix)).
  map((id) => parseInt(id.slice(prefix.length), 10)).
  filter((n) => !Number.isNaN(n)).
  reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}${String(max + 1).padStart(width, '0')}`;
}

export function activityId(): string {
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}