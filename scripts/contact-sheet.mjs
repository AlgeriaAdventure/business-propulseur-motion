#!/usr/bin/env node
// Planche de contrôle des 30 temps forts, rendue directement depuis la composition (avant le rendu final).
// Usage : npm run sheet [-- <CompositionId>]  → previews/<id>/ (vignettes) + previews/<id>.sheet.jpg
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync} from 'node:fs';
import path from 'node:path';
import {ENTRY} from './lib/spec.mjs';

const id = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'Showreel';
// --frames=12,48,96 : planche de travail sur des frames choisies (→ previews/<id>-work.jpg)
const custom = process.argv.find((a) => a.startsWith('--frames='))?.slice(9).split(',').map(Number);
const COUNT = 30, COLS = 6, TW = 640, TH = 360;
const fps = 60;
const tc = (f) => `${String(Math.floor(f / fps)).padStart(2, '0')}s${String(f % fps).padStart(2, '0')}f`;

const km = JSON.parse(readFileSync('src/keymoments.json', 'utf8'))[id] ?? [];
const moments = custom
  ? custom.map((frame) => ({frame, label: ''}))
  : km.length
  ? km
  : Array.from({length: COUNT}, (_, i) => ({frame: Math.round((i * 899) / (COUNT - 1)), label: ''})); // défaut 15 s
if (!custom && moments.length !== COUNT) console.warn(`! ${moments.length} temps forts définis (30 attendus).`);

const dir = custom ? `previews/${id}-work` : `previews/${id}`;
rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});
if (!custom) execFileSync('node', ['scripts/build-audio.mjs', id], {stdio: 'inherit'});

const serveUrl = await bundle({entryPoint: path.resolve(ENTRY)});
const browser = [process.env.REMOTION_BROWSER, '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].find((p) => p && existsSync(p));
const puppeteerInstance = await openBrowser('chrome', {browserExecutable: browser ?? null, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id, puppeteerInstance, chromiumOptions: {gl: 'swangle'}});

const fontFile = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf';
const font = existsSync(fontFile) ? `fontfile=${fontFile}:` : '';
for (const [i, m] of moments.entries()) {
  const raw = `${dir}/${String(i + 1).padStart(2, '0')}_f${m.frame}.png`;
  await renderStill({serveUrl, composition, frame: m.frame, output: raw, imageFormat: 'png', puppeteerInstance, chromiumOptions: {gl: 'swangle'}});
  const label = `${String(i + 1).padStart(2, '0')}  F${m.frame}  ${tc(m.frame)}${m.label ? '  ' + m.label : ''}`.replace(/[:']/g, (c) => '\\' + c);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf',
    `scale=${TW}:${TH}:flags=lanczos,pad=${TW}:${TH + 44}:0:0:0x10233D,drawtext=${font}text='${label}':x=14:y=${TH + 12}:fontsize=22:fontcolor=0xF5F7FA`,
    raw.replace('.png', '.thumb.png')]);
  process.stdout.write(`\r  ${i + 1}/${moments.length} temps forts`);
}
await puppeteerInstance.close({silent: true});

const out = custom ? `previews/${id}-work.jpg` : `previews/${id}.sheet.jpg`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.thumb.png`, '-vf',
  `tile=${COLS}x${Math.ceil(moments.length / COLS)}:margin=24:padding=12:color=0x081426`, '-frames:v', '1', '-q:v', '3', out]);
console.log(`\n✓ Planche : ${out}`);
