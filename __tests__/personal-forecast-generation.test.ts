jest.mock('../lib/openaiResponses', () => ({ createLunaStructuredResponse: jest.fn() }));
jest.mock('../lib/personalDayBrief', () => ({ buildPersonalDayBrief: jest.fn(() => ({ moon: {}, main_events: [] })) }));
jest.mock('../lib/personalForecastDateContext', () => ({ buildPersonalForecastDateContext: jest.fn(() => ({ source: 'Swiss Ephemeris', timezone: 'Europe/Moscow', samples: [{ date: '2026-07-26', positions: {}, aspectsToSavedChart: [{ transitPlanet: 'venus', natalPlanet: 'sun', type: 'trine', orb: 1, tone: 'support' }, { transitPlanet: 'mars', natalPlanet: 'sun', type: 'square', orb: 2, tone: 'pressure' }] }] })) }));
import { createLunaStructuredResponse } from '../lib/openaiResponses';
import { generatePersonalForecastPackage } from '../lib/personalForecastGeneration';
import { resolvePersonalForecastWindow, getPersonalForecastPackageValidationError } from '../lib/personalForecastContract';
import samples from './fixtures/readingSamples.json';
import type { NatalChartDataV2 } from '../lib/natalChartV2Types';
const writer = createLunaStructuredResponse as jest.Mock;
const natal = samples.people[0].chart as unknown as NatalChartDataV2;
const input = { profile: { isSetup:true, isPremium:true, theme:'light' as const, name:'Test', birthDate:'1990-03-14', birthTime:'09:41', birthPlace:'Moscow', language:'ru' as const }, natal, period:'day' as const, model:'gpt-5.6-luna', window:resolvePersonalForecastWindow('day','2026-07-26','Europe/Moscow') };
beforeEach(()=>writer.mockReset());
it('keeps the do, avoid and why lists of the day forecast', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({title:'Покупки до вечера',body:'Луна идёт через твою зону денег.',closing:'Реши до вечера.',do:['Сравнить цены перед покупкой.'],dont:['Покупать на эмоциях'],why:[{fact:'Луна в зоне денег',meaning:'Легче считать траты.'}],theme:'money'})});
  const result=await generatePersonalForecastPackage(input);
  expect(result.overview.dayNotes).toEqual({theme:'money',do:['Сравнить цены перед покупкой'],dont:['Покупать на эмоциях'],why:[{fact:'Луна в зоне денег',meaning:'Легче считать траты.'}]});
  expect(getPersonalForecastPackageValidationError(result)).toBeNull();
});
it('uses the NEBO Today voice, saved chart, date calculation and complete reading', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({title:'A new offer',body:'An unexpected offer may arrive. Its details may change after a conversation.',closing:'Good luck'})});
  const result=await generatePersonalForecastPackage(input);
  expect(writer).toHaveBeenCalledTimes(1);
  expect(writer.mock.calls[0][0].instructions).toContain('личный астролог NEBO');
  expect(writer.mock.calls[0][0].instructions).toContain('title, alternate_title, body, closing, do, dont, why и theme');
  const data=JSON.parse(writer.mock.calls[0][0].input);
  expect(data.day_signals.key_influences).toEqual([]);
  expect(data.saved_natal_calculation).toBeUndefined();
  expect(data.selected_date.start).toBe('2026-07-26');
  expect(data.recent_history).toEqual([]);
  expect(result.sections).toEqual([]);
  expect(result.overview.text).toBe('An unexpected offer may arrive. Its details may change after a conversation.\n\nGood luck');
  expect(getPersonalForecastPackageValidationError(result)).toBeNull();
});
it('keeps a generated body even if it contains astrology wording', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({
    title:'Приятный разговор',
    body:'Твоя карта показывает перемены.',
    closing:'Приятное впечатление останется.',
  })});
  expect((await generatePersonalForecastPackage(input)).overview.text).toContain('Твоя карта показывает перемены.');
});
it.each(['title','closing'] as const)('keeps the forecast readable with sentence copy in %s', async field=>{
  const body = 'Сегодня разговор может пройти легко. Ты услышишь деталь, которую раньше пропускал.';
  writer.mockResolvedValue({content:JSON.stringify({
    title:'Приятный разговор', body, closing:'Приятное впечатление останется.',
    [field]:'Твоя карта показывает перемены.',
  })});
  const result = await generatePersonalForecastPackage(input);
  expect(result.meta.diagnosticCode).toBeNull();
  expect(result.meta.status).toBe('ready');
  expect(result.meta.validationStatus).toBe('valid');
  expect(result.overview.title).toBe(field === 'title' ? 'Личный прогноз' : 'Приятный разговор');
  expect(result.overview.text).toBe(field === 'closing' ? `${body}\n\nТвоя карта показывает перемены.` : `${body}\n\nПриятное впечатление останется.`);
  expect(getPersonalForecastPackageValidationError(result)).toBeNull();
});
it('keeps only finished fields from a max-token response with a cut-off closing', async()=>{
  const body = 'An unexpected offer may arrive. Its details may change after a conversation.';
  writer.mockResolvedValue({
    content: `{"title":"A new offer","body":"${body}","closing":"Unfinished`,
    incompleteReason: 'max_output_tokens',
  });
  const result = await generatePersonalForecastPackage(input);
  expect(writer.mock.calls[0][0].allowIncompleteOutput).toBe(true);
  expect(result.overview.text).toBe(body);
  expect(result.meta.diagnosticCode).toBe('PERSONAL_FORECAST_PARTIAL_RECOVERY');
  expect(getPersonalForecastPackageValidationError(result)).toBeNull();
});
it('recovers a readable truncated body or completed body before malformed suffix', async()=>{
  writer.mockResolvedValueOnce({
    content: '{"title":"A new offer","body":"An unfinished',
    incompleteReason: 'max_output_tokens',
  }).mockResolvedValueOnce({
    content: '{"title":"A new offer","body":"A complete sentence.",oops',
    incompleteReason: 'max_output_tokens',
  });
  expect((await generatePersonalForecastPackage(input)).overview.text).toBe('An unfinished');
  expect((await generatePersonalForecastPackage(input)).overview.text).toBe('A complete sentence.');
});
it('uses an earlier reading for the same date and the retry reason to avoid repeating it', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({title:'Приятная встреча',body:'Сегодня разговор может закончиться приятнее, чем начался.',closing:'Скажи прямо.'})});
  const result = await generatePersonalForecastPackage({
    ...input,
    history: [{ period: 'day', periodKey: '2026-07-26', fragments: [
      {kind:'title',text:'Приятная встреча',semanticFingerprint:null},
      {kind:'forecast',text:'Вчера разговор оказался приятным.',semanticFingerprint:null},
    ] }],
    retryReason: 'PERSONAL_FORECAST_GENERATION_INVALID:REPEATED_READING',
  });
  expect(result.overview.title).toBe('Приятная встреча');
  expect(result.meta.diagnosticCode).toBeNull();
  const data=JSON.parse(writer.mock.calls[0][0].input);
  expect(data.recent_history[0].title).toBe('Приятная встреча');
  expect(data.retry_feedback).toContain('повторил недавний прогноз');
});
it.each([{title:'Title',body:''},{}])('rejects output with no reading', async output=>{
  writer.mockResolvedValue({content:JSON.stringify(output)});
  await expect(generatePersonalForecastPackage(input)).rejects.toThrow('PERSONAL_FORECAST_GENERATION_INVALID');
});
it.each(['День тёплых мелочей', 'День теплой удачи', 'Тёплый день', 'Куда я это положил?', 'Вечер с характером', 'А я бы пошла'])('uses the alternate day name for %s without another request', async title => {
  const body = 'Тебя легко может увлечь игра. Особенно приятно снова попробовать свои силы.';
  writer.mockResolvedValue({ content: JSON.stringify({ title, alternate_title: 'День азарта', body, closing: '' }) });
  const result = await generatePersonalForecastPackage(input);
  expect(result.overview.title).toBe('День азарта');
  expect(result.meta.semanticSignature?.title).toBe('День азарта');
  expect(result.overview.text).toBe(body);
  expect(writer).toHaveBeenCalledTimes(1);
});

it('selects a fresh name against the history of the current reader', async () => {
  const title = 'Игровой день';
  const alternate = 'День азарта';
  writer.mockResolvedValue({ content: JSON.stringify({ title, alternate_title: alternate, body: 'Тебя легко увлечь игрой.', closing: '' }) });
  const first = await generatePersonalForecastPackage({ ...input, userId: 'reader-a', history: [{
    period: 'day', periodKey: '2026-07-25', fragments: [{ kind: 'title', text: title, semanticFingerprint: null }],
  }] });
  const second = await generatePersonalForecastPackage({ ...input, userId: 'reader-b', history: [] });
  expect([first.overview.title, second.overview.title]).toEqual([alternate, title]);
  expect(writer).toHaveBeenCalledTimes(2);
});

it('uses a generic title when the writer returned only a body', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({title:'',body:'Любой полученный прогноз',closing:''})});
  const result = await generatePersonalForecastPackage(input);
  expect(result.overview.title).toBe('Личный прогноз');
  expect(result.overview.text).toBe('Любой полученный прогноз');
  expect(result.meta.diagnosticCode).toBeNull();
});
it('shows a readable closing if the body is missing', async()=>{
  writer.mockResolvedValue({content:JSON.stringify({title:'День',body:'',closing:'Сегодня можно сделать паузу.'})});
  expect((await generatePersonalForecastPackage(input)).overview.text).toBe('Сегодня можно сделать паузу.');
});
it('shows a plain-text response without exposing raw JSON', async()=>{
  writer.mockResolvedValue({content:'Сегодня интерес к музыке вырастет.'});
  expect((await generatePersonalForecastPackage(input)).overview.text).toBe('Сегодня интерес к музыке вырастет.');
});
it('does not mistake broken structured data for a forecast', async()=>{
  writer.mockResolvedValue({content:'[{"body":'});
  await expect(generatePersonalForecastPackage(input)).rejects.toThrow('PERSONAL_FORECAST_GENERATION_INVALID:INVALID_JSON');
});
it('does not substitute a canned reading on provider failure',async()=>{
  writer.mockRejectedValue(new Error('provider down'));
  await expect(generatePersonalForecastPackage(input)).rejects.toThrow('PERSONAL_FORECAST_WRITER_REQUEST_FAILED');
});

it('removes long dashes from every displayed forecast field even if the writer ignores the prompt', async () => {
  writer.mockResolvedValue({content: JSON.stringify({
    title: 'Quiet \u2014 evening',
    body: 'A slow evening \u2014 a welcome pause.\n\nKeep the 10–12 range and the word well-known.',
    closing: 'A little warmth \u2014 and things settle.',
    do: ['A pause \u2014 if it suits you.'],
    dont: ['A rush \u2014 no need'],
    why: [{fact: 'One \u2014 detail', meaning: 'More \u2014 room'}],
  })});
  const result = await generatePersonalForecastPackage(input);
  expect(result.overview.title).toBe('Quiet - evening');
  expect(result.overview.text).toContain('10–12 range and the word well-known.');
  expect(result.overview.text).toMatch(/\n\nA little warmth - and things settle\.$/);
  expect(result.overview.dayNotes).toEqual({
    theme: null,
    do: ['A pause - if it suits you'],
    dont: ['A rush - no need'],
    why: [{fact: 'One - detail', meaning: 'More - room'}],
  });
  expect(JSON.stringify(result)).not.toContain('\u2014');
});

it('rewrites dry infinitive checklist do/dont into warm human astrologer advice', async () => {
  writer
    .mockResolvedValueOnce({content: JSON.stringify({
      title: 'Твоя волна',
      body: 'Похоже, ты сегодня особенно тонко чувствуешь людей и сразу понимаешь, с кем хочется быть рядом.',
      closing: '',
      do: ['Принять приглашение на встречу', 'Показать симпатию без лишних намёков'],
      dont: [],
      why: [],
      theme: 'friends',
    })})
    .mockResolvedValueOnce({content: JSON.stringify({
      title: 'Твоя волна',
      body: 'Похоже, ты сегодня особенно тонко чувствуешь людей и сразу понимаешь, с кем хочется быть рядом.',
      closing: '',
      do: [
        'Если тебя сегодня пригласят на встречу, соглашайся смело - вечер получится тёплым',
        'Сегодня отличный день, чтобы показать свою симпатию прямо и без лишних намёков',
      ],
      dont: [],
      why: [],
      theme: 'friends',
    })});
  const result = await generatePersonalForecastPackage(input);
  expect(writer).toHaveBeenCalledTimes(2);
  const retryData = JSON.parse(writer.mock.calls[1][0].input);
  expect(retryData.retry_feedback).toContain('сухой чек-лист в инфинитиве');
  expect(result.overview.dayNotes?.do).toEqual([
    'Если тебя сегодня пригласят на встречу, соглашайся смело - вечер получится тёплым',
    'Сегодня отличный день, чтобы показать свою симпатию прямо и без лишних намёков',
  ]);
});
