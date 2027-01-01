type PaymentFailureLanguage = 'ru' | 'en' | 'es';

const ACCOUNT_CONFLICT_REASONS = new Set([
  'RUSTORE_PURCHASE_OWNED_BY_ANOTHER_USER',
  'RUSTORE_PURCHASE_USER_MISMATCH',
]);

export function paymentFailureCopy(
  reason: unknown,
  language: PaymentFailureLanguage,
): string | null {
  const code = String(reason || '').trim();
  const ru = language === 'ru';
  const es = language === 'es';
  if (ACCOUNT_CONFLICT_REASONS.has(code)) {
    if (ru) return 'Эта покупка уже связана с другим аккаунтом NEBO. Войди в исходный аккаунт или открой «Меню → Поддержка». Повторно покупать не нужно.';
    if (es) return 'Esta compra ya está vinculada a otra cuenta de NEBO. Inicia sesión en la cuenta original o abre Menú → Soporte. No vuelvas a comprarla.';
    return 'This purchase is linked to another NEBO account. Sign in to the original account or open Menu → Support. Do not buy it again.';
  }
  if (code === 'RUSTORE_PURCHASE_PRODUCT_MISMATCH') {
    if (ru) return 'RuStore вернул покупку для другого тарифа. Не покупай повторно, открой «Меню → Поддержка».';
    if (es) return 'RuStore devolvió una compra para otro plan. No vuelvas a comprarla, abre Menú → Soporte.';
    return 'RuStore returned a purchase for another plan. Do not buy it again, open Menu → Support.';
  }
  if (code === 'RUSTORE_PURCHASE_ID_REQUIRED') {
    if (ru) return 'RuStore не передал номер покупки. Не покупай повторно, открой «Меню → Поддержка».';
    if (es) return 'RuStore no envió el número de compra. No vuelvas a comprarla, abre Menú → Soporte.';
    return 'RuStore did not return a purchase ID. Do not buy it again, open Menu → Support.';
  }
  if (code === 'RECOVERY_IDENTITY_REQUIRED') {
    if (ru) return 'Чтобы восстановить покупку, привяжи VK ID, Яндекс или email в разделе аккаунта и проверь снова.';
    if (es) return 'Para restaurar la compra, vincula tu correo o cuenta en la sección de cuenta e inténtalo de nuevo.';
    return 'To restore the purchase, link VK ID, Yandex, or email in Account and try again.';
  }
  if (code === 'RUSTORE_SUBSCRIPTION_PAUSED') {
    if (ru) return 'Подписка приостановлена в RuStore. Открой управление подпиской и проверь способ оплаты, повторно покупать не нужно.';
    if (es) return 'La suscripción está pausada en RuStore. Abre la gestión de suscripciones y revisa tu método de pago; no vuelvas a comprarla.';
    return 'The subscription is paused in RuStore. Open subscription management and check the payment method, do not buy it again.';
  }
  if (code === 'RUSTORE_PREMIUM_NOT_CONFIRMED') {
    if (ru) return 'RuStore не подтвердил активный Premium. Проверь статус подписки или восстанови покупку, повторно покупать не нужно.';
    if (es) return 'RuStore no confirmó un plan Premium activo. Revisa el estado de la suscripción o restaura la compra; no vuelvas a comprarla.';
    return 'RuStore did not confirm an active Premium subscription. Check its status or restore the purchase, do not buy it again.';
  }
  if (code === 'RUSTORE_SANDBOX_NOT_ALLOWED') {
    if (ru) return 'Тестовый платёж RuStore доступен только для аккаунта тестировщика. Выключи «Режим тестирования» в RuStore Консоли или войди под аккаунтом тестировщика.';
    if (es) return 'Los pagos de prueba de RuStore solo están disponibles para cuentas de prueba autorizadas.';
    return 'RuStore sandbox test payments are only allowed for authorized tester accounts.';
  }
  return null;
}
