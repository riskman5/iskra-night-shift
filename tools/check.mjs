// Run from any directory. The default mode never modifies the game.
import { readFileSync, readdirSync, renameSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const args = process.argv.slice(2);
assert(!args.length || (args.length === 1 && args[0] === '--sync-engine'),
  'Usage: node tools/check.mjs [--sync-engine]');
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0,14);
const html = readFileSync('index.html', 'utf8');
const duel = readFileSync('duel.html', 'utf8');
const enginePattern = /const engine=\{url:'(\.\/assets\/iskra-[\da-f]{14}\.js)',bytes:(\d+)\}/;
const match = html.match(enginePattern);
assert(match, 'Missing engine declaration in index.html');
const [, original, bytes] = match;
const code = readFileSync(original);
const target = './assets/iskra-' + digest(code) + '.js';
new Script(code.toString('utf8'), { filename: original });
let index = html;
if (original !== target || Number(bytes) !== code.length) {
  assert(args.length, 'Engine changed. Run node tools/check.mjs --sync-engine');
  assert(original === target || !existsSync(target), 'Target already exists: ' + target);
  index = html.replace(enginePattern, "const engine={url:'" + target + "',bytes:" + code.length + "}")
              .replaceAll(original, target);
}
assert(index.includes("startLink.href='" + target + "'"), 'Engine preload mismatch');
assert(existsSync('.nojekyll'), 'Missing .nojekyll');

let blocks = 0;
for (const [file, text] of [['index.html', index], ['duel.html', duel]]) {
  for (const [, body] of text.matchAll(/<script>([\s\S]*?)<\/script>/gi)) {
    new Script(body, {filename: file + ':script-' + (++blocks)});
  }
}
const manifest = index.match(/const manifest=(\[.*?\]);/);
assert(manifest, 'Missing core manifest');
for (const item of JSON.parse(manifest[1])) {
  const data = readFileSync(item.url);
  assert.equal(data.length, item.bytes, 'Packed length: ' + item.url);
  const decoded = item.mime ? data : gunzipSync(data);
  assert.equal(decoded.length, item.unpacked, 'Unpacked length: ' + item.url);
}
const paths = new Set([index, duel, code.toString('utf8')].flatMap(text =>
  text.match(/\.\/assets\/[\w.-]+/g) || []));
for (const path of paths) {
  if (path === target) continue;
  const data = readFileSync(path);
  const hash = path.match(/-([\da-f]{14})\.[^.]+$/)?.[1];
  if (hash) assert.equal(digest(data), hash, 'Content hash mismatch: ' + path);
  if (path.endsWith('.js')) new Script(data.toString('utf8'), {filename: path});
}
for (const filename of readdirSync('assets')) {
  const path = './assets/' + filename;
  if (path !== original && !paths.has(path)) console.warn('No direct reference:', path);
}
if (index !== html) {
  if (target !== original) renameSync(original, target);
  try {
    writeFileSync('index.html', index);
  } catch (error) {
    if (target !== original) renameSync(target, original);
    throw error;
  }
  console.log(original, '->', target, code.length, 'bytes');
}
console.log('OK:', paths.size, 'asset references,', blocks, 'inline scripts, engine and core manifest');
