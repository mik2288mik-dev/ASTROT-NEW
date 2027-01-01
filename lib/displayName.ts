// Same length as names received from the native identity providers.
export const DISPLAY_NAME_MAX_LENGTH = 200;

export function normalizeDisplayName(value: unknown): string | null {
  if (typeof value !== 'string' || /[\p{Cc}\p{Cs}<>\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(value)) return null;
  const name = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
  if (!/[\p{L}\p{N}]/u.test(name) || name.length > DISPLAY_NAME_MAX_LENGTH) return null;
  return name;
}
