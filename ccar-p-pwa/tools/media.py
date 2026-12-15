"""Optimise the syllabus images for offline use.

Raster images become WebP (max 1600 px wide) when that makes them smaller; everything else is
copied untouched. Writes media-map.json: original file name -> published file name.
Usage: python tools/media.py <img source dir> <output dir> <map file>
"""
import io
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageSequence

MAX_WIDTH = 1600
STILL = {".png", ".jpg", ".jpeg"}


def fit(im: Image.Image) -> Image.Image:
    if im.width <= MAX_WIDTH:
        return im
    return im.resize((MAX_WIDTH, round(im.height * MAX_WIDTH / im.width)), Image.LANCZOS)


def still(path: Path) -> bytes:
    with Image.open(path) as im:
        mode = "RGBA" if "A" in im.getbands() or "transparency" in im.info else "RGB"
        buf = io.BytesIO()
        fit(im.convert(mode)).save(buf, "WEBP", quality=80, method=6)
    return buf.getvalue()


def animated(path: Path) -> bytes:
    with Image.open(path) as im:
        frames, times = [], []
        for frame in ImageSequence.Iterator(im):
            times.append(frame.info.get("duration", 100))
            frame = frame.convert("RGBA")
            if frame.width > 900:
                frame = frame.resize((900, round(frame.height * 900 / frame.width)), Image.LANCZOS)
            frames.append(frame)
        buf = io.BytesIO()
        frames[0].save(buf, "WEBP", save_all=True, append_images=frames[1:], duration=times,
                       loop=0, quality=60, method=4)
    return buf.getvalue()


def convert(path: Path) -> bytes | None:
    ext = path.suffix.lower()
    if ext in STILL:
        return still(path)
    if ext == ".gif":
        return animated(path)
    return None


def main() -> None:
    src, out, map_file = (Path(a) for a in sys.argv[1:4])
    out.mkdir(parents=True, exist_ok=True)
    names: dict[str, str] = {}
    for path in sorted(p for p in src.iterdir() if p.is_file()):
        data = convert(path)
        if data is not None and len(data) < path.stat().st_size:
            name = path.stem + ".webp"
            (out / name).write_bytes(data)
        else:
            name = path.name
            shutil.copy2(path, out / name)
        names[path.name] = name
    map_file.write_text(json.dumps(names, indent=0), "utf-8")
    total = sum(p.stat().st_size for p in out.iterdir())
    print(f"{len(names)} files, {total / 1048576:.1f} MB")


if __name__ == "__main__":
    main()
