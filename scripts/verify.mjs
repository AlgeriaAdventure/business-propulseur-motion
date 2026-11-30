#!/usr/bin/env node
// Contrôle qualité d'un MP4 via ffprobe (compte réel des frames). Usage : node scripts/verify.mjs <fichier.mp4>
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {SPEC as DEFAULT_SPEC, specFor} from './lib/spec.mjs';

export const verify = (file, id) => {
  const SPEC = id ? specFor(id) : (Object.entries({NouvelleDimension: 1}).find(([k]) => file.includes(k)) ? specFor('NouvelleDimension') : DEFAULT_SPEC);
  if (!existsSync(file)) throw new Error(`Fichier introuvable : ${file}`);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', file], {encoding: 'utf8'}));
  const v = probe.streams.find((x) => x.codec_type === 'video');
  const a = probe.streams.find((x) => x.codec_type === 'audio');
  const [num, den] = (v?.r_frame_rate ?? '0/1').split('/').map(Number);
  const checks = [
    ['Codec vidéo', v?.codec_name, SPEC.vcodec],
    ['Résolution', `${v?.width}x${v?.height}`, `${SPEC.width}x${SPEC.height}`],
    ['FPS', num / den, SPEC.fps],
    ['Frames (comptées)', Number(v?.nb_read_frames), SPEC.frames],
    ['Format pixel', v?.pix_fmt, SPEC.pixFmt],
    ['Durée vidéo (s)', Number(Number(v?.duration).toFixed(3)), SPEC.duration],
    ['Durée audio (s)', Number(Number(a?.duration ?? 0).toFixed(3)), SPEC.duration],
    ['Codec audio', a?.codec_name ?? 'aucun', SPEC.acodec],
  ];
  const results = checks.map(([label, got, want]) => ({label, got, want, // Vidéo : exacte à la frame près. Audio : tolérance d'une trame AAC (1024 échantillons ≈ 21 ms).
    pass: label === 'Durée vidéo (s)' ? Math.abs(got - want) < 1 / SPEC.fps / 2 : label === 'Durée audio (s)' ? got >= want && got - want <= 0.025 : got === want}));
  const report = {
    file,
    sizeMB: Number((statSync(file).size / 1e6).toFixed(2)),
    bitrateMbps: Number((probe.format.bit_rate / 1e6).toFixed(2)),
    audio: a ? {sampleRate: Number(a.sample_rate), channels: a.channels, bitrateKbps: Math.round(a.bit_rate / 1000)} : null,
    sha256: createHash('sha256').update(readFileSync(file)).digest('hex'),
    checks: results,
    pass: results.every((r) => r.pass),
    verifiedAt: new Date().toISOString(),
  };
  return report;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = verify(process.argv[2]);
  for (const c of r.checks) console.log(`  ${c.pass ? '✓' : '✗'} ${c.label.padEnd(18)} ${c.got}${c.pass ? '' : `  (attendu ${c.want})`}`);
  console.log(`  ${r.sizeMB} Mo · ${r.bitrateMbps} Mb/s · sha256 ${r.sha256.slice(0, 16)}…`);
  console.log(r.pass ? '\nVÉRIFIÉ : conforme au cahier des charges.' : '\nNON CONFORME.');
  process.exit(r.pass ? 0 : 1);
}
