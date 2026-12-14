// keds' 2026 wrapped: story deck + AI jar maker. No libraries; all text goes in via textContent.
(() => {
  "use strict";

  const C = { blush: "#FFD6E8", butter: "#FFE680", teal: "#B9ECE9", hot: "#FA6BA4", lime: "#E7FF73", white: "#FFFFFF", pool: "#2EC4C0" };

  // ---------- Keds' year ----------
  const KEDS = [
    { c: C.blush, kicker: "2026 wrapped", big: "keds' year in a jar", line: "Every thing I made this year went in the jar. Let's get a spatula in there and see what's inside!", italic: "tap next to start" },
    { c: C.butter, kicker: "january", stat: "0", big: "ai tools in my life", line: "I started 2026 on mat leave with a baby, a lot of coffee, and zero AI. In fact, I stuck my nose up at it." },
    { c: C.teal, kicker: "may", big: "mat leave: complete", line: "Back to work as a Senior PM. New brain, new tools. I changed my AI-ttitude and made fast friends with Claude; we have not stopped talking since. I have also not stopped caring about quality, ethics, and people first." },
    { c: C.hot, kicker: "top artist", stat: "30+", big: "claude skills", line: "A whole library of skills: morning briefings, invoices, writing voice, packing lists, session wraps. My ADHD brain finally has a co-pilot.", link: ["see the skills", "https://github.com/kedarinapavlikova/claude-skills"] },
    { c: C.white, kicker: "the day job", stat: "12", big: "ai automations on autopilot", line: "Async standups, client health recaps, status decks, team newsletters, and one very loud time-log reminder. Plus 28 work skills for tickets, recaps, and kickoff decks. And many more that lived a full life and retired." },
    { c: C.butter, kicker: "first app", big: "giveitaway", line: "Free kids' clothes and gear, swapped between neighbours. It started with one box of hand-me-downs; now outgrown stuff finds its next kid. The passion project AI helped me make real.", link: ["give or get", "https://giveitawayapp.com"] },
    { c: C.teal, kicker: "for the littles", big: "pathwords", line: "My daughter kept wanting to join my NYT word games, but they're too much for a 6 year old. So I made her one, for every early reader. Literacy learning, no ads, not addictive.", link: ["play", "https://pathwords.netlify.app/"] },
    { c: C.lime, kicker: "the sequel", big: "pathwords +", line: "Even more games: readcards, crosspaths, and fourwords. My focus groups (i.e. my kids and their friends) give rave reviews so far.", link: ["play them all", "https://pathwords.netlify.app/"] },
    { c: C.pool, kicker: "on the beat", big: "jam method barre", line: "I launched my barre teaching method and a teacher training guide for a live, onsite training: functional strength, longevity, and joy on the beat.", link: ["train with me", "https://sweatbarretraining.netlify.app/"] },
    { c: C.blush, kicker: "the shelf", big: "jamjar projects", line: "One home for all of it: apps, barre, games, recipes, consulting, AI tools, and honest writing. Joy, movement, realness.", link: ["visit jamjar", "https://jamjarprojects.netlify.app/"] },
    { c: C.butter, kicker: "most replayed", stat: "39", big: "recipes on thetreatlife", line: "My grandmas and mom share recipes and treats with me, and I want to keep the sharing going. Treats are a love language. (Still a work in progress!)", link: ["get baking", "https://jamjarprojects.netlify.app/treatlife/"] },
    { c: C.hot, kicker: "small but mighty", big: "bravery jar", line: "Inspired by a kids' anxiety tool: a jar to log brave moments, big and small. Doing the scary thing deserves to be counted, and littles can SEE their brave things pile up." },
    { c: C.teal, kicker: "the plot twist", big: "a wedding website", line: "Built in an afternoon with Claude and the Netlify MCP. You don't get to see this one. Mind ya business!" },
    { c: C.white, kicker: "by the numbers", big: "zero to shipped", list: [["AI tools in January", "0"], ["things shipped", "8"], ["weekly work automations", "12"], ["Claude skills", "30+"], ["recipes", "39"], ["em dashes used", "0"]] },
    { c: C.lime, kicker: "top genres", big: "my 2026 sound", rank: ["joy", "movement", "realness"], line: "Aura: bubblegum momentum." },
    { c: C.blush, kicker: "the fine print", big: "messy counts too", line: "Not everything went in the jar shiny. Some of it went in sticky, late, or half-done. Love yourself through the whole beautiful, messy year." },
    { c: C.butter, kicker: "your turn", big: "what's in your jar?", line: "Type a few moments from your year, add your stats, pick a vibe. AI wraps it all into your own story.", cta: true, counter: true }
  ];

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const views = { deck: $("#deck-view"), make: $("#make-view") };
  const slidesEl = $("#slides"), barsEl = $("#bars"), prevBtn = $("#prev"), nextBtn = $("#next"), jam = $("#jam");
  let deck = KEDS, idx = 0, deckKind = "keds", sharePayload = null, jarCount = null;
  let current = {}; // the jar on screen: { slug, own, on_shelf, hearts }

  function renderSlide(s, i, total) {
    const n = el("div", "slide");
    n.style.setProperty("--c", s.c || C.blush);
    n.setAttribute("role", "group");
    n.setAttribute("aria-roledescription", "card");
    n.setAttribute("aria-label", `${i + 1} of ${total}`);
    if (s.kicker) n.append(el("p", "kicker", s.kicker));
    if (s.stat) n.append(el("p", "stat", s.stat));
    if (s.big) { const h = el("h2", "big", s.big); h.tabIndex = -1; n.append(h); }
    if (s.rank) { const ol = el("ol", "rank"); s.rank.forEach((r) => ol.append(el("li", null, r))); n.append(ol); }
    if (s.list) {
      const ul = el("ul", "list");
      s.list.forEach(([k, v]) => { const li = el("li"); li.append(el("span", null, k), el("b", null, v)); ul.append(li); });
      n.append(ul);
    }
    if (s.line) n.append(el("p", s.line.length > 150 ? "line long" : "line", s.line));
    if (s.italic) n.append(el("p", "line it", s.italic));
    const actions = el("div", "actions");
    if (s.link) {
      const a = el("a", "btn", s.link[0]);
      a.href = s.link[1]; a.target = "_blank"; a.rel = "noopener";
      a.append(el("span", "sr-only", " (opens in a new tab)"));
      actions.append(a);
    }
    if (s.counter && jarCount != null) n.insertBefore(el("p", "line it", `${jarCount} ${jarCount === 1 ? "jar" : "jars"} filled so far.`), n.querySelector(".line"));
    if (s.cta) {
      const a = el("a", "btn btn-teal", "make your jar"); a.href = "#make";
      const sh = el("a", "btn", "see the shelf"); sh.href = "#shelf";
      actions.append(a, sh);
    }
    if (s.share) {
      if (current.slug && current.own && !current.on_shelf) {
        const put = el("button", "btn btn-pink", "put it on the shelf"); put.type = "button";
        put.addEventListener("click", () => shelve(put));
        actions.append(put);
      }
      if (current.slug && !current.own) {
        const h = el("button", "btn heart", `♥ ${current.hearts || 0}`); h.type = "button";
        h.setAttribute("aria-label", `Send this jar a heart. ${current.hearts || 0} so far.`);
        h.addEventListener("click", () => heart(current.slug, h), { once: true });
        actions.append(h);
      }
      const b = el("button", "btn btn-teal", "copy my share link"); b.type = "button";
      if (!current.own) b.textContent = "copy this link";
      b.addEventListener("click", () => copyShare(b));
      const again = el("a", "btn", current.own ? "make another" : "make your own"); again.href = "#make";
      const sh = el("a", "btn", "see the shelf"); sh.href = "#shelf";
      actions.append(b, again, sh);
    }
    if (actions.childElementCount) n.append(actions);
    return n;
  }

  function show(i, focus = true) {
    idx = Math.max(0, Math.min(deck.length - 1, i));
    slidesEl.replaceChildren(renderSlide(deck[idx], idx, deck.length));
    const s = slidesEl.firstElementChild;
    if (!reduce) s.classList.add("enter");
    [...barsEl.children].forEach((b, j) => { b.className = j < idx ? "done" : j === idx ? "now done" : ""; });
    const level = 56 - Math.round(((idx + 1) / deck.length) * 42);
    jam.setAttribute("y", String(level));
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === deck.length - 1;
    if (focus) $(".big", s)?.focus({ preventScroll: true });
  }

  function loadDeck(slides, kind) {
    deck = slides; deckKind = kind; idx = 0;
    barsEl.replaceChildren(...slides.map(() => el("li")));
    show(0, false);
  }

  prevBtn.addEventListener("click", () => show(idx - 1));
  nextBtn.addEventListener("click", () => show(idx + 1));
  document.addEventListener("keydown", (e) => {
    if (views.deck.hidden || e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
  });
  // swipe
  let sx = null;
  $("#phone").addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  $("#phone").addEventListener("touchend", (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  // ---------- AI result -> slides ----------
  const PALETTE = [C.butter, C.teal, C.hot, C.lime, C.blush, C.butter, C.teal];
  const str = (v, max = 220) => (typeof v === "string" ? v.slice(0, max) : "");

  function jarToSlides(j) {
    const name = str(j.name, 40) || "friend";
    const out = [{ c: C.blush, kicker: "2026 wrapped", big: str(j.headline, 80) || `${name}'s year in a jar`, line: `${name}, this is ${str(j.jar_name, 60) || "your jar"}. Let's tip it out.`, italic: j.word ? `one word: ${str(j.word, 30)}` : "tap next to start" }];
    (Array.isArray(j.slides) ? j.slides.slice(0, 6) : []).forEach((s, i) =>
      out.push({ c: PALETTE[i % PALETTE.length], kicker: str(s?.kicker, 40), big: str(s?.big, 80), line: str(s?.line, 240) }));
    if (Array.isArray(j.top_three) && j.top_three.length)
      out.push({ c: C.white, kicker: "top genres", big: "your 2026 sound", rank: j.top_three.slice(0, 3).map((t) => str(t, 40)), line: j.aura ? `Aura: ${str(j.aura, 40)}.` : "" });
    if (j.silly_stat) out.push({ c: C.lime, kicker: "a very real stat", big: str(j.silly_stat, 120) });
    out.push({ c: C.blush, kicker: "next jar", big: "2027, here we come", line: str(j.next_jar, 200), share: true });
    return out;
  }

  // share link: the jar lives in the URL hash (no database, nothing stored)
  const b64e = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64d = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));

  async function copyShare(btn) {
    const url = current.slug ? `${location.origin}/#j=${current.slug}` : `${location.origin}${location.pathname}#jar=${sharePayload}`;
    try {
      if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: "my 2026 jar", url });
      else { await navigator.clipboard.writeText(url); btn.textContent = "copied!"; }
    } catch { btn.textContent = "copy failed: use the address bar"; }
  }

  async function shelve(btn) {
    btn.disabled = true; btn.textContent = "shelving…";
    try {
      const r = await fetch(`/api/jars/${current.slug}/shelf`, { method: "POST" });
      if (!r.ok) throw 0;
      current.on_shelf = true; btn.textContent = "on the shelf! ✓";
    } catch { btn.disabled = false; btn.textContent = "try again: put it on the shelf"; }
  }
  async function heart(slug, btn) {
    btn.disabled = true;
    try {
      const r = await fetch(`/api/jars/${slug}/heart`, { method: "POST" });
      const d = await r.json();
      if (r.ok) { btn.textContent = `♥ ${d.hearts}`; btn.setAttribute("aria-label", `You sent a heart. ${d.hearts} so far.`); btn.classList.add("hearted"); }
    } catch { /* hearts are a bonus */ }
  }

  // ---------- the shelf ----------
  const JAR_COLORS = [["#F56B9C", "#FFE680"], ["#2EC4C0", "#FFD6E8"], ["#FFE680", "#F56B9C"], ["#E7FF73", "#2EC4C0"], ["#FA6BA4", "#B9ECE9"]];
  const NS = "http://www.w3.org/2000/svg";
  function jarSvg(i) {
    const [a, b] = JAR_COLORS[i % JAR_COLORS.length];
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 48 56"); svg.setAttribute("aria-hidden", "true"); svg.classList.add("shelf-jar");
    const parts = [
      ["rect", { x: 12, y: 3, width: 24, height: 9, rx: 4.5, fill: "#2EC4C0" }],
      ["path", { d: "M14 16h20c5 3 8 8 8 14v12c0 6-5 11-11 11H17C11 53 6 48 6 42V30c0-6 3-11 8-14z", fill: "#FFFFFF" }],
      ["path", { d: "M7 30q6-4 12 0t12 0t10 0v12c0 5-4 10-10 10H17c-5 0-10-5-10-10z", fill: a }],
      ["path", { d: "M7 41q6-3 12 0t12 0t10 0v1c0 5-4 10-10 10H17c-5 0-10-5-10-10z", fill: b }],
      ["path", { d: "M14 16h20c5 3 8 8 8 14v12c0 6-5 11-11 11H17C11 53 6 48 6 42V30c0-6 3-11 8-14z", fill: "none", stroke: "#2A1033", "stroke-width": 2.5, "stroke-linejoin": "round" }]
    ];
    parts.forEach(([t, attrs]) => { const n = document.createElementNS(NS, t); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); svg.append(n); });
    return svg;
  }
  async function loadCount() {
    try { const r = await fetch("/api/jars"); if (r.ok) { const d = await r.json(); jarCount = d.count; return d; } } catch {}
    return null;
  }
  async function renderShelf() {
    const list = $("#shelf"), count = $("#shelf-count");
    list.replaceChildren(); count.textContent = "Counting jars…";
    const d = await loadCount();
    if (!d) { count.textContent = "The shelf is taking a nap. Try again in a sec."; return; }
    count.textContent = `${d.count} ${d.count === 1 ? "jar" : "jars"} filled so far. ${d.jars.length} on the shelf.`;
    $("#shelf-empty").hidden = d.jars.length > 0;
    d.jars.forEach((j, i) => {
      const li = el("li", "shelf-item");
      const a = el("a", "shelf-link"); a.href = `#j=${j.slug}`;
      const plank = el("span", "plank"); plank.setAttribute("aria-hidden", "true");
      a.append(jarSvg(i), plank, el("span", "shelf-name", str(j.jar_name, 60) || "a jar"), el("span", "shelf-who", `${str(j.name, 40) || "friend"} · ${str(j.aura, 40)}`));
      const h = el("button", "heart heart-sm", `♥ ${j.hearts}`); h.type = "button";
      h.setAttribute("aria-label", `Send ${str(j.name, 40) || "this jar"} a heart. ${j.hearts} so far.`);
      h.addEventListener("click", () => heart(j.slug, h), { once: true });
      li.append(a, h); list.append(li);
    });
  }

  // ---------- jar maker form ----------
  const winsEl = $("#wins"), form = $("#make-form"), err = $("#form-error"), go = $("#go"), loading = $("#loading");
  function renumber() {
    [...winsEl.children].forEach((li, i) => {
      $(".num", li).textContent = i + 1;
      $("input", li).setAttribute("aria-label", `Moment ${i + 1}`);
      $(".rm", li).setAttribute("aria-label", `Remove moment ${i + 1}`);
      $(".rm", li).hidden = winsEl.children.length <= 3;
    });
    $("#add-win").hidden = winsEl.children.length >= 8;
  }
  function addWin(value = "", focus = false) {
    if (winsEl.children.length >= 8) return null;
    const li = el("li");
    const num = el("span", "num"); num.setAttribute("aria-hidden", "true");
    const input = el("input"); input.maxLength = 140; input.autocomplete = "off"; input.value = value;
    input.setAttribute("aria-describedby", "wins-help");
    const rm = el("button", "rm", "×"); rm.type = "button";
    rm.addEventListener("click", () => { const next = li.nextElementSibling || li.previousElementSibling; li.remove(); renumber(); $("input", next)?.focus(); });
    li.append(num, input, rm); winsEl.append(li); renumber();
    if (focus) input.focus();
    return input;
  }
  for (let i = 0; i < 3; i++) addWin();
  $("#add-win").addEventListener("click", () => addWin("", true));
  document.querySelectorAll(".ex").forEach((b) => b.addEventListener("click", () => {
    const empty = [...winsEl.querySelectorAll("input")].find((x) => !x.value.trim());
    const target = empty || addWin();
    if (target) { target.value = b.textContent; target.focus(); }
  }));

  const mine = new Set(JSON.parse(sessionStorage.getItem("mine") || "[]"));
  const cache = {};
  const LINES = ["putting your year in the jar…", "screwing the lid on tight…", "adding a little jam…", "counting the small wins too…", "almost ready to tip it out…"];
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.textContent = "";
    const wins = [...winsEl.querySelectorAll("input")].map((x) => x.value.trim()).filter(Boolean);
    if (wins.length < 3) { err.textContent = "Add at least 3 moments to fill your jar."; winsEl.querySelector("input:placeholder-shown, input")?.focus(); return; }
    const payload = { name: $("#f-name").value.trim(), word: $("#f-word").value.trim(), wins };
    go.disabled = true; form.hidden = true; loading.hidden = false;
    let li = 0; const ticker = setInterval(() => { $("#loading-line").textContent = LINES[++li % LINES.length]; }, 2200);
    try {
      const res = await fetch("/api/wrap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(res.status === 429 ? "Whoa, lots of jars at once. Wait a minute and try again." : data.error || "Something went sideways. Try again.");
      const jar = { name: data.name, word: data.word, jar_name: data.jar_name, headline: data.headline, slides: data.slides, top_three: data.top_three, aura: data.aura, silly_stat: data.silly_stat, next_jar: data.next_jar };
      sharePayload = b64e(JSON.stringify(jar));
      if (data.slug) {
        mine.add(data.slug); sessionStorage.setItem("mine", JSON.stringify([...mine]));
        cache[data.slug] = { ...jar, slug: data.slug, on_shelf: false, hearts: 0 };
        history.pushState(null, "", `#j=${data.slug}`);
      } else history.pushState(null, "", `#jar=${sharePayload}`);
      route();
    } catch (ex) {
      err.textContent = ex.message; form.hidden = false; err.focus?.();
    } finally {
      clearInterval(ticker); go.disabled = false; loading.hidden = true;
    }
  });

  // ---------- routing ----------
  views.shelf = $("#shelf-view");
  function setView(name) {
    window.scrollTo(0, 0);
    views.deck.hidden = name !== "deck"; views.make.hidden = name !== "make"; views.shelf.hidden = name !== "shelf";
    document.querySelectorAll(".tabs a").forEach((a) => {
      const on = (a.dataset.view === name) || (a.dataset.view === "keds" && name === "deck" && deckKind === "keds");
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  }
  function showJar(jar) {
    loadDeck(jarToSlides(jar), "yours"); setView("deck");
    document.title = `${str(jar.name, 40) || "my"} 2026 wrapped · a year in a jar`;
    $(".big", slidesEl)?.focus({ preventScroll: true });
  }
  async function route() {
    const h = location.hash;
    if (h.startsWith("#j=")) {
      const slug = h.slice(3).replace(/[^a-z0-9]/g, "");
      let jar = cache[slug];
      if (!jar) {
        setView("deck"); slidesEl.replaceChildren(el("div", "slide", "")); $(".slide", slidesEl).append(el("p", "big", "opening the jar…"));
        try { const r = await fetch(`/api/jars/${slug}`); if (!r.ok) throw 0; jar = cache[slug] = await r.json(); }
        catch { jar = null; }
      }
      if (jar) {
        current = { slug, own: mine.has(slug), on_shelf: !!jar.on_shelf, hearts: jar.hearts || 0 };
        sharePayload = null; showJar(jar); return;
      }
    }
    if (h.startsWith("#jar=")) {
      try {
        const jar = JSON.parse(b64d(h.slice(5)));
        if (!jar || !Array.isArray(jar.slides)) throw 0;
        sharePayload = h.slice(5); current = { own: false };
        showJar(jar); return;
      } catch { /* fall through to Keds' deck */ }
    }
    document.title = "keds' 2026 wrapped · a year in a jar";
    if (h === "#make") { setView("make"); $("#make-h").focus?.({ preventScroll: true }); return; }
    if (h === "#shelf") { setView("shelf"); $("#shelf-h").focus?.({ preventScroll: true }); renderShelf(); return; }
    if (deckKind !== "keds" || !slidesEl.childElementCount) loadDeck(KEDS, "keds");
    setView("deck");
  }
  $("#make-h").tabIndex = -1;
  window.addEventListener("hashchange", route);
  route();
  loadCount();
})();
