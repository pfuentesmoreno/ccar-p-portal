#!/usr/bin/env python3
"""Package temario-resumen/resumen.md for the offline one-page viewer.

The summary is written once, in Markdown (also the NotebookLM source). This script copies it into
temario-resumen/resumen.js so index.html can render it over file:// without a server, and copies the
Markdown renderer from the official-syllabus mirror.

Usage: python -I tools/build_resumen.py
"""
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
folder = root / "temario-resumen"
md = (folder / "resumen.md").read_text("utf-8")
payload = json.dumps(md, ensure_ascii=False).replace("</", "<\\/")
(folder / "resumen.js").write_text(f"window.RESUMEN_MD={payload};\n", "utf-8")
vendor = folder / "vendor"
vendor.mkdir(exist_ok=True)
for name in ("marked.min.js", "purify.min.js"):
    shutil.copy2(root / "temario-oficial" / "vendor" / name, vendor / name)
print(f"resumen.js written: {len(md.split()):,} words")
