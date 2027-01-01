/** NEBO users.id is signed PostgreSQL bigint. Never round an account through Number. */
export function isRuStoreAccountId(value: unknown): value is string {
  return typeof value === 'string' && /^-?[1-9]\d{0,18}$/.test(value)
    && BigInt.asIntN(64, BigInt(value)).toString() === value;
}

export function sandboxTesterIdAllowlist(): Set<string> {
  const values = (process.env.RUSTORE_SANDBOX_TESTER_USER_IDS || '').split(',');
  return new Set(values.map((value) => value.trim()).filter(isRuStoreAccountId));
}

export function isAuthorizedRuStoreSandboxTester(userId: string): boolean {
  return isRuStoreAccountId(userId) && sandboxTesterIdAllowlist().has(userId);
}

/** Apply the current policy on read as well as grant, including after tester removal. */
export function canUseRuStoreSandbox(userId: string): boolean {
  const mode = process.env.RUSTORE_PAY_MODE?.trim().toLowerCase();
  if (mode === 'sandbox' && process.env.NODE_ENV !== 'production') return isRuStoreAccountId(userId);
  return mode === 'production' && isAuthorizedRuStoreSandboxTester(userId);
}
