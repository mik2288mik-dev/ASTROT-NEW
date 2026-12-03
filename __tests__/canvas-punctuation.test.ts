import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const filename = path.resolve(__dirname, '../lib/canvasApp/runtime.tsx');
const output = ts.transpileModule(readFileSync(filename, 'utf8'), {
  fileName: filename,
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const runtime = {} as typeof import('../lib/canvasApp/runtime');
new Function('require', 'exports', output)(
  (id: string) => id === './template.json'
    ? [['div', { title: '{{ t.dayTitle }}' }, ['{{ t.dayTitle }}']]]
    : require(id.startsWith('.') ? path.resolve(path.dirname(filename), id) : id),
  runtime,
);
const { DCLogic } = runtime;

test('Canvas text renders without long dashes even when saved content still contains them', () => {
  class SavedCopy extends DCLogic {
    renderVals() {
      return { t: { dayTitle: 'NEBO left \u2014 NEBO right' } };
    }
  }
  const html = renderToStaticMarkup(React.createElement(SavedCopy));
  expect(html).toContain('>NEBO left - NEBO right</div>');
  expect(html).toContain('title="NEBO left - NEBO right"');
  expect(html).not.toContain('NEBO left \u2014 NEBO right');
});
