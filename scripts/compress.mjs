#!/usr/bin/env node
/* Compress raw screen recordings into web-friendly MP4s plus a poster frame.

   Usage:
     npm run compress                       all files in assets/raw -> assets/video
     npm run compress -- path/to/clip.mov   one or more files
     npm run compress -- --force            redo files that are already up to date

   Options:
     --crf 24        quality, lower is better and bigger (18 to 28 is sensible)
     --fps 30        frame rate cap, use --fps 60 for fast UI motion, --fps 0 to keep the source rate
     --width 1920    max width, height follows the aspect ratio
     --poster 1      second to grab the poster frame from
     --out dir       output folder (default assets/video)

   Uses ffmpeg from your PATH if you have it, otherwise the copy in node_modules (ffmpeg-static).
*/
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO_EXT = new Set(['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi', '.gif']);

/* ---------- Arguments ---------- */
const args = process.argv.slice(2);
const opts = { crf: 24, fps: 30, width: 1920, poster: 1, out: join(root, 'assets/video'), force: false };
const inputs = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--force') opts.force = true;
  else if (a.startsWith('--')) {
    const key = a.slice(2);
    if (!(key in opts)) { console.error(`Unknown option ${a}`); process.exit(1); }
    opts[key] = key === 'out' ? resolve(args[++i]) : Number(args[++i]);
  } else inputs.push(resolve(a));
}

/* ---------- Find ffmpeg ---------- */
function findFfmpeg() {
  const onPath = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  if (onPath.status === 0) return 'ffmpeg';
  try {
    const require = createRequire(import.meta.url);
    const bin = require('ffmpeg-static');
    if (bin && existsSync(bin)) return bin;
  } catch {}
  console.error('ffmpeg not found. Run "npm install" in this folder, or install ffmpeg yourself.');
  process.exit(1);
}
const ffmpeg = findFfmpeg();

/* ---------- Collect files ---------- */
let files = inputs;
if (!files.length) {
  const rawDir = join(root, 'assets/raw');
  if (!existsSync(rawDir)) { console.error('No files given and assets/raw does not exist.'); process.exit(1); }
  files = readdirSync(rawDir).filter((f) => VIDEO_EXT.has(extname(f).toLowerCase())).map((f) => join(rawDir, f));
}
if (!files.length) { console.log('Nothing to do. Put recordings in assets/raw.'); process.exit(0); }
mkdirSync(opts.out, { recursive: true });

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(1) + ' MB';
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- Compress ---------- */
let failed = 0;
for (const file of files) {
  if (!existsSync(file)) { console.error(`Missing: ${file}`); failed++; continue; }
  const name = slug(basename(file, extname(file)));
  const mp4 = join(opts.out, name + '.mp4');
  const jpg = join(opts.out, name + '.jpg');

  if (!opts.force && existsSync(mp4) && existsSync(jpg) && statSync(mp4).mtimeMs > statSync(file).mtimeMs) {
    console.log(`Up to date: ${name}.mp4 (use --force to redo)`);
    continue;
  }

  const scale = `scale='min(${opts.width},iw)':-2:flags=lanczos`;
  const vf = opts.fps > 0 ? `${scale},fps=${opts.fps}` : scale;
  const gop = String((opts.fps > 0 ? opts.fps : 30) * 2);

  console.log(`Compressing ${basename(file)} -> ${name}.mp4`);
  const enc = spawnSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', file,
    '-vf', vf,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(opts.crf),
    '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-g', gop,
    '-movflags', '+faststart',
    '-an',
    mp4
  ], { stdio: 'inherit' });
  if (enc.status !== 0) { console.error(`  Failed: ${file}`); failed++; continue; }

  /* Poster: try the requested second, fall back to the first frame for short clips. */
  const grab = (at) => spawnSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-ss', String(at), '-i', mp4, '-frames:v', '1', '-q:v', '3', jpg
  ], { stdio: 'inherit' });
  let p = grab(opts.poster);
  if (p.status !== 0 || !existsSync(jpg) || statSync(jpg).size === 0) p = grab(0);

  console.log(`  ${mb(statSync(file).size)} -> ${mb(statSync(mp4).size)}, poster ${name}.jpg`);
}

if (failed) process.exit(1);
