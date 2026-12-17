
import React, { useEffect, useId, useRef, useState } from 'react';
import { fmt } from './ui';
import type { ChartPoint } from '../../lib/admin/dashboardCharts';

type Series = { label:string; color:string };
type Props={ points:ChartPoint[]; series:Series[]; title:string; units:string; variant:'line'|'columns' };
const dayFmt=new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',day:'numeric',month:'short'});
const longDayFmt=new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'});
const asDate=(date:string)=>new Date(date+'T12:00:00Z');
const dayLabel=(date:string)=>dayFmt.format(asDate(date));

function scaleFor(max:number) {
  const power=10**Math.floor(Math.log10(Math.max(1,max/4)));
  const target=max/4;
  const interval=([1,2,2.5,5,10].find(i=>power*i>=target) ?? 10)*power;
  const step=Math.max(1,Math.ceil(interval));
  const top=Math.max(step,Math.ceil(max/step)*step);
  return {top,ticks:Array.from({length:Math.round(top/step)+1},(_,i)=>i*step)};
}

export function DashboardPlot({points,series,title,units,variant}:Props) {
  const holder=useRef<HTMLDivElement>(null);
  const [width,setWidth]=useState(460);
  const [selected,setSelected]=useState<number | null>(null);
  const [hovered,setHovered]=useState<number | null>(null);
  const areaId='adm-area-'+useId().replace(/:/g,'');
  useEffect(()=>{
    const node=holder.current;
    if (!node || typeof ResizeObserver==='undefined') return;
    const obs=new ResizeObserver(([entry])=>setWidth(Math.max(220,Math.floor(entry.contentRect.width))));
    obs.observe(node);
    return ()=>obs.disconnect();
  },[]);
  const first=points[0]?.key;
  const last=points.at(-1)?.key;
  useEffect(()=>{setSelected(null);setHovered(null);},[first,last]);
  const top=25; const height=286; const bottom=244;
  const {top:max,ticks}=scaleFor(Math.max(0,...points.flatMap(p=>p.values)));
  const left=Math.max(42,fmt(max).length*7+12), right=width-21;
  const plotWidth=Math.max(70,right-left);
  const step=plotWidth/Math.max(1,points.length);
  const y=(value:number)=>bottom-value/max*(bottom-top);
  const x=(index:number)=>left+(index+.5)*step;
  const activeIdx=hovered ?? selected;
  const point=activeIdx==null ? null : points[activeIdx];
  const labelBudget=Math.max(2,Math.floor(plotWidth/(variant==='columns'?61:70)));
  const labels=new Set(Array.from({length:Math.min(labelBudget,points.length)},(_,i)=>
    Math.round(i*(points.length-1)/Math.max(1,Math.min(labelBudget,points.length)-1))));
  const colWidth=Math.max(2,Math.min(15,step*.68/series.length));
  const colGap=Math.min(3,Math.max(1,step*.09));
  const firstPath=points.map((p,i)=>(i?'L':'M')+x(i)+','+y(p.values[0]??0)).join(' ');
  const caption=points.length ? dayLabel(points[0].start)+' – '+dayLabel(points[points.length-1].end) : '';
  const shown=point || points.at(-1);
  function nudge(delta:number){
    setHovered(null);
    const at=selected ?? (delta<0 ? points.length-1 : 0);
    setSelected(Math.min(points.length-1,Math.max(0,at+delta)));
  }
  return <div ref={holder} className="adm-dashboard-plot">
    {points.length ? <>
      <div className="adm-dashboard-plot-head"><span>{units}</span><span>{caption}</span></div>
      <svg className="adm-dashboard-plot-svg" width={width} height={height} viewBox={'0 0 '+width+' '+height} role="img" aria-label={title} onPointerLeave={()=>setHovered(null)}>
        <defs><linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={series[0].color} stopOpacity=".23"/><stop offset="100%" stopColor={series[0].color} stopOpacity=".015"/></linearGradient></defs>
        {point?.incomplete && activeIdx!=null ? <rect x={x(activeIdx)-step/2} y={top} width={step} height={bottom-top} fill="#eaf1ff"/> : null}
        {ticks.map(tick=><g key={tick}><line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={tick===0?'#b8c5d8':'#e5ebf5'}/><text x={left-9} y={y(tick)+4} textAnchor="end" className="adm-dashboard-axis">{fmt(tick)}</text></g>)}
        {[...labels].map(i=><line key={i} x1={x(i)} x2={x(i)} y1={top} y2={bottom} stroke="#edf1f8" strokeDasharray="3 4"/>)}
        {variant==='line' && points.length>1 ? <path d={firstPath+' L'+x(points.length-1)+','+bottom+' L'+x(0)+','+bottom+' Z'} fill={'url(#'+areaId+')'}/> : null}
        {variant==='line' && series.map((line,k)=><path key={line.label}
          d={points.map((p,i)=>(i?'L':'M')+x(i)+','+y(p.values[k]??0)).join(' ')}
          stroke={line.color} strokeWidth={k===0?2.8:2.5} strokeLinecap="round" strokeLinejoin="round" fill="none"/>)}
        {variant==='line' && points.length===1 && series.map((line,k)=><circle key={line.label} cx={x(0)} cy={y(points[0].values[k]??0)} r="4" fill={line.color}/>)}
        {variant==='columns'&&points.map((p,i)=>series.map((item,k)=>{
          const value=p.values[k]??0;
          const h=bottom-y(value);
          return value>0?<rect key={p.key+'-'+k} x={x(i)-(series.length*colWidth+(series.length-1)*colGap)/2+k*(colWidth+colGap)} y={y(value)} width={colWidth} height={h} rx={Math.min(4,h/2)} fill={item.color} opacity={p.incomplete ? .55 : 1}/>:null;
        }))}
        {activeIdx!=null && point ? <g><line x1={x(activeIdx)} x2={x(activeIdx)} y1={top} y2={bottom} stroke="#8195b5" strokeDasharray="4 4"/>
          {variant==='line' ? series.map((line,k)=><circle key={line.label} cx={x(activeIdx)} cy={y(point.values[k]??0)} r="5" fill={line.color} stroke="white" strokeWidth="2"/>) : null}</g>:null}
        {[...labels].map(i=><text key={i} x={x(i)} y={bottom+23} textAnchor="middle" className="adm-dashboard-axis">{dayLabel(points[i].start)}</text>)}
        {points.map((p,i)=><rect key={p.key} x={left+i*step} y={top} width={step} height={bottom-top+24} fill="transparent"
          onPointerMove={()=>setHovered(i)} onClick={()=>setSelected(i)} />)}
      </svg>
      <div className="adm-dashboard-legend">
        {series.map(item=><span key={item.label}><i style={{background:item.color}} aria-hidden="true"/>{item.label}</span>)}
      </div>
      {shown && <div className="adm-dashboard-tooltip" aria-live="polite">
        <span><strong>{longDayFmt.format(asDate(shown.start))}</strong>{shown.start!==shown.end?' – '+longDayFmt.format(asDate(shown.end)):''}{shown.incomplete?' · неполный период':''}</span>
        <span className="adm-dashboard-tooltip-values">{series.map((item,k)=><span key={item.label}>{item.label} <b style={{color:item.color}}>{fmt(shown.values[k]??0)}</b></span>)}</span>
        {points.length>1 && <span className="adm-dashboard-chart-nav"><button type="button" aria-label="Предыдущая точка" onClick={()=>nudge(-1)}>‹</button><button type="button" aria-label="Следующая точка" onClick={()=>nudge(1)}>›</button></span>}
      </div>}
      <details className="adm-dashboard-exact">
        <summary>Точные значения</summary>
        <div className="adm-table-wrap"><table className="adm-table">
          <caption className="sr-only">{title}</caption><thead><tr><th scope="col">Период</th>{series.map(item=><th key={item.label} scope="col" className="num">{item.label}</th>)}</tr></thead>
          <tbody>{[...points].reverse().map(p=><tr key={p.key}><th scope="row">{dayLabel(p.start)}{p.end!==p.start?' – '+dayLabel(p.end):''}{p.incomplete?' (неполный)':''}</th>{series.map((item,k)=><td key={item.label} className="num">{fmt(p.values[k]??0)}</td>)}</tr>)}</tbody>
        </table></div>
      </details>
    </>:<p className="adm-muted">За этот период данных нет.</p>}
  </div>;
}
