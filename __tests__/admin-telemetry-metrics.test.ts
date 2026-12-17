
import { collectCanvasCheckoutCoverage, collectObservedVisits } from '../lib/admin/observedVisits';
import { collectDailySeriesForPeriod } from '../lib/productMetrics';
import { resolveRange } from '../lib/admin/ranges';

test('daily series uses precisely the two Moscow day boundaries supplied, not today or 14 days', async () => {
  const now=new Date('2026-12-18T16:30:00Z');
  const range=resolveRange('yesterday',now);
  const query=jest.fn().mockResolvedValue({rows:[{day:'2026-12-17',active:2,first_launches:1,registrations:1,paid:[]}]});
  const data=await collectDailySeriesForPeriod(range,{query} as never);
  expect(query.mock.calls[0][1]).toEqual(['2026-12-16T21:00:00.000Z','2026-12-17T21:00:00.000Z','2026-12-17','2026-12-17']);
  expect(data.map(row=>row.day)).toEqual(['2026-12-17']);
});

test('month comparison does not include any of the current month even when the previous month was shorter', () => {
  const range=resolveRange('month',new Date('2026-03-31T16:30:00Z'));
  expect(range.previous.end.toISOString()).toBe(range.start.toISOString());
  expect(+range.previous.end - +range.previous.start).toBe(+range.end - +range.start);
});

test('unknown or broken trace instrumentation cannot fall back to account creation or displayed zeros',async()=>{
  const period=resolveRange('7d',new Date('2026-12-18T16:30:00Z'));
  const missing=jest.fn().mockResolvedValue({rows:[{ready:false}]});
  expect((await collectObservedVisits(period,{query:missing} as never)).status).toBe('not_instrumented');
  expect(missing).toHaveBeenCalledTimes(1);
  const broken=jest.fn().mockRejectedValue(new Error('unavailable'));
  expect((await collectObservedVisits(period,{query:broken} as never)).status).toBe('unavailable');
});

test('test visits remain visible as a source but not in the live totals or daily coverage',async()=>{
  const period=resolveRange('7d',new Date('2026-12-18T16:30:00Z'));
  const query=jest.fn().mockResolvedValueOnce({rows:[{ready:true}]}).mockResolvedValueOnce({rows:[
    {day:'2026-12-17',channel:'rustore',visits:2,identified:1,firsts:0},
    {day:'2026-12-17',channel:'unknown',visits:1,identified:1,firsts:1},
    {day:'2026-12-18',channel:'development',visits:9,identified:9,firsts:0},
  ]});
  expect(await collectObservedVisits(period,{query} as never)).toEqual({
    status:'ready',visits:3,identifiedVisits:2,firstObservedAccounts:1,
    channels:[{channel:'rustore',count:2},{channel:'unknown',count:1},{channel:'development',count:9}],
    days:[{day:'2026-12-17',visits:3,identifiedVisits:2,firstObservedAccounts:1}],
  });
});

test('Canvas checkout shows only observed stages, without confusing a missing failure with success or another source',async()=>{
  const period=resolveRange('7d',new Date('2026-12-18T16:30:00Z'));
  const query=jest.fn().mockResolvedValueOnce({rows:[{ready:true}]}).mockResolvedValueOnce({rows:[
    {key:'checkout_start',count:3},{key:'purchase_cancelled',count:1}
  ]});
  expect(await collectCanvasCheckoutCoverage(period,{query} as never)).toEqual({status:'ready',stages:[
    {key:'checkout_start',count:3},{key:'purchase_cancelled',count:1}
  ]});
  expect(query.mock.calls[1][0]).toContain("e.payload_json->>'source'='canvas'");
  expect(query.mock.calls[1][0]).toContain("distributionChannel' IS DISTINCT FROM 'development'");
  expect(query.mock.calls[1][1].slice(0,2)).toEqual([period.start.toISOString(),period.end.toISOString()]);
});
