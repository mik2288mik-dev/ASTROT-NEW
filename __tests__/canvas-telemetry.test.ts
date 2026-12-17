
import { canvasCheckoutEvent, canvasTraceView } from '../lib/canvasApp/telemetry';
import { sanitizeTraceEvent } from '../lib/appTelemetry';

test('normal Canvas views map to bounded screen and detail values, not actual profile or prompt contents',()=>{
  expect(canvasTraceView({screen:'mine',seg:'runes'})).toEqual({screen:'runes',detail:'runes'});
  expect(canvasTraceView({screen:'today',period:'month'})).toEqual({screen:'dashboard',detail:'month'});
  expect(canvasTraceView({screen:'today',popup:'packs'})).toEqual({screen:'paywall',detail:'packs'});
  expect(canvasTraceView({screen:'pair',navHub:'hubNHome'})).toEqual({screen:'dashboard',detail:'home'});
  expect(canvasTraceView({screen:'mine',seg:'name@example.test'})).toBeNull();
  expect(canvasTraceView({screen:'toString',navHub:'__proto__'})).toBeNull();
  expect(canvasTraceView({screen:'today',period:'Private prompt',popup:'Private payment data'})).toEqual({screen:'dashboard',detail:'today'});
});
test('checkout telemetry survives the safety filter without order IDs, card data, or model/user text',()=>{
  for(const phase of ['started','succeeded','failed','cancelled','pending'] as const){
    const payload=canvasCheckoutEvent(phase);
    const safe=sanitizeTraceEvent({id:'cb2e24f2-d79e-4d40-a77c-f1b761f0c349',sequence:1,at:1,type:'product_event',screen:'paywall',payload:{...payload,orderId:'secret-order',email:'fixture@example.test',text:'private prompt'}},1);
    expect(safe?.payload).toEqual(payload);
  }
  expect(canvasCheckoutEvent('pending').event_name).not.toBe('purchase_failed');
});
