#!/usr/bin/env python3
"""Verify the offline syllabus mirror: every nav entry, internal link, anchor and image must resolve.

Usage: python -I tools/check_temario.py [--out DIR] [--verbose]
Exit code 1 when a hard error is found (missing page file, broken internal link or missing image).
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

MIRRORED = re.compile(r"https://(platform\.claude\.com/docs/en/|code\.claude\.com/docs/en/|"
                      r"modelcontextprotocol\.io/(docs|specification)/2026-07-28/)[^\s)\"'#]*")
LINK_RE = re.compile(r"\]\((#p=[^)\s]+|https?://[^)\s]+)\)|href=\"(#p=[^\"]+|https?://[^\"]+)\"")
IMG_RE = re.compile(r"(?:\]\(|src=\")(img/[^)\"\s]+)")
FENCE_RE = re.compile(r"^```.*?^```", re.S | re.M)


def slug(text: str) -> str:
    """Same rule as viewer.js slug(), applied to the heading's visible text."""
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", text)
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"[`*_]", "", text).replace("&amp;", "&")
    text = re.sub(r"[^\w\s-]", "", text.lower().strip())
    return re.sub(r"\s+", "-", text)


def strip_code(md: str) -> str:
    """Drop fenced code the way CommonMark does: a fence closes only with the same char, at least as long."""
    out, fence = [], None
    for line in md.split("\n"):
        m = re.match(r"^\s{0,3}(`{3,}|~{3,})", line)
        if fence is None and m:
            fence = m.group(1)
            continue
        if fence is not None:
            if m and m.group(1)[0] == fence[0] and len(m.group(1)) >= len(fence) and not line.strip().strip(fence[0]):
                fence = None
            continue
        out.append(line)
    return "\n".join(out)


def anchor_resolves(anchor: str, ids: set[str]) -> bool:
    """Mirror of viewer.js findAnchor(): exact id, then prefix, then all words of the anchor."""
    a = slug(anchor)
    if anchor in ids or a in ids or any(i.startswith(a) for i in ids):
        return True
    words = [w for w in a.split("-") if w]
    return any(all(w in i.split("-") for w in words) for i in ids)


def load_payload(path: Path) -> dict:
    raw = path.read_text("utf-8")
    return json.loads(raw[raw.index("(") + 1: raw.rindex(")")])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "temario-oficial"))
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()
    out = Path(args.out)

    nav_raw = (out / "nav.js").read_text("utf-8")
    nav = json.loads(nav_raw[nav_raw.index("=") + 1:].rstrip().rstrip(";"))
    pages = {p["id"]: p for p in nav["pages"]}
    errors: list[str] = []
    warnings: Counter = Counter()
    unresolved_examples: dict[str, str] = {}
    anchors: dict[str, set[str]] = {}
    links: list[tuple[str, str, str]] = []
    stats = Counter()

    for pid in pages:
        f = out / "content" / f"{pid}.js"
        if not f.exists():
            errors.append(f"missing content file for {pid}")
            continue
        payload = load_payload(f)
        if payload.get("id") != pid:
            errors.append(f"payload id mismatch in {f}")
        md = payload["md"]
        prose = strip_code(md)
        anchors[pid] = {slug(h) for h in re.findall(r"^#{1,6}\s+(.+?)\s*#*$", prose, re.M)}
        anchors[pid] |= set(re.findall(r'\bid="([^"]+)"', prose))
        for m in IMG_RE.finditer(prose):
            stats["images"] += 1
            if not (out / m.group(1)).exists():
                errors.append(f"{pid}: missing image {m.group(1)}")
        for m in LINK_RE.finditer(prose):
            target = m.group(1) or m.group(2)
            if target.startswith("#p="):
                stats["internal links"] += 1
                links.append((pid, target, ""))
            else:
                stats["external links"] += 1
                mm = MIRRORED.match(target)
                if mm:
                    warnings["absolute link into a mirrored docs path (page not in llms.txt)"] += 1
                    unresolved_examples.setdefault(target.split("#")[0], pid)
        if (out / "md" / f"{pid}.md").exists() is False:
            errors.append(f"missing markdown export for {pid}")

    for src, target, _ in links:
        q = dict(part.split("=", 1) for part in target[1:].split("&") if "=" in part)
        tid = q.get("p", "")
        if tid not in pages:
            errors.append(f"{src}: internal link to unknown page {tid}")
            continue
        anchor = q.get("a")
        if anchor and not anchor_resolves(anchor, anchors.get(tid, set())):
            warnings["anchor not found (link still opens the right page)"] += 1

    for dom in nav["blueprint"]:
        for sk in dom["skills"]:
            stats["blueprint refs"] += len(sk["refs"])
            for ref in sk["refs"]:
                if ref not in pages:
                    errors.append(f"blueprint ref {ref} not in nav")
    for pdf in nav["pdfs"]:
        if not (out / pdf["file"]).exists():
            errors.append(f"missing pdf {pdf['file']}")
    for vendor in ("vendor/marked.min.js", "vendor/purify.min.js", "assets/viewer.js", "assets/viewer.css"):
        if not (out / vendor).exists():
            errors.append(f"missing {vendor}")
    for src in {p["src"] for p in pages.values()}:
        if not (out / "search" / f"{src}.js").exists():
            errors.append(f"missing search chunk {src}")

    print(f"pages in nav: {len(pages)}")
    for k, v in stats.items():
        print(f"{k}: {v}")
    for k, v in warnings.items():
        print(f"warning - {k}: {v}")
    if args.verbose:
        for url, pid in sorted(unresolved_examples.items())[:60]:
            print(f"   {url}   (from {pid})")
    print(f"errors: {len(errors)}")
    for e in errors[:50]:
        print("  " + e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
