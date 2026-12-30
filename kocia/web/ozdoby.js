"use strict";
// Własne, proste kształty rysowane czarno na białym, żeby dobrze wyszły na papierze termicznym.
const KAPI = new Path2D("M-1.12 .1C-1.17 -.55 -.62 -.66 -.1 -.6L.24 -.66L.27 -.86Q.38 -1 .49 -.84L.53 -.77L1 -.74Q1.24 -.72 1.24 -.46L1.23 -.08Q1.2 .16 .96 .17L.64 .2Q.54 .38 .42 .46L.42 .78L.16 .78L.12 .56L-.6 .56L-.64 .78L-.9 .78L-.9 .5Q-1.1 .4 -1.12 .1Z");
function kapibara(x, px, py, r, mandarynka) {
  x.save(); x.translate(px, py); x.scale(r, r); x.fillStyle = "#000"; x.fill(KAPI);
  const kolo = (a, b, q, k) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  kolo(.64, -.5, .075, "#fff");
  if (mandarynka) {
    x.strokeStyle = "#fff"; x.lineWidth = .035; x.lineCap = "round";
    x.beginPath(); x.moveTo(1.08, -.56); x.lineTo(1.13, -.47); x.moveTo(1.18, -.16); x.quadraticCurveTo(1, -.05, .84, -.14); x.stroke();
    kolo(.66, -.97, .25, "#000"); kolo(.66, -.97, .2, "#fff");
    x.fillStyle = "#000"; x.beginPath(); x.ellipse(.76, -1.2, .13, .06, -.5, 0, 7); x.fill();
  }
  x.restore();
}
const KSZTALTY = {
  kapibary(x, r) { kapibara(x, -r * .06, 0, r * 1.08); },
  serca(x, r) { x.beginPath(); x.moveTo(0, r * .95); x.bezierCurveTo(-r * 1.6, -r * .1, -r * .8, -r * 1.25, 0, -r * .4); x.bezierCurveTo(r * .8, -r * 1.25, r * 1.6, -r * .1, 0, r * .95); x.fill(); },
  gwiazdki(x, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r * 1.08; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); },
  lapki(x, r) {
    x.beginPath(); x.ellipse(0, r * .4, r * .58, r * .48, 0, 0, 7); x.fill();
    for (const [a, b] of [[-.78, -.08], [-.3, -.62], [.3, -.62], [.78, -.08]]) { x.beginPath(); x.ellipse(a * r, b * r, r * .22, r * .3, a * .5, 0, 7); x.fill(); }
  },
  sniezynki(x, r) {
    x.lineWidth = Math.max(2, r * .2); x.lineCap = "round"; x.beginPath();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); x.moveTo(0, 0); x.lineTo(c * r, s * r);
      for (const k of [-.6, .6]) { x.moveTo(c * r * .55, s * r * .55); x.lineTo(c * r * .55 + Math.cos(a + k) * r * .42, s * r * .55 + Math.sin(a + k) * r * .42); } }
    x.stroke(); x.lineCap = "butt";
  },
  kwiatki(x, r) { for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4 - Math.PI / 2; x.beginPath(); x.arc(Math.cos(a) * r * .6, Math.sin(a) * r * .6, r * .38, 0, 7); x.fill(); } x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, r * .27, 0, 7); x.fill(); x.fillStyle = "#000"; },
};
function stempel(x, rodzaj, px, py, r) { x.save(); x.translate(px, py); KSZTALTY[rodzaj](x, r); x.restore(); }

// Znacznik wpisany w osobnym wierszu notatki -> linia
const LINIE = {"---": "kreski", "===": "podwojna", "~~~": "fala", "^^^": "zabki", "<3<3<3": "serca", "***": "gwiazdki", ">o<": "lapki", "*.*.*": "sniezynki", "@@@": "kwiatki", "kapi kapi": "kapibary", "KAPIBARA": "duza"};
const NAZWY_LINII = {kreski: "Kreski", podwojna: "Podwójna", fala: "Fala", zabki: "Ząbki", serca: "Serca", gwiazdki: "Gwiazdki", lapki: "Łapki", sniezynki: "Śnieg", kwiatki: "Kwiatki", kapibary: "Kapibary", duza: "Naklejka"};
const wysokoscLinii = (rodzaj, roz) => rodzaj === "duza" ? 190 : Math.max(34, roz);
function linia(x, rodzaj, a, b, y, roz) {
  x.save(); x.lineWidth = 3; x.beginPath();
  const dl = b - a;
  if (rodzaj === "kreski") { x.setLineDash([9, 7]); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); }
  else if (rodzaj === "podwojna") { x.moveTo(a, y - 4); x.lineTo(b, y - 4); x.moveTo(a, y + 4); x.lineTo(b, y + 4); x.stroke(); }
  else if (rodzaj === "fala") { const n = Math.round(dl / 26); for (let i = 0; i <= dl; i += 2) x.lineTo(a + i, y + Math.sin(i / dl * n * 2 * Math.PI) * 6); x.stroke(); }
  else if (rodzaj === "zabki") { const n = Math.round(dl / 12), k = dl / n; for (let i = 0; i <= n; i++) x.lineTo(a + i * k, y + (i % 2 ? -6 : 6)); x.stroke(); }
  else if (rodzaj === "duza") kapibara(x, (a + b) / 2, y + 14, Math.min(82, dl / 2.4), true);
  else { const r = Math.min(13, Math.max(9, roz * .34)), n = Math.max(2, Math.floor(dl / (r * 3.2))); for (let i = 0; i < n; i++) stempel(x, rodzaj, a + r + i * (dl - 2 * r) / (n - 1), y, r); }
  x.restore();
}

// boki: ile miejsca zabiera ramka z każdej strony, gora: dodatek nad treścią
const RAMKI = {
  brak: ["Brak", 2, 4], zwykla: ["Zwykła", 20, 20], podwojna: ["Podwójna", 26, 26], przerywana: ["Kupon", 22, 22], bilet: ["Bilet", 30, 24], kot: ["Kotek", 24, 58],
  serca: ["Serca", 40, 42], gwiazdki: ["Gwiazdki", 40, 42], lapki: ["Łapki", 40, 42], sniezynki: ["Śnieg", 40, 42], kwiatki: ["Kwiatki", 40, 42], kapibary: ["Kapibary", 42, 42],
};
function ramka(x, rodzaj, w, h) {
  if (rodzaj === "brak") return;
  x.save(); x.lineWidth = 4; x.beginPath();
  if (rodzaj === "zwykla") { x.roundRect(4, 4, w - 8, h - 8, 16); x.stroke(); }
  else if (rodzaj === "podwojna") { x.roundRect(3, 3, w - 6, h - 6, 14); x.stroke(); x.lineWidth = 2; x.beginPath(); x.roundRect(11, 11, w - 22, h - 22, 8); x.stroke(); }
  else if (rodzaj === "przerywana") { x.lineWidth = 3; x.setLineDash([12, 8]); x.rect(4, 4, w - 8, h - 8); x.stroke(); }
  else if (rodzaj === "bilet") {
    const r = 14, a = 3, b = w - 3, s = h / 2;
    x.moveTo(a, a); x.lineTo(b, a); x.lineTo(b, s - r); x.arc(b, s, r, -Math.PI / 2, Math.PI / 2, true); x.lineTo(b, h - a); x.lineTo(a, h - a); x.lineTo(a, s + r); x.arc(a, s, r, Math.PI / 2, -Math.PI / 2, true); x.closePath(); x.stroke();
  } else if (rodzaj === "kot") {
    const g = 38, r = Math.min(34, (h - g) / 2 - 2);
    x.lineJoin = "round"; x.moveTo(4, 4); x.lineTo(w * .28, g); x.lineTo(w * .72, g); x.lineTo(w - 4, 4); x.lineTo(w - 4, h - 4 - r); x.arcTo(w - 4, h - 4, w - 4 - r, h - 4, r); x.lineTo(4 + r, h - 4); x.arcTo(4, h - 4, 4, h - 4 - r, r); x.closePath(); x.stroke();
  } else {
    const r = 12, o = r + 3, poziom = Math.max(2, Math.round((w - 2 * o) / 36)), pion = Math.max(1, Math.round((h - 2 * o) / 36));
    for (let i = 0; i <= poziom; i++) for (const y of [o, h - o]) stempel(x, rodzaj, o + i * (w - 2 * o) / poziom, y, r);
    for (let i = 1; i < pion; i++) for (const p of [o, w - o]) stempel(x, rodzaj, p, o + i * (h - 2 * o) / pion, r);
  }
  x.restore();
}
function miniatura(rysuj, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = "#000"; rysuj(x); return c;
}
// [zwykła grubość, grubość nagłówka, wysokość wiersza]
const PISMA = {
  "Nunito": ["Zwykłe", 600, 800, 1.3], "Baloo 2": ["Okrągłe", 600, 800, 1.35], "Patrick Hand": ["Odręczne", 400, 400, 1.3], "Pacifico": ["Ozdobne", 400, 400, 1.7],
  "Bangers": ["Komiksowe", 400, 400, 1.25], "Playfair Display": ["Eleganckie", 700, 900, 1.35], "Courier Prime": ["Maszyna do pisania", 700, 700, 1.2], "Pixelify Sans": ["Pikselowe", 600, 700, 1.3],
};
