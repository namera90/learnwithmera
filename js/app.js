/* Learn with Mera — page behaviour. Content lives in js/content.js, words in js/i18n.js. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SITE = window.SITE || {}, REPACK = window.REPACK || {}, FREE = window.FREEBIE || null, CLASSES = window.CLASSES || [], PROJECTS = window.PROJECTS || [], I18N = window.I18N || { en: {} };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
  var safeUrl = function (u) { return /^(https:\/\/|\/(?![\/\\]))/i.test(u || "") ? u : "#"; };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v == null || v === false) return; if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else n.setAttribute(k, v); });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  var EDGE = window.EDGE || {};
  function edgeOf(path) { return EDGE[String(path).replace(/^media\//, "").replace("-800.webp", ".webp")] || "#000"; }
  function fill(node, path) { if (node) node.style.backgroundColor = edgeOf(path); return node; }
  var small = function (p) { return p.replace(/\.webp$/, "-800.webp"); };
  function rimg(path, attrs, sizes) { attrs.src = small(path); attrs.srcset = small(path) + " 800w, " + path + " 1600w"; attrs.sizes = sizes; return el("img", attrs); }
  function icon(d, cls) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); if (cls) s.setAttribute("class", cls); var p = document.createElementNS(s.namespaceURI, "path"); p.setAttribute("d", d); s.appendChild(p); return s; }

  /* ---------------- theme: device setting, or the moon button ---------------- */
  var root = document.documentElement;
  function isDark() { return root.getAttribute("data-mode") === "dark"; }
  function setMode(m) { root.setAttribute("data-mode", m); root.classList.toggle("is-dark", m === "dark"); var tc = $('meta[name="theme-color"]'); if (tc) tc.setAttribute("content", m === "dark" ? "#000000" : "#fbfbfd"); }
  setMode(store.get("cs-theme") === "dark" ? "dark" : "light"); // light unless the visitor chose dark
  $("#themeBtn").addEventListener("click", function () { var next = isDark() ? "light" : "dark"; setMode(next); store.set("cs-theme", next); });

  /* ---------------- language ---------------- */
  var lang = store.get("cs-lang") || ((navigator.language || "").toLowerCase().indexOf("ms") === 0 ? "ms" : "en");
  if (!I18N[lang]) lang = "en";
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || ""; }
  function pick(v) { return v && typeof v === "object" && !Array.isArray(v) ? v[lang] || v.en : v; }
  var hwFirst = true;
  function applyLang() {
    root.lang = lang;
    $$("[data-i18n]").forEach(function (n) { var s = t(n.getAttribute("data-i18n")); if (s) n.textContent = s; });
    if (window.hwHero) hwHero(t("hero.t2"), hwFirst ? .45 : 0); hwFirst = false;
    $$("[data-i18n-aria]").forEach(function (n) { var s = t(n.getAttribute("data-i18n-aria")); if (s) n.setAttribute("aria-label", s); });
    var lb = $("#langBtn"); lb.textContent = lang === "en" ? "BM" : "EN"; lb.setAttribute("aria-label", lang === "en" ? "Bahasa Melayu" : "English");
    renderClasses(); renderFaq(); renderFree(); if (typeof stepNow !== 'undefined' && stepNow > -1) { var keep = stepNow; stepNow = -1; setStep(keep); }
    $$(".g-view").forEach(function (n) { n.textContent = t("work.view"); });
    if (window.navInk) navInk();
    if (typeof sndSync === "function" && $("#sndBtn")) sndSync();
  }
  $("#langBtn").addEventListener("click", function () { lang = lang === "en" ? "ms" : "en"; store.set("cs-lang", lang); applyLang(); });

  /* ---------------- bindings ---------------- */
  var bind = { "repack.price": REPACK.price, "site.email": SITE.email };
  $$("[data-bind]").forEach(function (n) { var v = bind[n.getAttribute("data-bind")]; if (v) n.textContent = v; });
  $$(".bb-price, .t-price-xl").forEach(priceFx);
  var buy = $("#repackBuy");
  if (REPACK.open === false) { buy.removeAttribute("href"); buy.style.opacity = ".4"; buy.setAttribute("data-i18n", "repack.closed"); } else buy.href = safeUrl(REPACK.order);
  if (SITE.email) { ["#tMail", "#footMail"].forEach(function (s) { var n = $(s); if (n) { n.href = "mailto:" + SITE.email; n.removeAttribute("target"); } }); }
  else if (SITE.threads) { var tm = $("#tMail"); if (tm) tm.href = safeUrl(SITE.threads); }
  if (SITE.threads) { ["#threadsLink", "#footThreads"].forEach(function (s) { var n = $(s); if (n) n.href = safeUrl(SITE.threads); }); }
  $("#tWorkN").textContent = String(PROJECTS.length);
  $("#yr").textContent = new Date().getFullYear();
  (function () { if (!SITE.photo) return; var img = new Image(); img.alt = ""; img.onload = function () { var a = $("#avatar"); a.textContent = ""; a.appendChild(img); }; img.src = SITE.photo; })();
  var cm = $("#copyMail"); if (cm) cm.addEventListener("click", function () {
    var b = this, done = function () { b.textContent = t("about.copied"); setTimeout(function () { b.textContent = t("about.copy"); }, 1800); };
    try { navigator.clipboard.writeText(SITE.email).then(done, function () {}); } catch (e) {}
  });

  /* ---------------- free ebook ---------------- */
  function renderFree() {
    if (!FREE) { $("#free").hidden = true; $(".t-free").hidden = true; return; }
    var dl = function (id) { return id ? "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(id) : "#"; };
    $("#dlPdf").href = dl(FREE.pdfId);
    $("#dlZip").href = dl(FREE.zipId);
    if (!FREE.zipId) $("#dlZip").parentNode.hidden = true;
    $("#dlFolder").href = safeUrl(FREE.folder);
    $("#dlPdfMeta").textContent = (pick(FREE.title) || "") + " · " + (FREE.pdfSize || "PDF");
  }

  /* ---------------- classes ---------------- */
  var MY = 8 * 3600e3, counters = [];
  function at(c, w) { var d = c.date.split("-").map(Number), hm = (c[w] || "00:00").split(":").map(Number); return Date.UTC(d[0], d[1] - 1, d[2], hm[0], hm[1]) - MY; }
  var MON = { en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], ms: ["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ogo","Sep","Okt","Nov","Dis"] };
  var DAY = { en: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], ms: ["Ahad","Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu"] };
  var hm = function (s) { var p = s.split(":").map(Number); return (p[0] % 12 || 12) + (p[1] ? ":" + String(p[1]).padStart(2, "0") : "") + (p[0] < 12 ? " am" : " pm"); };
  function countBoxes(cls) {
    var box = el("div", { class: cls });
    ["d", "h", "m", "s"].forEach(function (u) { box.appendChild(el("div", {}, [el("b", { "data-u": u, text: "0" }), el("small", { text: t("class." + u) })])); });
    return box;
  }
  function upcoming() { var now = Date.now(); return CLASSES.filter(function (c) { return at(c, "end") > now; }).sort(function (a, b) { return at(a, "start") - at(b, "start"); }); }

  /* ---------- sold out: an Excel cell that returns #FULL! ---------- */
  var SITE_ = window.SITE || {};
  function soldCell(c, mini) {
    var f = '=SEATS_LEFT(A2)';
    var menu = el("div", { class: "xm", role: "menu", hidden: "" }, [
      el("p", { class: "xm-t", text: t("sold.menuT") }),
      el("a", { class: "xm-i", role: "menuitem", href: "#repack", text: t("sold.m1") }),
      el("a", { class: "xm-i", role: "menuitem", href: safeUrl(SITE_.threads || "https://www.threads.com/@ameraxnazmi"), target: "_blank", rel: "noopener noreferrer", text: t("sold.m2") }),
      el("span", { class: "xm-i off", role: "menuitem", "aria-disabled": "true", title: t("sold.nice"), text: t("sold.m3") })
    ]);
    var tag = el("button", { class: "xc-tag", type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": t("sold.tip") }, [el("span", { text: "!" })]);
    tag.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var open = menu.hidden; menu.hidden = !open; tag.setAttribute("aria-expanded", String(open)); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) { menu.hidden = true; tag.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { menu.hidden = true; tag.setAttribute("aria-expanded", "false"); tag.focus(); } });
    var fx = el("code", { class: "xc-f", "data-f": f, "aria-hidden": "true" });
    var wrap = el("div", { class: "xc" + (mini ? " mini" : ""), role: "img", "aria-label": t("sold.aria") }, [
      el("div", { class: "xc-bar" }, [el("span", { class: "xc-ref", text: "B2" }), el("span", { class: "xc-fx", text: "fx" }), fx]),
      el("div", { class: "xc-grid" }, [
        el("span", { class: "xc-h" }), el("span", { class: "xc-h", text: "A" }), el("span", { class: "xc-h on", text: "B" }),
        el("span", { class: "xc-n", text: "1" }), el("span", { class: "xc-c lbl", text: t("sold.colA") }), el("span", { class: "xc-c lbl", text: t("sold.colB") }),
        el("span", { class: "xc-n on", text: "2" }), el("span", { class: "xc-c", text: pick(c.title).replace(/ (for Beginners|untuk Pemula)$/, "") }),
        el("span", { class: "xc-c sel" }, [el("i", { class: "xc-tri" }), el("b", { class: "xc-v", text: "#FULL!" }), el("i", { class: "xc-handle" })]),
        el("span", { class: "xc-n", text: "3" }), el("span", { class: "xc-c" }), el("span", { class: "xc-c" })
      ]),
      mini ? null : tag, mini ? null : menu
    ]);
    if (mini) wrap.removeAttribute("role");
    soldRun(wrap);
    return wrap;
  }
  function soldRun(wrap) {
    var fx = $(".xc-f", wrap), txt = fx.getAttribute("data-f");
    var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) { fx.textContent = txt; wrap.classList.add("done"); return; }
    new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; o.disconnect();
        var i = 0; wrap.classList.add("typing");
        (function step() { fx.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(step, 55 + Math.random() * 45); else { wrap.classList.remove("typing"); wrap.classList.add("calc"); setTimeout(function () { wrap.classList.remove("calc"); wrap.classList.add("done"); }, 650); } })();
      });
    }, { threshold: .55 }).observe(wrap);
  }
  function soldCard(c, d) {
    var card = el("div", { class: "cls-card sold" }, [
      el("p", { class: "sold-badge", text: t("sold.badge") }),
      el("p", { class: "cls-date" }, [el("small", { text: DAY[lang][d.getUTCDay()] + " · " + d.getUTCFullYear() }), d.getUTCDate() + " " + MON[lang][d.getUTCMonth()]]),
      el("p", { class: "cls-name", text: pick(c.title) }),
      el("p", { class: "cls-meta", text: hm(c.start) + " – " + hm(c.end) + " (" + t("class.time") + ")" }),
      soldCell(c, false),
      el("p", { class: "sold-thanks", text: t("sold.thanks") }),
      el("div", { class: "sold-act" }, [
        el("a", { class: "pill", href: "#repack", text: t("sold.m1") }),
        el("a", { class: "more", href: safeUrl(SITE_.threads || "https://www.threads.com/@ameraxnazmi"), target: "_blank", rel: "noopener noreferrer" }, [el("span", { text: t("sold.next") }), " ", el("span", { class: "chev", "aria-hidden": "true", text: "›" })])
      ])
    ]);
    var topics = (pick(c.topics) || []).map(function (x) { return el("li", { class: /\bAI\b/.test(x) ? "ai" : "", text: x }); });
    var gets = (pick(c.includes) || []).map(function (x) { return el("li", {}, [icon("M5 12.5l4.5 4.5L19 7.5"), x]); });
    return el("div", { class: "cls is-sold" }, [card, el("div", {}, [
      el("p", { class: "inc-h", text: t("class.learn") }), el("ol", { class: "topics" }, topics),
      el("p", { class: "inc-h", text: t("class.get") }), el("ul", { class: "chips" }, gets)])]);
  }
  function soldTile(first) {
    var tile = $("#tClass"), full = first.status === "full";
    tile.classList.toggle("is-sold", full);
    var old = $(".t-sold", tile); if (old) old.remove();
    $(".t-kicker", tile).textContent = full ? t("b.sold") : t("b.class");
    var cta = $(".t-foot .t-cta span", tile); if (cta) cta.textContent = full ? t("hero.cta2") : t("b.register");
    tile.setAttribute("href", full ? "#class" : "#class");
    if (full) $("#tCount").after(el("div", { class: "t-sold" }, [soldCell(first, true)]));
  }
  function soldHero(first) {
    var full = first.status === "full", p = $(".hero .ctas .pill"), m = $(".hero .ctas .more");
    if (!p || !m) return;
    if (full) {
      p.setAttribute("href", "#repack"); p.textContent = t("hero.cta2"); p.removeAttribute("data-i18n");
      m.setAttribute("href", "#class"); m.firstElementChild.textContent = t("hero.full"); m.firstElementChild.removeAttribute("data-i18n");
    }
  }
  function renderClasses() {
    var list = upcoming(), box = $("#classBox"), tile = $("#tClass");
    box.textContent = ""; counters = [];
    var tc = $("#tCount"); tc.textContent = "";
    if (!list.length) {
      box.appendChild(el("p", { class: "empty", text: t("class.none") }));
      $("#tClassTitle").textContent = t("b.class"); $("#tClassWhen").textContent = t("class.none"); $(".t-foot", tile).hidden = true;
      return;
    }
    var first = list[0], fd = new Date(at(first, "start") + MY);
    $("#tClassTitle").textContent = pick(first.title);
    $("#tClassWhen").textContent = DAY[lang][fd.getUTCDay()] + ", " + fd.getUTCDate() + " " + MON[lang][fd.getUTCMonth()] + " · " + hm(first.start) + " – " + hm(first.end);
    var tcp = $("#tClassPrice"); tcp.classList.remove("px", "on"); tcp.textContent = first.price; priceFx(tcp);
    if (first.status !== "full") { var tb = countBoxes(""); while (tb.firstChild) tc.appendChild(tb.firstChild); counters.push({ n: tc, at: at(first, "start") }); }

    soldTile(first);
    soldHero(first);
    list.forEach(function (c) {
      var d = new Date(at(c, "start") + MY), full = c.status === "full";
      if (full) { box.appendChild(soldCard(c, d)); return; }
      var card = el("div", { class: "cls-card" }, [
        full ? el("span", { class: "cls-full", text: t("class.full") }) : null,
        el("p", { class: "cls-date" }, [el("small", { text: DAY[lang][d.getUTCDay()] + " · " + d.getUTCFullYear() }), d.getUTCDate() + " " + MON[lang][d.getUTCMonth()]]),
        el("p", { class: "cls-name", text: pick(c.title) }),
        el("p", { class: "cls-meta", text: hm(c.start) + " – " + hm(c.end) + " (" + t("class.time") + ")" }),
        full ? null : el("p", { class: "cd-lbl", text: t("class.starts") }),
      ]);
      if (!full) { var cd = countBoxes("cd"); cd.style.marginTop = "10px"; card.appendChild(cd); counters.push({ n: cd, at: at(c, "start") }); }
      card.appendChild(el("div", { class: "cls-buy" }, [
        el("p", { class: "cls-price", text: c.price }),
        full ? el("a", { class: "pill", href: "#repack", text: t("hero.cta2") }) : el("a", { class: "pill lg", href: safeUrl(c.register), target: "_blank", rel: "noopener noreferrer", text: t("class.register") }),
      ]));
      card.appendChild(el("p", { class: "fine cls-note", text: full ? t("class.fullnote") : t("class.link") }));
      var topics = (pick(c.topics) || []).map(function (x) { return el("li", { class: /\bAI\b/.test(x) ? "ai" : "", text: x }); });
      var gets = (pick(c.includes) || []).map(function (x) { return el("li", {}, [icon("M5 12.5l4.5 4.5L19 7.5"), x]); });
      box.appendChild(el("div", { class: "cls" }, [card, el("div", {}, [
        el("p", { class: "inc-h", style: null, text: t("class.learn") }), el("ol", { class: "topics" }, topics),
        el("p", { class: "inc-h", text: t("class.get") }), el("ul", { class: "chips" }, gets)])]));
    });
    $$(".cls-price", box).forEach(priceFx);
    tick();
  }
  /* big rolling price: "RM30" -> RM + rolling digits, gradient + glow */
  var pxObs = null;
  function priceFx(n) {
    if (!n || n.classList.contains("px")) return;
    var m = /^\s*(RM)\s*([0-9]+)\s*$/i.exec(n.textContent || ""); if (!m) return;
    var label = m[1] + m[2];
    n.textContent = ""; n.classList.add("px");
    n.appendChild(el("span", { class: "vh", text: label }));
    var vis = el("span", { class: "px-vis", "aria-hidden": "true" }, [el("span", { class: "px-cur", text: m[1] })]);
    var num = el("span", { class: "px-num" });
    m[2].split("").forEach(function (d, i) {
      var strip = el("span", { class: "px-s" });
      for (var k = 0; k <= 9; k++) strip.appendChild(el("i", { text: String(k) }));
      strip.style.setProperty("--d", d); strip.style.setProperty("--o", (-0.58 * i) + "em"); strip.style.transitionDelay = (0.12 * i) + "s";
      num.appendChild(el("span", { class: "px-d" }, [el("span", { class: "px-w", text: d }), strip]));
    });
    vis.appendChild(num); n.appendChild(vis);
    if (!("IntersectionObserver" in window)) { n.classList.add("on"); return; }
    if (!pxObs) pxObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); pxObs.unobserve(e.target); } }); }, { threshold: .6 });
    pxObs.observe(n);
  }
  function tick() {
    var now = Date.now();
    counters.forEach(function (c) {
      var s = Math.max(0, Math.floor((c.at - now) / 1000)), v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      $$("b[data-u]", c.n).forEach(function (b) { var u = b.getAttribute("data-u"), x = u === "d" ? String(v[u]) : String(v[u]).padStart(2, "0"); if (b.textContent !== x) b.textContent = x; });
    });
  }
  setInterval(tick, 1000);

  /* ---------------- FAQ ---------------- */
  function renderFaq() {
    var acc = $("#acc"), open = $$(".acc-i.open", acc).map(function (n) { return n.dataset.i; });
    acc.textContent = "";
    [1, 7, 8, 2, 3, 4, 5, 6].forEach(function (i) {
      var id = "faq-a" + i, isOpen = open.indexOf(String(i)) > -1;
      var q = el("button", { class: "acc-q", type: "button", "aria-expanded": String(isOpen), "aria-controls": id }, [el("span", { text: t("faq.q" + i) }), el("i", { "aria-hidden": "true" })]);
      var item = el("div", { class: "acc-i" + (isOpen ? " open" : ""), "data-i": String(i) }, [q, el("div", { class: "acc-a", id: id, role: "region" }, [el("div", {}, [el("p", { text: t("faq.a" + i) })])])]);
      q.addEventListener("click", function () { var o = !item.classList.contains("open"); item.classList.toggle("open", o); q.setAttribute("aria-expanded", String(o)); });
      acc.appendChild(item);
    });
  }

  /* ---------------- nav + menu ---------------- */
  var nav = $("#nav"), menu = $("#menu"), menuBtn = $("#menuBtn");
  function setMenu(o) { menu.hidden = !o; menuBtn.setAttribute("aria-expanded", String(o)); document.body.classList.toggle("lock", o); }
  menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------------- reveal ---------------- */
  var rev = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: .1 });
  $$(".reveal").forEach(function (n) { rev.observe(n); });

  /* ---------------- hero: MacBook opens as you scroll, screen cycles samples ---------------- */
  var stage = $("#macStage"), mac = $("#mac"), lid = $("#lid"), screen = $("#screen");
  var vid = $("#heroVid"), snd = $("#sndBtn"), vidIn = false;
  function vidPlay() { if (!vid) return; var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
  function sndSync() {
    var on = !vid.muted;
    snd.classList.toggle("on", on); snd.setAttribute("aria-pressed", String(on));
    snd.setAttribute("aria-label", t(on ? "hero.sndOff" : "hero.sndOn"));
  }
  if (vid) {
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      vidIn = es[0].isIntersecting;
      if (vidIn && !document.hidden && (!reduce || !vid.muted)) vidPlay(); else vid.pause();
    }, { threshold: .25 }).observe(stage);
    else if (!reduce) vidPlay();
    document.addEventListener("visibilitychange", function () { if (document.hidden) vid.pause(); else if (vidIn && (!reduce || !vid.muted)) vidPlay(); });
    snd.addEventListener("click", function () {
      vid.muted = !vid.muted;
      if (!vid.muted) { vid.volume = 1; vidPlay(); }
      snd.classList.add("used"); sndSync();
    });
    sndSync();
  }
  function drawHero() {
    var r = stage.getBoundingClientRect();
    var p = reduce ? 1 : clamp((innerHeight - r.top) / (innerHeight * .75), 0, 1), e = easeOut(p);
    lid.style.setProperty("--lid", (-78 * (1 - e)).toFixed(2) + "deg");
    mac.style.setProperty("--ms", (.9 + .1 * e).toFixed(4));
    stage.style.setProperty("--off", clamp(1 - (e - .35) / .45, 0, 1).toFixed(3));
    stage.style.setProperty("--fl", (.55 + .45 * e).toFixed(3));
  }

  /* ---------------- how you learn: clean -> pivot -> story ---------------- */
  var CLEAN = [
    [["12/1/27", "12 Jan 2027"], [" kuala lumpur", "Kuala Lumpur"], ["kopi latte ", "Kopi Latte"], ["rm12.5", "RM 12.50"]],
    [["2027-01-12", "12 Jan 2027"], ["KL", "Kuala Lumpur"], ["Nasi Lemak"], ["8", "RM 8.00"]],
    [["13 jan", "13 Jan 2027"], ["Penang"], ["teh tarik", "Teh Tarik"], ["RM 4.50"]],
    [["13/01/2027", "13 Jan 2027"], ["P. Pinang", "Penang"], ["Croissant"], ["  9.9", "RM 9.90"]],
    [["14 Jan 2027"], ["johor bahru", "Johor Bahru"], ["Iced mocha", "Iced Mocha"], ["RM11", "RM 11.00"]],
    [["14/1", "14 Jan 2027"], ["JB", "Johor Bahru"], ["Cendol"], ["6.5", "RM 6.50"]],
    [["15 Jan 2027"], ["Melaka "], ["ROTI BAKAR", "Roti Bakar"], ["RM 5.00"]],
    [["15.1.27", "15 Jan 2027"], ["Ipoh"], ["matcha", "Matcha"], ["13", "RM 13.00"]],
  ];
  var PIV = [["Kuala Lumpur", 48210], ["Penang", 31940], ["Johor Bahru", 27380], ["Melaka", 18620], ["Ipoh", 12450]];
  var cleanSheet = $("#cleanSheet"), cleanStatus = $("#cleanStatus"), pivotBox = $("#pivot"), scenes = [$("#sClean"), $("#sPivot"), $("#sStory")], steps = $$(".step"), stepNow = -1, cleanTimers = [];
  function buildClean() {
    cleanSheet.textContent = "";
    ["", "Date", "Outlet", "Item", "Sales"].forEach(function (h, i) { cleanSheet.appendChild(el("span", { class: i ? "h" : "h rn", text: i ? String.fromCharCode(64 + i) + " · " + h : "" })); });
    CLEAN.forEach(function (r, i) {
      cleanSheet.appendChild(el("span", { class: "rn", text: String(i + 2) }));
      r.forEach(function (c, k) { var s = el("span", { class: (c[1] ? "bad" : "") + (k === 3 ? " num" : ""), text: c[0] }); s._c = c; cleanSheet.appendChild(s); });
    });
    cleanStatus.className = "sc-status"; cleanStatus.textContent = t("how.cleaning");
  }
  function runClean() {
    cleanTimers.forEach(clearTimeout); cleanTimers = []; buildClean();
    var bad = $$(".bad", cleanSheet);
    bad.forEach(function (s, i) { cleanTimers.push(setTimeout(function () { s.textContent = s._c[1]; s.classList.remove("bad"); s.classList.add("fixed"); }, (reduce ? 0 : 700) + i * (reduce ? 0 : 140))); });
    cleanTimers.push(setTimeout(function () { cleanStatus.className = "sc-status done"; cleanStatus.textContent = t("how.clean"); }, (reduce ? 0 : 900) + bad.length * (reduce ? 0 : 140)));
  }
  function buildPivot(go) {
    pivotBox.textContent = "";
    var max = PIV[0][1], total = PIV.reduce(function (a, b) { return a + b[1]; }, 0), fmt = function (n) { return "RM " + n.toLocaleString("en-MY"); };
    pivotBox.appendChild(el("div", { class: "pv-h" }, [el("span", { text: t("how.outlet") }), el("span"), el("span", { class: "v", text: t("how.sales") })]));
    PIV.forEach(function (r, i) {
      var bar = el("i"); var row = el("div", { class: "pv-r" + (i === 0 ? " top" : "") }, [el("b", { text: r[0] }), el("span", { class: "pv-bar" }, [bar]), el("span", { class: "v", text: fmt(r[1]) })]);
      pivotBox.appendChild(row);
      if (go) setTimeout(function () { bar.style.width = (r[1] / max * 100).toFixed(1) + "%"; }, 120 + i * 110);
    });
    pivotBox.appendChild(el("div", { class: "pv-r pv-t" }, [el("b", { text: t("how.total") }), el("span"), el("span", { class: "v", text: fmt(total) })]));
  }
  function setStep(i) {
    if (i === stepNow) return; stepNow = i;
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
    scenes.forEach(function (s, k) { s.classList.toggle("on", k === i); });
    if (i === 0) runClean(); if (i === 1) buildPivot(true);
  }
  function drawStory() {
    if (!cleanSheet || !steps.length) return;
    var mid = innerHeight * (innerWidth < 860 ? .72 : .55), best = 0;
    steps.forEach(function (s, k) { if (s.getBoundingClientRect().top < mid) best = k; });
    setStep(best);
  }
  if (cleanSheet) { buildClean(); buildPivot(false); }
  fill($("#sStory"), "muse-coffee/1.webp"); fill($(".rp-player"), "cafe-orders/2.webp");

  /* ---------------- gallery (Apple-style highlights) ---------------- */
  var gal = $("#gallery"), dots = $("#gDots"), gpp = $("#gPP"), slides = [], cur = 0, playing = !reduce, inView = false, t0 = 0, DUR = 6000;
  PROJECTS.forEach(function (p, i) {
    var base = "media/" + encodeURIComponent(p.slug) + "/";
    var img = rimg(base + (p.pages[0] ? p.pages[0].img : "1.webp"), { alt: p.title + " sample dashboard", loading: i < 2 ? "eager" : "lazy", decoding: "async", width: "1600", height: "900" }, "(max-width:700px) 86vw, 980px");
    var vid = el("video", { muted: "", playsinline: "", loop: "", preload: "none", "aria-hidden": "true" }); vid.muted = true; if (p.reel !== false) vid.dataset.src = base + "reel.mp4";
    var view = el("span", { class: "g-view more", text: t("work.view") });
    var s = el("article", { class: "slide", role: "button", tabindex: "0", "aria-label": p.title + ". " + t("work.view") }, [
      fill(el("div", { class: "shot" }, [img, vid]), base + (p.pages[0] ? p.pages[0].img : "1.webp")),
      el("div", { class: "cap" }, [el("div", {}, [el("h3", { text: p.title }), el("p", { class: "sub", text: p.subtitle }), view]),
        el("div", { class: "tags" }, [el("span", { class: "tag " + (p.tool === "Power BI" ? "bi" : "xl"), text: p.tool })])]),
    ]);
    s._p = p; s._v = vid;
    s.addEventListener("click", function () { openSheet(p, s); });
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSheet(p, s); } });
    gal.appendChild(s); slides.push(s);
    var d = el("button", { type: "button", "aria-label": p.title }, [el("i")]);
    d.addEventListener("click", function () { go(i, true); });
    dots.appendChild(d);
  });
  var target = -1, targetT;
  function go(i, user) {
    i = (i + slides.length) % slides.length; var s = slides[i];
    target = i; clearTimeout(targetT); targetT = setTimeout(function () { target = -1; }, 1400);
    if (i !== cur) setCur(i);
    gal.scrollTo({ left: s.offsetLeft - (gal.clientWidth - s.clientWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    if (user) t0 = performance.now();
  }
  function setCur(i) {
    if (slides[cur]) { slides[cur].classList.remove("playing"); slides[cur]._v.pause(); }
    cur = i; t0 = performance.now();
    $$("button", dots).forEach(function (d, k) { d.classList.toggle("on", k === i); d.style.setProperty("--p", "0"); });
    playVid();
  }
  function playVid() {
    var s = slides[cur]; if (!s || reduce || !inView || sheet.open) return;
    if (!s._v.dataset.src) return;
    if (!s._v.src) s._v.src = s._v.dataset.src;
    var pr = s._v.play(); if (pr && pr.then) pr.then(function () { s.classList.add("playing"); }, function () {});
  }
  var gObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!(e.isIntersecting && e.intersectionRatio > .6)) return; var k = slides.indexOf(e.target); if (target > -1) { if (k === target) target = -1; return; } if (k !== cur) setCur(k); }); }, { root: gal, threshold: [.6] });
  slides.forEach(function (s) { gObs.observe(s); });
  if (slides.length) setCur(0);
  new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.isIntersecting; if (inView) { t0 = performance.now(); playVid(); } else if (slides[cur]) slides[cur]._v.pause(); }); }, { threshold: .3 }).observe(gal);
  gpp.addEventListener("click", function () { playing = !playing; gpp.classList.toggle("paused", !playing); gpp.setAttribute("aria-label", playing ? t("work.pause") : t("work.play")); t0 = performance.now(); });
  if (!playing) gpp.classList.add("paused");
  gal.addEventListener("pointerdown", function () { t0 = performance.now(); });
  gal.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, true); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, true); } });
  (function loop(now) {
    if (playing && inView && !sheet.open && !document.hidden) {
      var p = clamp((now - t0) / DUR, 0, 1), d = $$("button", dots)[cur]; if (d) d.style.setProperty("--p", p.toFixed(3));
      if (p >= 1) { t0 = now; go(cur + 1); }
    } else t0 = now - (parseFloat(($$("button", dots)[cur] || dots).style.getPropertyValue("--p")) || 0) * DUR;
    requestAnimationFrame(loop);
  })(performance.now());

  /* ---------------- sheet ---------------- */
  var sheet = $("#sheet"), panel = $("#shPanel"), shVideo = $("#shVideo"), pp = $("#shPP"), lastFocus = null;
  function openSheet(p, from) {
    lastFocus = from; var base = "media/" + encodeURIComponent(p.slug) + "/";
    $("#shTool").textContent = p.tool; $("#shTitle").textContent = p.title; $("#shSub").textContent = p.subtitle; $("#shSum").textContent = p.summary;
    $("#shQ").textContent = "“" + p.question + "”";
    var f = $("#shFeat"); f.textContent = ""; (p.features || []).forEach(function (x) { f.appendChild(el("li", { text: x })); });
    panel.style.setProperty("--acc", (p.room && p.room.accent) || "");
    var st = $("#shStrip"); st.textContent = "";
    (p.pages || []).forEach(function (pg) {
      var im = el("img", { src: small(base + pg.img), alt: p.title + ": " + pg.caption, loading: "lazy", decoding: "async", width: "800", height: "450" });
      fill(im, base + pg.img);
      im.addEventListener("click", function () { zoom(base + pg.img, im.alt); });
      st.appendChild(el("figure", {}, [im, el("figcaption", { text: pg.caption })]));
    });
    if (slides[cur]) slides[cur]._v.pause();
    shVideo.poster = base + (p.pages[0] ? p.pages[0].img : "1.webp"); fill($(".sh-media"), shVideo.poster);
    var noReel = p.reel === false; pp.hidden = noReel; $(".sh-media").style.aspectRatio = "";
    if (noReel) { shVideo.removeAttribute("src"); shVideo.load(); var tmp = new Image(); tmp.onload = function () { $(".sh-media").style.aspectRatio = tmp.naturalWidth + " / " + tmp.naturalHeight; }; tmp.src = shVideo.poster; }
    else shVideo.src = base + "reel.mp4";
    pp.classList.toggle("paused", reduce);
    if (!reduce && p.reel !== false) { var pr = shVideo.play(); if (pr && pr.catch) pr.catch(function () { pp.classList.add("paused"); }); }
    panel.scrollTop = 0; sheet.showModal(); document.body.classList.add("lock");
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add("show"); }); });
    $("#shClose").focus();
  }
  function closeSheet() {
    if (!sheet.open) return;
    sheet.classList.remove("show"); panel.style.transform = "";
    setTimeout(function () { sheet.close(); shVideo.pause(); shVideo.removeAttribute("src"); shVideo.load(); document.body.classList.remove("lock"); if (lastFocus) lastFocus.focus({ preventScroll: true }); playVid(); }, reduce ? 0 : 420);
  }
  $("#shClose").addEventListener("click", closeSheet);
  $("#shCta").addEventListener("click", closeSheet);
  sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeSheet(); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
  shVideo.addEventListener("loadedmetadata", function () { if (shVideo.videoWidth) $(".sh-media").style.aspectRatio = shVideo.videoWidth + " / " + shVideo.videoHeight; });
  pp.addEventListener("click", function () { if (shVideo.paused) { shVideo.play(); pp.classList.remove("paused"); } else { shVideo.pause(); pp.classList.add("paused"); } });
  (function () {
    var g = $("#shGrab"), y0 = 0, dy = 0, on = false;
    g.addEventListener("pointerdown", function (e) { on = true; y0 = e.clientY; dy = 0; panel.classList.add("drag"); g.setPointerCapture(e.pointerId); });
    g.addEventListener("pointermove", function (e) { if (!on) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = "translate(-50%," + dy + "px)"; });
    var end = function () { if (!on) return; on = false; panel.classList.remove("drag"); if (dy > 110) closeSheet(); else panel.style.transform = ""; };
    g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
  })();
  function zoom(src, alt) {
    var z = el("div", { class: "zoom", role: "button", tabindex: "0", "aria-label": t("work.close") }, [el("img", { src: src, alt: alt })]);
    var off = function () { z.classList.remove("show"); setTimeout(function () { z.remove(); }, 300); };
    z.addEventListener("click", off); z.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") { e.stopPropagation(); off(); } });
    sheet.appendChild(z); requestAnimationFrame(function () { z.classList.add("show"); z.focus(); });
  }

  /* ---------------- voices ---------------- */
  var VO = window.VOICES || null, pullWords = [], pullBox = $("#vPull");
  if (VO && pullBox) {
    var pq = $("#vPullText");
    var hl = el("span", { class: "hl" });
    VO.pull.text.split(" ").forEach(function (w, i, a) {
      var s = el("span", { class: "w", text: w }), host = i >= a.length - 6 ? hl : pq;
      if (host === hl && !hl.parentNode) pq.appendChild(hl);
      host.appendChild(s); if (i < a.length - 1) host.appendChild(document.createTextNode(" ")); pullWords.push(s);
    });
    $("#vPullWho").textContent = VO.pull.who;
    var AVC = ["#107C41", "#C38A00", "#2E7D9A", "#8E5BB5", "#C2534A", "#3F8F5F", "#5A6BD1", "#B0663A"];
    var cards = $("#vCards");
    VO.cards.forEach(function (c, i) {
      var tagCls = c.tag === "Excel" ? "xl" : "bi";
      var meta = el("div", { class: "v-meta" }, [
        el("span", { class: "v-tag " + tagCls, text: c.tag }),
        c.rec ? el("span", { class: "v-tag", "data-i18n": "voices.rec", text: "Recording" }) : null,
        el("span", {}, [c.when + " · ", el("span", { "data-i18n": c.via === "dm" ? "voices.dm" : "voices.after", text: c.via === "dm" ? "Sent as a message" : "After class" })]),
        el("button", { type: "button", class: "v-orig", "data-img": c.img, "data-i18n": "voices.orig", text: "See the original" })
      ]);
      var card = el("figure", { class: "v-card" }, [el("q", { text: c.text }), meta]);
      card.style.transitionDelay = ((i % 3) * 90) + "ms";
      cards.appendChild(card);
    });
    var cardIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; $$(".v-card", cards).forEach(function (c, i) { c.style.transitionDelay = (Math.min(i, 3) * 90) + "ms"; c.classList.add("in"); }); cardIO.disconnect(); }); }, { threshold: .15 });
    cardIO.observe(cards);
    var rail = $("#vRail");
    VO.chat.forEach(function (row, r) {
      var track = el("div", { class: "v-row" + (r % 2 ? " rev" : "") });
      track.style.setProperty("--dur", (row.length * 9) + "s");
      [0, 1].forEach(function (copy) {
        row.forEach(function (m, j) {
          var bubble = el("div", { class: "msg" }, [
            el("span", { class: "av", text: m[0].charAt(0) }),
            el("div", {}, [el("b", {}, [m[0] + " ", el("i", { text: "· " + m[2] })]), el("p", { text: m[1] })])
          ]);
          $(".av", bubble).style.background = AVC[(j + r * 3) % AVC.length];
          if (copy) bubble.setAttribute("aria-hidden", "true");
          track.appendChild(bubble);
        });
      });
      rail.appendChild(track);
    });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { rail.classList.toggle("paused", !e.isIntersecting); }); });
    io.observe(rail);
    var proof = $("#proof");
    cards.addEventListener("click", function (e) {
      var b = e.target.closest(".v-orig"); if (!b) return;
      var im = $("#pfImg"); im.src = b.getAttribute("data-img"); im.alt = t("voices.origAlt") || "Original message";
      $("#pfCap").textContent = t("voices.origCap") || "The original message, as it was sent.";
      proof.showModal();
    });
    $("#pfClose").addEventListener("click", function () { proof.close(); });
    proof.addEventListener("click", function (e) { if (e.target === proof) proof.close(); });
  }
  function drawVoices() {
    if (!pullWords.length) return;
    var r = pullBox.getBoundingClientRect();
    var p = reduce ? 1 : clamp((innerHeight * .9 - r.top) / (innerHeight * .55), 0, 1);
    var n = Math.round(p * pullWords.length);
    pullWords.forEach(function (w, i) { w.classList.toggle("lit", i < n); });
  }


  /* ---------------- PREVIEW: cell to story scene ---------------- */
  var c2s = $(".c2s"), stg = $("#stage"), c2sDraw = function () {};
  if (c2s && stg) (function () {
    var fx = $("#fxText"), ref = $("#fxRef"), bar = $("#c2sBar"), csteps = $$(".c2s-step"), rowsBox = $("#rows"), chart = $("#chart");
    var FORMULA = '=SUMIFS(Sales, Outlet, "Kuala Lumpur")';
    var ROWS = [
      [["Outlet"], ["Orders"], ["Cups"], ["Sales"]],
      [[" kuala lumpur", "Kuala Lumpur"], ["2410", "2,410"], ["3,920"], ["rm48210", "RM 48,210"]],
      [["P. Pinang", "Penang"], ["1,602"], ["2610 ", "2,610"], ["31940", "RM 31,940"]],
      [["JB", "Johor Bahru"], ["1,371"], ["2,240"], ["RM27,380", "RM 27,380"]],
      [["melaka ", "Melaka"], ["930"], ["1520", "1,520"], ["RM 18,620"]]];
    var cells = [];
    ROWS.forEach(function (r, i) { var d = el("div", { class: i ? "" : "hd" }); r.forEach(function (c, k) { var sp = el("span", { class: (k ? "n" : "") + (c[1] ? " bad" : ""), text: c[0] }); sp._c = c; d.appendChild(sp); cells.push(sp); }); rowsBox.appendChild(d); });
    [48, 32, 27, 19, 12, 22, 15].forEach(function (v, i) { var b = el("i", { class: i ? "" : "top" }); b.style.setProperty("--h", (v / 48).toFixed(3)); b.style.transitionDelay = (i * 70) + "ms"; chart.appendChild(b); });
    var badCells = cells.filter(function (c) { return c._c[1]; });
    c2sDraw = function () {
      var r = c2s.getBoundingClientRect(), total = r.height - innerHeight, p = reduce ? 1 : clamp(-r.top / total, 0, 1);
      bar.style.width = (p * 100).toFixed(1) + "%";
      var s = p < .1 ? 0 : p < .38 ? 1 : p < .58 ? 2 : p < .8 ? 3 : 4;
      stg.setAttribute("data-s", s);
      csteps.forEach(function (el2, k) { el2.classList.toggle("on", k === s); });
      var sp = clamp((p - .1) / .26, 0, 1), shown = Math.round(clamp(sp * 2, 0, 1) * cells.length), fixed = Math.round(clamp(sp * 2 - 1, 0, 1) * badCells.length);
      cells.forEach(function (c, i) { c.classList.toggle("on", s >= 1 && i < shown); });
      badCells.forEach(function (c, i) { var f = s > 1 || (s === 1 && i < fixed); c.textContent = f ? c._c[1] : c._c[0]; c.classList.toggle("bad", !f); c.classList.toggle("fixed", f && s === 1); });
      var tp = clamp((p - .38) / .14, 0, 1);
      ref.textContent = s >= 2 ? "E3" : "A1";
      fx.textContent = s >= 2 ? FORMULA.slice(0, Math.round(tp * FORMULA.length)) : "";
      stg.classList.toggle("hit", s === 2 && tp >= 1);
    };
  })();

  /* ---------------- PREVIEW: before / after ---------------- */
  (function () {
    var ba = $("#ba"), bi = $("#baIn"), mess = $("#mess"); if (!ba) return;
    var M = [["", "A", "B", "C", "D", "E"], ["1", "date", "outlet ", "item", "qty", "sales"], ["2", "12/1/27", "kuala lumpur", "kopi latte", "2", "rm12.5"], ["3", "2027-01-12", "KL", "Nasi Lemak", "1", "8"], ["4", "13 jan", "Penang", "teh tarik ", "3", "RM 4.50"], ["5", "13/01/2027", "P. Pinang", "Croissant", "", "9.9"], ["6", "14 Jan 2027", "johor bahru", "Iced mocha", "1", "RM11"], ["7", "14/1", "JB", "Cendol", "2", "#VALUE!"], ["8", "15 Jan 2027", "Melaka ", "ROTI BAKAR", "1", "RM 5.00"], ["9", "15.1.27", "Ipoh", "matcha", "1", "13"], ["10", "", "", "", "", ""]];
    var bad = { "2,1": 1, "3,1": 1, "3,2": 1, "4,1": 1, "5,1": 1, "5,2": 1, "5,4": 1, "6,2": 1, "7,1": 1, "7,2": 1, "7,5": 1, "9,1": 1, "2,5": 1, "3,5": 1, "8,4": 1 };
    M.forEach(function (r, i) { r.forEach(function (v, k) { mess.appendChild(el("span", { class: !i ? "h" : !k ? "r" : bad[i + "," + k] ? "bad" : i === 1 ? "yl" : "", text: v })); }); });
    bi.addEventListener("input", function () { ba.style.setProperty("--x", bi.value + "%"); });
    var nudged = false;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting || nudged || reduce) return; nudged = true; var t0 = performance.now(); (function f(tt) { var k = Math.min(1, (tt - t0) / 1600), v = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); ba.style.setProperty("--x", v + "%"); bi.value = v; if (k < 1) requestAnimationFrame(f); })(t0); }); }, { threshold: .6 }).observe(ba);
  })();

  /* footer: next class chip */
  function drawFootNext() {
    var n = $("#fNext"); if (!n) return;
    var first = upcoming()[0];
    if (!first) { n.hidden = true; return; }
    var d = new Date(at(first, "start") + MY);
    $("#fNextText").textContent = t("foot.next") + " · " + d.getUTCDate() + " " + MON[lang][d.getUTCMonth()];
    n.classList.toggle("full", first.status === "full");
  }
  drawFootNext(); $("#langBtn").addEventListener("click", drawFootNext);

  /* ---------------- scroll loop ---------------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; nav.classList.toggle("line", scrollY > 10); drawHero(); drawStory(); drawVoices(); c2sDraw(); });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);


  /* ---------- nav: highlight the section in view ---------- */
  (function () {
    var nav = $(".links"), ink = nav && $(".nav-ink", nav); if (!ink) return;
    var ids = ["class", "repack", "free", "work", "voices", "about"], secs = ids.map(function (id) { return document.getElementById(id); });
    var cur = null, placed = false, raf = 0;
    function place(a) {
      if (!a) { ink.classList.remove("on"); return; }
      var w = a.offsetWidth, x = a.offsetLeft;
      if (!placed) { ink.style.transition = "none"; }
      ink.style.width = w + "px"; ink.style.transform = "translateX(" + x + "px)";
      if (!placed) { ink.getBoundingClientRect(); ink.style.transition = ""; placed = true; }
      ink.classList.add("on");
    }
    function pick() {
      raf = 0;
      var line = window.innerHeight * .4, on = null;
      secs.forEach(function (s, i) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) on = ids[i]; });
      if (on === cur) return; cur = on;
      $$('.links a, .menu a').forEach(function (a) { var m = a.getAttribute("href") === "#" + on; a.classList.toggle("is-on", m); if (m) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      place(on ? $('.links a[href="#' + on + '"]') : null);
    }
    function ask() { if (!raf) raf = requestAnimationFrame(pick); }
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", function () { var a = cur && $('.links a[href="#' + cur + '"]'); if (a) place(a); }, { passive: true });
    $$(".links a").forEach(function (a) { a.addEventListener("click", function () { place(a); }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { var a = cur && $('.links a[href="#' + cur + '"]'); if (a) place(a); });
    window.navInk = function () { var a = cur && $('.links a[href="#' + cur + '"]'); if (a) place(a); };
    pick();
  })();
  /* ---------- New Year bundle countdown (hides itself when it ends) ---------- */
  (function () {
    var c = $("#combo"); if (!c) return;
    var end = Date.parse(c.getAttribute("data-end")), promos = $$("[data-combo]"), iv = 0;
    function up() {
      var s = Math.floor((end - Date.now()) / 1000);
      if (!(s > 0)) { c.hidden = true; promos.forEach(function (n) { n.hidden = true; }); clearInterval(iv); return; }
      var v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
      $$("b[data-cu]", c).forEach(function (b) { var u = b.getAttribute("data-cu"), x = u === "d" ? String(v[u]) : String(v[u]).padStart(2, "0"); if (b.textContent !== x) b.textContent = x; });
    }
    up(); iv = setInterval(up, 1000);
  })();
  /* ---------- coming soon: tap to peek ---------- */
  $$(".soon-peek").forEach(function (b) {
    var tmr = 0;
    b.addEventListener("click", function () { b.classList.add("open"); clearTimeout(tmr); tmr = setTimeout(function () { b.classList.remove("open"); }, 2600); });
  });
  applyLang(); onScroll();
})();
