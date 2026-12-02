#!/usr/bin/env node
/**
 * Extracts the exploded-cake video into scroll-scrub frames.
 *
 *   npm run frames                      # uses "scroll scake.mp4" in the project root
 *   npm run frames -- path/to/video.mp4 # any other source
 *
 * Output: public/frames/frame_0001.webp … + public/frames/manifest.json
 * The component reads manifest.json at runtime, so the frame count is never hardcoded.
 *
 * Manual equivalent (if you'd rather run ffmpeg yourself):
 *   ffmpeg -i "scroll scake.mp4" -vf "delogo=x=1134:y=572:w=56:h=58,scale='min(1280,iw)':-2:flags=lanczos" \
 *          -c:v libwebp -quality 82 -compression_level 6 public/frames/frame_%04d.webp
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = resolve(root, process.argv[2] ?? 'scroll scake.mp4');
const outDir = join(root, 'public', 'frames');

const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (probe.error || probe.status !== 0) {
  console.error('\n✖ ffmpeg was not found on PATH.');
  console.error('  Install it (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg) and re-run `npm run frames`.\n');
  process.exit(1);
}
if (!existsSync(src)) {
  console.error(`\n✖ Source video not found: ${src}\n`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (/^frame_\d+\.webp$/.test(f)) rmSync(join(outDir, f));

// Native frame rate is kept (the source is 24fps; re-timing to 30fps would only duplicate frames).
// delogo removes the small generator sparkle in the bottom-right corner of the source clip.
const vf = "delogo=x=1134:y=572:w=56:h=58,scale='min(1280,iw)':-2:flags=lanczos";
const run = spawnSync(
  'ffmpeg',
  ['-v', 'error', '-y', '-i', src, '-vf', vf, '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6',
   join(outDir, 'frame_%04d.webp')],
  { stdio: 'inherit' }
);
if (run.status !== 0) process.exit(run.status ?? 1);

const frames = readdirSync(outDir).filter((f) => /^frame_\d+\.webp$/.test(f)).sort();
const dims = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
  '-of', 'csv=p=0', join(outDir, frames[0])], { encoding: 'utf8' }).stdout.trim().split(',').map(Number);

writeFileSync(
  join(outDir, 'manifest.json'),
  JSON.stringify({ frameCount: frames.length, width: dims[0], height: dims[1], pattern: 'frame_{index4}.webp' }, null, 2) + '\n'
);
console.log(`✔ ${frames.length} frames (${dims[0]}x${dims[1]}) → public/frames/`);
