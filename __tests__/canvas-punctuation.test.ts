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
    : id === '../../services/apiClient' ? { apiUrl: (p: string) => 'https://api.example.org' + p }
    : id.startsWith('../../components/canvasApp/') ? {}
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

test('native cover and banner paths point to the server and stay out of mobile output', () => {
  for (const media of ['fc-winter-fox.webp', 'banners/year-2027.webp']) {
    const url = '/assets/forecast-covers/' + media;
    expect(runtime.resolveCanvasMediaUrl(url)).toBe('https://api.example.org' + url);
  }
  expect(runtime.resolveCanvasMediaUrl('/canvas-assets/logo.webp')).toBe('/canvas-assets/logo.webp');
  const build = readFileSync(path.resolve(__dirname, '../scripts/build-mobile.mjs'), 'utf8');
  expect(build).toContain("fs.rmSync(path.join(outputDirectory, 'assets', 'forecast-covers'), { recursive: true, force: true })");
});
