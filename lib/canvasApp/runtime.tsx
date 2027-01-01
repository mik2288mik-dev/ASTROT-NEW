import React from 'react';
import { PersonalPeriods } from '../../components/canvasApp/PersonalPeriods';
import { GoogleSignInButton } from '../../components/GoogleSignInButton';
import { HomeBanner } from '../../components/canvasApp/HomeBanner';
import { LivingSquare } from '../../components/canvasApp/LivingSquare';
import { apiUrl } from '../../services/apiClient';
import template from './template.json';
import { withoutLongDash } from '../voice/punctuation';

const REMOTE_MEDIA_PREFIXES = [
  '/video/library/',
  '/assets/nebo-feed/',
  '/assets/forecast-covers/',
  '/assets/stories/scenes/',
  '/banners/',
  '/natal-art/',
  '/zodiac/',
  '/assets/card-backgrounds/',
  '/assets/video-posters/',
];
const CANVAS_VIDEO_RE = /^\/canvas-assets\/[^?#]+\.(?:webm|mp4)(?:[?#].*)?$/i;

function isRemoteMediaPath(url: string): boolean {
  if (!url || !url.startsWith('/')) return false;
  return CANVAS_VIDEO_RE.test(url) || REMOTE_MEDIA_PREFIXES.some((prefix) => url.startsWith(prefix));
}

/** Resolves server-streamed media paths via apiUrl() on native builds while keeping relative paths on web. */
export function resolveCanvasMediaUrl(url: string): string {
  if (!isRemoteMediaPath(url)) return url;
  return apiUrl(url);
}

/** Runs the canvas source as it is: its template tree and its logic class. */
type TreeNode = string | [string, Record<string, string | true>, TreeNode[]];
type Scope = Record<string, unknown>;

const HOLE = /\{\{\s*([^{}]+?)\s*\}\}/g;
const WHOLE_HOLE = /^\{\{\s*([^{}]+?)\s*\}\}$/;
const NUM_RE = /^-?\d+(\.\d+)?$/;
const QUOTED_RE = /^(['"]).*\1$/;

type NegMode = 0 | 1 | 2;
type CompiledExpr =
  | { kind: 'lit'; value: unknown }
  | { kind: 'key1'; k0: string; neg: NegMode }
  | { kind: 'key2'; k0: string; k1: string; neg: NegMode }
  | { kind: 'key3'; k0: string; k1: string; k2: string; neg: NegMode }
  | { kind: 'path'; keys: string[]; neg: NegMode };

type InterpPart = string | CompiledExpr;

function compileExpr(rawPath: string): CompiledExpr {
  let path = rawPath.trim();
  let negCount = 0;
  while (path.startsWith('!')) {
    negCount += 1;
    path = path.slice(1).trim();
  }
  const neg: NegMode = negCount === 0 ? 0 : (negCount % 2 === 1 ? 1 : 2);
  let litVal: unknown;
  let isLit = false;
  if (path === 'true') { litVal = true; isLit = true; }
  else if (path === 'false') { litVal = false; isLit = true; }
  else if (path === 'null') { litVal = null; isLit = true; }
  else if (NUM_RE.test(path)) { litVal = Number(path); isLit = true; }
  else if (QUOTED_RE.test(path)) { litVal = path.slice(1, -1); isLit = true; }
  if (isLit) {
    return { kind: 'lit', value: neg === 0 ? litVal : neg === 1 ? !litVal : !!litVal };
  }
  const keys = path.split('.');
  if (keys.length === 1) return { kind: 'key1', k0: keys[0], neg };
  if (keys.length === 2) return { kind: 'key2', k0: keys[0], k1: keys[1], neg };
  if (keys.length === 3) return { kind: 'key3', k0: keys[0], k1: keys[1], k2: keys[2], neg };
  return { kind: 'path', keys, neg };
}

function evalExpr(expr: CompiledExpr, scope: Scope): unknown {
  let value: unknown;
  if (expr.kind === 'lit') return expr.value;
  if (expr.kind === 'key1') {
    value = scope[expr.k0];
  } else if (expr.kind === 'key2') {
    const a = scope[expr.k0];
    value = a == null ? undefined : (a as Record<string, unknown>)[expr.k1];
  } else if (expr.kind === 'key3') {
    const a = scope[expr.k0];
    if (a == null) value = undefined;
    else {
      const b = (a as Record<string, unknown>)[expr.k1];
      value = b == null ? undefined : (b as Record<string, unknown>)[expr.k2];
    }
  } else {
    value = scope;
    const keys = expr.keys;
    for (let i = 0; i < keys.length; i += 1) {
      if (value == null) { value = undefined; break; }
      value = (value as Record<string, unknown>)[keys[i]];
    }
  }
  if (expr.neg === 0) return value;
  return expr.neg === 1 ? !value : !!value;
}

function compileInterp(text: string): InterpPart[] {
  const parts: InterpPart[] = [];
  HOLE.lastIndex = 0;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = HOLE.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(compileExpr(match[1]));
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function evalInterp(parts: InterpPart[], scope: Scope): string {
  let out = '';
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (typeof part === 'string') {
      out += part;
    } else {
      const value = evalExpr(part, scope);
      if (value !== null && value !== undefined && value !== false) out += String(value);
    }
  }
  return out;
}

function fastSanitize(text: string): string {
  return text.indexOf('\u2014') >= 0 ? withoutLongDash(text) : text;
}

const styleCache = new Map<string, React.CSSProperties>();
const LIGHT_GLASS = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

function normalizeBackdropForAndroid(value: string): string {
  if (value === 'none') return value;
  const cleaned = value.replace(/url\([^)]*\)\s*/g, '').replace(/blur\(\d+(\.\d+)?px\)/, 'blur(8px)').trim();
  return cleaned || 'blur(8px)';
}

function parseStyle(css: string): React.CSSProperties {
  const cached = styleCache.get(css);
  if (cached) return cached;
  const style: Record<string, string> = {};
  let depth = 0;
  let quote = '';
  let start = 0;
  const add = (chunk: string) => {
    const colon = chunk.indexOf(':');
    if (colon < 0) return;
    const name = chunk.slice(0, colon).trim();
    const value = chunk.slice(colon + 1).trim();
    if (!name || !value) return;
    const key = name.startsWith('--') ? name : name.replace(/^-(webkit|moz|ms)-/, (_, vendor: string) => `${vendor[0].toUpperCase()}${vendor.slice(1)}-`).replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
    // SVG refraction and heavy blur inside backdrop-filter cost a repaint per frame on Android phones.
    style[key] = (key === 'backdropFilter' || key === 'WebkitBackdropFilter') && LIGHT_GLASS
      ? normalizeBackdropForAndroid(value)
      : value;
  };
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth += 1;
    else if (ch === ')') depth -= 1;
    else if (ch === ';' && depth === 0) { add(css.slice(start, i)); start = i + 1; }
  }
  add(css.slice(start));
  if (styleCache.size > 20000) styleCache.clear();
  styleCache.set(css, style as React.CSSProperties);
  return style as React.CSSProperties;
}

const ATTR_NAMES: Record<string, string> = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', autoplay: 'autoPlay', playsinline: 'playsInline', maxlength: 'maxLength',
  readonly: 'readOnly', autocomplete: 'autoComplete', inputmode: 'inputMode', crossorigin: 'crossOrigin', colspan: 'colSpan', rowspan: 'rowSpan',
  srcset: 'srcSet', autofocus: 'autoFocus', spellcheck: 'spellCheck', enterkeyhint: 'enterKeyHint', datetime: 'dateTime', 'xlink:href': 'xlinkHref',
};

function propName(name: string): string {
  if (ATTR_NAMES[name]) return ATTR_NAMES[name];
  if (name.startsWith('data-') || name.startsWith('aria-')) return name;
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

const SANITIZE_TEXT_ATTRS = new Set(['placeholder', 'title', 'alt', 'aria-label']);

type CompiledAttr =
  | { kind: 'style'; parts: InterpPart[] }
  | { kind: 'whole'; prop: string; expr: CompiledExpr; isMedia: boolean; isSanitize: boolean }
  | { kind: 'interp'; prop: string; parts: InterpPart[]; isMedia: boolean; isSanitize: boolean }
  | { kind: 'staticMedia'; prop: string; raw: string };

type CompiledNode =
  | { kind: 'staticText'; value: string }
  | { kind: 'dynText'; parts: InterpPart[] }
  | { kind: 'staticEl'; element: React.ReactElement }
  | { kind: 'periods'; key: number }
  | { kind: 'googleSignIn'; key: number }
  | { kind: 'homeBanner'; key: number }
  | { kind: 'livingSquare'; key: number }
  | { kind: 'if'; key: number; condExpr: CompiledExpr | null; condLit: boolean; children: CompiledNode[] }
  | { kind: 'for'; key: number; listExpr: CompiledExpr | null; as: string; children: CompiledNode[] }
  | { kind: 'el'; tag: string; staticProps: Record<string, unknown>; dynamicAttrs: CompiledAttr[]; children: CompiledNode[]; staticChildren: React.ReactNode[] | null };

function compileList(nodes: TreeNode[]): CompiledNode[] {
  const out: CompiledNode[] = new Array(nodes.length);
  for (let i = 0; i < nodes.length; i += 1) {
    out[i] = compileNode(nodes[i], i);
  }
  return out;
}

function compileNode(node: TreeNode, key: number): CompiledNode {
  if (typeof node === 'string') {
    if (!node.includes('{{')) return { kind: 'staticText', value: fastSanitize(node) };
    return { kind: 'dynText', parts: compileInterp(node) };
  }
  const [tag, attrs, children] = node;
  if (tag === 'nebo-google-sign-in') return { kind: 'googleSignIn', key };
  if (tag === 'nebo-periods') return { kind: 'periods', key };
  if (tag === 'nebo-home-banner') return { kind: 'homeBanner', key };
  if (tag === 'nebo-living-square') return { kind: 'livingSquare', key };
  if (tag === 'sc-if') {
    const raw = String(attrs.value ?? '');
    const whole = raw.match(WHOLE_HOLE);
    return {
      kind: 'if',
      key,
      condExpr: whole ? compileExpr(whole[1]) : null,
      condLit: Boolean(raw),
      children: compileList(children),
    };
  }
  if (tag === 'sc-for') {
    const whole = String(attrs.list ?? '').match(WHOLE_HOLE);
    return {
      kind: 'for',
      key,
      listExpr: whole ? compileExpr(whole[1]) : null,
      as: String(attrs.as ?? 'item'),
      children: compileList(children),
    };
  }
  if (tag === 'style') {
    const html = children.filter((c) => typeof c === 'string').join('');
    return { kind: 'staticEl', element: <style key={key} dangerouslySetInnerHTML={{ __html: html }} /> };
  }

  const staticProps: Record<string, unknown> = { key };
  const dynamicAttrs: CompiledAttr[] = [];
  const attrKeys = Object.keys(attrs);
  for (let i = 0; i < attrKeys.length; i += 1) {
    const name = attrKeys[i];
    const raw = attrs[name];
    if (raw === true) {
      staticProps[propName(name)] = true;
      continue;
    }
    if (name === 'style') {
      if (!raw.includes('{{')) {
        staticProps.style = parseStyle(raw);
      } else {
        dynamicAttrs.push({ kind: 'style', parts: compileInterp(raw) });
      }
      continue;
    }
    const pName = propName(name);
    const isMedia = name === 'src' || name === 'poster';
    const isSanitize = SANITIZE_TEXT_ATTRS.has(name);
    const whole = raw.match(WHOLE_HOLE);
    if (whole) {
      dynamicAttrs.push({ kind: 'whole', prop: pName, expr: compileExpr(whole[1]), isMedia, isSanitize });
    } else if (raw.includes('{{')) {
      dynamicAttrs.push({ kind: 'interp', prop: pName, parts: compileInterp(raw), isMedia, isSanitize });
    } else if (isMedia && isRemoteMediaPath(raw)) {
      dynamicAttrs.push({ kind: 'staticMedia', prop: pName, raw });
    } else {
      staticProps[pName] = isSanitize ? fastSanitize(raw) : raw;
    }
  }

  const compiledChildren = compileList(children);
  let allStatic = true;
  const staticChildrenVals: React.ReactNode[] = [];
  for (let i = 0; i < compiledChildren.length; i += 1) {
    const child = compiledChildren[i];
    if (child.kind === 'staticText') {
      staticChildrenVals.push(child.value);
    } else if (child.kind === 'staticEl') {
      staticChildrenVals.push(child.element);
    } else {
      allStatic = false;
      break;
    }
  }

  if (dynamicAttrs.length === 0 && allStatic) {
    const element = staticChildrenVals.length
      ? React.createElement(tag, staticProps, ...staticChildrenVals)
      : React.createElement(tag, staticProps);
    return { kind: 'staticEl', element };
  }

  return {
    kind: 'el',
    tag,
    staticProps,
    dynamicAttrs,
    children: compiledChildren,
    staticChildren: allStatic ? staticChildrenVals : null,
  };
}

const COMPILED_TEMPLATE: CompiledNode[] = compileList(template as unknown as TreeNode[]);

function renderCompiledList(nodes: CompiledNode[], scope: Scope): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const rendered = renderCompiled(nodes[i], scope);
    if (rendered !== null) out.push(rendered);
  }
  return out;
}

function renderCompiled(node: CompiledNode, scope: Scope): React.ReactNode {
  switch (node.kind) {
    case 'staticText':
      return node.value;
    case 'staticEl':
      return node.element;
    case 'dynText':
      return fastSanitize(evalInterp(node.parts, scope));
    case 'googleSignIn': {
      const signIn = scope.googleSignIn as React.ComponentProps<typeof GoogleSignInButton> | null;
      return signIn ? <GoogleSignInButton key={node.key} {...signIn} /> : null;
    }
    case 'periods':
      return <PersonalPeriods key={node.key} {...scope.personalPeriods as React.ComponentProps<typeof PersonalPeriods>} />;
    case 'livingSquare': {
      const n = scope.n as { cityTone?: unknown; cityDayKey?: unknown; cityLanguage?: unknown } | undefined;
      const tone = n?.cityTone === 'favorable' || n?.cityTone === 'demanding' ? n.cityTone : null;
      const dayKey = typeof n?.cityDayKey === 'string' ? n.cityDayKey : null;
      const language = n?.cityLanguage === 'en' || n?.cityLanguage === 'es' ? n.cityLanguage : 'ru';
      return <LivingSquare key={node.key} tone={tone} dayKey={dayKey} language={language} />;
    }
    case 'homeBanner': {
      const banner = scope.homeBanner as React.ComponentProps<typeof HomeBanner> | null;
      return banner ? <HomeBanner key={node.key + ':' + banner.userId + ':' + banner.premium} {...banner} /> : null;
    }
    case 'if': {
      const active = node.condExpr ? evalExpr(node.condExpr, scope) : node.condLit;
      if (!active) return null;
      return <React.Fragment key={node.key}>{renderCompiledList(node.children, scope)}</React.Fragment>;
    }
    case 'for': {
      const list = node.listExpr ? evalExpr(node.listExpr, scope) : null;
      if (!Array.isArray(list) || list.length === 0) return list && Array.isArray(list) ? <React.Fragment key={node.key} /> : null;
      const items: React.ReactNode[] = new Array(list.length);
      for (let i = 0; i < list.length; i += 1) {
        // Prototype inheritance is O(1) vs copying 150+ keys from root scope per item.
        const childScope = Object.create(scope) as Scope;
        childScope[node.as] = list[i];
        childScope.$index = i;
        items[i] = <React.Fragment key={i}>{renderCompiledList(node.children, childScope)}</React.Fragment>;
      }
      return <React.Fragment key={node.key}>{items}</React.Fragment>;
    }
    case 'el': {
      const props: Record<string, unknown> = Object.assign({}, node.staticProps);
      const dyn = node.dynamicAttrs;
      for (let i = 0; i < dyn.length; i += 1) {
        const attr = dyn[i];
        if (attr.kind === 'style') {
          props.style = parseStyle(evalInterp(attr.parts, scope));
        } else if (attr.kind === 'staticMedia') {
          props[attr.prop] = resolveCanvasMediaUrl(attr.raw);
        } else {
          let value = attr.kind === 'whole' ? evalExpr(attr.expr, scope) : evalInterp(attr.parts, scope);
          if (attr.isMedia && typeof value === 'string') {
            value = resolveCanvasMediaUrl(value);
          } else if (attr.isSanitize && typeof value === 'string') {
            value = fastSanitize(value);
          }
          props[attr.prop] = value;
        }
      }
      if (node.staticChildren !== null) {
        return node.staticChildren.length
          ? React.createElement(node.tag, props, ...node.staticChildren)
          : React.createElement(node.tag, props);
      }
      const kids = renderCompiledList(node.children, scope);
      return kids.length
        ? React.createElement(node.tag, props, ...kids)
        : React.createElement(node.tag, props);
    }
  }
}

/** The base class the canvas logic extends: a React class whose view is the template. */
async function shareText(text: string): Promise<void> {
  const message = `${withoutLongDash(text)}\n\nNEBO`;
  try {
    if (navigator.share) { await navigator.share({ text: message }); return; }
    await navigator.clipboard?.writeText(message);
  } catch { /* the person closed the share sheet */ }
}

/** Screens that still hold examples: for a real account they open the working old screens. */
const HANDOFF_SCREENS: Record<string, string> = {
  person: 'synastry',

};
const HANDOFF_SEGMENTS: Record<string, string> = {};
const HANDOFF_POPUPS: Record<string, string> = {};

export class DCLogic<P = Record<string, unknown>, S = Record<string, unknown>> extends React.Component<P, S> {
  setState(patch: never, callback?: () => void): void {
    const handoff = (this.props as { handoff?: (flow: string) => void }).handoff;
    const next = patch as Record<string, unknown> | null;
    if (handoff && next && typeof next === 'object') {
      // Sold only as part of Plus.
      if (next.popup === 'buyMatrix' || next.popup === 'buyOther') {
        super.setState({ popup: null, screen: 'plus' } as never, callback);
        return;
      }
      const flow = HANDOFF_SCREENS[String(next.screen)] ?? HANDOFF_SEGMENTS[String(next.seg)]
        ?? HANDOFF_POPUPS[String(next.popup)];
      if (flow) { handoff(flow); return; }
      if (next.popup === 'share') {
        const from = String(next.shareFrom ?? (this.state as { shareFrom?: string }).shareFrom ?? 'day');
        const text = (this as unknown as { shareTexts?: Record<string, string> }).shareTexts?.[from];
        if (text) void shareText(text);
        return;
      }
    }
    if (next && typeof next === 'object' && (typeof next.theme === 'string' || typeof next.lang === 'string')) {
      (this.props as { onPrefs?: (prefs: { theme?: string; lang?: string }) => void }).onPrefs?.({
        theme: typeof next.theme === 'string' ? next.theme : undefined,
        lang: typeof next.lang === 'string' ? next.lang : undefined,
      });
    }
    super.setState(patch, callback);
  }

  renderVals(): Scope {
    return {};
  }

  render() {
    return <>{renderCompiledList(COMPILED_TEMPLATE, this.renderVals())}</>;
  }
}
