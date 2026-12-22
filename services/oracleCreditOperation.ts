export type OracleCreditKind = 'tarot' | 'runes';
export type OracleCreditOperation = { id: string; kind: OracleCreditKind; spreadId: string };
const key = (accountId: string) => `nebo.oracle.credit.v1:${accountId}`;

export function readOracleCreditOperation(accountId: string): OracleCreditOperation | null {
  try {
    const value = JSON.parse(localStorage.getItem(key(accountId)) || 'null') as OracleCreditOperation | null;
    return value && (value.kind === 'tarot' || value.kind === 'runes') &&
      typeof value.spreadId === 'string' && /^[a-z0-9_-]{1,32}$/i.test(value.spreadId) &&
      typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id)
      ? value : null;
  } catch { return null; }
}

export function startOracleCreditOperation(accountId: string, kind: OracleCreditKind, spreadId: string) {
  const prior = readOracleCreditOperation(accountId);
  if (prior) return prior;
  if (!/^[a-z0-9_-]{1,32}$/i.test(spreadId)) throw new Error('INVALID_SPREAD');
  // Do not debit if we cannot retain the same retry key for this account.
  const operation = { id: crypto.randomUUID(), kind, spreadId };
  localStorage.setItem(key(accountId), JSON.stringify(operation));
  return operation;
}

export function clearOracleCreditOperation(accountId: string, operationId: string) {
  try {
    if (readOracleCreditOperation(accountId)?.id === operationId) localStorage.removeItem(key(accountId));
  } catch { /* Replaying a retained key is idempotent. */ }
}
