/* Order test page. No inline code: the site CSP blocks it. */
try{var m=localStorage.getItem("mode");if(m==="dark"||(!m&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.setAttribute("data-mode","dark")}catch(e){}
document.addEventListener("DOMContentLoaded", function () {
  const $ = id => document.getElementById(id);
  const form = $("f"), send = $("send");
  const RE_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/, MAX = 8 * 1024 * 1024;
  let api = "", file = null;
  const T0 = Date.now();
  const newNonce = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2));
  let nonce = newNonce();

  // bundle hides itself after the offer ends
  if (Date.now() > Date.parse("2027-01-04T23:59:59+08:00")) document.querySelectorAll("[data-combo]").forEach(n => n.remove());

  // price follows the chosen product
  const price = () => { const r = form.querySelector("input[name=product]:checked"); $("amt").textContent = "RM" + (r ? r.dataset.price : "20"); };
  form.addEventListener("change", e => { if (e.target.name === "product") price(); });
  price();

  // endpoint (test only: stored in this browser)
  function setApi(v) {
    api = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v) ? v : "";
    $("st").textContent = api ? "Connected: orders go to your Drive" : "Demo mode: nothing is sent yet";
    $("st").classList.toggle("live", !!api);
    $("mode").textContent = api ? "" : "Demo mode: submitting shows the thank-you screen without sending anything.";
  }
  try { const s = localStorage.getItem("lwm_api"); if (s) { $("api").value = s; setApi(s); } else setApi(""); } catch (e) { setApi(""); }
  $("saveApi").addEventListener("click", () => {
    const v = $("api").value.trim();
    setApi(v);
    if (v && !api) { $("st").textContent = "That doesn't look like a Web app URL (it should end in /exec)"; return; }
    try { api ? localStorage.setItem("lwm_api", api) : localStorage.removeItem("lwm_api"); } catch (e) {}
  });

  // show the script
  fetch("tools/Code.gs").then(r => r.text()).then(t => { $("code").textContent = t; }).catch(() => { $("code").textContent = "Couldn't load the code."; });
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("code").textContent); $("copy").textContent = "Copied"; }
    catch (e) { const r = document.createRange(); r.selectNodeContents($("code")); getSelection().removeAllRanges(); getSelection().addRange(r); $("copy").textContent = "Selected, press copy"; }
    setTimeout(() => $("copy").textContent = "Copy code", 2000);
  });

  // receipt
  const drop = $("drop"), inp = $("rcpt");
  ["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => pick(e.dataTransfer.files[0]));
  inp.addEventListener("change", () => pick(inp.files[0]));
  $("fX").addEventListener("click", () => inp.click());

  function pick(f) {
    $("e-rcpt").textContent = "";
    if (!f) return;
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) { $("e-rcpt").textContent = "Please upload a screenshot (JPG or PNG) or a PDF."; return; }
    if (f.type === "application/pdf" ? f.size > MAX : f.size > 30 * 1024 * 1024) { $("e-rcpt").textContent = "That file is too big. Max 8 MB."; return; }
    file = f;
    $("fName").textContent = f.name;
    const isPdf = f.type === "application/pdf";
    $("fPdf").hidden = !isPdf; $("fImg").hidden = isPdf;
    if ($("fImg").src) URL.revokeObjectURL($("fImg").src);
    if (!isPdf) $("fImg").src = URL.createObjectURL(f);
    $("file").classList.add("on"); drop.hidden = true;
  }

  // shrink photos so uploads are quick on mobile data
  function shrink(f) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 1800 / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => b ? res(b) : rej(), "image/jpeg", .85);
      };
      img.onerror = () => rej(new Error("filetype")); img.src = URL.createObjectURL(f);
    });
  }
  const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });

  function check() {
    let ok = true;
    const set = (id, msg) => { $("e-" + id).textContent = msg || ""; const n = $(id); if (n && n.tagName === "INPUT" && n.type !== "checkbox") n.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg) ok = false; };
    set("name", $("name").value.trim().length < 2 ? "Please enter your name." : "");
    set("email", RE_EMAIL.test($("email").value.trim()) ? "" : "Please enter a valid email.");
    set("phone", $("phone").value.replace(/\D/g, "").length < 9 ? "Please enter your WhatsApp number." : "");
    set("rcpt", file ? "" : "Please upload your payment receipt.");
    set("agree", $("agree").checked ? "" : "Please tick to agree.");
    if (!ok) { const bad = form.querySelector(".err:not(:empty)"); bad && bad.previousElementSibling && bad.previousElementSibling.focus && bad.previousElementSibling.focus(); }
    return ok;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    $("e-send").textContent = "";
    if (!check()) return;
    send.disabled = true; send.textContent = "Sending…"; form.classList.add("busy"); $("barI").style.width = "25%";
    try {
      let blob = file, type = file.type;
      if (type !== "application/pdf") { blob = await shrink(file); type = "image/jpeg"; }
      if (blob.size > MAX) throw new Error("size");
      $("barI").style.width = "55%";
      const body = {
        product: form.querySelector("input[name=product]:checked").value,
        name: $("name").value.trim(), email: $("email").value.trim(), phone: $("phone").value.trim(),
        website: $("website").value, t: Date.now() - T0, nonce: nonce, fileType: type, fileData: await b64(blob)
      };
      let ref;
      if (api) {
        const r = await fetch(api, { method: "POST", body: JSON.stringify(body) });
        $("barI").style.width = "90%";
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
      const m = { size: "That file is too big. Max 8 MB.", filesize: "That file is too big. Max 8 MB.", filetype: "That file couldn't be read. Please upload a JPG, PNG or PDF.", fields: "Please check your details.", busy: "Lots of orders right now. Please try again in a few minutes.", ended: "That offer has ended. Please pick another option." }[err.message];
      $("e-send").textContent = m || "Couldn't send. Check your connection and try again.";
    } finally {
      send.disabled = false; send.textContent = "Submit order"; form.classList.remove("busy"); $("barI").style.width = "0";
    }
  });

  $("again").addEventListener("click", () => {
    form.reset(); file = null; nonce = newNonce(); inp.value = ""; $("file").classList.remove("on"); drop.hidden = false;
    form.hidden = false; $("done").classList.remove("on"); price();
  });
});
