"""Convert the study-guide Markdown files in ./md into styled HTML pages in ./html.

Small self-contained converter (no external packages) that supports the subset of
Markdown used by the notes: headings, paragraphs, bold/italic/inline code, links,
blockquotes, horizontal rules, ordered/unordered lists (one nesting level),
task lists and pipe tables.
"""
import html
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
SRC = BASE / "md"
DST = BASE / "html"

CSS = """
:root{--bg:#faf9f5;--fg:#1f1e1d;--muted:#6b6862;--accent:#c96442;--line:#e5e2da;--card:#fff;--code:#f2efe8}
@media (prefers-color-scheme:dark){:root{--bg:#1d1c1a;--fg:#ecebe6;--muted:#a19e96;--accent:#e08a6a;--line:#3a3835;--card:#262523;--code:#2f2d2a}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.layout{display:flex;max-width:1280px;margin:0 auto}
nav.toc{position:sticky;top:0;align-self:flex-start;width:290px;max-height:100vh;overflow:auto;padding:24px 16px;border-right:1px solid var(--line);font-size:14px}
nav.toc a{color:var(--muted);text-decoration:none;display:block;padding:3px 0}
nav.toc a:hover{color:var(--accent)}
nav.toc .l3{padding-left:14px;font-size:13px}
nav.toc .mods a{color:var(--fg);font-weight:600}
nav.toc .mods a.cur{color:var(--accent)}
main{flex:1;min-width:0;padding:32px 48px 80px}
h1{font-size:2rem;line-height:1.2;margin:0 0 16px}
h2{font-size:1.45rem;margin:44px 0 12px;padding-top:12px;border-top:2px solid var(--line)}
h3{font-size:1.15rem;margin:28px 0 8px;color:var(--accent)}
h4{font-size:1rem;margin:20px 0 6px}
a{color:var(--accent)}
code{background:var(--code);padding:1px 5px;border-radius:4px;font-size:.9em}
blockquote{margin:16px 0;padding:10px 16px;border-left:4px solid var(--accent);background:var(--card);color:var(--muted);border-radius:0 6px 6px 0}
blockquote p{margin:4px 0}
hr{border:0;border-top:1px solid var(--line);margin:32px 0}
table{border-collapse:collapse;width:100%;margin:14px 0;font-size:14.5px;background:var(--card);display:block;overflow-x:auto}
th,td{border:1px solid var(--line);padding:7px 10px;text-align:left;vertical-align:top}
th{background:var(--code)}
ul,ol{padding-left:24px}
li{margin:3px 0}
li.task{list-style:none;margin-left:-20px}
li.task input{margin-right:8px}
.en{display:inline-block;font-size:.78em;font-weight:600;color:#0b5cad;background:#e8f1fb;border:1px solid #c5dcf5;border-radius:4px;padding:0 5px;margin-left:2px;white-space:nowrap;font-style:normal}
@media (prefers-color-scheme:dark){.en{color:#9cc8ff;background:#13263d;border-color:#24466b}}
.pager{display:flex;justify-content:space-between;margin-top:48px;padding-top:16px;border-top:1px solid var(--line)}
@media (max-width:900px){nav.toc{display:none}main{padding:20px}}
@media print{nav.toc,.pager{display:none}main{padding:0}h2{break-after:avoid}table{display:table}}
"""


def slugify(text, used):
    s = re.sub(r"<[^>]+>", "", text)
    s = re.sub(r"[^\w\s-]", "", s.lower(), flags=re.UNICODE).strip()
    s = re.sub(r"[\s_]+", "-", s) or "sec"
    base, n = s, 2
    while s in used:
        s = f"{base}-{n}"
        n += 1
    used.add(s)
    return s


def inline(text):
    codes = []

    def keep_code(m):
        codes.append(html.escape(m.group(1)))
        return f"\x00{len(codes) - 1}\x00"

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f'<a href="{m.group(2).replace(".md", ".html") if m.group(2).endswith(".md") else m.group(2)}">{m.group(1)}</a>', text)
    text = re.sub(r"\(EN: \*(.+?)\*\)", r'<span class="en" title="Término del examen">EN · \1</span>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"\x00(\d+)\x00", lambda m: f"<code>{codes[int(m.group(1))]}</code>", text)
    return text


def split_row(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


LIST_RE = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def convert(md):
    lines = md.splitlines()
    out, toc, used = [], [], set()
    i, n = 0, len(lines)
    para = []

    def flush_para():
        if para:
            out.append("<p>" + "<br>".join(inline(p) for p in para) + "</p>")
            para.clear()

    while i < n:
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            flush_para()
            i += 1
            continue
        m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m:
            flush_para()
            level, text = len(m.group(1)), inline(m.group(2))
            sid = slugify(text, used)
            if level in (2, 3):
                toc.append((level, sid, html.unescape(re.sub(r"<[^>]+>", "", text))))
            out.append(f'<h{level} id="{sid}">{text}</h{level}>')
            i += 1
            continue
        if re.match(r"^-{3,}$", stripped):
            flush_para()
            out.append("<hr>")
            i += 1
            continue
        if stripped.startswith(">"):
            flush_para()
            quote = []
            while i < n and lines[i].strip().startswith(">"):
                quote.append(lines[i].strip()[1:].strip())
                i += 1
            paras, cur = [], []
            for q in quote:
                if q:
                    cur.append(inline(q))
                elif cur:
                    paras.append(cur)
                    cur = []
            if cur:
                paras.append(cur)
            out.append("<blockquote>" + "".join("<p>" + "<br>".join(p) + "</p>" for p in paras) + "</blockquote>")
            continue
        if stripped.startswith("|") and i + 1 < n and re.match(r"^\|?\s*:?-{3,}", lines[i + 1].strip()):
            flush_para()
            head = split_row(stripped)
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            t = ["<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"]
            for r in rows:
                t.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
            t.append("</tbody></table>")
            out.append("".join(t))
            continue
        lm = LIST_RE.match(line)
        if lm:
            flush_para()
            items = []  # (indent, ordered, text)
            while i < n:
                lm = LIST_RE.match(lines[i])
                if lm:
                    items.append([len(lm.group(1)), lm.group(2)[-1] == ".", lm.group(3)])
                    i += 1
                elif lines[i].strip() and lines[i].startswith("  ") and items:
                    items[-1][2] += " " + lines[i].strip()
                    i += 1
                else:
                    break
            out.append(render_list(items))
            continue
        para.append(stripped)
        i += 1
    flush_para()
    return "\n".join(out), toc


def render_li(text):
    tm = re.match(r"^\[( |x)\]\s+(.*)$", text)
    if tm:
        checked = " checked" if tm.group(1) == "x" else ""
        return f'<li class="task"><label><input type="checkbox"{checked}>{inline(tm.group(2))}</label>'
    return f"<li>{inline(text)}"


def render_list(items):
    base = items[0][0]
    html_out = []
    stack = []  # (indent, tag)
    for indent, ordered, text in items:
        tag = "ol" if ordered else "ul"
        depth_indent = indent if indent >= base else base
        if not stack or depth_indent > stack[-1][0]:
            html_out.append(f"<{tag}>")
            stack.append((depth_indent, tag))
        else:
            while stack and depth_indent < stack[-1][0]:
                html_out.append(f"</li></{stack.pop()[1]}>")
            html_out.append("</li>")
        html_out.append(render_li(text))
    while stack:
        html_out.append(f"</li></{stack.pop()[1]}>")
    return "".join(html_out)


def main():
    DST.mkdir(exist_ok=True)
    files = sorted(SRC.glob("*.md"))
    if not files:
        sys.exit("no md files")
    pages = []
    for f in files:
        body, toc = convert(f.read_text(encoding="utf-8"))
        title_m = re.search(r"^#\s+(.*)$", f.read_text(encoding="utf-8"), re.M)
        pages.append((f.stem, title_m.group(1) if title_m else f.stem, body, toc))
    for idx, (stem, title, body, toc) in enumerate(pages):
        mods = "".join(
            f'<a href="{s}.html"{" class=cur" if s == stem else ""}>{html.escape(t.split("·")[0].strip() if s.startswith("M") else ("Índice" if s.startswith("00") else "Cruce con el examen"))}</a>'
            for s, t, _, _ in pages
        )
        toc_html = "".join(f'<a class="l{lv}" href="#{sid}">{html.escape(tx)}</a>' for lv, sid, tx in toc)
        prev_l = f'<a href="{pages[idx - 1][0]}.html">← {html.escape(pages[idx - 1][1])}</a>' if idx > 0 else "<span></span>"
        next_l = f'<a href="{pages[idx + 1][0]}.html">{html.escape(pages[idx + 1][1])} →</a>' if idx + 1 < len(pages) else "<span></span>"
        doc = f"""<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><style>{CSS}</style></head>
<body><div class="layout"><nav class="toc"><div class="mods">{mods}</div><hr>{toc_html}</nav>
<main>{body}<div class="pager">{prev_l}{next_l}</div></main></div></body></html>
"""
        (DST / f"{stem}.html").write_text(doc, encoding="utf-8")
    index = DST / "index.html"
    index.write_text(
        '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=00-indice-cobertura.html">'
        '<a href="00-indice-cobertura.html">Guía de estudio CCAR-P</a>',
        encoding="utf-8",
    )
    print("generated", len(pages), "pages in", DST)


if __name__ == "__main__":
    main()
