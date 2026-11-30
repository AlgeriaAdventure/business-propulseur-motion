import {Config} from '@remotion/cli/config';
import {existsSync} from 'node:fs';

// Chromium : variable REMOTION_BROWSER > headless shell Playwright préinstallé > téléchargement auto Remotion.
const candidates = [
  process.env.REMOTION_BROWSER,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
  '/opt/pw-browsers/chromium',
].filter(Boolean) as string[];
const browser = candidates.find((p) => existsSync(p));
if (browser) Config.setBrowserExecutable(browser);

// Livrable : MP4 H.264 + AAC, compatible tous lecteurs / réseaux sociaux.
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCrf(16);
Config.setX264Preset('slow'); // préréglage haute qualité
Config.setAudioCodec('aac');
Config.setAudioBitrate('320k');
Config.setEnforceAudioTrack(true);

// Frames intermédiaires JPEG haute qualité (plus rapide que PNG, pas de transparence requise).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);

// Pas de GPU : WebGL (Three.js) via SwiftShader/ANGLE logiciel.
Config.setChromiumOpenGlRenderer('swangle');
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 3));
Config.setOverwriteOutput(true);
