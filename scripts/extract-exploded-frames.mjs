#!/usr/bin/env node
/**
 * Extracts scroll-story videos into canvas scrub frames.
 *
 *   npm run frames                 # exploded layer cake  -> public/frames/
 *   npm run frames:cheesecake      # cheesecake pour      -> public/sequences/cheesecake-story/
 *   npm run frames:art             # art of the cake      -> public/sequences/art-of-cake-story/
 *   node scripts/extract-exploded-frames.mjs <preset> [path/to/video.mp4]
 *
 * Each output folder gets frame_0001.webp … + manifest.json; components read the manifest at
 * runtime, so the frame count is never hardcoded.
 *
 * Manual equivalent for the exploded cake (if you'd rather run ffmpeg yourself):
 *   ffmpeg -i "scroll scake.mp4" -vf "delogo=x=1134:y=572:w=56:h=58,scale='min(1280,iw)':-2:flags=lanczos" \
 *          -c:v libwebp -quality 82 -compression_level 6 public/frames/frame_%04d.webp
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

const PRESETS = {
  exploded: {
    src: 'scroll scake.mp4',
    out: 'public/frames',
    // Generator sparkle bottom-right of the 1280x720 source.
    filters: ['delogo=x=1134:y=572:w=56:h=58'],
  },
  'art-of-cake': {
    // Dark-studio assembly: plate -> sponge -> cream -> three tiers -> ganache pour -> curls & rosettes.
    src: 'gemini_generated_video_34556a2b.mp4',
    out: 'public/sequences/art-of-cake-story',
    filters: ['delogo=x=1126:y=564:w=62:h=64'],
  },
  cheesecake: {
    // Native 1080p original: plain cheesecake -> pour -> push-in to the full drip close-up.
    // Frames after 153 dissolve into an unrelated splash shot, so they're trimmed; the crop removes
    // black/dirty border rows at the top and bottom of the source.
    src: 'Chocolate_pouring_over_blueberry…_22cbf4ba_1080p.mp4',
    out: 'public/sequences/cheesecake-story',
    filters: ['trim=end_frame=154', 'setpts=PTS-STARTPTS', 'delogo=x=1770:y=1018:w=146:h=56', 'crop=1898:1068:11:6'],
  },
};

const presetName = process.argv[2] && PRESETS[process.argv[2]] ? process.argv[2] : 'exploded';
const preset = PRESETS[presetName];
const srcArg = process.argv[2] && !PRESETS[process.argv[2]] ? process.argv[2] : process.argv[3];
const src = resolve(root, srcArg ?? preset.src);
const outDir = join(root, preset.out);

const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (probe.error || probe.status !== 0) {
  console.error('\n✖ ffmpeg was not found on PATH.');
  console.error('  Install it (Windows: winget install Gyan.FFmpeg · macOS: brew install ffmpeg) and re-run.\n');
  process.exit(1);
}
if (!existsSync(src)) {
  console.error(`\n✖ Source video not found: ${src}\n`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (/^frame_\d+\.webp$/.test(f)) rmSync(join(outDir, f));

// Native frame rate is kept (sources are 24fps; re-timing to 30fps would only duplicate frames).
const vf = [...preset.filters, "scale='min(1280,iw)':-2:flags=lanczos"].join(',');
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
  // `version` busts browser caches whenever frames are regenerated.
  JSON.stringify(
    { frameCount: frames.length, width: dims[0], height: dims[1], pattern: 'frame_{index4}.webp', version: Date.now().toString(36) },
    null,
    2
  ) + '\n'
);
console.log(`✔ [${presetName}] ${frames.length} frames (${dims[0]}x${dims[1]}) → ${preset.out}/`);
