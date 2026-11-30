#!/usr/bin/env node
// Génère les SFX puis mixe chaque composition avec FFmpeg : placement des cues, musique, limiteur, loudness -14 LUFS, durée exacte 15 s.
import {mkdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
import {SFX, toWav} from './lib/sfx.mjs';

/** Playwright : dépendance locale si présente, sinon installation globale de l'environnement. */
const loadPlaywright = async () => {
  try { return await import('playwright'); } catch {}
  const root = execFileSync('npm', ['root', '-g'], {encoding: 'utf8'}).trim();
  return createRequire(path.join(root, 'noop.js'))('playwright');
};

/** Rend la bande-son Web Audio (OfflineAudioContext) dans Chromium et renvoie le chemin du WAV brut. */
const renderWebAudio = async (id, source) => {
  const {chromium} = await loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(source));
  const b64 = await page.evaluate(() => window.renderSoundtrackBase64());
  await browser.close();
  const raw = `${OUT}/${id}.raw.wav`;
  writeFileSync(raw, Buffer.from(b64, 'base64'));
  return raw;
};

const DURATION = 15; // s — contrainte de production
const OUT = 'public/audio/generated';
const SFX_DIR = `${OUT}/sfx`;
mkdirSync(SFX_DIR, {recursive: true});

for (const [name, gen] of Object.entries(SFX)) writeFileSync(`${SFX_DIR}/${name}.wav`, toWav(gen()));

const sheet = JSON.parse(readFileSync('src/audio/cues.json', 'utf8'));
const only = process.argv[2];
for (const [id, mix] of Object.entries(sheet)) {
  if (id.startsWith('_') || (only && id !== only)) continue;
  if (mix.engine === 'webaudio') {
    const raw = await renderWebAudio(id, mix.source);
    const out = `${OUT}/${id}.wav`;
    // Mastering : loudness ${-14} LUFS, true peak -1 dBTP, durée exacte.
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', raw, '-af',
      `loudnorm=I=${mix.targetLufs ?? -14}:TP=-1.0:LRA=11,aresample=48000,atrim=0:${DURATION},apad=whole_dur=${DURATION}`,
      '-c:a', 'pcm_s24le', '-ar', '48000', out], {stdio: 'inherit'});
    console.log(`✓ Audio ${id} (Web Audio API → FFmpeg) → ${out}`);
    continue;
  }
  const inputs = [], filters = [], labels = [];
  // Base silencieuse de 15 s : garantit la durée exacte de la piste.
  inputs.push('-f', 'lavfi', '-t', String(DURATION), '-i', 'anullsrc=r=48000:cl=stereo');
  labels.push('[0:a]');
  mix.cues.forEach((c, k) => {
    inputs.push('-i', `${SFX_DIR}/${c.sfx}.wav`);
    const ms = Math.round(c.t * 1000);
    filters.push(`[${k + 1}:a]adelay=${ms}|${ms},volume=${c.gainDb ?? 0}dB[c${k}]`);
    labels.push(`[c${k}]`);
  });
  let sfxBus = `${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0[sfx]`;
  filters.push(sfxBus);
  let master = '[sfx]';
  if (mix.music) {
    const path = `public/audio/music/${mix.music}`;
    if (!existsSync(path)) throw new Error(`Musique introuvable : ${path}`);
    const idx = mix.cues.length + 1;
    inputs.push('-i', path);
    filters.push(`[${idx}:a]atrim=0:${DURATION},afade=t=out:st=${DURATION - 0.6}:d=0.6,volume=${mix.musicGainDb ?? -8}dB[mus]`);
    // Ducking : la musique s'efface légèrement sous les impacts.
    filters.push(`[mus][sfx]sidechaincompress=threshold=0.08:ratio=4:attack=5:release=250[duck]`);
    filters.push(`[duck][sfx]amix=inputs=2:normalize=0[mixed]`);
    master = '[mixed]';
  }
  filters.push(
    `${master}loudnorm=I=${mix.targetLufs ?? -14}:TP=-1.0:LRA=11,alimiter=limit=0.89:level=false,aresample=48000,atrim=0:${DURATION},asetpts=N/SR/TB[out]`,
  );
  const out = `${OUT}/${id}.wav`;
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]', '-c:a', 'pcm_s16le', '-ar', '48000', out], {stdio: 'inherit'});
  console.log(`✓ Audio ${id} → ${out}`);
}
