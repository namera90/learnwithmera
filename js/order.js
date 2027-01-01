/* Checkout (order test). No inline code anywhere: the site CSP blocks it. */
try { var m = localStorage.getItem("mode"); if (m === "dark" || (!m && matchMedia("(prefers-color-scheme: dark)").matches)) document.documentElement.setAttribute("data-mode", "dark"); } catch (e) {}

document.addEventListener("DOMContentLoaded", function () {
  const $ = id => document.getElementById(id);
  const form = $("f"), send = $("send");
  const RE_EMAIL = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/i;
  const MAX = 8 * 1024 * 1024, MAX_FILES = 3, MAX_TOTAL = 20 * 1024 * 1024;
  const TYPES = /^(image\/(jpeg|png|webp)|application\/pdf)$/;
  const T0 = Date.now();
  const newNonce = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
  // Amera's Apps Script web app (public by design: it only accepts orders, it cannot return any data)
  const API_DEFAULT = "https://script.google.com/macros/s/AKfycbyxPMGgYQO-MJyEq_gdR7YpqFKFtBrn_21zZ0h-KP3rLNzKqcFzBFnxVwQh-GC5ce1V5w/exec";
  let api = "", files = [], nonce = newNonce();

  // bundle hides itself after the offer ends
  if (Date.now() > Date.parse("2027-01-04T23:59:59+08:00")) document.querySelectorAll("[data-combo]").forEach(n => n.remove());
  const want = new URLSearchParams(location.search).get("p");
  const pick = want && /^[a-z-]{3,20}$/.test(want) && form.querySelector('input[name=product][value="' + want + '"]');
  if (pick) pick.checked = true;
  if (!form.querySelector("input[name=product]:checked")) { const first = form.querySelector("input[name=product]"); if (first) first.checked = true; }


  // pass, pay amount and total follow the chosen product
  const pass = $("pass");
  function price(flash) {
    const r = form.querySelector("input[name=product]:checked"); if (!r) return;
    const p = "RM" + r.dataset.price;
    $("amt").textContent = $("sumPrice").textContent = $("passPrice").textContent = p;
    $("sumName").textContent = $("passName").textContent = r.dataset.name;
    pass.dataset.c = r.dataset.covers;
    if (flash) { pass.classList.remove("flash"); void pass.offsetWidth; pass.classList.add("flash"); }
  }
  form.addEventListener("change", e => { if (e.target.name === "product") price(true); });
  price(false);

  // clear a field's message as soon as it is fixed
  form.addEventListener("input", e => { const er = $("e-" + e.target.id); if (er) { er.textContent = ""; e.target.removeAttribute("aria-invalid"); } });
  $("agree").addEventListener("change", () => { $("e-agree").textContent = ""; });

  // endpoint: fixed on the live checkout; the setup panel exists only on a local test copy
  if (!$("saveApi")) api = API_DEFAULT;
  else {
  function setApi(v) {
    api = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v) ? v : "";
    $("st").textContent = api ? "Connected to your Drive" : "Demo mode";
    $("st").classList.toggle("live", !!api);
    $("mode").textContent = api ? "" : "Demo mode: nothing is sent yet.";
  }
  let saved = ""; try { saved = localStorage.getItem("lwm_api") || ""; } catch (e) {}
  $("api").value = saved || API_DEFAULT; setApi(saved || API_DEFAULT);
  $("saveApi").addEventListener("click", () => {
    const v = $("api").value.trim();
    setApi(v);
    if (v && !api) { $("st").textContent = "Use the Web app URL ending in /exec"; return; }
    try { api ? localStorage.setItem("lwm_api", api) : localStorage.removeItem("lwm_api"); } catch (e) {}
  });

  // the script, for copying
  fetch("tools/Code.gs").then(r => r.text()).then(t => { $("code").textContent = t; }).catch(() => { $("code").textContent = "Couldn't load the code."; });
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("code").textContent); $("copy").textContent = "Copied"; }
    catch (e) { const r = document.createRange(); r.selectNodeContents($("code")); getSelection().removeAllRanges(); getSelection().addRange(r); $("copy").textContent = "Selected"; }
    setTimeout(() => $("copy").textContent = "Copy", 2000);
  });

  }

  // receipts: up to 3
  const drop = $("drop"), inp = $("rcpt"), grid = $("thumbs");
  ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => add(e.dataTransfer.files));
  inp.addEventListener("change", () => { add(inp.files); inp.value = ""; });

  function add(list) {
    $("e-rcpt").textContent = "";
    const msgs = [];
    Array.from(list || []).forEach(f => {
      if (files.length >= MAX_FILES) { msgs.push("You can attach up to 3 files."); return; }
      if (!TYPES.test(f.type)) { msgs.push("Only screenshots (JPG, PNG) or PDF."); return; }
      if (f.type === "application/pdf" ? f.size > MAX : f.size > 30 * 1024 * 1024) { msgs.push("A file is too big. Max 8 MB each."); return; }
      if (files.some(x => x.file.name === f.name && x.file.size === f.size)) return;
      files.push({ file: f, url: f.type === "application/pdf" ? "" : URL.createObjectURL(f) });
    });
    $("e-rcpt").textContent = Array.from(new Set(msgs)).join(" ");
    render();
  }
  function remove(i) {
    const x = files.splice(i, 1)[0];
    if (x && x.url) URL.revokeObjectURL(x.url);
    render();
  }
  function render() {
    grid.textContent = "";
    files.forEach((x, i) => {
      const th = document.createElement("div"); th.className = "th";
      if (x.url) { const im = document.createElement("img"); im.src = x.url; im.alt = "Receipt " + (i + 1); th.appendChild(im); }
      else { const pd = document.createElement("div"); pd.className = "pdf"; const b = document.createElement("b"); b.textContent = "PDF"; const s = document.createElement("span"); s.textContent = x.file.name; pd.append(b, s); th.appendChild(pd); }
      const btn = document.createElement("button"); btn.type = "button"; btn.setAttribute("aria-label", "Remove receipt " + (i + 1));
      btn.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>';
      btn.addEventListener("click", () => remove(i));
      th.appendChild(btn); grid.appendChild(th);
    });
    $("addBtn").hidden = files.length >= MAX_FILES;
    $("addLabel").textContent = files.length ? "Add another" : "Attach receipt";
  }

  // photos are redrawn as clean JPEGs: smaller uploads, location data removed
  function shrink(f) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const s = Math.min(1, 1800 / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => b ? res(b) : rej(new Error("filetype")), "image/jpeg", .85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("filetype")); };
      img.src = url;
    });
  }
  const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = () => rej(new Error("filetype")); r.readAsDataURL(blob); });

  function check() {
    let ok = true;
    const set = (id, msg) => { $("e-" + id).textContent = msg || ""; const n = $(id); if (n && n.tagName === "INPUT" && n.type !== "checkbox" && n.type !== "file") n.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg) ok = false; };
    set("name", $("name").value.trim().length < 2 ? "Please enter your name." : "");
    set("email", RE_EMAIL.test($("email").value.trim()) ? "" : "Please enter a valid email.");
    set("phone", $("phone").value.replace(/\D/g, "").length < 9 ? "Please enter your WhatsApp number." : "");
    set("rcpt", files.length ? "" : "Attach your payment receipt.");
    set("agree", $("agree").checked ? "" : "Turn this on to continue.");
    if (!ok) {
      const bad = form.querySelector(".err:not(:empty)");
      if (bad) { bad.scrollIntoView({ block: "center", behavior: "smooth" }); const i = bad.parentElement.classList.contains("fld") && bad.parentElement.querySelector("input"); if (i) i.focus({ preventScroll: true }); }
    }
    return ok;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    $("e-send").textContent = "";
    if (!check()) return;
    send.disabled = true; send.textContent = "Sending…"; form.classList.add("busy"); $("barI").style.width = "15%";
    try {
      const out = []; let total = 0;
      for (const x of files) {
        let blob = x.file, type = x.file.type;
        if (type !== "application/pdf") { blob = await shrink(x.file); type = "image/jpeg"; }
        if (blob.size > MAX) throw new Error("filesize");
        total += blob.size; if (total > MAX_TOTAL) throw new Error("filesize");
        out.push({ type: type, data: await b64(blob) });
        $("barI").style.width = (15 + 45 * out.length / files.length) + "%";
      }
      const r0 = form.querySelector("input[name=product]:checked");
      const body = {
        product: r0.value, name: $("name").value.trim(), email: $("email").value.trim(), phone: $("phone").value.trim(),
        website: $("website").value, t: Date.now() - T0, nonce: nonce, files: out
      };
      let ref;
      if (api) {
        const ac = new AbortController(), to = setTimeout(() => ac.abort(), 90000);
        const r = await fetch(api, { method: "POST", body: JSON.stringify(body), signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer" });
        clearTimeout(to);
        $("barI").style.width = "92%";
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || "server");
        ref = j.ref;
      } else {
        await new Promise(r => setTimeout(r, 900)); ref = "DEMO-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      }
      $("barI").style.width = "100%";
      $("ref").textContent = "Ref " + ref;
      form.hidden = true; $("done").classList.add("on");
      scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const k = err && err.message;
      const m = { filesize: "A file is too big. Max 8 MB each.", filetype: "One file couldn't be read. Please use JPG, PNG or PDF.", files: "Please attach 1 to 3 receipts.", fields: "Please check your details.", busy: "Lots of orders right now. Please try again in a few minutes.", ended: "That offer has ended. Please pick another option." }[k];
      $("e-send").textContent = m || "Couldn't send. Check your connection and try again.";
    } finally {
      send.disabled = false; send.textContent = "Submit order"; form.classList.remove("busy"); $("barI").style.width = "0";
    }
  });

  $("again").addEventListener("click", () => {
    form.reset(); files.forEach(x => x.url && URL.revokeObjectURL(x.url)); files = []; render(); nonce = newNonce();
    form.hidden = false; $("done").classList.remove("on"); price(false);
  });
});
