// Fast frame renderer: bundle once, open Chromium once, render every Nth frame.
// Usage: VIDEO=02_balloon_man REMOTION_LOOK=full node tools/render_frames.mjs
// Optional: FRAME_LIMIT=5 (quick test), STRIDE=15, OUT=out/frames_v2
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderStill} from '@remotion/renderer';

const require = createRequire(import.meta.url);
const webpack = require('webpack');
const cwd = process.cwd();
const video = process.env.VIDEO || '01_example';
const outDir = path.resolve(cwd, process.env.OUT || 'out/frames_v2');
const stride = Number(process.env.STRIDE || 15);
const limit = Number(process.env.FRAME_LIMIT || 0);
fs.mkdirSync(outDir, {recursive: true});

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
  console.log(`video=${video} look=${process.env.REMOTION_LOOK || 'lite'} stride=${stride} out=${outDir}`);
  const serveUrl = await bundle({
    entryPoint: path.join(cwd, 'src/index.ts'),
    webpackOverride,
    outDir: path.join(cwd, 'out', 'bundle_frames'),
    onProgress: (p) => { if (p % 25 === 0) console.log('bundle', p + '%'); },
  });
  const browser = await openBrowser({logLevel: 'error'});
  try {
    const comps = await getCompositions(serveUrl, {browserInstance: browser, inputProps: {}});
    const comp = comps.find((c) => c.id === 'Preview');
    if (!comp) throw new Error('Preview composition not found');
    const frames = [];
    for (let f = 0; f <= 1745; f += stride) frames.push(f);
    const todo = limit ? frames.slice(0, limit) : frames;
    let done = 0;
    for (const frame of todo) {
      const output = path.join(outDir, `f${String(frame).padStart(4, '0')}.png`);
      if (fs.existsSync(output)) { console.log('skip', frame); continue; }
      await renderStill({serveUrl, composition: comp, frame, output, browserInstance: browser,
        imageFormat: 'png', logLevel: 'error', inputProps: {}});
      console.log(`${++done}/${todo.length} frame ${frame}`);
    }
    console.log('DONE frames in dir:', fs.readdirSync(outDir).filter((f) => f.endsWith('.png')).length);
  } finally {
    await browser.close({silent: true});
  }
};
run().catch((e) => { console.error(e); process.exit(1); });
