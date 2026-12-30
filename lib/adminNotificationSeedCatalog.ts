import type { AdminNotificationTargetSegment, NotificationSlot } from '../types';
import {
  getNotificationSlotConfig,
  getNotificationSlotDefaultDeepLink,
  type NotificationRepeatMode,
} from './notificationSlotCatalog';

export type LegacyNotificationSeed = {
  title: string;
  bodyRu: string;
  bodyEn: string;
  kind: 'personal' | 'broadcast' | 'both';
  assetId?: number | null;
  isActive?: boolean;
};

export type ScheduledNotificationSeed = {
  name: string;
  slot: NotificationSlot;
  targetSegment: AdminNotificationTargetSegment | null;
  text: string;
  buttonText: string;
  deepLink: string;
  visualMode: 'none';
  isActive: boolean;
  notes: string;
  schedules: Array<{
    sendTime: string;
    timezone: string;
    repeatMode: NotificationRepeatMode;
    isActive: boolean;
  }>;
};

const DEFAULT_TIMEZONE = 'Europe/Moscow';

const MORNING_MESSAGES = [
  'Кофе скоро остынет, а свежий гороскоп ещё горячий. Посмотрим, где сегодня твоё везение?',
  'Спойлер на сегодня уже открыт: где стоит поднажать, а на что лучше не тратить нервы.',
  'Гороскоп на сегодня читается за 30 секунд - быстрее, чем закипает чайник.',
  'Перед первым важным делом проверь, где сегодня ветер в спину, а где лучше не спешить.',
  'Мы проверили расклад на сегодня: есть пара ходов, которые сэкономят тебе полдня.',
  'Новый день - новый личный гороскоп. Загляни на полминуты, пока дела не закрутили.',
  'Если думаешь, с какой ноги вставать - в утреннем гороскопе уже есть подсказка.',
  'Свежий гороскоп на сегодня и новая карта дня уже открыты. Начнём утро красиво?',
  'Не угадывай вслепую: в сегодняшнем гороскопе уже видно, где твой главный козырь.',
  'Один короткий гороскоп с утра - и сразу понятно, на что сегодня делать ставку.',
  'Утренний гороскоп на месте: без воды, занудства и длинных вступлений.',
  'План на день почти собран - осталось сверить его со своим свежим гороскопом.',
];

const DAY_MESSAGES = [
  'День в разгаре - сделай паузу на 30 секунд и проверь свой главный акцент на вторую половину дня.',
  'Если темп разогнался, загляни в свежий гороскоп и посмотри, где сейчас твой лучший ход.',
  'Вторая половина дня обещает быть интереснее первой. Проверь, на что сейчас лучше опереться.',
  'Не тащи день на автомате: пара точных строк иногда выручает лучше длинного списка дел.',
  'Сейчас решает не спешка, а верный акцент - посмотри свой короткий ориентир на день.',
  'Вытяни карту дня на перерыве - посмотрим, что выпадет именно тебе.',
  'Проверь в сегодняшнем гороскопе, где сегодня стоит быть мягче, а где идти смелее.',
  'Короткая пауза по делу: свежий гороскоп и новая заметка в ленте уже открыты.',
];

const EVENING_MESSAGES = [
  'Вечер уже здесь - самое время без спешки подвести итог дня и заглянуть в карту.',
  'День почти сложился: проверь, какой главный вывод сегодня стоит забрать с собой.',
  'Если день был насыщенным, посмотри короткую подсказку на вечер - поможет спокойно выдохнуть.',
  'Перед сном полезно переключить голову: свежая заметка в ленте и твой лунный календарь на завтра уже открыты.',
  'Хороший момент закрыть суету и заранее посмотреть, чем порадует завтрашний день.',
  'Вечерний перерыв на минуту: загляни в трекер настроения и отметь, каким выдался день.',
];

const DAILY_LUMI_MESSAGES = [
  'Загляни на полминуты за свежим гороскопом на сегодня.',
  'Новая карта дня перемешана и ждёт тебя - проверим, что выпадет?',
  'Свежий гороскоп и подборка в ленте уже открыты на главной.',
  'Короткая пауза к вечеру: посмотри, каким выдался день и что намечается завтра.',
];

const UPSELL_MESSAGES = [
  'Полный разбор дня, совместимость и вопросы астрологу открываются в Premium.',
  'Хочешь видеть не только короткий прогноз, но и всю карту целиком? Открой Premium.',
  'В Premium доступны подробные прогнозы на неделю и месяц, личная карта и совместимость.',
  'Бесплатный слой уже открыт, а полная версия всех разделов ждёт в Premium.',
  'Один доступ в Premium открывает разборы, совместимость близких и личные вопросы без ограничений.',
  'Если хочется копнуть глубже по характеру и отношениям, загляни в Premium.',
];

const PROMO_MESSAGES = [
  'Полный разбор совместимости доступен в Premium - удобно сравнить две даты рождения без догадок.',
  'Premium открывает прогнозы на неделю и месяц, полную карту, вопросы астрологу и совместимость.',
  'Если хочешь увидеть отношения или ближайший месяц точнее, открой Premium.',
  'Совместимость, все главы карты и личные вопросы уже собраны в Premium.',
  'Хочешь больше глубины без лишних шагов? В Premium открыты все разделы сразу.',
];

const INACTIVE_3D_MESSAGES = [
  'Три дня вслепую? Смело! Но на всякий случай проверь свежий гороскоп и вытяни карту дня.',
  'Пока ты был занят, Луна успела сменить знак, а у нас обновился твой личный гороскоп.',
  'Колода сама себя не вытянет: карта дня и свежий гороскоп уже открыты.',
  'Мы сохранили все твои данные - просто загляни на полминуты за свежим гороскопом.',
];

const INACTIVE_7D_MESSAGES = [
  'Неделя пролетела незаметно! Свежий гороскоп на новую неделю и карта дня уже открыты.',
  'Давно не сверяли часы: проверь новый гороскоп и посмотри, какие дни на этой неделе самые сильные.',
  'Мы всё сохранили на месте - ничего настраивать заново не придётся, просто открой сегодняшний гороскоп.',
  'Перерыв на 30 секунд: вытяни карту дня и проверь свежий гороскоп на неделю.',
];

function createScheduledSeeds(
  label: string,
  slot: NotificationSlot,
  targetSegment: AdminNotificationTargetSegment | null,
  texts: string[],
  sendTime: string,
  notes: string
): ScheduledNotificationSeed[] {
  const slotConfig = getNotificationSlotConfig(slot);
  return texts.map((text, index) => ({
    name: `${label} · ${String(index + 1).padStart(2, '0')}`,
    slot,
    targetSegment,
    text,
    buttonText: slotConfig.defaultButtonText,
    deepLink: getNotificationSlotDefaultDeepLink(slot),
    visualMode: 'none',
    isActive: false,
    notes,
    schedules: [
      {
        sendTime,
        timezone: DEFAULT_TIMEZONE,
        repeatMode: slotConfig.defaultRepeatMode,
        isActive: false,
      },
    ],
  }));
}

export const LEGACY_NOTIFICATION_SEEDS: LegacyNotificationSeed[] = [
  {
    title: 'Premium активирован',
    bodyRu: 'Ваш Premium уже активирован. Можно вернуться к глубоким разборам, личному дню и расширенным возможностям приложения.',
    bodyEn: 'Your Premium is active now. You can return to fuller readings, your personal day, and expanded app features.',
    kind: 'personal',
  },
  {
    title: 'Premium активирован',
    bodyRu: 'Ваш Premium уже активирован. Можно вернуться к глубоким разборам, личному дню и расширенным возможностям приложения.',
    bodyEn: 'Your Premium is active now. You can return to fuller readings, your personal day, and expanded app features.',
    kind: 'personal',
  },
  {
    title: 'Premium скоро закончится',
    bodyRu: 'Срок Premium скоро подойдёт к концу. Если хочешь сохранить доступ к полной карте, личному дню и расширенным разборам, лучше продлить заранее.',
    bodyEn: 'Your Premium will expire soon. Renew it early to keep access to the full chart, personal day, and extended readings.',
    kind: 'personal',
  },
  {
    title: 'Вышло обновление',
    bodyRu: 'Мы добавили новые улучшения и исправления. Открой приложение, чтобы посмотреть, что изменилось.',
    bodyEn: 'We shipped a fresh update with improvements. Open the app to see what changed.',
    kind: 'broadcast',
  },
  {
    title: 'Технические работы',
    bodyRu: 'Сейчас идут короткие технические работы. Если что-то временно не открывается, попробуй ещё раз чуть позже.',
    bodyEn: 'Short maintenance is underway. If something is temporarily unavailable, please try again shortly.',
    kind: 'broadcast',
  },
  {
    title: 'Твоя карта на месте',
    bodyRu: 'Мы сохранили твой профиль, историю и свежие разборы. Загляни на полминуты, когда будет удобно.',
    bodyEn: 'Your profile, history, and fresh readings are saved right where you left them. Drop in whenever you like.',
    kind: 'broadcast',
  },
];

export const SCHEDULED_NOTIFICATION_SEEDS: ScheduledNotificationSeed[] = [
  ...createScheduledSeeds('Утро', 'morning', 'all', MORNING_MESSAGES, '08:00', 'Стартовая библиотека утренних напоминаний NEBO'),
  ...createScheduledSeeds('День', 'day', 'all', DAY_MESSAGES, '13:00', 'Стартовая библиотека дневных напоминаний NEBO'),
  ...createScheduledSeeds('Вечер', 'evening', 'all', EVENING_MESSAGES, '20:00', 'Стартовая библиотека вечерних напоминаний NEBO'),
  ...createScheduledSeeds(
    'Вечерний возврат',
    'daily_lumi',
    'all',
    DAILY_LUMI_MESSAGES,
    '18:00',
    'Библиотека вечерних возвратных напоминаний NEBO.'
  ),
  ...createScheduledSeeds(
    'Без Premium',
    'upsell',
    'free',
    UPSELL_MESSAGES,
    '11:30',
    'Библиотека upsell-уведомлений для пользователей без Premium с предложением Premium.'
  ),
  ...createScheduledSeeds(
    'Промо',
    'promo',
    'free',
    PROMO_MESSAGES,
    '19:00',
    'Редкие промо-офферы про Premium-разборы.'
  ),
  ...createScheduledSeeds('Возврат 3 дня', 'custom', 'inactive_3d', INACTIVE_3D_MESSAGES, '12:00', 'Возвратные уведомления для пользователей без активности 3 дня'),
  ...createScheduledSeeds('Возврат 7 дней', 'custom', 'inactive_7d', INACTIVE_7D_MESSAGES, '12:30', 'Возвратные уведомления для пользователей без активности 7 дней'),
];
