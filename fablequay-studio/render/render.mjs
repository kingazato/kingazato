// Deterministic offline render: node render/render.mjs demo [workers=3] [scale=1] [step=1] [outfile]
// Each worker renders its own frame range (frames depend only on time), pieces are joined without re-encoding. Resumable.
import fs from 'node:fs'; import { spawn, execFileSync } from 'node:child_process'; import { serve, open } from './browser.mjs';
const [, , ep, w = 3, sc = 1, st = 1, outF] = process.argv, tl = JSON.parse(fs.readFileSync(`out/${ep}/timeline.json`)), W = +w, step = +st, k = +sc; tl.width = Math.round(tl.width * k / 2) * 2; tl.height = Math.round(tl.height * k / 2) * 2;
const N = Math.round(tl.duration * tl.fps), fps = tl.fps / step, dir = `out/${ep}/parts_${k}_${step}`; fs.mkdirSync(dir, { recursive: true }); const CH = 90, jobs = []; for (let a = 0; a < N; a += CH) jobs.push(a);
const s = await serve(process.cwd() + '/dist'), t0 = Date.now(); let done = 0, errs = 0, i = 0; const name = a => `${dir}/${String(a).padStart(6, '0')}.mp4`;
await Promise.all([...Array(W)].map(async () => { const { b, p, errors } = await open(s.url + '/render.html');
  while (i < jobs.length) { const a = jobs[i++], f = name(a); if (fs.existsSync(f)) { done += CH / step; continue; }
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-threads', '2', '-crf', '17', '-g', fps * 2, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', '30000', f + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise((r, j) => ff.on('close', c => c ? j(Error('ffmpeg ' + c)) : r()));
    for (let n = a; n < Math.min(N, a + CH); n += step) { const d = await p.evaluate(([l, t]) => grab(l, t), [tl, n / tl.fps]); if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); done++; }
    ff.stdin.end(); await end; fs.renameSync(f + '.tmp.mp4', f); const el = (Date.now() - t0) / 1000; console.log(`${done}/${Math.ceil(N / step)} frames  ${(done / el).toFixed(2)} fps  ETA ${Math.round((N / step - done) / (done / el))}s`); }
  errs += errors.length; await b.close(); })); s.close(); if (errs) throw Error(errs + ' page errors');
fs.writeFileSync(`${dir}/list.txt`, jobs.map(a => `file '${String(a).padStart(6, '0')}.mp4'`).join('\n')); const o = outF || `out/${ep}/${ep}.mp4`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', `${dir}/list.txt`, '-i', `out/${ep}/mix.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(tl.duration), o]); console.log('OK', o);
