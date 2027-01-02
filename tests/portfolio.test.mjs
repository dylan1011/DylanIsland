// Unit tests for the browser modules behind the portfolio page: schema checks and demo keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { DEMO_KEYS, loadContent, validateContent } from '../scripts/lib/content.mjs';

function load(file, extra = {}) {
  const store = new Map();
  const window = {
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    document: { createElement: () => ({}) },
    ...extra,
  };
  vm.createContext(window);
  window.window = window;
  vm.runInContext(fs.readFileSync(file, 'utf8'), window, { filename: file, timeout: 1000 });
  return { window, store };
}

test('schema.pick keeps good values and falls back for bad ones', () => {
  const { window } = load('src/js/schema.js');
  const V = window.DI.schema;
  const shape = { theme: V.oneOf(['light', 'dark']), vol: V.num({ min: 0, max: 1 }), name: V.str({ max: 5 }) };
  const out = V.pick({ theme: 'dark', vol: 7, name: 'toolongname', extra: 1 }, shape, { theme: 'light', vol: 0.5, name: '' });
  assert.deepEqual({ ...out }, { theme: 'dark', vol: 0.5, name: '' });
});

test('schema.readStore survives broken or huge saved data', () => {
  const { window, store } = load('src/js/schema.js');
  const V = window.DI.schema;
  const shape = { theme: V.oneOf(['light', 'dark', '']) };
  store.set('k', '{not json');
  assert.equal(V.readStore('k', shape, { theme: '' }).theme, '');
  store.set('k', JSON.stringify({ theme: 'x'.repeat(70000) }));
  assert.equal(V.readStore('k', shape, { theme: '' }).theme, '');
  store.set('k', JSON.stringify({ theme: 'dark' }));
  assert.equal(V.readStore('k', shape, { theme: '' }).theme, 'dark');
});

test('schema.route only knows home and #island', () => {
  const { window } = load('src/js/schema.js');
  const { route } = window.DI.schema;
  assert.equal(route('#island'), '#island');
  assert.equal(route('#ISLAND?x=1'), '#island');
  assert.equal(route('#projects'), '');
  assert.equal(route('#' + 'javascript'), '');
});

test('every project demo key exists in demos.js', () => {
  const src = fs.readFileSync('src/js/demos.js', 'utf8');
  DEMO_KEYS.forEach((k) => assert.match(src, new RegExp(`\\bD\\.${k}\\s*=`), `demos.js has no ${k} demo`));
  const content = loadContent();
  content.projects.filter((p) => p.demo).forEach((p) => assert.ok(DEMO_KEYS.includes(p.demo), `${p.id} uses unknown demo ${p.demo}`));
});

test('content checks catch a bad demo key and a non-https live link', () => {
  const content = loadContent();
  content.projects[0].demo = 'nope';
  content.projects[0].live = 'http://example.com';
  const errs = validateContent(content).join('\n');
  assert.match(errs, /\.demo must be one of/);
  assert.match(errs, /\.live must be an https URL/);
});

// Google Fonts refuses the whole css2 request if one family is malformed, and then every
// font on the site (island and portfolio) falls back to system fonts.
test('Google Fonts link is well formed', () => {
  const html = fs.readFileSync('src/index.html', 'utf8');
  const url = html.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"]+/)[0].replaceAll('&amp;', '&');
  const families = new URL(url).searchParams.getAll('family');
  assert.ok(families.length >= 6, 'island and portfolio fonts are both loaded');
  families.forEach((f) => {
    const m = f.match(/^([A-Za-z0-9 ]+)(?::([a-z,]+)@(.+))?$/);
    assert.ok(m, `bad family spec: ${f}`);
    if (!m[2]) return;
    const axes = m[2].split(',').length;
    m[3].split(';').forEach((tuple) => assert.equal(tuple.split(',').length, axes, `${m[1]}: "${tuple}" needs ${axes} values`));
  });
});
