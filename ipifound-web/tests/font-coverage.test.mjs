import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|json|css)$/.test(name) ? [path] : [];
  });
}

test('font subsets cover every character used in src (run scripts/subset-fonts.py when this fails)', () => {
  const covered = new Set(readFileSync(join(root, 'public/fonts/subset-chars.txt'), 'utf8'));
  const missing = new Set();
  for (const file of sourceFiles(join(root, 'src'))) {
    for (const char of readFileSync(file, 'utf8')) {
      if (char.codePointAt(0) > 0x7f && !covered.has(char)) missing.add(char);
    }
  }
  assert.equal([...missing].join(''), '');
});
