"""
Build hero image sequences (WebP sprite sheets) from source videos.

Each sequence is written to public/sequences/<name>/ as:
  sheet_1.webp ... sheet_N.webp   3x3 grids of 1280x720 frames
  poster.webp                     frame 0 (shown instantly while sheets stream in)
  manifest.json                   frame/grid metadata consumed by HeroSpriteCanvas

Usage (needs ffmpeg on PATH and Pillow):
  python scripts/build-hero-sequences.py

Source videos are never modified or deleted.
"""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_ROOT = ROOT / "public" / "sequences"

FRAME_W, FRAME_H = 1280, 720
COLS, ROWS = 3, 3
SHEET_QUALITY = 74
POSTER_QUALITY = 86

SEQUENCES = [
    {
        # Tighter approved edit lives in public/videos; frames 0-127 are the pour + push-in,
        # after which the clip dissolves back to a splash shot (excluded so the loop ends on the drip).
        "name": "hero-cheesecake",
        "source": ROOT / "public" / "videos" / "hero-cheesecake-pour.mp4",
        "first": 0,
        "last": 127,
        "frames": 108,
    },
    {
        # Native 1080p original (public/videos/hero-floral-3d.mp4 is this clip slowed 2x),
        # so every frame here is a distinct, sharper image.
        "name": "hero-floral",
        "source": ROOT / "Crossing_and_cake_in_slow_c2ea8bf7_1080p.mp4",
        "first": 0,
        "last": 93,
        "frames": 94,
    },
]


def extract_frames(src: Path, tmp: Path) -> list[Path]:
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-i", str(src),
            "-vf", f"scale={FRAME_W}:{FRAME_H}:flags=lanczos,format=rgb24",
            str(tmp / "f_%04d.png"),
        ],
        check=True,
    )
    return sorted(tmp.glob("f_*.png"))


def pick(frames: list[Path], first: int, last: int, count: int) -> list[Path]:
    span = frames[first : last + 1]
    if count >= len(span):
        return span
    return [span[round(i * (len(span) - 1) / (count - 1))] for i in range(count)]


def build(seq: dict) -> None:
    out = OUT_ROOT / seq["name"]
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        all_frames = extract_frames(seq["source"], Path(td))
        chosen = pick(all_frames, seq["first"], seq["last"], seq["frames"])
        per_sheet = COLS * ROWS
        sheet_count = (len(chosen) + per_sheet - 1) // per_sheet

        Image.open(chosen[0]).save(out / "poster.webp", "WEBP", quality=POSTER_QUALITY, method=6)

        total_kb = 0
        for s in range(sheet_count):
            sheet = Image.new("RGB", (FRAME_W * COLS, FRAME_H * ROWS))
            for k, fp in enumerate(chosen[s * per_sheet : (s + 1) * per_sheet]):
                with Image.open(fp) as im:
                    sheet.paste(im, ((k % COLS) * FRAME_W, (k // COLS) * FRAME_H))
            path = out / f"sheet_{s + 1}.webp"
            sheet.save(path, "WEBP", quality=SHEET_QUALITY, method=6)
            total_kb += path.stat().st_size // 1024

        manifest = {
            "frameCount": len(chosen),
            "sheetCount": sheet_count,
            "cols": COLS,
            "rows": ROWS,
            "frameWidth": FRAME_W,
            "frameHeight": FRAME_H,
        }
        (out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
        print(f"{seq['name']}: {len(chosen)} frames, {sheet_count} sheets, {total_kb} KB")


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found on PATH")
    for seq in SEQUENCES:
        build(seq)
