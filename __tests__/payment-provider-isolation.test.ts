jest.mock('../services/telegramStarsPayment', () => ({
  requestStarsPayment: jest.fn(),
}));
jest.mock('../services/rustorePayService', () => ({
  requestRuStorePayment: jest.fn(),
}));
jest.mock('../services/googlePlayBillingService', () => ({
  requestGooglePlayPayment: jest.fn(),
}));

import { getPaymentProvider } from '../services/paymentProvider';
import { requestStarsPayment } from '../services/telegramStarsPayment';
import { requestRuStorePayment } from '../services/rustorePayService';
import { requestGooglePlayPayment } from '../services/googlePlayBillingService';

const profile = { id: '42', language: 'ru' } as any;
const telegram = requestStarsPayment as jest.MockedFunction<typeof requestStarsPayment>;
const rustore = requestRuStorePayment as jest.MockedFunction<typeof requestRuStorePayment>;
const googlePlay = requestGooglePlayPayment as jest.MockedFunction<typeof requestGooglePlayPayment>;

describe('payment provider isolation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('only asks Telegram Stars on the telegram channel', async () => {
    telegram.mockResolvedValue('paid');
    await expect(getPaymentProvider('telegram').purchase(profile, 'premium_week')).resolves.toEqual({ status: 'completed' });
    expect(telegram).toHaveBeenCalledTimes(1);
    expect(rustore).not.toHaveBeenCalled();
    expect(googlePlay).not.toHaveBeenCalled();
  });

  it('keeps an unresolved Telegram invoice pending instead of reporting payment success', async () => {
    telegram.mockResolvedValue('pending');
    await expect(getPaymentProvider('telegram').purchase(profile, 'premium_week')).resolves.toEqual({
      status: 'pending',
      reason: 'TELEGRAM_STARS_CONFIRMATION_PENDING',
    });
    expect(rustore).not.toHaveBeenCalled();
    expect(googlePlay).not.toHaveBeenCalled();
  });

  it('only asks RuStore Pay on the rustore channel', async () => {
    rustore.mockResolvedValue({ status: 'completed' });
    await expect(getPaymentProvider('rustore', '1').purchase(profile, 'premium_week')).resolves.toEqual({ status: 'completed' });
    expect(rustore).toHaveBeenCalledTimes(1);
    expect(telegram).not.toHaveBeenCalled();
    expect(googlePlay).not.toHaveBeenCalled();
  });

  it('keeps RuStore purchases disabled until monetization is explicitly enabled', async () => {
    await expect(getPaymentProvider('rustore', '0').purchase(profile, 'premium_week')).resolves.toEqual({
      status: 'unavailable',
      reason: 'PAYMENTS_NOT_AVAILABLE_ON_THIS_CHANNEL',
    });
    expect(rustore).not.toHaveBeenCalled();
    expect(googlePlay).not.toHaveBeenCalled();
  });

  it('only asks Google Play Billing on the google_play channel', async () => {
    googlePlay.mockResolvedValue({ status: 'completed' });
    await expect(getPaymentProvider('google_play').purchase(profile, 'premium_month')).resolves.toEqual({ status: 'completed' });
    expect(googlePlay).toHaveBeenCalledTimes(1);
    expect(telegram).not.toHaveBeenCalled();
    expect(rustore).not.toHaveBeenCalled();
  });

  it('disables Google Play Billing when explicitly turned off', async () => {
    await expect(getPaymentProvider('google_play', '0', '0').purchase(profile, 'premium_month')).resolves.toEqual({
      status: 'unavailable',
      reason: 'PAYMENTS_NOT_AVAILABLE_ON_THIS_CHANNEL',
    });
    expect(googlePlay).not.toHaveBeenCalled();
    expect(telegram).not.toHaveBeenCalled();
    expect(rustore).not.toHaveBeenCalled();
  });

  it('does not start external payment for development', async () => {
    await expect(getPaymentProvider('development').purchase(profile, 'premium_week')).resolves.toEqual({
      status: 'unavailable',
      reason: 'PAYMENTS_NOT_AVAILABLE_ON_THIS_CHANNEL',
    });
    expect(telegram).not.toHaveBeenCalled();
    expect(rustore).not.toHaveBeenCalled();
    expect(googlePlay).not.toHaveBeenCalled();
  });
});
