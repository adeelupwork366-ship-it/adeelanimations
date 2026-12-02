// Final MP4: bundle once, open Chromium once, render the full composition with audio.
// Usage: VIDEO=02_balloon_man REMOTION_LOOK=full node tools/render_video.mjs
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderMedia} from '@remotion/renderer';

const require = createRequire(import.meta.url);
const webpack = require('webpack');
const cwd = process.cwd();
const video = process.env.VIDEO || '01_example';
const compId = process.env.COMP || 'Video'; // Video = 1080x1920, Preview = 540x960
const output = path.resolve(cwd, process.env.OUTPUT || 'out/balloon_man_v6_1080x1920.mp4');
const concurrency = Number(process.env.CONCURRENCY || 4);
fs.mkdirSync(path.dirname(output), {recursive: true});

const webpackOverride = (c) => {
  const full = process.env.REMOTION_LOOK === 'full';
  const plugins = full
    ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r) => {
        r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1');
      })]
    : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.join(cwd, 'src/videos', video)}}};
};

const run = async () => {
  console.log(`video=${video} look=${process.env.REMOTION_LOOK || 'lite'} comp=${compId} out=${output}`);
  const serveUrl = await bundle({entryPoint: path.join(cwd, 'src/index.ts'), webpackOverride,
    outDir: path.join(cwd, 'out', 'bundle_video'), onProgress: (p) => { if (p % 25 === 0) console.log('bundle', p + '%'); }});
  const chromiumOptions = process.env.CHROME_GL ? {gl: process.env.CHROME_GL} : {};
  const browser = await openBrowser({logLevel: 'error', chromiumOptions});
  try {
    const comps = await getCompositions(serveUrl, {browserInstance: browser, inputProps: {}});
    const composition = comps.find((c) => c.id === compId);
    if (!composition) throw new Error(`Composition ${compId} not found`);
    console.log(`rendering ${composition.width}x${composition.height}, ${composition.durationInFrames} frames`);
    const inputProps = process.env.EXP ? {exp: process.env.EXP} : {};
    await renderMedia({serveUrl, composition, codec: 'h264', outputLocation: output,
      browserInstance: browser, concurrency, inputProps, logLevel: 'info',
      timeoutInMilliseconds: Number(process.env.TIMEOUT || 180000),
      onProgress: ({progress}) => { if (Math.floor(progress * 100) % 5 === 0) console.log('render', Math.round(progress * 100) + '%'); }});
    console.log('DONE', output, fs.statSync(output).size, 'bytes');
  } finally {
    await browser.close({silent: true});
  }
};
run().catch((e) => { console.error(e); process.exit(1); });
