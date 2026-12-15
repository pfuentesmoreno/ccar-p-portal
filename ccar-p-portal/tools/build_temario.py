#!/usr/bin/env python3
"""Mirror the public, official Anthropic study material for CCAR-P into an offline folder.

Sources (all public, no login):
  * Claude Developer Platform docs  (platform.claude.com/llms.txt)
  * Claude Code docs                (code.claude.com/docs/llms.txt)
  * Model Context Protocol docs     (modelcontextprotocol.io/llms.txt, current version only)
  * Anthropic engineering articles  (anthropic.com/research/<slug>)
  * Official certification PDFs     (exam guides, terms, policy)

Output (default: ../temario-oficial):
  content/<id>.js   page payloads loaded by the offline viewer (works over file://)
  md/<id>.md        the same pages as plain Markdown (for NotebookLM, grep, etc.)
  img/              every image referenced by the pages, downloaded locally
  pdf/              official PDFs
  nav.js            navigation tree, exam blueprint map and search index
  search/<src>.js   full-text search chunks (loaded on demand by the viewer)
  vendor/           marked + DOMPurify for offline Markdown rendering
  _cache/           raw HTTP cache; delete it to force a fresh download

Usage:  python -I tools/build_temario.py [--out DIR] [--workers N] [--sources platform,code,mcp,articles]
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.parse as up
import urllib.request as ur
from pathlib import Path

UA = "Mozilla/5.0 (compatible; offline-study-mirror/1.0)"
MAX_MEDIA_BYTES = 40 * 1024 * 1024
MEDIA_TOKEN = "@@MEDIA@@"

SOURCES = {
    "platform": {
        "title": "Claude Developer Platform",
        "index": "https://platform.claude.com/llms.txt",
        "prefix": "https://platform.claude.com/docs/en/",
        "base_level": 3,
        "start": "## English",
    },
    "code": {
        "title": "Claude Code & Agent SDK",
        "index": "https://code.claude.com/docs/llms.txt",
        "prefix": "https://code.claude.com/docs/en/",
        "base_level": 2,
        "start": None,
    },
    "mcp": {
        "title": "Model Context Protocol",
        "index": "https://modelcontextprotocol.io/llms.txt",
        "prefix": "https://modelcontextprotocol.io/",
        "base_level": 2,
        "start": None,
    },
}
MCP_VERSION = "2026-07-28"

# Engineering articles. Tried as /research/, /engineering/ and /news/ in that order.
ARTICLES = [
    "building-effective-agents", "multi-agent-research-system", "effective-context-engineering-for-ai-agents",
    "writing-tools-for-agents", "equipping-agents-for-the-real-world-with-agent-skills", "code-execution-with-mcp",
    "advanced-tool-use", "effective-harnesses-for-long-running-agents", "harness-design-long-running-apps",
    "components-of-agent-memory", "demystifying-evals-for-ai-agents", "building-strong-safety-evaluations",
    "infrastructure-noise", "eval-awareness-browsecomp", "claude-code-sandboxing", "claude-code-auto-mode",
    "how-we-contain-claude", "managed-agents", "a-postmortem-of-three-recent-issues", "april-23-postmortem",
    "desktop-extensions", "confidential-inference-trusted-vms", "migrating-api-to-rust", "building-c-compiler",
    "redesigning-source-control", "swe-bench-sonnet", "claude-think-tool", "contextual-retrieval",
    "our-framework-for-developing-safe-and-trustworthy-agents", "trustworthy-agents",
    "enabling-claude-code-to-work-more-autonomously", "long-running-claude", "model-context-protocol",
    "donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation",
    "prompt-engineering-for-business-performance", "agents-judgment-calls", "honeytokens",
]

PDFS = {
    "CCAR-P_Exam_Guide_Professional_Dec7.pdf":
        "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf",
    "CCAR-F_Exam_Guide_Architect_Foundations.pdf":
        "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf",
    "Certification_Terms_and_Conditions.pdf":
        "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F34hhd92iyp94a0gtbr15cy5jk%2Fpublic%2F1782870634%2FCertification+Terms+and+Conditions.pdf",
    "Certification_Exam_Policy.pdf":
        "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor%2F34hhd92iyp94a0gtbr15cy5jk%2Fpublic%2F1782870704%2FAnthropic+Certification+Exam+Policy.pdf",
}

VENDOR = {
    "marked.min.js": "https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js",
    "purify.min.js": "https://cdn.jsdelivr.net/npm/dompurify@3.2.6/dist/purify.min.js",
}


# --------------------------------------------------------------------------- HTTP + cache
class Fetcher:
    def __init__(self, cache_dir: Path):
        self.cache_dir = cache_dir
        cache_dir.mkdir(parents=True, exist_ok=True)

    def _paths(self, url: str) -> tuple[Path, Path]:
        h = hashlib.sha1(url.encode("utf-8")).hexdigest()
        return self.cache_dir / f"{h}.bin", self.cache_dir / f"{h}.json"

    def get(self, url: str, max_bytes: int | None = None, tries: int = 4) -> tuple[bytes | None, str, str]:
        """Return (body, content_type, final_url). Body is None on a permanent failure."""
        body_p, meta_p = self._paths(url)
        if meta_p.exists():
            meta = json.loads(meta_p.read_text("utf-8"))
            body = body_p.read_bytes() if meta.get("ok") else None
            return body, meta.get("type", ""), meta.get("final", url)
        for attempt in range(tries):
            try:
                req = ur.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
                with ur.urlopen(req, timeout=60) as r:
                    ctype = r.headers.get_content_type()
                    final = r.geturl()
                    size = r.headers.get("Content-Length")
                    if max_bytes and size and int(size) > max_bytes:
                        self._store(meta_p, body_p, None, ctype, final)
                        return None, ctype, final
                    body = r.read()
                self._store(meta_p, body_p, body, ctype, final)
                return body, ctype, final
            except urllib.error.HTTPError as e:
                if e.code in (400, 401, 403, 404, 410):
                    self._store(meta_p, body_p, None, "", url)
                    return None, "", url
                time.sleep(2 ** attempt + (5 if e.code == 429 else 0))
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError):
                time.sleep(2 ** attempt)
        return None, "", url  # transient failure: not cached, a rerun will retry

    @staticmethod
    def _store(meta_p: Path, body_p: Path, body: bytes | None, ctype: str, final: str) -> None:
        if body is not None:
            body_p.write_bytes(body)
        meta_p.write_text(json.dumps({"ok": body is not None, "type": ctype, "final": final}), "utf-8")


# --------------------------------------------------------------------------- index parsing
ITEM_RE = re.compile(r"^\s*[-*]\s+\[(?P<t>[^\]]+)\]\((?P<u>https?://[^)\s]+)\)(?:(?::|\s-)\s*(?P<d>.*))?\s*$")
HEAD_RE = re.compile(r"^(#{2,6})\s+(.*?)\s*$")


def parse_llms(text: str, base_level: int, start: str | None) -> list[dict]:
    items, stack, seen = [], [], set()
    started = start is None
    for line in text.splitlines():
        if not started:
            started = line.strip() == start
            continue
        m = HEAD_RE.match(line)
        if m:
            lvl = len(m.group(1))
            if start and lvl < base_level:
                break  # next top-level section (e.g. another language)
            depth = max(lvl - base_level, 0)
            stack = stack[:depth] + [m.group(2)]
            continue
        mi = ITEM_RE.match(line)
        if mi and mi["u"] not in seen:
            seen.add(mi["u"])
            items.append({"title": mi["t"].strip(), "url": mi["u"], "desc": (mi["d"] or "").strip(),
                          "group": list(stack)})
    return items


def mcp_filter(items: list[dict]) -> list[dict]:
    out = []
    for it in items:
        path = up.urlparse(it["url"]).path
        ver = re.search(r"/(draft|\d{4}-\d{2}-\d{2})/", path)
        if ver and ver.group(1) != MCP_VERSION:
            continue
        segs = [s for s in path.strip("/").split("/") if s != MCP_VERSION]
        top = {"docs": "Documentation", "specification": f"Specification ({MCP_VERSION})"}.get(segs[0], "Other")
        sub = segs[1].replace("-", " ").capitalize() if len(segs) > 2 else ""
        it["group"] = [top] + ([sub] if sub else [])
        out.append(it)
    return out


def platform_groups(items: list[dict]) -> list[dict]:
    """The platform index is a flat alphabetical list per section: group it by URL folder instead."""
    prefix = SOURCES["platform"]["prefix"]
    for it in items:
        folder = up.urlparse(it["url"]).path[len(up.urlparse(prefix).path):].rsplit("/", 1)
        sub = " › ".join(s.replace("-", " ").replace("_", " ").capitalize() for s in folder[0].split("/")) \
            if len(folder) == 2 else ""
        it["group"] = it["group"][:1] + ([sub] if sub else [])
    section_order: dict[str, int] = {}
    for it in items:
        section_order.setdefault(it["group"][0] if it["group"] else "", len(section_order))
    items.sort(key=lambda it: (section_order[it["group"][0] if it["group"] else ""], len(it["group"]) > 1,
                               it["group"][1:], it["url"]))
    return items


def page_id(src: str, url: str) -> str:
    rest = url[len(SOURCES[src]["prefix"]):] if url.startswith(SOURCES[src]["prefix"]) else up.urlparse(url).path
    rest = re.sub(r"\.md$", "", rest.strip("/"))
    rest = re.sub(r"[^A-Za-z0-9/_.-]", "-", rest)
    return f"{src}/{rest or 'index'}"


def canon(url: str) -> str:
    p = up.urlparse(url)
    path = re.sub(r"\.md$", "", p.path).rstrip("/")
    return f"{p.netloc.lower()}{path}"


# --------------------------------------------------------------------------- markdown cleanup
FENCE_RE = re.compile(r"^(\s*)(`{3,}|~{3,})")
CALLOUTS = "Note|Tip|Warning|Info|Check|Danger|Callout|Caution|Important"
GROUPS = "Tabs|CodeGroup|Steps|CardGroup|AccordionGroup|Columns|Frame|Expandable|Panel|RequestExample|ResponseExample"
LIST_RE = re.compile(r"^\s*([-*+]|\d+[.)])\s")


def _attr(tag: str, name: str) -> str:
    m = re.search(rf'\b{name}=(?:"([^"]*)"|\'([^\']*)\'|{{["\']([^"\']*)["\']}})', tag)
    return next((g for g in m.groups() if g), "") if m else ""


def _esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def convert_tag(tag: str) -> tuple[str, int]:
    """Translate one MDX component tag to HTML. Returns (html, depth_delta)."""
    m = re.match(r"<(/?)([A-Z][A-Za-z0-9]*)\b", tag)
    if not m:
        return tag, 0
    closing, name = m.group(1) == "/", m.group(2)
    selfclosing = tag.rstrip().endswith("/>")
    if closing:
        end = "</details>" if name == "Accordion" else "</div>"
        return f"\n\n{end}\n\n", -1
    if re.fullmatch(CALLOUTS, name):
        html = f'\n\n<div class="callout c-{name.lower()}">\n\n'
    elif name == "Accordion":
        html = f'\n\n<details class="x-acc"><summary>{_esc(_attr(tag, "title"))}</summary>\n\n'
    elif name in ("Tab", "Step"):
        html = f'\n\n<div class="x-{name.lower()}"><p class="x-label">{_esc(_attr(tag, "title"))}</p>\n\n'
    elif name == "Card":
        title, href = _esc(_attr(tag, "title")), _attr(tag, "href")
        label = f'<a href="{_esc(href)}">{title}</a>' if href else title
        html = f'\n\n<div class="x-card"><p class="x-label">{label}</p>\n\n'
    elif name in ("ParamField", "ResponseField"):
        fname = _attr(tag, "name") or _attr(tag, "path") or _attr(tag, "query") or _attr(tag, "body")
        ftype = _attr(tag, "type")
        req = " <em>required</em>" if re.search(r"\brequired\b", tag) else ""
        html = f'\n\n<div class="x-field"><p class="x-label"><code>{_esc(fname)}</code> <span>{_esc(ftype)}</span>{req}</p>\n\n'
    elif re.fullmatch(GROUPS, name):
        cap = _attr(tag, "caption")
        html = f'\n\n<div class="x-{name.lower()}">\n\n' + (f'<p class="x-caption">{_esc(cap)}</p>\n\n' if cap else "")
    else:
        html = f'\n\n<div class="x-other" data-tag="{name}">\n\n'
    if selfclosing:
        return html + ("</details>" if name == "Accordion" else "</div>") + "\n\n", 0
    return html, 1


TAG_RE = re.compile(r"</?[A-Z][A-Za-z0-9]*(?:\s(?:[^<>{}]|\{[^{}]*\})*)?/?>")


def clean_prose(lines: list[str], depth: int) -> tuple[list[str], int]:
    out = []
    for line in lines:
        if depth > 0 and re.match(r"^ {4,}\S", line) and not LIST_RE.match(line):
            line = line.lstrip()

        def repl(m: re.Match) -> str:
            nonlocal depth
            html, delta = convert_tag(m.group(0))
            depth = max(depth + delta, 0)
            return html

        if TAG_RE.search(line):
            line = TAG_RE.sub(repl, line.strip())
        out.append(line)
    return out, depth


def clean_markdown(text: str) -> str:
    text = re.sub(r"<script\b.*?</script>|<style\b.*?</style>", "", text, flags=re.S | re.I)
    text = re.sub(r"\{/\*.*?\*/\}", "", text, flags=re.S)
    out, buf, depth = [], [], 0
    lines = text.splitlines()
    i = 0
    while i < len(lines):
        m = FENCE_RE.match(lines[i])
        if not m:
            buf.append(lines[i])
            i += 1
            continue
        cleaned, depth = clean_prose(buf, depth)
        out.extend(cleaned)
        buf = []
        indent, fence = len(m.group(1)), m.group(2)
        block = [lines[i][indent:]]
        i += 1
        while i < len(lines):
            ln = lines[i]
            block.append(ln[indent:] if ln[:indent].strip() == "" else ln)
            i += 1
            if ln.strip().startswith(fence[0] * len(fence)) and ln.strip().strip(fence[0]) == "":
                break
        out.append("")
        out.extend(block)
        out.append("")
    cleaned, depth = clean_prose(buf, depth)
    out.extend(cleaned)
    text = "\n".join(out)
    text = re.sub(r"\s(on[a-z]+)=(\"[^\"]*\"|'[^']*')", "", text)
    return re.sub(r"\n{3,}", "\n\n", text)


def split_frontmatter(text: str) -> tuple[str, str]:
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            return text[4:end], text[end + 4:].lstrip("\n")
    return "", text


def fm_value(fm: str, key: str) -> str:
    m = re.search(rf"^{key}:\s*(.+)$", fm, re.M)
    return m.group(1).strip().strip("'\"") if m else ""


# --------------------------------------------------------------------------- media + links
MD_IMG_RE = re.compile(r"!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
ATTR_SRC_RE = re.compile(r"\b(src|poster)=([\"'])([^\"']+)\2")
MD_LINK_RE = re.compile(r"(?<!!)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+\"[^\"]*\")?\s*\)")
HREF_RE = re.compile(r"\bhref=([\"'])([^\"']+)\1")


def unescape_url(u: str) -> str:
    return u.replace("\\&", "&").replace("\\_", "_").replace("&amp;", "&")


def resolve(base: str, target: str) -> str:
    target = unescape_url(target.strip())
    if target.startswith(("data:", "mailto:", "#", "javascript:")):
        return target
    absu = up.urljoin(base, target)
    p = up.urlparse(absu)
    if p.netloc == "code.claude.com" and not p.path.startswith("/docs"):
        absu = up.urlunparse(p._replace(path="/docs" + p.path))
    return absu


class Media:
    def __init__(self, fetcher: Fetcher, img_dir: Path):
        self.fetcher, self.img_dir = fetcher, img_dir
        self.wanted: dict[str, str] = {}
        img_dir.mkdir(parents=True, exist_ok=True)

    def name_for(self, url: str) -> str:
        if url not in self.wanted:
            ext = Path(up.urlparse(url).path).suffix.lower()
            if not re.fullmatch(r"\.(png|jpe?g|gif|svg|webp|avif|mp4|webm|ico)", ext or ""):
                ext = ""
            self.wanted[url] = hashlib.sha1(url.encode()).hexdigest()[:16] + ext
        return self.wanted[url]

    def download_all(self, workers: int) -> tuple[int, list[str]]:
        failed = []

        def job(item: tuple[str, str]) -> None:
            url, name = item
            target = self.img_dir / name
            if target.exists() or any(self.img_dir.glob(name + ".*")):
                return
            body, ctype, _ = self.fetcher.get(url, max_bytes=MAX_MEDIA_BYTES)
            if body is None:
                failed.append(url)
                return
            if not Path(name).suffix:
                ext = {"image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/svg+xml": ".svg",
                       "image/webp": ".webp", "image/avif": ".avif", "video/mp4": ".mp4"}.get(ctype, ".bin")
                target = self.img_dir / (name + ext)
                self.wanted[url] = name + ext
            target.write_bytes(body)

        with cf.ThreadPoolExecutor(workers) as ex:
            list(ex.map(job, list(self.wanted.items())))
        # pick up extensions resolved on a previous run
        for url, name in list(self.wanted.items()):
            if not Path(name).suffix:
                hit = next(self.img_dir.glob(name + ".*"), None)
                if hit:
                    self.wanted[url] = hit.name
        return len(self.wanted), failed


def localize_media(md: str, base: str, media: Media) -> str:
    def img(m: re.Match) -> str:
        u = resolve(base, m.group(2))
        if not u.startswith("http"):
            return m.group(0)
        return f"![{m.group(1)}]({MEDIA_TOKEN}{media.name_for(u)})"

    def attr(m: re.Match) -> str:
        u = resolve(base, m.group(3))
        if not u.startswith("http"):
            return m.group(0)
        return f'{m.group(1)}="{MEDIA_TOKEN}{media.name_for(u)}"'

    return ATTR_SRC_RE.sub(attr, MD_IMG_RE.sub(img, md))


def rewrite_links(md: str, base: str, url_map: dict[str, str], viewer: bool) -> str:
    def target(raw: str) -> str:
        if raw.startswith(MEDIA_TOKEN):
            return raw
        u = resolve(base, raw)
        if not u.startswith("http"):
            return u
        frag = up.urlparse(u).fragment
        pid = url_map.get(canon(u))
        if viewer and pid:
            return f"#p={pid}" + (f"&a={frag}" if frag else "")
        return u

    md = MD_LINK_RE.sub(lambda m: f"[{m.group(1)}]({target(m.group(2))})", md)
    return HREF_RE.sub(lambda m: f'href="{target(m.group(2))}"', md)


def split_code(md: str) -> list[tuple[bool, str]]:
    """Split into (is_code, text) runs. A fence closes only with the same character, at least as long,
    and no info string (CommonMark), so ```python inside a ```` block does not end it."""
    parts, cur, fence = [], [], ""
    for line in md.split("\n"):
        m = FENCE_RE.match(line)
        if not fence and m:
            parts.append((False, "\n".join(cur)))
            cur, fence = [line], m.group(2)
            continue
        cur.append(line)
        if fence and m and m.group(2)[0] == fence[0] and len(m.group(2)) >= len(fence) \
                and not line.strip().strip(fence[0]):
            parts.append((True, "\n".join(cur)))
            cur, fence = [], ""
    parts.append((bool(fence), "\n".join(cur)))
    return parts


def on_prose(md: str, fn) -> str:
    return "\n".join(chunk if is_code else fn(chunk) for is_code, chunk in split_code(md))


def plain_text(md: str) -> str:
    txt = "\n".join(c for is_code, c in split_code(md) if not is_code)
    txt = re.sub(r"<[^>]+>", " ", txt)
    txt = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", txt)
    txt = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", txt)
    txt = re.sub(r"[#*_`>|]+", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()


# --------------------------------------------------------------------------- articles
def article_to_markdown(html: str) -> tuple[str, str, str]:
    from bs4 import BeautifulSoup
    from markdownify import markdownify

    soup = BeautifulSoup(html, "html.parser")
    art = soup.find("article") or soup.find("main")
    if art is None:
        return "", "", ""
    for bad in art.select("script, style, noscript, button, form, iframe, svg, [class*=share], [class*=Share]"):
        bad.decompose()
    for pic in art.find_all("picture"):
        img = pic.find("img")
        pic.replace_with(img) if img else pic.decompose()
    h1 = art.find("h1")
    title = " ".join(h1.get_text().split()) if h1 else (soup.title.string or "").split("\\")[0].strip()
    if h1:
        h1.decompose()
    desc_tag = soup.find("meta", attrs={"name": "description"})
    desc = desc_tag.get("content", "") if desc_tag else ""
    md = markdownify(str(art), heading_style="ATX", bullets="-", code_language="")
    md = re.sub(r"\n{3,}", "\n\n", md).strip()
    return title, desc, md


# --------------------------------------------------------------------------- build
def js_dump(obj) -> str:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def collect_pages(fetcher: Fetcher, sources: list[str]) -> list[dict]:
    pages = []
    for src in [s for s in sources if s in SOURCES]:
        cfg = SOURCES[src]
        body, _, _ = fetcher.get(cfg["index"])
        if body is None:
            print(f"!! could not read index for {src}", file=sys.stderr)
            continue
        items = parse_llms(body.decode("utf-8", "replace"), cfg["base_level"], cfg["start"])
        if src == "mcp":
            items = mcp_filter(items)
        if src == "platform":
            items = platform_groups(items)
        for order, it in enumerate(items):
            it.update(src=src, id=page_id(src, it["url"]), order=order, kind="md")
            pages.append(it)
        print(f"{src}: {len(items)} pages listed")
    if "articles" in sources:
        for order, slug in enumerate(ARTICLES):
            pages.append({"src": "articles", "id": f"articles/{slug}", "slug": slug, "title": slug,
                          "url": f"https://www.anthropic.com/research/{slug}", "desc": "",
                          "group": ["Engineering & research articles"], "order": order, "kind": "article"})
        print(f"articles: {len(ARTICLES)} candidates")
    return pages


def fetch_page(fetcher: Fetcher, page: dict) -> None:
    if page["kind"] == "md":
        body, _, _ = fetcher.get(page["url"])
        page["raw"] = body.decode("utf-8", "replace") if body else None
        return
    for section in ("research", "engineering", "news"):
        url = f"https://www.anthropic.com/{section}/{page['slug']}"
        body, ctype, final = fetcher.get(url)
        if body and "html" in ctype and up.urlparse(final).netloc.endswith("anthropic.com"):
            title, desc, md = article_to_markdown(body.decode("utf-8", "replace"))
            if md and len(md) > 800:
                page.update(url=final, title=title or page["slug"], desc=desc, raw=md)
                return
    page["raw"] = None


def build(args: argparse.Namespace) -> None:
    out = Path(args.out).resolve()
    fetcher = Fetcher(out / "_cache")
    media = Media(fetcher, out / "img")
    sources = [s.strip() for s in args.sources.split(",") if s.strip()]

    pages = collect_pages(fetcher, sources)
    done = 0

    def job(p: dict) -> None:
        nonlocal done
        fetch_page(fetcher, p)
        done += 1
        if done % 100 == 0:
            print(f"  fetched {done}/{len(pages)}", flush=True)

    with cf.ThreadPoolExecutor(args.workers) as ex:
        list(ex.map(job, pages))
    missing = [p for p in pages if not p.get("raw")]
    pages = [p for p in pages if p.get("raw")]
    print(f"pages downloaded: {len(pages)}  (failed/skipped: {len(missing)})")

    # url map for internal links (also maps old docs.claude.com style URLs when the path matches)
    url_map: dict[str, str] = {}
    for p in pages:
        url_map[canon(p["url"])] = p["id"]
        if p["src"] == "platform":
            rest = p["url"][len(SOURCES["platform"]["prefix"]):].removesuffix(".md")
            url_map[canon(f"https://docs.claude.com/en/docs/{rest}")] = p["id"]
            url_map[canon(f"https://docs.anthropic.com/en/docs/{rest}")] = p["id"]
        if p["src"] == "code":
            rest = p["url"][len(SOURCES["code"]["prefix"]):].removesuffix(".md")
            url_map[canon(f"https://docs.claude.com/en/docs/claude-code/{rest}")] = p["id"]
            url_map[canon(f"https://docs.anthropic.com/en/docs/claude-code/{rest}")] = p["id"]
            if rest.startswith("agent-sdk/"):  # the SDK docs used to live on the platform site
                url_map.setdefault(canon(f"https://platform.claude.com/docs/en/{rest}"), p["id"])
        if p["src"] == "platform" and "/models/" in p["url"] and "/about-claude/" not in p["url"]:
            rest = p["url"][len(SOURCES["platform"]["prefix"]):].removesuffix(".md")
            url_map.setdefault(canon(f"https://platform.claude.com/docs/en/about-claude/{rest}"), p["id"])
    # section landing pages are linked both as /x and as /x/index or /x/overview
    for key, pid in list(url_map.items()):
        for suffix in ("/index", "/overview"):
            if key.endswith(suffix):
                url_map.setdefault(key[: -len(suffix)], pid)

    # clean + localise media (collect image URLs)
    for p in pages:
        fm, body = split_frontmatter(p["raw"]) if p["kind"] == "md" else ("", p["raw"])
        if fm:
            p["title"] = fm_value(fm, "title") or p["title"]
            p["desc"] = p["desc"] or fm_value(fm, "description")
        body = clean_markdown(body) if p["kind"] == "md" else body
        body = on_prose(body, lambda c, base=p["url"]: localize_media(c, base, media))
        p["body"], p["fm"] = body, fm

    total_media, failed_media = media.download_all(args.workers)
    print(f"media referenced: {total_media}  (failed: {len(failed_media)})")

    write_outputs(out, pages, url_map, media)
    write_pdfs_and_vendor(out, fetcher)
    write_nav(out, pages)
    write_notebooklm(out, pages)
    report = {"pages": len(pages), "missing_pages": [p["url"] for p in missing],
              "media": total_media, "failed_media": failed_media, "built": time.strftime("%Y-%m-%d %H:%M")}
    (out / "build-report.json").write_text(json.dumps(report, indent=2), "utf-8")
    print(f"done -> {out}")


def drop_missing_media(md: str, media: Media, existing: set[str]) -> str:
    """Remove images whose download failed so the viewer shows no broken picture."""
    def repl(m: re.Match) -> str:
        final = media.wanted.get(_url_for(media, m.group(2)), m.group(2))
        return m.group(0) if final in existing else (f"*({m.group(1)} — image not available offline)*" if m.group(1) else "")
    return re.sub(r"!\[([^\]]*)\]\(" + re.escape(MEDIA_TOKEN) + r"([0-9a-f]{16}(?:\.[a-z0-9]+)?)\)", repl, md)


def write_outputs(out: Path, pages: list[dict], url_map: dict[str, str], media: Media) -> None:
    existing = {f.name for f in media.img_dir.iterdir()}
    for p in pages:
        p["body"] = drop_missing_media(p["body"], media, existing)
        def media_path(md: str, prefix: str) -> str:
            return re.sub(re.escape(MEDIA_TOKEN) + r"([0-9a-f]{16}(?:\.[a-z0-9]+)?)",
                          lambda m: prefix + media.wanted.get(_url_for(media, m.group(1)), m.group(1)), md)

        body_view = on_prose(p["body"], lambda c, base=p["url"]: rewrite_links(c, base, url_map, True))
        body_view = media_path(body_view, "img/")
        meta_block = ""
        if p["fm"] and re.search(r"^(featureMetadata|supportedPlatforms):", p["fm"], re.M):
            meta_block = ("<details class=\"fm\"><summary>Feature metadata (platforms, ZDR, models)</summary>\n\n"
                          f"```yaml\n{p['fm']}\n```\n\n</details>\n\n")
        payload = {"id": p["id"], "title": p["title"], "url": p["url"], "desc": p["desc"],
                   "md": meta_block + body_view}
        target = out / "content" / f"{p['id']}.js"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(f"TEMARIO.page({js_dump(payload)});\n", "utf-8")

        depth = p["id"].count("/") + 1
        body_md = on_prose(p["body"], lambda c, base=p["url"]: rewrite_links(c, base, url_map, False))
        body_md = media_path(body_md, "../" * depth + "img/")
        head = f"# {p['title']}\n\nSource: {p['url']}\n\n" + (f"> {p['desc']}\n\n" if p["desc"] else "")
        if p["fm"]:
            head += f"```yaml\n{p['fm']}\n```\n\n"
        md_target = out / "md" / f"{p['id']}.md"
        md_target.parent.mkdir(parents=True, exist_ok=True)
        md_target.write_text(head + body_md + "\n", "utf-8")
        p["text"] = plain_text(p["body"])
        p["heads"] = [re.sub(r"[`*_]", "", h).strip()
                      for h in re.findall(r"^#{2,3}\s+(.+)$", p["body"], re.M)][:40]


_REVERSE: dict[int, dict[str, str]] = {}


def _url_for(media: Media, name: str) -> str:
    rev = _REVERSE.get(id(media))
    if rev is None or len(rev) != len(media.wanted):
        rev = {}
        for url, n in media.wanted.items():
            rev[n] = url
            rev[Path(n).stem] = url
        _REVERSE[id(media)] = rev
    return rev.get(name, rev.get(Path(name).stem, ""))


def write_pdfs_and_vendor(out: Path, fetcher: Fetcher) -> None:
    for folder, files in (("pdf", PDFS), ("vendor", VENDOR)):
        (out / folder).mkdir(parents=True, exist_ok=True)
        for name, url in files.items():
            body, _, _ = fetcher.get(url)
            if body:
                (out / folder / name).write_bytes(body)
            else:
                print(f"!! could not download {url}", file=sys.stderr)


def write_nav(out: Path, pages: list[dict]) -> None:
    from blueprint_map import BLUEPRINT  # local module next to this script

    by_canon = {canon(p["url"]): p["id"] for p in pages}
    ids = {p["id"] for p in pages}
    blueprint, unresolved = [], []
    for dom in BLUEPRINT:
        skills = []
        for sk in dom["skills"]:
            refs = []
            for ref in sk["refs"]:
                pid = ref if ref in ids else by_canon.get(canon(ref))
                if pid:
                    refs.append(pid)
                else:
                    unresolved.append(ref)
            skills.append({**sk, "refs": refs})
        blueprint.append({**dom, "skills": skills})
    if unresolved:
        print("!! blueprint refs not found:\n   " + "\n   ".join(unresolved), file=sys.stderr)

    nav_pages = [{"id": p["id"], "src": p["src"], "t": p["title"], "d": p["desc"][:220], "g": p["group"],
                  "u": p["url"], "h": p["heads"]} for p in sorted(pages, key=lambda x: (x["src"], x["order"]))]
    sources = [{"key": k, "title": v["title"]} for k, v in SOURCES.items()]
    sources.append({"key": "articles", "title": "Anthropic Engineering"})
    pdfs = [{"file": f"pdf/{n}", "title": n.replace("_", " ").removesuffix(".pdf")} for n in PDFS
            if (out / "pdf" / n).exists()]
    nav = {"built": time.strftime("%Y-%m-%d"), "sources": sources, "pages": nav_pages,
           "blueprint": blueprint, "pdfs": pdfs}
    (out / "nav.js").write_text(f"window.TEMARIO_NAV={js_dump(nav)};\n", "utf-8")

    (out / "search").mkdir(exist_ok=True)
    for src in {p["src"] for p in pages}:
        chunk = {p["id"]: p["text"] for p in pages if p["src"] == src}
        (out / "search" / f"{src}.js").write_text(f"TEMARIO.search({js_dump(src)},{js_dump(chunk)});\n", "utf-8")


NLM_MAX_WORDS = 400_000  # NotebookLM accepts up to 500k words per source; keep a margin


def audio_text(md: str, level_shift: int = 2) -> str:
    """Markdown tuned for NotebookLM: no code, images, HTML or link targets; headings demoted."""
    parts = []
    for is_code, chunk in split_code(md):
        if is_code:
            parts.append("\n(Code example omitted.)\n")
            continue
        chunk = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", chunk)
        chunk = re.sub(r"<summary>(.*?)</summary>", r"\n**\1**\n", chunk)
        chunk = re.sub(r"<p class=\"x-label\">(.*?)</p>", r"\n**\1**\n", chunk)
        chunk = re.sub(r"<[^>]+>", "", chunk)
        chunk = re.sub(r"(?<!!)\[([^\]]*)\]\([^)]*\)", r"\1", chunk)
        chunk = re.sub(r"^(#{1,4})(\s)", lambda m: "#" * min(len(m.group(1)) + level_shift, 6) + m.group(2), chunk, flags=re.M)
        parts.append(chunk)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(parts)).strip()


def split_by_words(text: str, limit: int) -> list[str]:
    """Split text at paragraph boundaries into pieces of at most `limit` words (one oversized paragraph stays whole)."""
    if len(text.split()) <= limit:
        return [text]
    pieces, current, count = [], [], 0
    for para in text.split("\n\n"):
        n = len(para.split())
        if current and count + n > limit:
            pieces.append("\n\n".join(current) + "\n")
            current, count = [], 0
        current.append(para)
        count += n
    if current:
        pieces.append("\n\n".join(current) + "\n")
    return pieces


def write_notebooklm(out: Path, pages: list[dict]) -> None:
    from blueprint_map import BLUEPRINT

    folder = out / "notebooklm"
    folder.mkdir(exist_ok=True)
    by_id = {p["id"]: p for p in pages}
    emitted: dict[str, str] = {}
    intro = ["Original Anthropic documentation (English), organised by the seven domains of the Claude Certified "
             "Architect – Professional exam guide v1.1. Each skill lists the official pages that cover it. Code "
             "samples and images are omitted so the text works as an audio source.", ""]
    domain_texts: list[tuple[str, str]] = []
    for dom in BLUEPRINT:
        lines = [f"# Domain {dom['n']}: {dom['name']} ({dom['w']}% of the exam)", ""]
        for sk in dom["skills"]:
            lines += [f"## Skill: {sk['name']}", "", sk["desc"], ""]
            for ref in sk["refs"]:
                p = by_id.get(ref)
                if not p:
                    continue
                if ref in emitted:
                    lines += [f"(Also relevant: “{p['title']}”, covered earlier under {emitted[ref]}.)", ""]
                    continue
                emitted[ref] = f"“{sk['name']}”"
                lines += [f"### {p['title']}", "", f"Source: {p['url']}", ""]
                if p["desc"]:
                    lines += [p["desc"], ""]
                lines += [audio_text(p["body"], 2), ""]
        domain_texts.append((f"D{dom['n']}", "\n".join(lines)))

    # pack whole domains into sources that stay under NotebookLM's per-source word limit
    for f in folder.glob("CCAR-P-official-syllabus-core*.md"):
        f.unlink()
    groups: list[list[tuple[str, str]]] = [[]]
    for name, text in domain_texts:
        if groups[-1] and sum(len(t.split()) for _, t in groups[-1]) + len(text.split()) > NLM_MAX_WORDS:
            groups.append([])
        groups[-1].append((name, text))
    for i, group in enumerate(groups, 1):
        span = group[0][0] if len(group) == 1 else f"{group[0][0]}-{group[-1][0]}"
        title = f"# CCAR-P official syllabus — exam-mapped edition ({span})"
        body = "\n".join([title, ""] + intro + [t for _, t in group])
        (folder / f"CCAR-P-official-syllabus-core-{i}-{span}.md").write_text(body, "utf-8")
        print(f"notebooklm core part {i} ({span}): {len(body.split()):,} words")
    print(f"notebooklm core pages: {len(emitted)}")

    for f in folder.glob("CCAR-P-full-*.md"):
        f.unlink()
    for src in ("platform", "code", "mcp", "articles"):
        chunk, words, part = [], 0, 1
        src_pages = sorted((p for p in pages if p["src"] == src), key=lambda x: x["order"])

        def flush() -> None:
            name = folder / f"CCAR-P-full-{src}-part{part}.md"
            name.write_text(f"# CCAR-P official syllabus — {src} (part {part})\n\n" + "\n".join(chunk), "utf-8")

        for p in src_pages:
            text = f"# {p['title']}\n\nSource: {p['url']}\n\n" + audio_text(p["body"], 1) + "\n"
            for piece in split_by_words(text, NLM_MAX_WORDS):
                n = len(piece.split())
                if chunk and words + n > NLM_MAX_WORDS:
                    flush()
                    chunk, words, part = [], 0, part + 1
                chunk.append(piece)
                words += n
        if chunk:
            flush()
    print("notebooklm full-syllabus parts:", len(list(folder.glob("CCAR-P-full-*.md"))))


def main() -> None:
    here = Path(__file__).resolve().parent
    sys.path.insert(0, str(here))
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default=str(here.parent / "temario-oficial"))
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--sources", default="platform,code,mcp,articles")
    build(ap.parse_args())


if __name__ == "__main__":
    main()
