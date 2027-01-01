import { BookOpen, CalendarDays, Headphones, HeartHandshake, Sparkles, Users, Wind } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { UserProfile } from '../types';
import type { PremiumPlanId } from '../lib/premiumPricing';
import type { PaywallContext } from '../lib/paywallContext';
import { hasActivePremium, PREMIUM_SAVED_PERSON_LIMIT } from '../lib/accessMatrix';
import { lumiaSelectionHaptic } from '../lib/haptics';
import {
  canUseRuStorePay,
  canUseTelegramStars,
  resolveDistributionChannel,
} from '../lib/distributionChannel';
import {
  loadRuStoreProducts,
  type RuStoreProduct,
} from '../services/rustorePayService';
import { extractRuStoreSubscriptionPricing } from '../lib/rustorePricing';
import { STORE_RELEASE_CONFIG } from '../lib/storeReleaseConfig';
import { AppTopBar } from '../components/lumia-ui/AppTopBar';
import { NeboPlusCard } from '../components/nebo/NeboPlusCard';
import type { PurchaseRestoreStatus } from '../services/paymentProvider';
import { loadTelegramPremiumPlans } from '../services/paymentPlanCatalog';
import { paymentFailureCopy } from '../lib/paymentFailureCopy';
import {
  getNatalReportAnswer,
  isNatalReportAnswerKey,
  localizeNatalReportText,
} from '../lib/natalReading/reportCatalog';
import { tr, trf } from '../lib/i18n';

export type PaywallPurchaseStatus =
  | 'completed'
  | 'pending'
  | 'cancelled'
  | 'failed'
  | 'unavailable'
  | 'recovery_required';

interface PaywallProps {
  profile: UserProfile;
  context: PaywallContext;
  onPurchase: (planId: PremiumPlanId) => Promise<PaywallPurchaseStatus | void>;
  onClose: () => void;
  onContinueFree: () => void;
  onRestore: () => Promise<PurchaseRestoreStatus>;
  onManageSubscription?: () => Promise<boolean> | boolean;
  onPlanSelected?: (planId: PremiumPlanId) => void;
  initialPlanId?: PremiumPlanId;
  resumeNotice?: string | null;
  embedded?: boolean;
}

type CatalogPlan = {
  id: PremiumPlanId;
  periodLabel: string;
  priceLabel: string;
  introPriceLabel?: string | null;
  introPeriodLabel?: string | null;
  introKind?: 'promo' | 'trial' | null;
  autoRenew: boolean;
  product?: RuStoreProduct;
};

const RUSTORE_PLAN_ORDER: PremiumPlanId[] = ['premium_month', 'premium_quarter', 'premium_year'];

const PLAN_MONTHS: Partial<Record<string, number>> = { premium_month: 1, premium_quarter: 3, premium_year: 12 };

const BENEFIT_ICONS = [Headphones, CalendarDays, Sparkles, HeartHandshake, Users, BookOpen, Wind];

/** «300 ₽ в месяц» from the plan's own price label; nothing when the price cannot be read or the plan is a single month. */
function perMonthLabel(planId: string, priceLabel: string, ru: boolean): string | null {
  const months = PLAN_MONTHS[planId];
  if (!months || months < 2) return null;
  const match = /^\s*(\d[\d\s .,]*\d|\d)\s*([^\d\s.,].*)$/u.exec(priceLabel);
  if (!match) return null;
  const amount = Number.parseFloat(match[1].replace(/[\s ]/gu, '').replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = match[2].trim();
  return `${Math.round(amount / months)} ${unit} ${ru ? 'в месяц' : tr('a month')}`;
}

const TELEGRAM_PLAN_ORDER: PremiumPlanId[] = [
  'premium_week',
  'premium_month',
  'premium_quarter',
  'premium_year',
];
const DEFAULT_PERIODS: Record<PremiumPlanId, { ru: string; en: string }> = {
  premium_week: { ru: '1 неделя', en: '1 week' },
  premium_month: { ru: '1 месяц', en: '1 month' },
  premium_quarter: { ru: '3 месяца', en: '3 months' },
  premium_year: { ru: '1 год', en: '1 year' },
};
const CONTEXT_COPY: Record<PaywallContext['placement'], { ru: string; en: string }> = {
  today: {
    ru: 'Личные прогнозы, подробные разборы и совместимость по картам.',
    en: 'Personal forecasts, detailed readings, and two-chart compatibility.',
  },
  stories: { ru: 'Откроются все сериалы, все серии сразу и новый рассказ каждый месяц.', en: 'Every series, every episode at once and a new story each month will open.' },
  sounds: { ru: 'Откроются все истории для сна и весь архив.', en: 'Every bedtime story and the whole archive will open.' },
  tests: { ru: 'Откроются все тесты с разбором и сравнением с твоей картой.', en: 'Every test with its reading and a comparison with your chart will open.' },
  antistress: { ru: 'Откроются все техники дыхания, тело, привычки и дневник напряжения.', en: 'Every breathing technique, the body practice, habits and the tension diary will open.' },
  matrix: { ru: 'Откроется матрица целиком: деньги, отношения, возрасты и полный разбор.', en: 'The full matrix will open: money, relationships, life stages and the full reading.' },
  week: { ru: 'Откроется твоя личная неделя.', en: 'Your personal week will open.' },
  month: { ru: 'Откроется твой личный месяц.', en: 'Your personal month will open.' },
  deep_natal: { ru: 'Откроются все разделы твоей натальной карты.', en: 'Every topic in your natal chart will open.' },
  personality_deep: { ru: 'Откроется глубокий разбор личности.', en: 'Your deep personality reading will open.' },
  natal_questions: { ru: 'Вернёмся к вопросу по сохранённой карте.', en: 'We will return to your saved-chart question.' },
  compatibility_by_charts: { ru: 'Откроется совместимость по двум рассчитанным картам.', en: 'Two-chart compatibility will open.' },
  saved_people: { ru: 'Откроются дополнительные сохранённые люди.', en: 'Additional saved people will open.' },
  settings: { ru: 'Личные прогнозы, подробные разборы и совместимость по картам.', en: 'Personal forecasts, detailed readings, and two-chart compatibility.' },
};

function formatCatalogDuration(duration: string, language: 'ru' | 'en'): string {
  const normalized = duration.trim().toUpperCase();
  const labels: Record<string, { ru: string; en: string }> = {
    P3D: { ru: '3 дня', en: '3 days' },
    P7D: { ru: '7 дней', en: '7 days' },
    P14D: { ru: '14 дней', en: '14 days' },
    P1M: { ru: '1 месяц', en: '1 month' },
    P3M: { ru: '3 месяца', en: '3 months' },
    P1Y: { ru: '1 год', en: '1 year' },
    P12M: { ru: '1 год', en: '1 year' },
  };
  return labels[normalized]?.[language] || duration;
}

function formatCatalogDays(days: number, language: 'ru' | 'en'): string {
  const exactPlanId = ({
    7: 'premium_week',
    30: 'premium_month',
    90: 'premium_quarter',
    365: 'premium_year',
  } as Partial<Record<number, PremiumPlanId>>)[days];
  if (exactPlanId) return DEFAULT_PERIODS[exactPlanId][language];
  return language === 'ru' ? `${days} дн.` : trf('{0} days', days);
}

export const Paywall: React.FC<PaywallProps> = ({
  profile,
  context,
  onPurchase,
  onClose,
  onContinueFree,
  onRestore,
  onManageSubscription,
  onPlanSelected,
  initialPlanId = 'premium_quarter',
  resumeNotice,
  embedded = false,
}) => {

  const language: 'ru' | 'en' = profile.language === 'en' ? 'en' : 'ru';
  const ru = language === 'ru';
  const distributionChannel = resolveDistributionChannel();
  const rustorePaymentsEnabled = canUseRuStorePay(distributionChannel);
  const telegramPaymentsEnabled = canUseTelegramStars(distributionChannel);
  const paymentCatalogEnabled = rustorePaymentsEnabled || telegramPaymentsEnabled;
  const planOrder = telegramPaymentsEnabled ? TELEGRAM_PLAN_ORDER : RUSTORE_PLAN_ORDER;
  const alreadyPremium = hasActivePremium(profile);
  const canManageInRuStore = rustorePaymentsEnabled
    && profile.premiumEntitlement?.source === 'rustore';
  const natalAnswer = context.placement === 'deep_natal'
    && isNatalReportAnswerKey(context.returnEntityId)
      ? getNatalReportAnswer(context.returnEntityId)
      : null;
  const natalAnswerTitle = natalAnswer
    ? localizeNatalReportText(natalAnswer.title, language)
    : null;
  const [selected, setSelected] = useState<PremiumPlanId>(initialPlanId);
  const [plans, setPlans] = useState<Partial<Record<PremiumPlanId, CatalogPlan>>>({});
  const [catalogState, setCatalogState] = useState<
    'loading' | 'ready' | 'not_configured' | 'empty' | 'error'
  >(
    paymentCatalogEnabled ? 'loading' : 'not_configured',
  );
  const [catalogRetryToken, setCatalogRetryToken] = useState(0);
  const [paying, setPaying] = useState(false);
  const [purchaseState, setPurchaseState] = useState<'idle' | 'pending' | 'failed'>('idle');
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState(false);
  const [restoreFailureReason, setRestoreFailureReason] = useState('');
  const [restorePending, setRestorePending] = useState(false);
  const [managingSubscription, setManagingSubscription] = useState(false);
  const [manageError, setManageError] = useState(false);
  const checkoutRef = useRef<HTMLElement | null>(null);
  const [checkoutHeight, setCheckoutHeight] = useState(0);

  useEffect(() => {
    if (!embedded || alreadyPremium) return;
    const checkout = checkoutRef.current;
    if (!checkout) return;

    const updateHeight = () => setCheckoutHeight(checkout.getBoundingClientRect().height);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(checkout);
    return () => observer.disconnect();
  }, [embedded, alreadyPremium]);

  useEffect(() => {
    let cancelled = false;
    setPlans({});
    if (!paymentCatalogEnabled) {
      setCatalogState('not_configured');
      return;
    }
    setCatalogState('loading');

    const catalogRequest: Promise<Partial<Record<PremiumPlanId, CatalogPlan>>> = rustorePaymentsEnabled
      ? loadRuStoreProducts().then((products) => {
        const entries: Array<readonly [PremiumPlanId, CatalogPlan]> = [];
        for (const [rawId, product] of Object.entries(products)) {
          const id = rawId as PremiumPlanId;
          if (
            !RUSTORE_PLAN_ORDER.includes(id)
            || !product
            || product.type !== 'SUBSCRIPTION'
            || !product.subscriptionInfo
          ) continue;
          const pricing = extractRuStoreSubscriptionPricing(product);
          if (!pricing.mainDuration || !pricing.mainPriceLabel) continue;
          entries.push([id, {
            id,
            periodLabel: formatCatalogDuration(pricing.mainDuration, language),
            priceLabel: pricing.mainPriceLabel,
            introPriceLabel: pricing.introPriceLabel,
            introPeriodLabel: pricing.introDuration ? formatCatalogDuration(pricing.introDuration, language) : null,
            introKind: pricing.introKind,
            autoRenew: true,
            product,
          }]);
        }
        return Object.fromEntries(entries) as Partial<Record<PremiumPlanId, CatalogPlan>>;
      })
      : loadTelegramPremiumPlans().then((telegramPlans) => Object.fromEntries(
        telegramPlans.map((plan) => [plan.id, {
          id: plan.id,
          periodLabel: formatCatalogDays(plan.days, language),
          priceLabel: `${plan.stars} Stars`,
          autoRenew: false,
        }]),
      ) as Partial<Record<PremiumPlanId, CatalogPlan>>);

    void catalogRequest
      .then((nextPlans) => {
        if (cancelled) return;
        setPlans(nextPlans);
        const available = planOrder.filter((id) => nextPlans[id]);
        setSelected((current) => nextPlans[current]
          ? current
          : nextPlans.premium_quarter ? 'premium_quarter' : available[0] || current);
        setCatalogState(available.length ? 'ready' : 'empty');
      })
      .catch(() => {
        if (!cancelled) setCatalogState('error');
      });

    return () => { cancelled = true; };
  }, [
    catalogRetryToken,
    language,
    paymentCatalogEnabled,
    planOrder,
    rustorePaymentsEnabled,
  ]);

  const visiblePlans = useMemo(
    () => planOrder.map((id): CatalogPlan => plans[id] || ({
      id,
      periodLabel: DEFAULT_PERIODS[id][language],
      priceLabel: '',
      autoRenew: rustorePaymentsEnabled,
    })),
    [language, planOrder, plans, rustorePaymentsEnabled],
  );
  const selectedPlan = plans[selected] || null;
  const selectedIntroClause = selectedPlan?.introKind === 'promo' && selectedPlan.introPriceLabel && selectedPlan.introPeriodLabel
    ? (ru
      ? ` Стартовый период: ${selectedPlan.introPriceLabel} за ${selectedPlan.introPeriodLabel} при первой подписке (итоговую цену подтвердит RuStore перед оплатой).`
      : trf(' Introductory period: {0} for {1} for new subscribers (RuStore confirms final eligibility before payment).', selectedPlan.introPriceLabel, selectedPlan.introPeriodLabel))
    : selectedPlan?.introKind === 'trial' && selectedPlan.introPeriodLabel
      ? (ru
        ? ` Пробный период: ${selectedPlan.introPeriodLabel} бесплатно при первой подписке (применимость подтвердит RuStore перед оплатой).`
        : trf(' Trial period: {0} free for new subscribers (RuStore confirms final eligibility before payment).', selectedPlan.introPeriodLabel))
      : '';
  const catalogLoading = catalogState === 'loading';
  const operationBusy = paying
    || restoring
    || managingSubscription
    || restorePending;
  const planSelectionLocked = operationBusy || purchaseState === 'pending';
  const purchaseActionLocked = operationBusy
    || (purchaseState === 'pending' && !telegramPaymentsEnabled);

  const missingPriceLabel = catalogLoading
    ? (ru ? 'Загрузка…' : tr('Loading…'))
    : catalogState === 'error'
      ? (ru ? 'Нет цены' : tr('No price'))
      : (ru ? 'Цена позже' : tr('Price later'));

  const selectPlan = (planId: PremiumPlanId) => {
    if (planSelectionLocked) return;
    lumiaSelectionHaptic();
    setSelected(planId);
    setPurchaseState('idle');
    onPlanSelected?.(planId);
  };

  const buy = async () => {
    if (purchaseActionLocked || !selectedPlan) return;
    lumiaSelectionHaptic();
    setPurchaseState('idle');
    setPaying(true);
    try {
      const result = await onPurchase(selectedPlan.id);
      if (result === 'pending') setPurchaseState('pending');
      else if (result === 'failed' || result === 'unavailable') setPurchaseState('failed');
      else setPurchaseState('idle');
    } catch {
      setPurchaseState('failed');
    } finally {
      setPaying(false);
    }
  };

  const restore = async () => {
    if (restoring || paying || managingSubscription) return;
    setRestoreError(false);
    setRestoreFailureReason('');
    setRestorePending(false);
    setRestoring(true);
    try {
      const result = await onRestore();
      if (result === 'pending') setRestorePending(true);
    } catch (error) {
      setRestoreError(true);
      setRestoreFailureReason(error instanceof Error ? error.message : '');
      // The service keeps the durable checkout marker, so unlocking the CTA is
      // safe: the next attempt reconciles that order instead of creating one.
      setPurchaseState('idle');
    } finally {
      setRestoring(false);
    }
  };

  const manageSubscription = async () => {
    if (!onManageSubscription || managingSubscription || restoring || paying) return;
    setManageError(false);
    setManagingSubscription(true);
    try {
      const opened = await onManageSubscription();
      if (!opened) setManageError(true);
    } catch {
      setManageError(true);
    } finally {
      setManagingSubscription(false);
    }
  };

  const benefits = ru
    ? [
        { title: 'Натальный разбор целиком', description: 'Все главы о тебе и вопросы о своей карте', image: '/assets/premium/natal-chart.webp' },
        { title: 'Матрица судьбы и числа имени', description: 'Матрица полностью и что говорит твоё имя', image: '/assets/home-tiles/future.webp' },
        { title: 'Расклады таро и рун', description: 'Без ограничений, на любой вопрос', image: '/assets/tarot/star.webp' },
        { title: 'Совместимость', description: 'Разбор вашей пары по двум картам', image: '/assets/home-tiles/compatibility.webp' },
        { title: 'Мои карты', description: `Своя + до ${PREMIUM_SAVED_PERSON_LIMIT} карт других людей`, image: '/assets/premium/saved-cards.webp' },
        { title: 'Личные прогнозы', description: 'Неделя, месяц, хорошие даты и все лунные календари', image: '/assets/home-tiles/future.webp' },
        { title: 'Рассказы, антистресс и тесты', description: 'Все серии, техники дыхания и тесты', image: '/assets/home-tiles/stories.webp' },
      ]
    : [
        { title: 'Personal forecasts', description: 'Week and month ahead, lucky days', image: '/assets/home-tiles/future.webp' },
        { title: 'Birth chart reading', description: 'Character, relationships, work, money, and your questions', image: '/assets/premium/natal-chart.webp' },
        { title: 'Compatibility', description: 'Your relationship through two saved charts', image: '/assets/home-tiles/compatibility.webp' },
        { title: 'My charts', description: `Yours + up to ${PREMIUM_SAVED_PERSON_LIMIT} other people`, image: '/assets/premium/saved-cards.webp' },
        { title: 'Stories and bedtime tales', description: 'Every series, a new story each month and the whole archive', image: '/assets/home-tiles/stories.webp' },
        { title: 'Anti-stress and tests', description: 'Every breathing technique, the diary, habits and all tests', image: '/assets/home-tiles/antistress.webp' },
      ];
  const renewalId = `premium-renewal-${context.paywallInstanceId}`;

  return (
    <div
      className={`fresh-page pw2 ${embedded ? 'pw2--embedded' : 'pw2--overlay'}`}
      style={embedded && !alreadyPremium ? { paddingBottom: checkoutHeight } : undefined}
      data-paywall-instance-id={context.paywallInstanceId}
      data-paywall-placement={context.placement}
      data-paywall-mode={embedded ? 'embedded' : 'overlay'}
      data-close-label={ru ? 'Закрыть' : tr('Close')}
    >
      {!embedded ? <AppTopBar title="NEBO Plus" onBack={onClose} /> : null}
      <div className="pw2-content">
        <div className={`pw2-intro${alreadyPremium ? '' : ' is-sell'}`}>
          <NeboPlusCard name={profile.name?.trim() || (ru ? 'Ты' : tr('You'))} label={ru ? 'Участник' : tr('Member')} />
          <p className="pw2-kicker">NEBO Plus</p>
          <h1 className="pw2-title">
            {alreadyPremium
              ? (ru ? 'Всё уже открыто' : tr('You have full access'))
              : natalAnswerTitle
                ? (ru ? 'Больше о тебе' : tr('More about you'))
                : (ru ? 'Всё в NEBO открыто' : tr('All of NEBO, open'))}
          </h1>
          <p className="pw2-sub">
            {alreadyPremium
              ? (ru ? 'Пользуйся всеми возможностями Plus.' : tr('Enjoy every Plus feature.'))
              : natalAnswerTitle
                ? (ru ? `Продолжим с «${natalAnswerTitle}».` : trf('Continue with “{0}”.', natalAnswerTitle))
                : CONTEXT_COPY[context.placement][language]}
          </p>
        </div>

        <section className="pw2-included" aria-label={ru ? 'Что откроется' : tr('What’s included')}>
          <dl className="pw2-benefits">
            {benefits.map((benefit) => <div key={benefit.title} style={{ '--benefit-img': `url(${benefit.image})` } as React.CSSProperties}><dt>{benefit.title}</dt><dd>{benefit.description}</dd></div>)}
          </dl>
        </section>

        {resumeNotice ? <p className="pw2-state" role="status">{resumeNotice}</p> : null}

        {alreadyPremium ? (
          <section className="pw2-active" aria-labelledby="pw2-active-title">
            <h2 id="pw2-active-title">{ru ? 'Plus уже активен' : tr('Plus is already active')}</h2>
            {canManageInRuStore ? (
              <p>{ru ? 'Управление и отмена, в RuStore: Профиль → Подписки.' : tr('Manage or cancel in RuStore: Profile → Subscriptions.')}</p>
            ) : null}
            {canManageInRuStore && onManageSubscription ? (
              <button type="button" className="pw2-cta" onClick={() => void manageSubscription()} disabled={managingSubscription} aria-busy={managingSubscription}>
                {managingSubscription
                  ? (ru ? 'Открываем RuStore…' : tr('Opening RuStore…'))
                  : (ru ? 'Управлять подпиской' : tr('Manage subscription'))}
              </button>
            ) : !embedded ? (
              <button type="button" className="pw2-cta" onClick={onClose}>{ru ? 'Продолжить' : tr('Continue')}</button>
            ) : null}
            {manageError ? (
              <p className="pw2-state" role="alert">{ru ? 'Не удалось открыть управление подпиской. Открой раздел подписок в RuStore.' : tr('Could not open subscription management. Open Subscriptions in RuStore.')}</p>
            ) : null}
          </section>
        ) : (
          <section className="pw2-purchase" aria-labelledby="pw2-plan-title">
            <div className="pw2-section-heading">
              <h2 id="pw2-plan-title" className="pw2-section-title">{ru ? 'Выбери срок' : tr('Choose a term')}</h2>
              <p>{ru ? 'Все функции в каждом тарифе' : tr('Every plan includes all features')}</p>
            </div>
            <div className={`pw2-plans${visiblePlans.length === 4 ? ' pw2-plans--four' : ''}`} role="radiogroup" aria-label={ru ? 'Тариф Premium' : tr('Premium plan')}>
              {visiblePlans.map((plan) => {
                const isSelected = plan.id === selected;
                const hasCatalogPrice = Boolean(plans[plan.id]);
                const price = hasCatalogPrice ? plan.priceLabel : missingPriceLabel;
                return (
                  <label key={plan.id} data-plan-id={plan.id} className={`pw2-plan ${isSelected ? 'is-sel' : ''}`}>
                    {plan.id === 'premium_year' ? <span className="pw2-plan-badge">{ru ? 'дешевле в месяц' : tr('cheaper per month')}</span> : null}
                    <input
                      className="pw2-plan-control"
                      type="radio"
                      name={`premium-plan-${context.paywallInstanceId}`}
                      aria-label={`${plan.periodLabel} - ${price}`}
                      checked={isSelected}
                      disabled={planSelectionLocked || !hasCatalogPrice}
                      onChange={() => selectPlan(plan.id)}
                    />
                    <div className="pw2-plan-heading">
                      <p className="pw2-plan-period">{plan.periodLabel}</p>
                      <p className="pw2-plan-selected" aria-hidden="true">{(hasCatalogPrice ? perMonthLabel(plan.id, plan.priceLabel, ru) : null) ?? (isSelected ? (ru ? 'Выбрано' : tr('Selected')) : (ru ? 'Полный доступ' : tr('Full access')))}</p>
                    </div>
                    <p className={`pw2-plan-price ${hasCatalogPrice ? '' : 'is-placeholder'}`}>{price}</p>
                  </label>
                );
              })}
            </div>
            {catalogLoading ? <p className="pw2-state" role="status">{telegramPaymentsEnabled ? (ru ? 'Получаем цены в Stars…' : tr('Loading Stars prices…')) : (ru ? 'Получаем цены из RuStore…' : tr('Loading RuStore prices…'))}</p> : null}
            {catalogState === 'not_configured' ? <p className="pw2-state" role="status">{ru ? 'Покупки недоступны в этой версии приложения.' : tr('Purchases are unavailable in this version of the app.')}</p> : null}
            {catalogState === 'empty' ? <p className="pw2-state" role="status">{ru ? 'Сейчас нет доступных тарифов. Попробуй зайти позже.' : tr('No plans are available right now. Please try again later.')}</p> : null}
            {catalogState === 'error' ? (
              <div className="pw2-catalog-error" role="alert">
                <p className="pw2-state">{ru ? 'Не удалось загрузить цены. Проверь интернет и попробуй ещё раз.' : tr('Could not load prices. Check your connection and try again.')}</p>
                <button type="button" className="pw2-retry" onClick={() => setCatalogRetryToken((value) => value + 1)}>{ru ? 'Загрузить цены' : tr('Reload prices')}</button>
              </div>
            ) : null}
          </section>
        )}

        <div className="pw2-foot">
          <p>{ru ? 'Базовый разбор своей карты остаётся бесплатным.' : tr('Your basic birth chart reading stays free.')}</p>
          <a href={STORE_RELEASE_CONFIG.termsUrl} target="_blank" rel="noreferrer">{ru ? 'Условия использования' : tr('Terms of use')}</a>
          {' · '}
          <a href={STORE_RELEASE_CONFIG.privacyUrl} target="_blank" rel="noreferrer">{ru ? 'Политика конфиденциальности' : tr('Privacy policy')}</a>
        </div>
      </div>

      {!alreadyPremium ? (
        <footer ref={checkoutRef} className="pw2-checkout" aria-label={ru ? 'Оформление Plus' : tr('Plus checkout')}>
          <div className="pw2-checkout-inner">
            <div className="pw2-selection-summary" aria-live="polite" aria-atomic="true">
              <p>{selectedPlan ? `NEBO Plus · ${selectedPlan.periodLabel}` : 'NEBO Plus'}</p>
              <p className="pw2-selection-price">{selectedPlan?.priceLabel || missingPriceLabel}</p>
            </div>
            <p id={renewalId} className="pw2-legal">
              {selectedPlan
                ? selectedPlan.autoRenew
                  ? (ru
                      ? `Автопродление: ${selectedPlan.priceLabel} за ${selectedPlan.periodLabel}.${selectedIntroClause} Отмена в RuStore: Профиль → Подписки.` : trf('Renews at {0} per {1}.{2} Cancel in RuStore: Profile → Subscriptions.', selectedPlan.priceLabel, selectedPlan.periodLabel, selectedIntroClause))
                  : (ru ? `Разовая оплата: ${selectedPlan.priceLabel}. Без автопродления.` : trf('One-time payment: {0}. No auto-renewal.', selectedPlan.priceLabel))
                : (ru ? 'Оплата будет доступна после загрузки цены.' : tr('Checkout is available once the price loads.'))}
            </p>
            <button
              type="button"
              className="pw2-cta"
              onClick={() => void buy()}
              aria-busy={paying}
              aria-describedby={renewalId}
              disabled={purchaseActionLocked || catalogLoading || !selectedPlan}
            >
              {paying
                ? (telegramPaymentsEnabled ? (ru ? 'Открываем Telegram…' : tr('Opening Telegram…')) : (ru ? 'Открываем RuStore…' : tr('Opening RuStore…')))
                : purchaseState === 'pending'
                  ? (telegramPaymentsEnabled
                      ? (ru ? 'Проверить оплату' : tr('Check payment'))
                      : (ru ? 'Оплата обрабатывается' : tr('Payment is processing')))
                  : selectedPlan
                    ? (telegramPaymentsEnabled ? (ru ? 'Оплатить Stars' : tr('Pay with Stars')) : (ru ? 'Оформить Plus' : tr('Get Plus')))
                    : (ru ? 'Покупка сейчас недоступна' : tr('Purchase is unavailable'))}
            </button>
            {purchaseState === 'pending' ? (
              <p className="pw2-state" role="status">{telegramPaymentsEnabled
                ? (ru ? 'Telegram подтверждает оплату. Нажми «Проверить оплату», новый счёт не откроется.' : tr('Telegram is confirming payment. Check payment without opening another invoice.'))
                : (ru ? 'RuStore подтверждает оплату. Проверь статус через «Восстановить покупку», повторно платить не нужно.' : tr('RuStore is confirming payment. Use Restore purchase to check, do not pay again.'))}</p>
            ) : null}
            {purchaseState === 'failed' ? <p className="pw2-state" role="alert">{ru ? 'Не удалось открыть оплату. Проверь интернет и попробуй ещё раз.' : tr('Could not open checkout. Check your connection and try again.')}</p> : null}
            {!embedded || rustorePaymentsEnabled ? (
              <div className="pw2-secondary-actions">
                {!embedded ? <button type="button" className="pw2-free" onClick={onContinueFree}>{ru ? 'Остаться на Free' : tr('Stay on Free')}</button> : null}
                {rustorePaymentsEnabled ? (
                  <button type="button" className="pw2-free" onClick={() => void restore()} disabled={restoring || paying || managingSubscription} aria-busy={restoring}>
                    {restoring ? (ru ? 'Проверяем покупки…' : tr('Checking purchases…')) : (ru ? 'Восстановить покупки' : tr('Restore purchases'))}
                  </button>
                ) : null}
              </div>
            ) : null}
            {rustorePaymentsEnabled && restoreError ? (
              <p className="pw2-state" role="alert">{paymentFailureCopy(restoreFailureReason, language) || (ru ? 'Не удалось восстановить покупку. Проверь RuStore и интернет.' : tr('Could not restore the purchase. Check RuStore and your connection.'))}</p>
            ) : rustorePaymentsEnabled && restorePending ? (
              <p className="pw2-state" role="status">{ru ? 'RuStore ещё подтверждает покупку. Проверь чуть позже, повторно покупать не нужно.' : tr('RuStore is still confirming the purchase. Check again shortly, do not buy it again.')}</p>
            ) : null}
          </div>
        </footer>
      ) : null}
    </div>
  );
};
