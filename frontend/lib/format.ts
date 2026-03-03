export function jsonPretty(v: unknown) {
  return JSON.stringify(v, null, 2);
}

export function toIsoMaybe(d?: string | null) {
  if (!d) return '';
  try {
    return new Date(d).toISOString();
  } catch {
    return String(d);
  }
}
