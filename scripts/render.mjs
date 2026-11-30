#!/usr/bin/env node
// Commande unique de production : diagnostic → audio → rendu → vérification ffprobe → rapport.
// Usage : npm run render [-- <CompositionId>]   (défaut : Showreel)
import {execFileSync, spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {ENTRY} from './lib/spec.mjs';
import {verify} from './verify.mjs';

const id = process.argv[2] ?? 'Showreel';
const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13);
const out = `renders/BusinessPropulseur_${id}_1920x1080_60fps_${stamp}.mp4`;

execFileSync('node', ['scripts/check-env.mjs'], {stdio: 'inherit'});
execFileSync('node', ['scripts/build-audio.mjs', id], {stdio: 'inherit'});

const t0 = Date.now();
const r = spawnSync('npx', ['remotion', 'render', ENTRY, id, out, '--log=info'], {stdio: 'inherit'});
if (r.status !== 0) { console.error('Rendu échoué.'); process.exit(1); }
const seconds = Math.round((Date.now() - t0) / 1000);

const report = {composition: id, renderSeconds: seconds, ...verify(out, id)};
writeFileSync(out.replace(/\.mp4$/, '.report.json'), JSON.stringify(report, null, 2));
for (const c of report.checks) console.log(`  ${c.pass ? '✓' : '✗'} ${c.label.padEnd(18)} ${c.got}`);
console.log(report.pass ? `\nVÉRIFIÉ ✓ ${out} (${report.sizeMB} Mo, rendu ${seconds}s)` : `\nNON CONFORME ✗ ${out}`);
process.exit(report.pass ? 0 : 1);
