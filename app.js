/* Fără dramă – aplicația web (iPhone). by Ionuț Crețu */
"use strict";

const VERSION = "1.10";
const WHATS_NEW = {
  "1.10": [
    "Slider nou „Foaia”: strânge foaia pe verticală, ca marginea arsă de jos să se vadă în TikTok.",
    "Implicit foaia e strânsă la 82%; la 100% arată ca înainte.",
    "Se ține minte, ca sliderele de text; „Implicit” le readuce pe toate trei.",
  ],
  "1.9": [
    "Două slidere noi sub slide: mărimea titlului și mărimea textului.",
    "Valorile alese se țin minte și rămân implicite data viitoare; „Implicit” le readuce.",
    "Textul pornește acum cu 15% mai mare (titlul rămâne la fel).",
  ],
  "1.8": [
    "Corectat: titlurile fără punct la final (ex. „Taci cât respiri de trei ori”) dispăreau. Acum nu se mai pierde text.",
    "Un rând separat fără punct rămâne titlul; altfel titlul e prima propoziție.",
    "Propoziția nu se mai taie în mijlocul unui citat.",
    "Culorile ** ** din titlu se păstrează.",
  ],
  "1.7": [
    "Corectat: când evidențierea cuprindea și punctul (ex. **Azi e Ignatul.**), titlul se lungea peste tot textul.",
    "Cuvintele marcate cu ** ** ies colorate și în titlu.",
  ],
  "1.6": [
    "Corectat: „Actualizează acum” și ⟳ nu aduceau versiunea nouă pe iPhone (telefonul folosea fișierele vechi păstrate).",
    "De acum aplicația cere mereu fișierele versiunii curente.",
  ],
  "1.5": [
    "Prima propoziție din fiecare slide devine titlul, oricum ar fi scris textul.",
    "Titlurile scurte de tip „Cearta” se ignoră; hook-ul intră în text.",
    "Se poate opri din Setări („Titlul = prima propoziție”).",
  ],
  "1.4": [
    "Corectat: după „Evidențiază”, textul nu mai sare la început – rămâi unde erai.",
  ],
  "1.3": [
    "Corectat: aplicația putea rămâne blocată pe logo la pornire.",
    "Pornește mereu, chiar dacă memoria telefonului răspunde greu.",
  ],
  "1.2": [
    "Buton nou ⟳ sus: verifică și instalează imediat versiunea nouă.",
    "La pornire, dacă există o versiune nouă, apare sus „Actualizează acum”.",
  ],
  "1.1": [
    "Recunoaște și numerotarea „2 — Titlu”, „1 (hook)”, „8 (final)” sau numărul singur pe rând.",
    "La „1 (hook)” / „8 (final)”, primul rând de sub număr devine titlul.",
    "„Fără dramă.” scris la final nu mai apare de două ori pe ultimul slide.",
  ],
  "1.0": [
    "Prima versiune pentru iPhone.",
    "Lipești textul și vezi slide-urile pe loc, la fel ca în aplicația de Windows.",
    "„Salvează slide-urile în Poze” le trimite pe toate odată în galerie.",
    "Butonul „Evidențiază” colorează cuvintele selectate.",
    "Fundalul și fonturile se pot schimba din Setări.",
  ],
};
const EXAMPLE = `# Tata mi-a pus un cărbune în palmă.
Era rece. Nu m-a ars. Dar mi-a lăsat palma **neagră**.
---
# Alege-ți focul
Stai lângă cei care te **luminează**, nu lângă cei care te pătează.`;

const $ = id => document.getElementById(id);
const txt = $("txt"), cv = $("cv");
let slides = [], cur = 0, bgImg = null, timer = null;

/* ---------- stocare (setări personalizate) ---------- */
const DB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error("no idb"));
    const r = indexedDB.open("fara-drama", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); };
    r.onblocked = () => { dbp = null; rej(new Error("blocked")); };
  }).catch(e => { dbp = null; throw e; }));
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
  const tx = async (mode, fn) => { const db = await withTimeout(open(), 1500); return new Promise((res, rej) => {
    const t = db.transaction("files", mode); const q = fn(t.objectStore("files"));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  return {
    get: k => tx("readonly", s => s.get(k)).catch(() => null),
    set: (k, v) => tx("readwrite", s => s.put(v, k)),
    del: k => tx("readwrite", s => s.delete(k)).catch(() => null),
  };
})();
const ls = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
             set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- încărcare fonturi și fundal ---------- */
const DEFAULT_FONTS = { regular: "assets/fonts/EBGaramond-Regular.woff2", bold: "assets/fonts/EBGaramond-Bold.woff2",
                        italic: "assets/fonts/EBGaramond-Italic.woff2" };
const loadedFaces = {};

async function loadFonts() {
  for (const kind of ["regular", "bold", "italic"]) {
    const custom = await DB.get("font_" + kind);
    const src = custom ? await custom.arrayBuffer() : `url(${DEFAULT_FONTS[kind]})`;
    const face = new FontFace(FAM[kind], src);
    try {
      await face.load();
      if (loadedFaces[kind]) document.fonts.delete(loadedFaces[kind]);
      document.fonts.add(face); loadedFaces[kind] = face;
    } catch (e) {
      status("Nu am putut încărca fontul ales; folosesc fontul implicit.");
      await DB.del("font_" + kind);
      const f = new FontFace(FAM[kind], `url(${DEFAULT_FONTS[kind]})`); await f.load(); document.fonts.add(f); loadedFaces[kind] = f;
    }
  }
}

function loadImg(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); }
async function loadBg() {
  const custom = await DB.get("bg");
  try { bgImg = await loadImg(custom ? URL.createObjectURL(custom) : "assets/bg_template.png"); }
  catch { bgImg = await loadImg("assets/bg_template.png").catch(() => null); }
}

function sizes() { return { t: +ls.get("title_pct", DEFAULT_TITLE_PCT), b: +ls.get("body_pct", DEFAULT_BODY_PCT), s: +ls.get("sheet_pct", DEFAULT_SHEET_PCT) }; }
let sheetCache = { key: null, c: null };
function sheetBg() { const k = sizes().s + "|" + (bgImg && bgImg.src); if (sheetCache.key !== k) sheetCache = { key: k, c: compressBackground(bgImg, sizes().s) }; return sheetCache.c; }
function showSizes() { const s = sizes(); $("szT").value = s.t; $("szB").value = s.b; $("szTv").textContent = s.t + "%"; $("szBv").textContent = s.b + "%"; $("szS").value = s.s; $("szSv").textContent = s.s + "%"; }

function firstSentence() { return ls.get("first_sentence", "1") === "1"; }

/* ---------- previzualizare ---------- */
function schedule(ms = 300) { clearTimeout(timer); timer = setTimeout(preview, ms); ls.set("text", txt.value); }

function preview() {
  slides = parseDeck(txt.value, firstSentence());
  if (!slides.length || !bgImg) {
    const c = cv.getContext("2d"); c.fillStyle = "#140e0a"; c.fillRect(0, 0, cv.width, cv.height);
    $("navLbl").textContent = "–"; return;
  }
  cur = Math.max(0, Math.min(cur, slides.length - 1));
  renderSlide(cv, slides[cur], cur + 1, slides.length, sheetBg(), sizes().t, sizes().b);
  $("navLbl").textContent = `Slide ${cur + 1} din ${slides.length}`;
}

function step(d) { if (slides.length) { cur = (cur + d + slides.length) % slides.length; preview(); } }

/* ---------- evidențiere ---------- */
function toggleHighlight() {
  let a = txt.selectionStart, b = txt.selectionEnd, v = txt.value;
  if (a === b) {                                   // fără selecție: cuvântul de sub cursor
    while (a > 0 && !/\s/.test(v[a - 1])) a--;
    while (b < v.length && !/\s/.test(v[b])) b++;
  }
  while (a < b && /\s/.test(v[a])) a++;
  while (b > a && /\s/.test(v[b - 1])) b--;
  if (a === b) return;
  // înlocuim DOAR bucata selectată, ca textul să nu sară la început
  let sel = v.slice(a, b), ra = a, rb = b, rep, na, nb;
  if (sel.length > 4 && sel.startsWith("**") && sel.endsWith("**")) {
    rep = sel.slice(2, -2); na = a; nb = b - 4;
  } else if (v.slice(a - 2, a) === "**" && v.slice(b, b + 2) === "**") {
    ra = a - 2; rb = b + 2; rep = sel; na = a - 2; nb = b - 2;
  } else {
    rep = "**" + sel + "**"; na = a; nb = b + 4;
  }
  const keepTop = txt.scrollTop, keepX = window.scrollX, keepY = window.scrollY;
  try { txt.focus({ preventScroll: true }); } catch { txt.focus(); }
  txt.setSelectionRange(ra, rb);
  let ok = false;
  try { ok = document.execCommand && document.execCommand("insertText", false, rep); } catch {}   // păstrează Undo
  if (!ok || txt.value.slice(ra, ra + rep.length) !== rep) txt.setRangeText(rep, ra, rb, "end");
  txt.setSelectionRange(na, nb);
  const restore = () => { txt.scrollTop = keepTop; window.scrollTo(keepX, keepY); };
  restore(); requestAnimationFrame(restore); setTimeout(restore, 50);
  schedule(100);
}

/* ---------- salvare ---------- */
function status(t) { $("status").textContent = t; }

async function renderAll() {
  const files = [], c = document.createElement("canvas");
  for (let i = 0; i < slides.length; i++) {
    status(`Generez slide-ul ${i + 1} din ${slides.length}…`);
    renderSlide(c, slides[i], i + 1, slides.length, sheetBg(), sizes().t, sizes().b);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    files.push(new File([blob], `slide_${String(i + 1).padStart(2, "0")}.png`, { type: "image/png" }));
    await new Promise(r => setTimeout(r, 0));
  }
  return files;
}

async function save() {
  slides = parseDeck(txt.value, firstSentence());
  if (!slides.length) { status("Lipește întâi textul poveștii."); return; }
  $("btnSave").disabled = true;
  try {
    const files = await renderAll();
    showGallery(files);
    if (navigator.canShare && navigator.canShare({ files })) {
      status("Alege „Salvează imaginile” ca să ajungă în Poze.");
      try { await navigator.share({ files }); status(`Gata: ${files.length} slide-uri.`); }
      catch (e) { if (e.name !== "AbortError") throw e; status("Anulat. Poți ține apăsat pe imaginile de mai jos → Salvează în Poze."); }
    } else {
      status("Ține apăsat pe fiecare imagine de mai jos → „Salvează în Poze”.");
    }
  } catch (e) {
    status("Eroare: " + e.message);
  } finally { $("btnSave").disabled = false; }
}

function showGallery(files) {
  const g = $("gallery"); g.innerHTML = "";
  for (const f of files) { const im = new Image(); im.src = URL.createObjectURL(f); im.alt = f.name; g.appendChild(im); }
}

/* ---------- setări ---------- */
async function setFile(key, file, isFont) {
  if (!file) return;
  if (isFont) {
    try { const face = new FontFace("FDTest" + Date.now(), await file.arrayBuffer()); await face.load(); }
    catch { $("setInfo").textContent = "Nu pot deschide fontul ales."; return; }
  }
  await DB.set(key, file);
  $("setInfo").textContent = "Salvat.";
  await (isFont ? loadFonts() : loadBg()); preview();
}

/* ---------- ce e nou ---------- */
function whatsNew(force) {
  if (!force && ls.get("seen_version") === VERSION) return;
  ls.set("seen_version", VERSION);
  $("newTitle").textContent = `Fără dramă v${VERSION} – ce e nou`;
  $("newList").innerHTML = (WHATS_NEW[VERSION] || []).map(l => `<li>${l}</li>`).join("");
  $("dlgNew").showModal();
}

/* ---------- actualizare ---------- */
async function latestVersion() {
  try { const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" }); return (await r.json()).version; }
  catch { return null; }
}
function newer(a, b) { const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }

async function hardUpdate() {
  status("Actualizez…");
  ls.set("text", txt.value);
  try {
    if ("serviceWorker" in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
  } catch {}
  location.replace(location.pathname + "?v=" + Date.now());
}

async function checkUpdate(manual) {
  const v = await latestVersion();
  if (v && newer(v, VERSION)) {
    if (manual) return hardUpdate();
    $("updBar").hidden = false;
  } else if (manual) {
    status(v ? `Ai deja ultima versiune (v${VERSION}).` : "Nu pot verifica acum – ești conectat la internet?");
  }
}

/* ---------- pornire ---------- */
async function init() {
  $("splashVer").textContent = `v${VERSION} · by Ionuț Crețu`;
  $("helpVer").textContent = `Fără dramă v${VERSION} · by Ionuț Crețu`;
  txt.value = ls.get("text", EXAMPLE);
  txt.addEventListener("input", () => schedule());
  showSizes();
  $("szT").oninput = e => { ls.set("title_pct", e.target.value); showSizes(); schedule(60); };
  $("szB").oninput = e => { ls.set("body_pct", e.target.value); showSizes(); schedule(60); };
  $("szS").oninput = e => { ls.set("sheet_pct", e.target.value); showSizes(); schedule(60); };
  $("szReset").onclick = () => { ls.set("title_pct", DEFAULT_TITLE_PCT); ls.set("body_pct", DEFAULT_BODY_PCT); ls.set("sheet_pct", DEFAULT_SHEET_PCT); showSizes(); preview(); };
  $("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
  let sx = null;                                   // glisare pe previzualizare
  cv.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  cv.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });
  $("btnHl").onclick = toggleHighlight;
  $("btnHl").addEventListener("mousedown", e => e.preventDefault());     // nu pierde selecția
  $("btnHl").addEventListener("touchstart", e => { e.preventDefault(); toggleHighlight(); }, { passive: false });
  txt.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") { e.preventDefault(); toggleHighlight(); } });
  $("btnClear").onclick = () => { txt.value = ""; schedule(0); };
  $("btnPaste").onclick = async () => {
    try { const t = await navigator.clipboard.readText(); if (t) { txt.value = t; cur = 0; schedule(0); } }
    catch { txt.focus(); status("Ține apăsat în căsuța de text → Lipește."); }
  };
  $("btnSave").onclick = save;
  $("btnUpd").onclick = () => checkUpdate(true);
  $("btnUpdNow").onclick = hardUpdate;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(false); });
  $("btnHelp").onclick = () => $("dlgHelp").showModal();
  $("btnSettings").onclick = () => { $("setInfo").textContent = ""; $("dlgSet").showModal(); };
  $("chkFirst").checked = firstSentence();
  $("chkFirst").onchange = e => { ls.set("first_sentence", e.target.checked ? "1" : "0"); preview(); };
  $("fBg").onchange = e => setFile("bg", e.target.files[0], false);
  for (const k of ["regular", "bold", "italic"])
    $("f" + k[0].toUpperCase() + k.slice(1)).onchange = e => setFile("font_" + k, e.target.files[0], true);
  $("btnReset").onclick = async () => {
    for (const k of ["bg", "font_regular", "font_bold", "font_italic"]) await DB.del(k);
    await loadFonts(); await loadBg(); preview(); $("setInfo").textContent = "Revenit la foaia arsă și EB Garamond.";
  };

  let splashGone = false;
  const hideSplash = () => { if (splashGone) return; splashGone = true; const sp = $("splash");
    if (sp) { sp.style.opacity = 0; setTimeout(() => { sp.remove(); whatsNew(); }, 400); } else whatsNew(); };
  const safety = setTimeout(hideSplash, 4000);        // plasă de siguranță
  try {
    await Promise.race([Promise.all([loadFonts().catch(() => {}), loadBg().catch(() => {})]),
                        new Promise(r => setTimeout(r, 3500))]);
    preview();
  } catch (e) { status("Eroare la pornire: " + e.message); }
  setTimeout(() => { clearTimeout(safety); hideSplash(); }, 600);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (location.search.includes("v=")) history.replaceState(null, "", location.pathname);
  checkUpdate(false);
}
init();
