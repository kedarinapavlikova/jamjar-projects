// keds' 2026 wrapped: story deck + AI jar maker. No libraries; all text goes in via textContent.
(() => {
  "use strict";

  const C = { blush: "#FFD6E8", butter: "#FFE680", teal: "#B9ECE9", hot: "#FA6BA4", lime: "#E7FF73", white: "#FFFFFF", pool: "#2EC4C0" };

  // ---------- Keds' year ----------
  const KEDS = [
    { c: C.blush, kicker: "2026 wrapped", big: "keds' year in a jar", line: "Every thing I made this year went in the jar. Let's tip it out.", italic: "tap next to start" },
    { c: C.butter, kicker: "january", stat: "0", big: "ai tools in my life", line: "I started 2026 on mat leave with a baby, a lot of coffee, and zero AI. Not one prompt." },
    { c: C.teal, kicker: "may", big: "mat leave: complete", line: "Back to work as a Senior PM. New brain, new tools. I said hi to Claude, and we have not stopped talking since." },
    { c: C.hot, kicker: "top artist", stat: "30+", big: "claude skills", line: "A whole library of skills: morning briefings, invoices, packing lists, session wraps. My ADHD brain finally has a co-pilot.", link: ["see the skills", "https://github.com/kedarinapavlikova/claude-skills"] },
    { work: true, c: C.white, kicker: "the day job", stat: "12", big: "ai automations on autopilot", line: "Async standups, client health recaps, status decks, team newsletters, and one very loud time-log reminder. Plus 28 work skills for tickets, recaps, and kickoff decks." },
    { c: C.butter, kicker: "first app", big: "giveitaway", line: "Free kids' clothes and gear, swapped between neighbours. It started with one box of hand-me-downs. Now outgrown stuff finds its next kid.", link: ["give or get", "https://giveitawayapp.com"] },
    { c: C.teal, kicker: "for the littles", big: "pathwords", line: "Gentle word games for early readers, ages 4 and up. Spelling, but make it fun.", link: ["play", "https://pathwords.netlify.app/"] },
    { c: C.lime, kicker: "the sequel", big: "pathwords +", line: "More games on the shelf, including readcards: flashcards for growing readers.", link: ["play readcards", "https://pathwords.netlify.app/readcards"] },
    { c: C.blush, kicker: "the shelf", big: "jamjar projects", line: "One home for all of it: barre, kids' apps, recipes, AI tools, and honest writing. Joy, movement, realness.", link: ["visit jamjar", "https://jamjarprojects.netlify.app/"] },
    { c: C.butter, kicker: "most replayed", stat: "39", big: "recipes on thetreatlife", line: "My old TreatYoSelf food column, reborn as a recipe site. Treats are a love language.", link: ["get baking", "https://jamjarprojects.netlify.app/treatlife/"] },
    { c: C.hot, kicker: "small but mighty", big: "bravery jar", line: "A jar for brave moments, big and small. Because doing the scary thing deserves to be counted.", link: ["open the jar", "https://bravery-jar.netlify.app/"] },
    { c: C.teal, kicker: "the plot twist", big: "a wedding website", line: "Built in a single day. Same jar, fancier lid." },
    { c: C.white, kicker: "by the numbers", big: "zero to shipped", list: [["AI tools in January", "0"], ["things shipped", "7"], ["weekly work automations", "12"], ["Claude skills", "30+"], ["recipes", "39"], ["em dashes used", "0"]] },
    { c: C.lime, kicker: "top genres", big: "my 2026 sound", rank: ["joy", "movement", "realness"], line: "Aura: bubblegum momentum." },
    { c: C.blush, kicker: "your turn", big: "what's in your jar?", line: "Type a few moments from your year. AI wraps them into your own story, jamjar style.", cta: true }
  ];

  const SHOW_WORK = false; // flip on once Keds approves the day-job wording
  if (!SHOW_WORK) {
    KEDS.splice(KEDS.findIndex((s) => s.work), 1);
    const nums = KEDS.find((s) => s.list).list;
    nums.splice(nums.findIndex(([k]) => k.startsWith("weekly work")), 1);
  }

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const views = { deck: $("#deck-view"), make: $("#make-view") };
  const slidesEl = $("#slides"), barsEl = $("#bars"), prevBtn = $("#prev"), nextBtn = $("#next"), jam = $("#jam");
  let deck = KEDS, idx = 0, deckKind = "keds", sharePayload = null;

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
    if (s.line) n.append(el("p", "line", s.line));
    if (s.italic) n.append(el("p", "line it", s.italic));
    const actions = el("div", "actions");
    if (s.link) {
      const a = el("a", "btn", s.link[0]);
      a.href = s.link[1]; a.target = "_blank"; a.rel = "noopener";
      a.append(el("span", "sr-only", " (opens in a new tab)"));
      actions.append(a);
    }
    if (s.cta) {
      const a = el("a", "btn btn-teal", "make your jar"); a.href = "#make"; actions.append(a);
    }
    if (s.share) {
      const b = el("button", "btn btn-teal", "copy my share link"); b.type = "button";
      b.addEventListener("click", () => copyShare(b));
      const again = el("a", "btn", "make your own"); again.href = "#make";
      const keds = el("a", "btn", "see keds' year"); keds.href = "#keds";
      actions.append(b, again, keds);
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
    const url = `${location.origin}${location.pathname}#jar=${sharePayload}`;
    try {
      if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: "my 2026 jar", url });
      else { await navigator.clipboard.writeText(url); btn.textContent = "copied!"; }
    } catch { btn.textContent = "copy failed: use the address bar"; history.replaceState(null, "", `#jar=${sharePayload}`); }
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
      history.pushState(null, "", `#jar=${sharePayload}`);
      route();
    } catch (ex) {
      err.textContent = ex.message; form.hidden = false; err.focus?.();
    } finally {
      clearInterval(ticker); go.disabled = false; loading.hidden = true;
    }
  });

  // ---------- routing ----------
  function setView(name) {
    views.deck.hidden = name !== "deck"; views.make.hidden = name !== "make";
    document.querySelectorAll(".tabs a").forEach((a) => {
      const on = (a.dataset.view === "make" && name === "make") || (a.dataset.view === "keds" && name === "deck" && deckKind === "keds");
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
  }
  function route() {
    const h = location.hash;
    if (h.startsWith("#jar=")) {
      try {
        const jar = JSON.parse(b64d(h.slice(5)));
        if (!jar || !Array.isArray(jar.slides)) throw 0;
        sharePayload = h.slice(5);
        loadDeck(jarToSlides(jar), "yours"); setView("deck");
        document.title = `${str(jar.name, 40) || "my"} 2026 wrapped · a year in a jar`;
        $(".big", slidesEl)?.focus({ preventScroll: true });
        return;
      } catch { /* fall through to Keds' deck */ }
    }
    document.title = "keds' 2026 wrapped · a year in a jar";
    if (h === "#make") { setView("make"); $("#make-h").focus?.(); return; }
    if (deckKind !== "keds" || !slidesEl.childElementCount) loadDeck(KEDS, "keds");
    setView("deck");
  }
  $("#make-h").tabIndex = -1;
  window.addEventListener("hashchange", route);
  route();
})();
