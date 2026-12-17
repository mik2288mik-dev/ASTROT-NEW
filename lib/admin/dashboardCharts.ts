
export type DashboardPoint = { day:string; active:number; firstLaunches:number; registrations:number; payments:number };
export type ChartPoint = { key:string; start:string; end:string; values:number[]; incomplete?:boolean };

function mondayOf(day:string):string {
  const d=new Date(day+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
  return d.toISOString().slice(0,10);
}

/** Counts can be summed. Daily active accounts cannot, so grouping only covers registrations and confirmations. */
export function onboardingPaymentBuckets(rows:DashboardPoint[], currentDayIncomplete=false):ChartPoint[] {
  const last=rows.at(-1)?.day;
  if (rows.length<=14) return rows.map(p=>({key:p.day,start:p.day,end:p.day,values:[p.registrations,p.payments],incomplete:p.day===last&&currentDayIncomplete}));
  const groups=new Map<string,ChartPoint>();
  for (const p of rows) {
    const key=mondayOf(p.day);
    const group=groups.get(key) || {key,start:p.day,end:p.day,values:[0,0]};
    group.end=p.day;
    group.values[0]+=p.registrations;
    group.values[1]+=p.payments;
    groups.set(key,group);
  }
  return [...groups.values()].map(group=>({...group,incomplete:((Date.parse(group.end)-Date.parse(group.start))/86400000+1)<7 || (group.end===last&&currentDayIncomplete)}));
}

export function audiencePoints(rows:DashboardPoint[]):ChartPoint[] {
  return rows.map(p=>({ key:p.day,start:p.day,end:p.day,values:[p.active,p.firstLaunches] }));
}
