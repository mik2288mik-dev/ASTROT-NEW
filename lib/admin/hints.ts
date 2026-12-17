import type { Metrics, RetentionPoint, VersionStats } from '../productMetrics';
import type { WaitRow } from './productInsights';

export type Hint = { tone: 'good' | 'warn' | 'bad'; title: string; text: string; section?: 'journey' | 'people' | 'money' | 'quality' };

const pct = (part: number, total: number) => (total > 0 ? Math.round((part * 100) / total) : 0);
/** 1 разбор, 2 разбора, 5 разборов. */
const plural = (count: number, one: string, few: string, many: string) => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  return mod10 === 1 && mod100 !== 11 ? one : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? few : many;
};

/** Plain advice from the numbers: what to look at first. Never more than five. */
export function buildHints(input: {
  metrics: Metrics;
  previous: Metrics;
  retention: RetentionPoint[];
  versions: VersionStats;
  waits: WaitRow[];
  myTrackerEnabled: boolean;
}): Hint[] {
  const { metrics: m, previous: p } = input;
  const hints: Hint[] = [];
  const activation = pct(m.activation.activated, m.activation.cohort);
  if (m.activation.cohort >= 3 && activation < 60) {
    hints.push({ tone: activation < 35 ? 'bad' : 'warn', section: 'journey', title: `Только ${activation}% новых получили карту за сутки`,
      text: 'У остальных не записан такой результат. Проверь этапы и покрытие телеметрии в «Путь и воронки».' });
  }
  const reading = input.waits.find((w) => w.key === 'natal_reading');
  if (reading && reading.count >= 2 && (reading.medianSeconds || 0) >= 120) {
    hints.push({ tone: (reading.medianSeconds || 0) >= 600 ? 'bad' : 'warn', section: 'journey',
      title: `Разбор карты готовится в среднем ${Math.round((reading.medianSeconds || 0) / 60)} мин`,
      text: `Человек всё это время ждёт. ${reading.failed ? `И ${reading.failed} ${plural(reading.failed, 'разбор вообще не получился', 'разбора вообще не получились', 'разборов вообще не получились')}. ` : ''}Стоит показывать карту сразу, а разбор догружать в фоне.` });
  } else if (reading && reading.failed >= 2) {
    hints.push({ tone: 'bad', section: 'quality', title: `${reading.failed} ${plural(reading.failed, 'разбор карты не получился', 'разбора карты не получились', 'разборов карты не получились')}`, text: 'Люди не увидели свой разбор. Посмотри «Ошибки и версии».' });
  }
  if (m.paywallViewers >= 3 && m.buyers === 0) {
    hints.push({ tone: 'warn', section: 'money', title: `Экран оплаты открыли ${m.paywallViewers}, подтверждённых оплат RuStore не найдено`,
      text: `Есть ${m.checkoutStarted} аккаунтов с событием начала оплаты. По этим данным нельзя отделить отказ человека от технической ошибки.` });
  }
  const d1 = input.retention.find((r) => r.day === 1);
  if (d1 && d1.cohort >= 5 && pct(d1.returned, d1.cohort) < 20) {
    hints.push({ tone: 'warn', section: 'people', title: `На следующий день возвращаются ${pct(d1.returned, d1.cohort)}%`,
      text: 'Счёт только по аккаунтам, для которых следующий московский день полностью закончился.' });
  }
  if (input.versions.outdated > 0 && input.versions.latest) {
    hints.push({ tone: 'warn', section: 'quality', title: `${input.versions.outdated} ${plural(input.versions.outdated, 'человек', 'человека', 'человек')} на старой версии`,
      text: `Новейшая из увиденных: ${input.versions.latest}. Это наблюдение по устройствам, не версия из магазина.` });
  }
  if (m.errors >= 5) {
    hints.push({ tone: 'bad', section: 'quality', title: `${m.errors} ${plural(m.errors, 'ошибка', 'ошибки', 'ошибок')} за период`, text: 'Открой «Ошибки и версии», там сгруппировано по причинам.' });
  }
  if (!input.myTrackerEnabled && m.firstLaunchesApp > 0) {
    hints.push({ tone: 'warn', title: 'Не видно, откуда приходят люди',
      text: 'В отчёте нет включённой атрибуции MyTracker. Канал сборки не объясняет, по какой рекламе или ссылке пришёл человек.' });
  }
  if (p.active > 0 && m.active < p.active * 0.7) {
    hints.push({ tone: 'warn', section: 'people', title: `Заходили меньше: ${m.active} против ${p.active}`, text: 'Сравнение с таким же периодом до этого.' });
  }
  if (!hints.length) hints.push({ tone: 'good', title: 'Явных проблем не видно', text: 'Подсказки учитывают только полученные события; отсутствие предупреждений не гарантирует, что всё работает.' });
  return hints.slice(0, 5);
}
