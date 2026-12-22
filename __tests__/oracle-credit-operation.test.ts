import { clearOracleCreditOperation, readOracleCreditOperation, startOracleCreditOperation } from '../services/oracleCreditOperation';

test('a pending spend keeps the exact operation, selected spread and account until it is opened', () => {
  const values = new Map<string,string>();
  const replacement = { getItem:(key:string) => values.get(key) ?? null, setItem:(key:string,value:string)=>values.set(key,value), removeItem:(key:string)=>values.delete(key) };
  const existing = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:replacement});
  try {
    const first = startOracleCreditOperation('800001','tarot','three');
    expect(first.id).toMatch(/^[a-f0-9-]{36}$/);
    expect(startOracleCreditOperation('800001','runes','one')).toEqual(first);
    expect(readOracleCreditOperation('800002')).toBeNull();
    clearOracleCreditOperation('800001','other-operation');
    expect(readOracleCreditOperation('800001')).toEqual(first);
    clearOracleCreditOperation('800001',first.id);
    expect(readOracleCreditOperation('800001')).toBeNull();
  } finally {
    if (existing) Object.defineProperty(globalThis,'localStorage',existing);
    else Reflect.deleteProperty(globalThis,'localStorage');
  }
});
