#!/usr/bin/env node
// Vérifie l'environnement AVANT toute installation ou rendu. N'installe rien.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync, statfsSync} from 'node:fs';
import os from 'node:os';

let fail = 0;
const ok = (m) => console.log(`  ✓ ${m}`);
const ko = (m) => { console.log(`  ✗ ${m}`); fail++; };
const warn = (m) => console.log(`  ! ${m}`);
const run = (cmd, args) => { try { return execFileSync(cmd, args, {encoding: 'utf8'}).trim(); } catch { return null; } };

console.log('Business Propulseur Motion — diagnostic');
const node = process.versions.node; Number(node.split('.')[0]) >= 22 ? ok(`Node ${node}`) : ko(`Node ${node} (>= 22 requis)`);
const ff = run('ffmpeg', ['-version']); ff ? ok(ff.split('\n')[0]) : ko('FFmpeg absent (apt install ffmpeg)');
run('ffprobe', ['-version']) ? ok('ffprobe') : ko('ffprobe absent');
if (ff && !run('ffmpeg', ['-hide_banner', '-encoders'])?.includes('libx264')) ko('FFmpeg sans libx264');

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const want = pkg.dependencies?.remotion;
if (!existsSync('node_modules/remotion')) ko('Dépendances non installées → npm ci');
else {
  const have = JSON.parse(readFileSync('node_modules/remotion/package.json', 'utf8')).version;
  have === want ? ok(`Remotion ${have}`) : ko(`Remotion ${have} ≠ ${want} → npm ci`);
}
const browsers = [process.env.REMOTION_BROWSER, '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', '/opt/pw-browsers/chromium'].filter(Boolean);
const b = browsers.find((p) => existsSync(p));
b ? ok(`Chromium local : ${b}`) : warn('Aucun Chromium local → Remotion téléchargera chrome-headless-shell');

const fonts = existsSync('public/fonts') ? readdirSync('public/fonts').filter((f) => f.endsWith('.woff2')) : [];
fonts.length >= 8 ? ok(`${fonts.length} polices locales`) : ko('Polices manquantes dans public/fonts');
const logo = existsSync('public/assets') ? readdirSync('public/assets').filter((f) => /logo/i.test(f)) : [];
logo.length ? ok(`Logo officiel fourni : ${logo.join(', ')}`) : warn('Logo officiel NON fourni (public/assets/) — aucun logo ne sera affiché');

const freeGb = (() => { const s = statfsSync('.'); return (s.bavail * s.bsize) / 1e9; })();
freeGb > 5 ? ok(`Disque libre ${freeGb.toFixed(1)} Go`) : ko(`Disque libre ${freeGb.toFixed(1)} Go (< 5 Go)`);
ok(`CPU ${os.cpus().length} cœurs · RAM ${(os.totalmem() / 1e9).toFixed(1)} Go`);
console.log(fail ? `\n${fail} blocage(s).` : '\nEnvironnement prêt.');
process.exit(fail ? 1 : 0);
