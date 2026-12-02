import { test } from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build, inline, BUILD } from '../scripts/build.mjs';

const ROOT = resolve(import.meta.dirname, '..');

test('build inlines the game into one self-contained page', () => {
  const root = mkdtempSync(join(tmpdir(), 'build-'));
  mkdirSync(join(root, 'src'));
  for (const f of [BUILD.src, BUILD.page]) copyFileSync(join(ROOT, f), join(root, f));
  const html = readFileSync(build(root), 'utf8');
  assert.ok(!html.includes(BUILD.marker));
  assert.ok(!/^export\s/m.test(html));
  assert.ok(html.includes('function score('));
  assert.ok(!/<script[^>]+src=|<link[^>]+href=["']?https?:/i.test(html), 'no external files');
  // The inlined script parses and its game runs.
  const js = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\(\(\) => \{[\s\S]*\}\)\(\);\s*$/, '');
  const api = new Function(`${js}; return { newGame, roll, choose, score };`)();
  const s = api.choose(api.roll(api.newGame(), () => 0), 'ones');
  assert.equal(s.card.ones, 5);
});

test('inline refuses a page without the marker', () => {
  assert.throws(() => inline('<html></html>', 'x'), /marker/);
});
