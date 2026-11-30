#!/usr/bin/env node
// Récupération des livrables AVANT expiration de l'environnement (éphémère) :
// publie MP4 + rapport + planche en assets d'une GitHub Release (hors historique Git → dépôt léger).
// Usage : npm run deliver -- <renders/fichier.mp4> [--dry-run]
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {verify} from './verify.mjs';

const file = process.argv[2];
const dry = process.argv.includes('--dry-run');
if (!file) { console.error('Usage : npm run deliver -- <renders/fichier.mp4> [--dry-run]'); process.exit(1); }

const report = verify(file);
if (!report.pass) { console.error('✗ Fichier non conforme — livraison refusée.'); process.exit(1); }

const remote = execFileSync('git', ['remote', 'get-url', 'origin'], {encoding: 'utf8'}).trim();
const repo = remote.replace(/^.*github\.com[/:]/, '').replace(/\.git$/, '').replace(/^git\//, '');
const base = path.basename(file, '.mp4');
const id = base.split('_')[1];
const assets = [
  [file, 'video/mp4'],
  [file.replace(/\.mp4$/, '.report.json'), 'application/json'],
  [`previews/${id}.sheet.jpg`, 'image/jpeg'],
].filter(([p]) => existsSync(p));
const tag = `render-${base.split('_').pop()}`;

console.log(`Dépôt : ${repo} · Release : ${tag}`);
assets.forEach(([p]) => console.log(`  • ${p}`));
if (dry) { console.log('\n(dry-run : rien publié)'); process.exit(0); }

const gh = (args, input) => JSON.parse(execFileSync('gh', ['api', ...args], {encoding: 'utf8', maxBuffer: 1 << 26, ...(input ? {input} : {})}));
const rel = gh(['-X', 'POST', `repos/${repo}/releases`, '-f', `tag_name=${tag}`, '-f', `name=Business Propulseur — ${id} ${tag}`,
  '-F', 'prerelease=true', '-f', `body=Rendu vérifié : ${report.checks.map((c) => `${c.label} ${c.got}`).join(' · ')}\nsha256 ${report.sha256}`]);
for (const [p, type] of assets) {
  const url = `https://uploads.github.com/repos/${repo}/releases/${rel.id}/assets?name=${encodeURIComponent(path.basename(p))}`;
  const a = gh(['-X', 'POST', url, '-H', `Content-Type: ${type}`, '--input', p]);
  console.log(`  ✓ ${a.name} (${(a.size / 1e6).toFixed(1)} Mo)`);
}
console.log(`\n✓ Livré : ${rel.html_url}`);
