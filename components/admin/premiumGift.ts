export const PREMIUM_GIFT_DAYS = [30, 90] as const;
export type PremiumGiftDays = typeof PREMIUM_GIFT_DAYS[number];

type GiftRequest = {
  id: string;
  name: string;
  days: PremiumGiftDays;
};

type GiftRuntime = {
  confirm: (message: string) => boolean;
  request: (id: string, action: 'grant', days: PremiumGiftDays) => Promise<unknown>;
};

// The panel can be remounted while the request runs. Keep one pending gift
// per recipient across panels in the same admin tab.
const pendingRecipients = new Set<string>();

export async function grantPremiumGift({ id, name, days }: GiftRequest, runtime: GiftRuntime) {
  if (!id || !PREMIUM_GIFT_DAYS.includes(days)) throw new Error('Проверь получателя и срок Premium.');
  return confirmAccountChange(id, () => runtime.confirm(`Подарить Premium на ${days} дней: ${name} (ID ${id})?`),
    () => runtime.request(id, 'grant', days));
}

export async function confirmAccountChange(id: string, confirm: () => boolean, send: () => Promise<unknown>) {
  if (pendingRecipients.has(id)) return 'pending';
  pendingRecipients.add(id);
  try {
    if (!confirm()) return 'cancelled';
    await send();
    return 'granted';
  } finally {
    pendingRecipients.delete(id);
  }
}
