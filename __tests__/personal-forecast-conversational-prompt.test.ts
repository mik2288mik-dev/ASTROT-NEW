import { getPersonalForecastSystemPrompt, getPersonalPeriodForecastSystemPrompt } from '../lib/voice/contracts/personalForecast';

it('asks for a kind personal forecast without priming it with negative situations', () => {
  const prompt = getPersonalForecastSystemPrompt('ru', 'today');
  expect(prompt).toContain('астролог NEBO');
  expect(prompt).toContain('day_signals');
  expect(prompt).toContain('не придумывай проблем ради баланса');
  expect(prompt).toContain('НИКОГДА не называй планеты, знаки, аспекты');
  expect(prompt).toContain('ЗАПРЕТ НА ПАРАЗИТЫ ПРО «ДЕЛО»');
  expect(prompt).not.toMatch(/что может раздражать|как это обойти|суматошным|нервный день/iu);
  expect(prompt).toContain('closing: всегда пустая строка');
});

it.each(['week', 'month'] as const)('keeps %s positive without obligatory advice or saccharine copy', (period) => {
  const prompt = getPersonalPeriodForecastSystemPrompt('ru', period);
  expect(prompt).toContain('без слащавости');
  expect(prompt).toContain('не превращай прогноз в список дел или обязательный совет');
  expect(prompt).toContain('не выдумывая удачу');
});
