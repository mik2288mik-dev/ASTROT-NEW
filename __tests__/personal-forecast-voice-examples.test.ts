import { getPersonalForecastSystemPrompt } from '../lib/voice/contracts/personalForecast';

describe('personal day forecast voice', () => {
  const prompt = getPersonalForecastSystemPrompt('ru', 'today');
  it('asks for plain spoken Russian instead of coaching or paper language', () => {
    expect(prompt).toContain('разговорный русский язык на «ты»');
    expect(prompt).toContain('Без коучинга');
    expect(prompt).toContain('НИКОГДА не называй планеты, знаки, аспекты');
    expect(prompt).toContain('без длинного тире');
  });

  it('prevents repetitive generic work-task boilerplate', () => {
    expect(prompt).toContain('НИКОГДА не пиши про «важное дело» два дня подряд');
    expect(prompt).toContain('ЗАПРЕТ НА ПАРАЗИТЫ ПРО «ДЕЛО»');
    expect(prompt).toContain('ЖЁСТКИЙ ЗАПРЕТ НА КОПИРКУ');
  });
});
