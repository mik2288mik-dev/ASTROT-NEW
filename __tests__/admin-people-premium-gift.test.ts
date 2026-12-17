import { grantPremiumGift, PREMIUM_GIFT_DAYS, type PremiumGiftDays } from '../components/admin/premiumGift';

describe('People section Premium gift', () => {
  const who = { id: '431', name: 'Пользователь', days: 90 as const };

  test('confirms the selected recipient and sends exactly 90 days through the existing grant API', async () => {
    const confirm = jest.fn(() => true);
    const request = jest.fn(async () => undefined);
    expect(PREMIUM_GIFT_DAYS).toEqual([30, 90]);
    await expect(grantPremiumGift(who, { confirm, request })).resolves.toBe('granted');
    expect(confirm).toHaveBeenCalledWith('Подарить Premium на 90 дней: Пользователь (ID 431)?');
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith('431', 'grant', 90);
  });

  test('cancel does not call the API and unsupported durations are rejected', async () => {
    const request = jest.fn(async () => undefined);
    const confirm = jest.fn(() => false);
    await expect(grantPremiumGift({ ...who, days: 30 }, { confirm, request })).resolves.toBe('cancelled');
    expect(confirm).toHaveBeenCalledWith('Подарить Premium на 30 дней: Пользователь (ID 431)?');
    await expect(grantPremiumGift({ ...who, days: 91 as PremiumGiftDays }, { confirm, request })).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  test('a second click or a second panel in the same tab cannot submit a second gift while pending', async () => {
    let finish!: () => void;
    const request = jest.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    const confirm = jest.fn(() => true);
    const first = grantPremiumGift(who, { request, confirm });
    await expect(grantPremiumGift({ ...who, days: 30 }, { request, confirm })).resolves.toBe('pending');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledTimes(1);
    finish();
    await expect(first).resolves.toBe('granted');
  });
});
