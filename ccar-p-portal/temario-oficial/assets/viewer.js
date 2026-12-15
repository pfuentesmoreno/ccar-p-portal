/* Offline viewer for the official CCAR-P syllabus.
   Works over file://: navigation comes from nav.js and every page arrives as a <script> payload
   (content/<id>.js calls TEMARIO.page), so no fetch() or local server is needed. */
(function () {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem("temario." + key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("temario." + key, JSON.stringify(value)); } catch { /* storage disabled */ }
    },
  };

  const byId = new Map();
  const bySrc = {};
  const pageCache = new Map();
  const searchText = {};
  const read = new Set(store.get("read", []));
  let NAV = null;
  let curSrc = store.get("src", "home");
  let curId = null;
  let searchTimer = 0;

  const SRC_LABEL = { platform: "Platform", code: "Claude Code", mcp: "MCP", articles: "Engineering" };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => { s.remove(); reject(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }
  const pathOf = (id) => id.split("/").map(encodeURIComponent).join("/");

  async function ensurePage(id) {
    if (!pageCache.has(id)) await loadScript(`content/${pathOf(id)}.js`);
    return pageCache.get(id);
  }

  async function ensureFullText() {
    const missing = Object.keys(bySrc).filter((s) => !searchText[s]);
    await Promise.all(missing.map((s) => loadScript(`search/${encodeURIComponent(s)}.js`).catch(() => null)));
  }

  window.TEMARIO = {
    page(p) { pageCache.set(p.id, p); },
    search(src, chunk) { searchText[src] = chunk; },
    start,
  };

  // ------------------------------------------------------------------ boot
  function start() {
    NAV = window.TEMARIO_NAV;
    if (!NAV) return;
    for (const p of NAV.pages) {
      byId.set(p.id, p);
      (bySrc[p.src] ||= []).push(p);
    }
    if (window.marked) window.marked.setOptions({ gfm: true });
    initTheme();
    bindUi();
    window.addEventListener("hashchange", route);
    route();
  }

  function initTheme() {
    const apply = (t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
    apply(store.get("theme", ""));
    $("#themeBtn").addEventListener("click", () => {
      const order = ["", "light", "dark"];
      const next = order[(order.indexOf(store.get("theme", "")) + 1) % order.length];
      store.set("theme", next);
      apply(next);
    });
  }

  function bindUi() {
    const side = $("#side");
    $("#menuBtn").addEventListener("click", () => {
      const open = side.classList.toggle("open");
      $("#menuBtn").setAttribute("aria-expanded", String(open));
    });
    $("#filter").addEventListener("input", () => renderTree());
    $("#searchForm").addEventListener("submit", (e) => { e.preventDefault(); goSearch(); });
    $("#q").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(goSearch, 350); });
    $("#fulltext").addEventListener("change", goSearch);
    $("#main").addEventListener("click", onMainClick);
  }

  function goSearch() {
    const q = $("#q").value.trim();
    if (q.length < 2) return;
    history.replaceState(null, "", "#q=" + encodeURIComponent(q));
    showSearch(q);
  }

  function route() {
    const hash = location.hash.slice(1);
    const params = new URLSearchParams(hash);
    $("#side").classList.remove("open");
    if (params.has("p")) return showPage(params.get("p"), params.get("a"));
    if (params.has("q")) { $("#q").value = params.get("q"); return showSearch(params.get("q")); }
    if (params.has("src")) return showSource(params.get("src"));
    if (hash === "pdfs") return showPdfs();
    return showHome();
  }

  // ------------------------------------------------------------------ sidebar
  function renderSources() {
    const tabs = [["home", "Exam map", "#home"]];
    for (const s of NAV.sources) if (bySrc[s.key]) tabs.push([s.key, `${SRC_LABEL[s.key] || s.title} (${bySrc[s.key].length})`, `#src=${s.key}`]);
    tabs.push(["pdfs", "PDFs", "#pdfs"]);
    $("#srcs").innerHTML = tabs
      .map(([key, label, href]) => `<a href="${href}" class="${key === curSrc ? "on" : ""}">${esc(label)}</a>`)
      .join("");
  }

  function buildTree(pages) {
    const root = { kids: new Map(), pages: [] };
    for (const p of pages) {
      let node = root;
      for (const g of p.g) {
        if (!node.kids.has(g)) node.kids.set(g, { kids: new Map(), pages: [] });
        node = node.kids.get(g);
      }
      node.pages.push(p);
    }
    return root;
  }
  const countNode = (n) => n.pages.length + [...n.kids.values()].reduce((a, k) => a + countNode(k), 0);
  const hasPage = (n, id) => n.pages.some((p) => p.id === id) || [...n.kids.values()].some((k) => hasPage(k, id));

  function linkHtml(p) {
    const cls = [read.has(p.id) ? "read" : "", p.id === curId ? "on" : ""].join(" ").trim();
    return `<a href="#p=${esc(p.id)}" class="${cls}" title="${esc(p.d)}">${esc(p.t)}</a>`;
  }

  function treeHtml(node, single) {
    let html = node.pages.map(linkHtml).join("");
    for (const [name, kid] of node.kids) {
      const open = single || hasPage(kid, curId);
      html += `<details${open ? " open" : ""}><summary>${esc(name)} <span class="cnt">${countNode(kid)}</span></summary>` +
        `<div class="lvl">${treeHtml(kid, false)}</div></details>`;
    }
    return html;
  }

  function renderTree() {
    const tree = $("#tree");
    const filter = $("#filter");
    if (curSrc === "home" || curSrc === "pdfs" || !bySrc[curSrc]) {
      filter.hidden = true;
      tree.innerHTML = homeTree();
      return;
    }
    filter.hidden = false;
    const f = filter.value.trim().toLowerCase();
    const pages = bySrc[curSrc];
    if (f) {
      const hits = pages.filter((p) => p.t.toLowerCase().includes(f) || p.g.join(" ").toLowerCase().includes(f));
      tree.innerHTML = hits.length ? hits.map(linkHtml).join("") : '<p class="note">No titles match.</p>';
      return;
    }
    const root = buildTree(pages);
    tree.innerHTML = treeHtml(root, root.kids.size === 1);
    const on = tree.querySelector("a.on");
    if (on) on.scrollIntoView({ block: "center" });
  }

  function homeTree() {
    return NAV.blueprint.map((d) =>
      `<details${d.skills.some((s) => s.refs.includes(curId)) ? " open" : ""}><summary>D${d.n} · ${esc(d.name)} <span class="cnt">${d.w}%</span></summary>` +
      `<div class="lvl">${d.skills.map((s) => `<a href="#home" data-skill="${esc(s.name)}">${esc(s.name)}</a>`).join("")}</div></details>`
    ).join("");
  }

  function renderSide() {
    store.set("src", curSrc);
    renderSources();
    renderTree();
  }

  // ------------------------------------------------------------------ views
  function setMain(html, tocHtml = "") {
    const main = $("#main");
    main.innerHTML = html;
    $("#toc").innerHTML = tocHtml;
    window.scrollTo(0, 0);
  }

  function chip(src) {
    return `<span class="chip ${esc(src)}">${esc(SRC_LABEL[src] || src)}</span>`;
  }

  function refLink(id) {
    const p = byId.get(id);
    if (!p) return "";
    return `<a href="#p=${esc(id)}" class="${read.has(id) ? "read" : ""}">${chip(p.src)}<span>${esc(p.t)}</span></a>`;
  }

  function showHome() {
    curSrc = "home";
    curId = null;
    renderSide();
    const counts = NAV.sources.filter((s) => bySrc[s.key]).map((s) => {
      const list = bySrc[s.key];
      const done = list.filter((p) => read.has(p.id)).length;
      return `<a class="card" href="#src=${s.key}"><b>${list.length}</b><span>${esc(s.title)} · ${done} read</span></a>`;
    }).join("");
    const domains = NAV.blueprint.map((d) => {
      const refs = [...new Set(d.skills.flatMap((s) => s.refs))];
      const done = refs.filter((r) => read.has(r)).length;
      const pct = refs.length ? Math.round((100 * done) / refs.length) : 0;
      const skills = d.skills.map((s) =>
        `<div class="skill" id="${esc(slug(s.name))}"><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>` +
        `<div class="reflist">${s.refs.map(refLink).join("") || '<span class="note">No mapped pages.</span>'}</div></div>`
      ).join("");
      return `<section class="dom"><h2>D${d.n} · ${esc(d.name)} <span class="w">${d.w}%</span><span class="pr">${done}/${refs.length} read</span></h2>` +
        `<div class="bar"><i style="width:${pct}%"></i></div>${skills}</section>`;
    }).join("");
    setMain(`<div class="home">
      <h1>CCAR-P official syllabus</h1>
      <p class="lead">Original Anthropic documentation in English, downloaded on ${esc(NAV.built)} for offline study and mapped to the 7 domains of the CCAR-P v1.1 exam guide. The guide says there is no single required course: it points candidates to the official documentation below.</p>
      <div class="cards">${counts}<a class="card" href="#pdfs"><b>${NAV.pdfs.length}</b><span>Official PDFs (exam guides, policies)</span></a></div>
      <p class="note">Anthropic Academy courses need a login, so they are not mirrored here: <a href="https://anthropic.skilljar.com/" target="_blank" rel="noopener">Anthropic Academy</a> · <a href="https://anthropic-partners.skilljar.com/path/claude-certified-architect-professional" target="_blank" rel="noopener">CCAR-P prep course (Partner Academy)</a>.</p>
      ${domains}</div>`, NAV.blueprint.map((d) => `<a href="#home" data-scroll="${esc(slug(d.skills[0].name))}">D${d.n} · ${esc(d.name)}</a>`).join(""));
    $("#toc").insertAdjacentHTML("afterbegin", "<b>Domains</b>");
    bindScrollLinks();
  }

  function bindScrollLinks() {
    document.querySelectorAll("[data-scroll],[data-skill]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const target = document.getElementById(a.dataset.scroll || slug(a.dataset.skill));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
      });
    });
  }

  function showSource(src) {
    if (!bySrc[src]) return showHome();
    curSrc = src;
    curId = null;
    renderSide();
    const meta = NAV.sources.find((s) => s.key === src);
    const groups = new Map();
    for (const p of bySrc[src]) {
      const key = p.g.join(" › ") || "General";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    }
    const body = [...groups].map(([g, list]) =>
      `<h2>${esc(g)} <span class="chip">${list.length}</span></h2><div class="list">${list.map(linkHtml).join("")}</div>`
    ).join("");
    setMain(`<div class="doc"><div class="crumb">${chip(src)}</div><h1>${esc(meta.title)}</h1>
      <p class="lead">${bySrc[src].length} pages · ${bySrc[src].filter((p) => read.has(p.id)).length} read</p>${body}</div>`);
  }

  function showPdfs() {
    curSrc = "pdfs";
    curId = null;
    renderSide();
    const list = NAV.pdfs.map((f) => `<li><a href="${esc(f.file)}" target="_blank" rel="noopener">${esc(f.title)}</a></li>`).join("");
    setMain(`<div class="doc"><h1>Official PDFs</h1><p class="lead">Exam guides and certification policies published by Anthropic. They open in your browser's PDF viewer.</p><ul>${list}</ul></div>`);
  }

  async function showPage(id, anchor) {
    const meta = byId.get(id);
    if (!meta) {
      setMain(`<div class="doc"><h1>Page not found</h1><p>The page <code>${esc(id)}</code> is not in this mirror.</p></div>`);
      return;
    }
    curSrc = meta.src;
    curId = id;
    renderSide();
    setMain(`<p class="note">Loading ${esc(meta.t)}…</p>`);
    let page;
    try {
      page = await ensurePage(id);
    } catch {
      page = null;
    }
    if (curId !== id) return; // user navigated away meanwhile
    if (!page) {
      setMain(`<div class="doc"><h1>${esc(meta.t)}</h1><p>This page's file is missing. Re-run the build or open the <a href="${esc(meta.u)}" target="_blank" rel="noopener">original</a>.</p></div>`);
      return;
    }
    renderPage(meta, page, anchor);
  }

  function renderPage(meta, page, anchor) {
    const raw = window.marked ? window.marked.parse(page.md) : `<pre>${esc(page.md)}</pre>`;
    const html = window.DOMPurify
      ? window.DOMPurify.sanitize(raw, { ADD_TAGS: ["video", "source"], ADD_ATTR: ["target", "data-tag", "controls", "poster"] })
      : esc(raw);
    const list = bySrc[meta.src];
    const idx = list.findIndex((p) => p.id === meta.id);
    const prev = list[idx - 1];
    const next = list[idx + 1];
    const isRead = read.has(meta.id);
    setMain(`<article class="doc">
      <div class="crumb">${chip(meta.src)}${esc(meta.g.join(" › "))}</div>
      <h1>${esc(page.title)}</h1>
      ${page.desc ? `<p class="lead">${esc(page.desc)}</p>` : ""}
      <div class="pagebar">
        <button type="button" id="readBtn" class="${isRead ? "done" : ""}" aria-pressed="${isRead}">${isRead ? "✓ Read" : "Mark as read"}</button>
        <a href="${esc(page.url)}" target="_blank" rel="noopener">Original ↗</a>
        <a href="md/${esc(pathOf(meta.id))}.md" target="_blank" rel="noopener">Markdown</a>
      </div>
      <div id="docBody">${html}</div>
      <nav class="pn">${prev ? `<a href="#p=${esc(prev.id)}"><small>← Previous</small>${esc(prev.t)}</a>` : "<span></span>"}
        ${next ? `<a href="#p=${esc(next.id)}" style="text-align:right"><small>Next →</small>${esc(next.t)}</a>` : ""}</nav>
    </article>`);
    const body = $("#docBody");
    decorate(body);
    $("#toc").innerHTML = tocFor(body);
    $("#readBtn").addEventListener("click", () => toggleRead(meta.id));
    if (anchor) {
      const target = findAnchor(body, anchor);
      if (target) target.scrollIntoView();
    }
  }

  /* Upstream docs sometimes link to an older heading slug (#interleaved-thinking for the heading
     "Interleaved thinking in manual mode"). Fall back to a prefix match, then to a heading that
     contains every word of the anchor. */
  function findAnchor(root, anchor) {
    const exact = document.getElementById(anchor) || document.getElementById(slug(anchor));
    if (exact) return exact;
    const a = slug(anchor);
    const words = a.split("-").filter(Boolean);
    const heads = [...root.querySelectorAll("h1,h2,h3,h4,h5,h6")];
    return heads.find((h) => h.id.startsWith(a)) ||
      heads.find((h) => { const parts = h.id.split("-"); return words.every((w) => parts.includes(w)); }) || null;
  }

  function decorate(body) {
    const used = new Set();
    body.querySelectorAll("h1,h2,h3,h4").forEach((h) => {
      let id = slug(h.textContent);
      while (used.has(id)) id += "-";
      used.add(id);
      h.id = id;
    });
    body.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (/^https?:/i.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
    });
    body.querySelectorAll("img").forEach((img) => { img.loading = "lazy"; });
    body.querySelectorAll("pre").forEach((pre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy";
      btn.textContent = "Copy";
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(pre.innerText.replace(/Copy$/, "")).then(() => { btn.textContent = "Copied"; });
      });
      pre.appendChild(btn);
    });
  }

  function tocFor(body) {
    const heads = [...body.querySelectorAll("h2,h3")];
    if (heads.length < 2) return "";
    return "<b>On this page</b>" + heads
      .map((h) => `<a href="#p=${esc(curId)}&a=${esc(h.id)}" class="${h.tagName.toLowerCase()}">${esc(h.textContent)}</a>`)
      .join("");
  }

  function onMainClick(e) {
    const a = e.target.closest("a[href^='#p=']");
    if (!a) return;
    const params = new URLSearchParams(a.getAttribute("href").slice(1));
    if (params.get("p") === curId && params.get("a")) {
      const target = findAnchor($("#docBody") || document, params.get("a"));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
    }
  }

  function toggleRead(id) {
    if (read.has(id)) read.delete(id); else read.add(id);
    store.set("read", [...read]);
    const btn = $("#readBtn");
    const on = read.has(id);
    btn.classList.toggle("done", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "✓ Read" : "Mark as read";
    renderTree();
  }

  // ------------------------------------------------------------------ search
  async function showSearch(q) {
    const terms = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    if (!terms.length) return;
    const full = $("#fulltext").checked;
    if (full) {
      setMain('<p class="note">Loading the full-text index…</p>');
      await ensureFullText();
    }
    const hits = [];
    for (const p of NAV.pages) {
      const title = p.t.toLowerCase();
      const heads = p.h.join(" ").toLowerCase();
      const desc = (p.d + " " + p.g.join(" ")).toLowerCase();
      const text = full ? (searchText[p.src]?.[p.id] || "") : "";
      const lower = text.toLowerCase();
      let score = 0;
      let all = true;
      for (const t of terms) {
        const s = (title.includes(t) ? 12 : 0) + (heads.includes(t) ? 4 : 0) + (desc.includes(t) ? 2 : 0) + (lower.includes(t) ? 1 : 0);
        if (!s) { all = false; break; }
        score += s;
      }
      if (all) hits.push({ p, score, text, lower });
    }
    hits.sort((a, b) => b.score - a.score);
    const rx = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    const mark = (s) => esc(s).replace(rx, "<mark>$1</mark>");
    const rows = hits.slice(0, 200).map(({ p, text, lower }) => {
      let snippet = p.d;
      if (text) {
        const at = lower.indexOf(terms[0]);
        if (at >= 0) snippet = (at > 80 ? "…" : "") + text.slice(Math.max(0, at - 80), at + 180) + "…";
      }
      return `<div class="r">${chip(p.src)} <a href="#p=${esc(p.id)}">${mark(p.t)}</a><p>${esc(p.g.join(" › "))}</p><p>${mark(snippet)}</p></div>`;
    }).join("");
    setMain(`<div class="doc"><h1>Search: “${esc(q)}”</h1>
      <p class="lead">${hits.length} pages${hits.length > 200 ? " (showing the first 200)" : ""}. ${full ? "Searched the full text." : "Searched titles, headings and descriptions. Tick “full text” to search inside every page."}</p>
      <div class="results">${rows || "<p>No results.</p>"}</div></div>`);
  }

  function slug(s) {
    return String(s).toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
  }
})();
