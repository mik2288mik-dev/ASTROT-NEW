
import { audiencePoints, onboardingPaymentBuckets, type DashboardPoint } from '../lib/admin/dashboardCharts';
const day=(i:number)=>new Date(Date.UTC(2026,11,1+i,12)).toISOString().slice(0,10);
const rows=(n:number):DashboardPoint[]=>Array.from({length:n},(_,i)=>({day:day(i),active:20+i,firstLaunches:2,registrations:1,payments:i%3===0?1:0}));

test('counts distinct active accounts by day, without summing a person across the week',()=>{
  const points=audiencePoints(rows(17));
  expect(points).toHaveLength(17);
  expect(points[0].values).toEqual([20,2]);
  expect(points[16].values).toEqual([36,2]);
});

test('presents registration and paid-period counts as independent groups without adding fake days or filling outside the range',()=>{
  const dayBuckets=onboardingPaymentBuckets(rows(7),true);
  expect(dayBuckets).toHaveLength(7);
  expect(dayBuckets[6].incomplete).toBe(true);
  const weekly=onboardingPaymentBuckets(rows(17),true);
  expect(weekly.map(p=>[p.start,p.end,p.values,p.incomplete])).toEqual([
    ['2026-12-01','2026-12-06',[6,2],true],
    ['2026-12-07','2026-12-13',[7,3],false],
    ['2026-12-14','2026-12-17',[4,1],true],
  ]);
});
