/**
 * Karta pracy do druku: blok „There is / are" z końca Unitu 3. Trzy strony A4 —
 * słowniczek z przyimkami i regułą, ćwiczenia, ćwiczenia z dialogiem — i odpowiedzi
 * do góry nogami na końcu. Rysunki i zdania z tych samych danych co w aplikacji.
 *
 *   node scripts/print-unit3-there.mjs     → public/angielski/unit3-there.pdf
 *
 * Node 22+ czyta pliki .ts bez kompilacji (moduły z danymi nie mają importów).
 * CHROMIUM_PATH wskazuje przeglądarkę, jeśli Playwright jej sam nie znajdzie.
 */

import { chromium } from "@playwright/test";
import { ART, sceneBody } from "../src/angielski/art.ts";
import { CARDS } from "../src/angielski/words.ts";
import { DIALOGS, GAPS, NAME, ORDER_QS, PREPS, STUFF } from "../src/angielski/there-data.ts";

const OUT = new URL("../public/angielski/unit3-there.pdf", import.meta.url).pathname;

const pic = (key, size) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${ART[key] ?? ""}</svg>`;
const scene = (prep, thing, a, b = "", w = 150) =>
  `<svg viewBox="0 0 160 104" width="${w}" height="${(w * 104) / 160}">${sceneBody(prep, thing, a, b)}</svg>`;
const card = (en) => CARDS.find((c) => c.en === en);
const name = (k) => NAME[k] ?? k;
const sec = (id) => CARDS.filter((c) => c.section === id);

const vocab = (id) =>
  sec(id)
    .map((c) => `<div class="w">${pic(c.art.draw, 50)}<b>${c.en}</b><span>${c.pl.split(",")[0]}</span><i>${c.pr}</i></div>`)
    .join("");

const prepGrid = PREPS.map(({ prep, pl }) => {
  const c = card(prep);
  return `<div class="p">${pic(c.art.draw, 62)}<b>${prep}</b><span>= ${pl}</span></div>`;
}).join("");

/* ---- ćwiczenie 1: sceny ---- */
const SCENES = [
  ["in", "🐭", "bedroom", "", "mouse"],
  ["on", "🐱", "table", "", "cat"],
  ["under", "⚽", "desk", "", "ball"],
  ["behind", "🧸", "wardrobe", "", "teddy bear"],
  ["in front of", "📕", "sofa", "", "book"],
  ["next to", "🎒", "armchair", "", "bag"],
  ["between", "🐱", "bed", "wardrobe", "cat"],
];
const sceneSentence = ([prep, , a, b, thing]) =>
  `The ${thing} is ______________ the ${name(a)}${b ? ` and the ${name(b)}` : ""}.`;
const scenes = SCENES.map(
  (s, i) => `<div class="sc"><span class="n">${i + 1}</span>${scene(s[0], s[1], s[2], s[3], 142)}<p>${sceneSentence(s)}</p></div>`,
).join("");

/* ---- ćwiczenie 2: luki ---- */
const GAP_IDX = [0, 1, 6, 8, 11, 12, 15, 19, 20, 21, 23, 25];
const gaps = GAP_IDX.map((i) => GAPS[i]);
const gapLines = gaps
  .map(([s, opts], i) => `<li>${s.replace("___", "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>")} <em>(${opts.split(",").join(" / ")})</em></li>`)
  .join("");

/* ---- ćwiczenie 3: układanie pytań ---- */
const ORDER_IDX = [0, 4, 6, 10];
const orderQs = ORDER_IDX.map((i) => ORDER_QS[i]);
const scramble = (q) => q.slice(0, -1).split(" ").reverse().join(" · ");
const orderLines = orderQs.map((q) => `<li><span class="bank">${scramble(q)}</span><div class="line"></div></li>`).join("");

/* ---- ćwiczenie 4: pokój ---- */
const ROOM = [
  ["chair", 2],
  ["lamp", 1],
  ["plant", 3],
  ["sofa", 1],
];
const stuff = (en) => STUFF.find((s) => s.en === en);
const room = ROOM.map(
  ([en, n]) => `<span class="it">${Array.from({ length: n }, () => pic(stuff(en).art, 46)).join("")}</span>`,
).join("");
const ROOM_QS = [
  ["Is there a sofa in the room?", "Yes, there is."],
  ["Are there any beds in the room?", "No, there aren't."],
  ["Are there two chairs in the room?", "Yes, there are."],
  ["Is there a fridge in the room?", "No, there isn't."],
];

/* ---- ćwiczenie 5: dialog ---- */
const DLG = DIALOGS.find((d) => d.id === "bathroom");
const DLG_ORDER = [3, 1, 4, 2, 5]; // kolejność wymieszana na kartce (numery linijek 1…5)
const dlgLines = DLG_ORDER.map((i) => `<li><span class="box"></span>${DLG.lines[i].text}</li>`).join("");
const dlgKey = DLG_ORDER.map((i, k) => `${DLG.lines[i].text.split(" ").slice(0, 2).join(" ")}… = ${i + 1}`);

const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Unit 3 — There is / are</title>
<style>
@page { size: A4; margin: 11mm; }
* { box-sizing: border-box; }
body { margin: 0; font: 10.5pt/1.35 "Nunito", "DejaVu Sans", Arial, sans-serif; color: #23384d; }
.page { height: 274mm; position: relative; page-break-after: always; overflow: hidden; }
.page:last-child { page-break-after: auto; }
h1 { margin: 0 0 2mm; font-size: 19pt; color: #0e7f9e; }
h1 small { font-size: 10.5pt; color: #6b8193; font-weight: 600; }
h2 { margin: 3mm 0 1.5mm; font-size: 12.5pt; color: #0e7f9e; }
.name { position: absolute; top: 0; right: 0; font-size: 10pt; color: #6b8193; }
.grid { display: grid; gap: 2.5mm; }
.g5 { grid-template-columns: repeat(5, 1fr); }
.g7 { grid-template-columns: repeat(4, 1fr); }
.w, .p { display: flex; flex-direction: column; align-items: center; text-align: center; border: 1px dashed #9cc7d8; border-radius: 3mm; padding: 1.5mm; }
.w b, .p b { color: #0e7f9e; font-size: 12pt; }
.w span, .p span { font-size: 9.5pt; }
.w i { font-size: 8pt; color: #6b8193; }
.rule { border: 2px solid #1aa3c8; border-radius: 4mm; padding: 2.5mm 4mm; margin-top: 3mm; font-size: 10pt; }
.rule table { width: 100%; border-collapse: collapse; margin: 1mm 0; }
.rule td { padding: 1mm 1.5mm; border-bottom: 1px dotted #9cc7d8; }
.rule b { color: #e65100; }
.ex { margin-bottom: 4mm; break-inside: avoid; }
.ex h3 { margin: 0 0 2mm; font-size: 12pt; }
.ex h3 span.no { display: inline-block; width: 6.5mm; height: 6.5mm; line-height: 6.5mm; text-align: center; border-radius: 50%; background: #1aa3c8; color: #fff; margin-right: 2mm; font-size: 10pt; }
.sc { position: relative; border: 1px solid #c9d6de; border-radius: 3mm; padding: 1mm; text-align: center; }
.sc p { margin: 0; font-size: 9pt; }
.sc .n { position: absolute; left: 2mm; top: 1mm; font-weight: 800; color: #0e7f9e; }
.bank { display: block; border: 1.5px dashed #23384d; border-radius: 3mm; padding: 1.5mm 3mm; text-align: center; margin-bottom: 1.5mm; }
ol.gaps { margin: 0; padding-left: 6mm; columns: 2; column-gap: 8mm; }
ol.gaps li { margin-bottom: 2.4mm; break-inside: avoid; }
ol.gaps em { color: #6b8193; font-size: 9pt; }
ol.ord, ol.dlg, ol.qs { margin: 0; padding-left: 6mm; }
ol.ord li { margin-bottom: 3mm; }
.line { border-bottom: 1.5px solid #23384d; height: 7mm; }
.room { display: flex; flex-wrap: wrap; justify-content: center; gap: 4mm; align-items: flex-end; border: 2px solid #1aa3c8; border-radius: 4mm; padding: 3mm; background: linear-gradient(180deg, #fff8e1 0 75%, #e0c9a0 75% 100%); margin-bottom: 3mm; }
.it { display: flex; }
.it svg + svg { margin-left: -9px; }
ol.qs li { margin-bottom: 2.5mm; }
ol.qs li::after { content: ""; display: inline-block; width: 40mm; border-bottom: 1.5px solid #23384d; margin-left: 3mm; }
ol.dlg { list-style: none; padding: 0; }
ol.dlg li { margin-bottom: 2.5mm; display: flex; gap: 3mm; align-items: center; }
.box { display: inline-block; width: 7mm; height: 7mm; border: 1.5px solid #23384d; border-radius: 1.5mm; flex: none; }
.first { background: #e3f2fd; border-radius: 3mm; padding: 1.5mm 3mm; margin-bottom: 2.5mm; }
.key { position: absolute; bottom: 0; left: 0; right: 0; transform: rotate(180deg); font-size: 7pt; color: #6b8193; border-top: 1px dotted #9cc7d8; padding-top: 1.5mm; }
</style></head><body>

<div class="page">
  <h1>There is / There are 🏡 <small>Unit 3 · słowniczek i przyimki</small></h1>
  <h2>🛋️ Wyposażenie</h2><div class="grid g5">${vocab("wyposazenie")}</div>
  <h2>🏡 Miejsca w domu</h2><div class="grid g5">${vocab("miejsca")}</div>
  <h2>📍 Przyimki miejsca</h2><div class="grid g7">${prepGrid}</div>
  <div class="rule">
    <b>There is / There are</b>
    <table>
      <tr><td>1 rzecz</td><td>There <b>is</b> a lamp.</td><td>There <b>isn't</b> a lamp.</td></tr>
      <tr><td>wiele rzeczy</td><td>There <b>are</b> two lamps.</td><td>There <b>aren't</b> any lamps.</td></tr>
      <tr><td>pytanie</td><td><b>Is</b> there a lamp?</td><td><b>Are</b> there any lamps?</td></tr>
      <tr><td>odpowiedź</td><td>Yes, there <b>is</b>. / No, there <b>isn't</b>.</td><td>Yes, there <b>are</b>. / No, there <b>aren't</b>.</td></tr>
    </table>
    <b>a / an</b> — przy jednej rzeczy (<i>an</i> przed samogłoską: an armchair). <b>any</b> — w pytaniach i przeczeniach z wieloma rzeczami.
  </div>
</div>

<div class="page">
  <span class="name">Imię: ____________________</span>
  <h1>There is / are ✏️ <small>Unit 3 · ćwiczenia 1–2</small></h1>

  <div class="ex"><h3><span class="no">1</span>Gdzie jest rzecz? Wpisz przyimek.</h3>
    <div class="bank">${PREPS.map((p) => p.prep).join(" · ")}</div>
    <div class="grid g7">${scenes}</div>
  </div>

  <div class="ex"><h3><span class="no">2</span>Uzupełnij zdania. Wybierz słowo z nawiasu.</h3>
    <ol class="gaps">${gapLines}</ol>
  </div>

  <div class="key"><b>Odpowiedzi:</b>
    1. ${SCENES.map((s) => s[0]).join(", ")} ·
    2. ${gaps.map((g) => g[2]).join(", ")}
  </div>
</div>

<div class="page">
  <span class="name">Imię: ____________________</span>
  <h1>There is / are ✏️ <small>Unit 3 · ćwiczenia 3–5</small></h1>

  <div class="ex"><h3><span class="no">3</span>Ułóż pytania z podanych słów (słowa są w odwrotnej kolejności).</h3>
    <ol class="ord">${orderLines}</ol>
  </div>

  <div class="ex"><h3><span class="no">4</span>Popatrz na pokój i napisz krótkie odpowiedzi.</h3>
    <div class="room">${room}</div>
    <ol class="qs">${ROOM_QS.map(([q]) => `<li>${q}</li>`).join("")}</ol>
  </div>

  <div class="ex"><h3><span class="no">5</span>Ułóż dialog w odpowiedniej kolejności. Wpisz numery 2–6.</h3>
    <div class="first"><b>1</b> &nbsp;${DLG.lines[0].text}</div>
    <ol class="dlg">${dlgLines}</ol>
  </div>

  <div class="key"><b>Odpowiedzi:</b>
    3. ${orderQs.join(" ")} ·
    4. ${ROOM_QS.map(([, a]) => a).join(" ")} ·
    5. ${dlgKey.join("; ")}
  </div>
</div>
</body></html>`;

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "networkidle" });
await page.pdf({ path: OUT, format: "A4", preferCSSPageSize: true, printBackground: true });
if (process.env.PREVIEW) {
  const { writeFileSync } = await import("node:fs");
  writeFileSync(process.env.PREVIEW + "/there.html", html);
}
await browser.close();
console.log("zapisano", OUT);
