#!/usr/bin/env node
// Inline src/game.mjs into src/page.html -> dist/index.html: one self-contained file (no external scripts), ready to snapshot.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const BUILD = { src: 'src/game.mjs', page: 'src/page.html', out: 'dist/index.html', marker: '/*GAME*/' };

export function inline(page, game, marker = BUILD.marker) {
  if (!page.includes(marker)) throw new Error(`page has no ${marker} marker`);
  return page.replace(marker, () => game.replace(/^export\s+/gm, ''));
}

export function build(root) {
  const html = inline(readFileSync(join(root, BUILD.page), 'utf8'), readFileSync(join(root, BUILD.src), 'utf8'));
  const out = join(root, BUILD.out);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(`built: ${build(resolve(dirname(fileURLToPath(import.meta.url)), '..'))}`);
}
