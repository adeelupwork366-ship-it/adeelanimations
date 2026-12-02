// Resumable full-video render: bundle once, render silent MP4 chunks, then concatenates + muxes narration.
// Usage: VIDEO=02_balloon_man REMOTION_LOOK=full COMP=Video CHUNKS=8 node tools/render_video_chunks.mjs
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {bundle} from '@remotion/bundler';
import {getCompositions, openBrowser, renderMedia} from '@remotion/renderer';

const require = createRequire(import.meta.url);
const webpack = require('webpack');
const cwd = process.cwd();
const video = process.env.VIDEO || '01_example';
const compId = process.env.COMP || 'Video';
const chunks = Number(process.env.CHUNKS || 8);
const concurrency = Number(process.env.CONCURRENCY || 2);
const chunkDir = path.resolve(cwd, process.env.CHUNK_DIR || 'out/chunks_1080');
const finalOut = path.resolve(cwd, process.env.OUTPUT || 'out/balloon_man_v6_1080x1920.mp4');
const voice = path.join(cwd, 'public', 'balloon_man', 'voice.wav');
fs.mkdirSync(chunkDir, {recursive: true});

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
  const serveUrl = await bundle({entryPoint: path.join(cwd, 'src/index.ts'), webpackOverride,
    outDir: path.join(cwd, 'out', 'bundle_chunks'), onProgress: (p) => { if (p % 25 === 0) console.log('bundle', p + '%'); }});
  const chromiumOptions = process.env.CHROME_GL ? {gl: process.env.CHROME_GL} : {};
  const browser = await openBrowser({logLevel: 'error', chromiumOptions});
  try {
    const comps = await getCompositions(serveUrl, {browserInstance: browser, inputProps: {}});
    const composition = comps.find((c) => c.id === compId);
    if (!composition) throw new Error(`composition ${compId} not found`);
    const total = Number(process.env.FRAMES || composition.durationInFrames);
    console.log(`${compId} ${composition.width}x${composition.height} ${total} frames, ${chunks} chunks, concurrency ${concurrency}`);
    const size = Math.ceil(total / chunks);
    for (let i = 0; i < chunks; i++) {
      const start = i * size, end = Math.min(total - 1, (i + 1) * size - 1);
      const outFile = path.join(chunkDir, `chunk_${String(i).padStart(2, '0')}.mp4`);
      const valid = () => {
        try {
          if (!fs.existsSync(outFile) || fs.statSync(outFile).size < 10000) return false;
          const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', outFile]).toString().trim());
          return Math.abs(dur - (end - start + 1) / 30) < 0.15;
        } catch { return false; }
      };
      if (valid()) { console.log(`skip chunk ${i} (verified)`); continue; }
      console.log(`chunk ${i + 1}/${chunks}: frames ${start}-${end}`);
      await renderMedia({serveUrl, composition, codec: 'h264', audioCodec: null, frameRange: [start, end],
        outputLocation: outFile, browserInstance: browser, concurrency, inputProps: {}, logLevel: 'error',
        timeoutInMilliseconds: Number(process.env.TIMEOUT || 180000)});
      console.log(`chunk ${i + 1} done: ${fs.statSync(outFile).size} bytes`);
    }
    // concat silent chunks
    const list = path.join(chunkDir, 'list.txt');
    const names = Array.from({length: chunks}, (_, i) => `chunk_${String(i).padStart(2, '0')}.mp4`);
    for (const n of names) if (!fs.existsSync(path.join(chunkDir, n))) throw new Error(`missing chunk ${n}`);
    fs.writeFileSync(list, names.map((n) => `file '${n}'`).join('\n'));
    const joined = path.join(chunkDir, 'joined.mp4');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', joined, '-i', voice, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', finalOut]);
    console.log('DONE', finalOut, fs.statSync(finalOut).size, 'bytes');
  } finally {
    await browser.close({silent: true});
  }
};
run().catch((e) => { console.error(e); process.exit(1); });
