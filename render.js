/* Fără dramă – motorul de randare (aceleași reguli ca aplicația de Windows) */
"use strict";

const W = 1440, H = 2160;
const LAYOUT = { marginLeft: 120, marginRight: 310, headerY: 340, headerLineY: 370,
                 textTop: 500, textBottom: 1580, footerY: 1650 };
const COLORS = { title: "rgb(43,26,16)", body: "rgb(52,34,22)", accent: "rgb(139,58,30)",
                 header: "rgb(122,90,64)", line: "rgb(150,118,90)" };
const HEADER_TEXT = "Fără dramă!", FOOTER_NEXT = "glisează →", FOOTER_LAST = "Fără dramă.";
const FAM = { regular: "FDRegular", bold: "FDBold", italic: "FDItalic" };

/* ---------- parsare text ---------- */
// 1. / 1) / 1: / 1 — Titlu / 1 - Titlu / 1 (hook) / 1 singur pe rând / Slide 1: ...
const NUM_RE = /^\s*(?:slide\s*)?\d{1,2}(?:\s*[.):]|\s+[—–-]|\s*(?=\(|$))\s*/i;
const LABEL_RE = /^\(.*\)$/;
const END_RE = /\s*Fără\s+dram[ăa]\s*[.!]?\s*$/i;
const SEP_RE = /^\s*---+\s*$/m;

function isUpper(c) { return !!c && c.toUpperCase() === c && c.toLowerCase() !== c; }

function cleanTitle(t) {            // păstrează ** pentru culoare; scoate doar marcaje fără pereche
  t = t.trim();
  if ((t.match(/\*\*/g) || []).length % 2) t = t.startsWith("**") ? t.slice(2) : (t.endsWith("**") ? t.slice(0, -2) : t + "**");
  return t.trim();
}

function splitTitle(line) {
  const t = line.trim();
  let m = t.match(/^\*\*(.+?)\*\*\s*[:\-–—]?\s*(.*)$/);
  if (m) return [m[1].trim(), m[2].trim()];
  m = t.match(/^(.{2,80}?)\s*(?::|\s[–—-])\s+(.+)$/);
  if (m && m[1].split(/\s+/).length <= 10 && !/[.!?„"]/.test(m[1])) return [m[1].trim(), m[2].trim()];
  const words = t.split(/\s+/);
  for (let i = 1; i < Math.min(words.length, 11); i++) {
    const w = words[i].replace(/^[„"«'(]+/, "");
    if ("„\"«".includes(words[i][0]) || (isUpper(w[0]) && !words[i - 1].endsWith(",")))
      return [words.slice(0, i).join(" "), words.slice(i).join(" ")];
  }
  return ["", t];
}

function blocks(text) {
  text = text.replace(/\r\n/g, "\n");
  if (SEP_RE.test(text)) return text.split(/^\s*---+\s*$/m).map(b => [b, false]);
  const lines = text.split("\n");
  if (lines.filter(l => NUM_RE.test(l)).length >= 2) {
    const out = []; let cur = null;
    for (const l of lines) {
      if (NUM_RE.test(l)) { if (cur) out.push(cur); cur = [l.replace(NUM_RE, "")]; }
      else if (cur) cur.push(l);
    }
    if (cur) out.push(cur);
    return out.map(b => [b.join("\n"), true]);
  }
  return [[text, false]];
}

// sfârșit de propoziție: . ! ? … (eventual urmate de ghilimele), apoi spațiu și literă mare / ghilimele
const SENT_END = /([.!?…]+(?:[”"»)]|\*\*)*)\s+(?=[„"«(*]*[A-ZĂÂÎȘȚ])/;
const TERMINAL = /[.!?…][”"»)*]*$/;

function fixMarks(title, rest) {
  if ((title.match(/\*\*/g) || []).length % 2) { title += "**"; rest = "**" + rest; }   // nu tăia o evidențiere în două
  return [title.trim(), rest.trim()];
}

/* Titlul = prima propoziție. Nu se pierde niciodată text:
   - titlu fără punct la final (rând separat) rămâne titlu, exact cum e scris;
   - titlu care e propoziție (ex. hook-ul) intră în text și se împarte la prima propoziție;
   - primul rând de text fără punct devine titlu (sfârșitul de rând încheie propoziția). */
function firstSentenceTitle(s) {
  if (s.title && !TERMINAL.test(s.title.trim())) return s;
  let paras = s.body.slice();
  const setBody = (rest, more) => { s.body = (rest && rest !== "****" ? [rest] : []).concat(more); };
  if (s.title) paras = [s.title.trim() + (paras.length ? " " + paras[0] : ""), ...paras.slice(1)];
  else if (s.firstLine && !TERMINAL.test(s.firstLine) && paras.length && paras[0].startsWith(s.firstLine) && paras[0].length > s.firstLine.length) {
    const [t, rest] = fixMarks(s.firstLine, paras[0].slice(s.firstLine.length));
    s.title = t; setBody(rest, paras.slice(1)); return s;
  }
  if (!paras.length) return s;
  const first = paras[0], re = new RegExp(SENT_END.source, "g");
  let cut = null, m;
  while ((m = re.exec(first))) {
    const head = first.slice(0, m.index + m[1].length);
    if ((head.match(/„/g) || []).length <= (head.match(/”/g) || []).length) { cut = m; break; }   // nu tăia într-un citat
  }
  const [title, rest] = fixMarks(cut ? first.slice(0, cut.index + cut[1].length) : first,
                                 cut ? first.slice(cut.index + cut[0].length) : "");
  s.title = title; setBody(rest, paras.slice(1));
  return s;
}

function parseDeck(text, firstSentence = true) {
  const slides = [];
  for (const [block, numbered] of blocks(text)) {
    let lines = block.trim().split("\n").map(l => l.replace(/\s+$/, ""));
    if (!lines.some(l => l.trim())) continue;
    const s = { title: "", body: [], firstLine: "" };
    let para = [];
    if (numbered && !lines[0].trimStart().startsWith("#")) {
      let first = lines[0].trim(); const rest = lines.slice(1);
      if (!first || LABEL_RE.test(first)) {          // „1 (hook)” sau doar numărul
        while (rest.length && !rest[0].trim()) rest.shift();
        if (rest.length > 1 && rest[0].trim().split(/\s+/).length <= 15) s.title = cleanTitle(rest.shift());
        first = null;
      }
      if (first === null) { /* titlul e deja ales */ }
      else if (rest.some(l => l.trim()) && first.split(/\s+/).length <= 10 && !/[.!?”]$/.test(first)) {
        s.title = cleanTitle(first);
      } else {
        const [t, b] = splitTitle(first); s.title = t; if (b) para.push(b);
      }
      lines = rest;
    }
    for (const l of lines) {
      const st = l.trim();
      if (st.startsWith("#") && !s.title) s.title = st.replace(/^#+/, "").trim();
      else if (!st) { if (para.length) { s.body.push(para.join(" ")); para = []; } }
      else { if (!para.length && !s.body.length && !s.firstLine) s.firstLine = st; para.push(st); }
    }
    if (para.length) s.body.push(para.join(" "));
    slides.push(s);
  }
  if (firstSentence) slides.forEach(firstSentenceTitle);
  // „Fără dramă.” de la final îl pune aplicația singură – nu-l dubla
  const last = slides[slides.length - 1];
  if (last && last.body.length) {
    const b = last.body[last.body.length - 1], c = b.replace(END_RE, "").trim();
    if (c !== b.trim()) { if (c) last.body[last.body.length - 1] = c; else last.body.pop(); }
  }
  return slides;
}

/* cuvinte = liste de [bucată, colorat]; ** comută culoarea */
function tokens(text) {
  const out = []; let hl = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const runs = [];
    raw.split("**").forEach((p, i) => { if (i) hl = !hl; if (p) runs.push([p, hl]); });
    if (runs.length) out.push(runs);
  }
  return out;
}

/* ---------- desen ---------- */
function font(ctx, kind, size) { ctx.font = `${size}px ${FAM[kind]}`; }
function wlen(ctx, word) { return word.reduce((a, [t]) => a + ctx.measureText(t).width, 0); }

function wrap(ctx, toks, maxW) {
  const space = ctx.measureText(" ").width;
  const lines = []; let cur = [], curW = 0;
  for (const w of toks) {
    const ww = wlen(ctx, w);
    if (cur.length && curW + space + ww > maxW) { lines.push(cur); cur = []; curW = 0; }
    curW = cur.length ? curW + space + ww : ww;
    cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

function layoutBlock(ctx, slide, ts, bs, maxW) {
  const items = []; let y = 0;
  if (slide.title) {
    font(ctx, "bold", ts);
    for (const line of wrap(ctx, tokens(slide.title), maxW)) { items.push({ y, line, kind: "bold", size: ts }); y += Math.floor(ts * 1.12); }
    y += Math.floor(ts * 0.38);
    items.push({ rule: true, y }); y += Math.floor(ts * 0.55);
  }
  font(ctx, "regular", bs);
  slide.body.forEach((p, i) => {
    if (i) y += Math.floor(bs * 0.45);
    for (const line of wrap(ctx, tokens(p), maxW)) { items.push({ y, line, kind: "regular", size: bs }); y += Math.floor(bs * 1.18); }
  });
  return [items, y];
}

const DEFAULT_TITLE_PCT = 100;   // mărimea titlului, % din cea aprobată (92–106 px)
const DEFAULT_BODY_PCT = 115;    // mărimea textului, % din cea aprobată (70–81 px) – implicit puțin mai mare

function fitSizes(ctx, slide, titlePct = DEFAULT_TITLE_PCT, bodyPct = DEFAULT_BODY_PCT) {
  const maxW = W - LAYOUT.marginLeft - LAYOUT.marginRight;
  const avail = LAYOUT.textBottom - LAYOUT.textTop;
  const words = tokens(slide.title).length + slide.body.reduce((a, p) => a + tokens(p).length, 0);
  const t = words >= 45 ? 0 : (words <= 15 ? 1 : (45 - words) / 30);
  let ts = Math.floor((92 + 14 * t) * titlePct / 100), bs = Math.floor((70 + 11 * t) * bodyPct / 100);
  for (;;) {
    const [items, h] = layoutBlock(ctx, slide, ts, bs, maxW);
    if (h <= avail || bs <= 40) return items;
    ts = Math.max(48, ts - 3); bs -= 2;
  }
}

function ascent(ctx) {
  const m = ctx.measureText("Hg");
  return m.fontBoundingBoxAscent || parseFloat(ctx.font) * 1.007;
}

const DEFAULT_SHEET_PCT = 82, MIN_SHEET_PCT = 80, SHEET_TOP = 150;

/* Strânge foaia pe verticală, ca marginea arsă de jos să urce în zona vizibilă din TikTok. */
function compressBackground(bg, pct = DEFAULT_SHEET_PCT) {
  pct = Math.max(MIN_SHEET_PCT, Math.min(100, Math.round(pct)));
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.drawImage(bg, 0, 0, W, H);
  if (pct >= 100) return c;
  const nh = Math.round((H - SHEET_TOP) * pct / 100);
  const sw = bg.naturalWidth || bg.width, sh = bg.naturalHeight || bg.height, k = sh / H;
  // sub foaie: întâi culoarea medie a benzii de sus (acoperă complet foaia veche),
  // apoi banda întunecată de sus, oglindită și repetată, puțin estompată
  const d = x.getImageData(0, 0, W, SHEET_TOP).data; let r = 0, gg = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4;
  x.fillStyle = `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`;
  x.fillRect(0, SHEET_TOP + nh - 40, W, H - SHEET_TOP - nh + 40);
  x.save(); x.filter = "blur(6px)";
  for (let y = SHEET_TOP + nh - 40, flip = true; y < H; y += SHEET_TOP, flip = !flip) {
    x.save();
    if (flip) { x.translate(0, y + SHEET_TOP); x.scale(1, -1); x.drawImage(bg, 0, 0, sw, SHEET_TOP * k, 0, 0, W, SHEET_TOP); }
    else x.drawImage(bg, 0, 0, sw, SHEET_TOP * k, 0, y, W, SHEET_TOP);
    x.restore();
  }
  x.restore();
  // foaia strânsă, cu îmbinare lină pe ultimii 40 px
  const p = document.createElement("canvas"); p.width = W; p.height = nh;
  const px = p.getContext("2d");
  px.drawImage(bg, 0, SHEET_TOP * k, sw, (H - SHEET_TOP) * k, 0, 0, W, nh);
  px.globalCompositeOperation = "destination-in";
  const g = px.createLinearGradient(0, nh - 40, 0, nh); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
  px.fillStyle = g; px.fillRect(0, 0, W, nh);   // un singur dreptunghi (destination-in șterge tot ce e în afara lui)
  x.drawImage(p, 0, SHEET_TOP);
  return c;
}

function renderSlide(canvas, slide, idx, total, bg, titlePct = DEFAULT_TITLE_PCT, bodyPct = DEFAULT_BODY_PCT) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  ctx.drawImage(bg, 0, 0, W, H);
  const L = LAYOUT.marginLeft, R = W - LAYOUT.marginRight;

  font(ctx, "italic", 60); ctx.fillStyle = COLORS.header; ctx.textAlign = "left";
  ctx.fillText(HEADER_TEXT, L, LAYOUT.headerY);
  font(ctx, "italic", 52); ctx.textAlign = "right";
  ctx.fillText(`${idx}/${total}`, R, LAYOUT.headerY);
  ctx.textAlign = "left";
  ctx.strokeStyle = COLORS.line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(L, LAYOUT.headerLineY); ctx.lineTo(R, LAYOUT.headerLineY); ctx.stroke();

  const top = LAYOUT.textTop;
  for (const it of fitSizes(ctx, slide, titlePct, bodyPct)) {
    if (it.rule) {
      ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(L, top + it.y); ctx.lineTo(L + 150, top + it.y); ctx.stroke();
      continue;
    }
    font(ctx, it.kind, it.size);
    const base = it.kind === "bold" ? COLORS.title : COLORS.body;
    const yb = top + it.y + ascent(ctx), sp = ctx.measureText(" ").width;
    let x = L;
    for (const word of it.line) {
      for (const [t, hl] of word) { ctx.fillStyle = hl ? COLORS.accent : base; ctx.fillText(t, x, yb); x += ctx.measureText(t).width; }
      x += sp;
    }
  }

  font(ctx, "italic", 72); ctx.fillStyle = COLORS.accent;
  ctx.fillText(idx === total ? FOOTER_LAST : FOOTER_NEXT, L, LAYOUT.footerY);
}
