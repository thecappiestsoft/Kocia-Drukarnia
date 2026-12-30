"use strict";
const $ = id => document.getElementById(id);
const klucz = location.hash.slice(1);
const SZER = 384;
const WBUDOWANE = {
  Tekst:   {kropki: "threshold", ciemnosc: 4, jasnosc: -20, kontrast: 0},
  Zdjęcie: {kropki: "atkinson", ciemnosc: 3, jasnosc: 10, kontrast: 10},
  Grafika: {kropki: "floyd_steinberg", ciemnosc: 3, jasnosc: 0, kontrast: 20},
};
const JAKOSC = {
  szkic:     {c: -1, o: 0,   opis: "Jaśniejszy wydruk, oszczędza baterię."},
  normalna:  {c: 0,  o: 0.6, opis: "Dobra na co dzień."},
  najlepsza: {c: 1,  o: 1.8, opis: "Ciemniej i z wyostrzeniem. Gęstość kropek jest zawsze ta sama, bo zależy od drukarki."},
};
const POLA = ["kropki", "ciemnosc", "jasnosc", "kontrast"];

const DOMYSLNE = {motyw: "system", kot: "zolty", margines: 5, autoPolacz: false, pytajDlugi: true, pamietajNotatke: true};
const NOTATKA = ["wyrownanie", "rozmiar"];
let ust = {profile: {}, jakosc: "normalna", odRazu: false, tekst: "", pismo: "Nunito", ramka: "brak", kapibara: false, podpis: false, podpisTekst: "", ...DOMYSLNE};
let profil = "Tekst", tryb = "notatka", plik = null;
let polaczona = false, zajete = false, gotowy = null, numer = 0, systemowa = false, windows = false;

async function api(co, dane = {}, surowe) {
  let r;
  try {
    r = await fetch("/api/" + co, {method: "POST", headers: {"X-Klucz": klucz, "X-Jezyk": jezyk}, body: surowe ?? JSON.stringify(dane)});
  } catch { throw new Error(t("Program został zamknięty. Uruchom go jeszcze raz.")); }
  const w = await r.json();
  if (!r.ok) throw new Error(w.blad || t("Coś poszło nie tak."));
  return w;
}
let dymekCzas;
// Błąd zostaje do zamknięcia, zwykła wiadomość znika sama. Osobne pole czyta je na głos.
function powiedz(tresc, blad = false) {
  $("dymek-tekst").textContent = tresc; $("dymek").hidden = false;
  const glos = $(blad ? "glos-blad" : "glos"); glos.textContent = "";
  setTimeout(() => glos.textContent = tresc, 60); setTimeout(() => glos.textContent = "", 3000);
  clearTimeout(dymekCzas); if (!blad) dymekCzas = setTimeout(() => $("dymek").hidden = true, Math.max(8000, tresc.length * 120));
}
function zamknijDymek() { const byl = $("dymek").contains(document.activeElement); $("dymek").hidden = true; if (byl) $("drukuj").focus(); }
$("dymek-x").onclick = zamknijDymek;
let zapisCzas = 0, wczytane = false;
const doZapisu = () => ust.pamietajNotatke ? ust : {...ust, tekst: ""};
function zapisz() { clearTimeout(zapisCzas); zapisCzas = setTimeout(() => api("zapisz", doZapisu()).catch(() => {}), 500); }

// ---------- notatka -> obrazek ----------
function rysujNotatke() {
  const tekst = $("tekst").value.replace(/\s+$/, "");
  if (!tekst.trim()) return null;
  const roz = +$("rozmiar").value, pismo = ust.pismo;
  const [, zwykla, gruba, interlinia] = PISMA[pismo] || ["", 400, 700, 1.3], [, brzeg, gora] = RAMKI[ust.ramka];
  const srodek = $("wyrownanie").value === "center";
  const c = document.createElement("canvas"), x = c.getContext("2d");
  const linie = []; let y = gora;
  for (let w of tekst.split("\n")) {
    const l = w.trim(), wzor = /^-{3,}$/.test(l) ? "kreski" : Object.hasOwn(LINIE, l) && LINIE[l];
    if (wzor) { const o = wysokoscLinii(wzor, roz); linie.push({wzor, y: y + o / 2}); y += o; continue; }
    let r = roz, waga = zwykla, wciecie = 0, znak = "", pasek = false, naklejka = false, m;
    if (m = w.match(/^# (.*)/)) { w = m[1]; r = Math.round(roz * 1.45); waga = gruba; }
    else if (m = w.match(/^! ?(.+)/)) { w = m[1]; waga = gruba; pasek = true; wciecie = 10; }
    else if (m = w.match(/^\[( |x|X)?\] ?(.*)/)) { w = m[2]; znak = (m[1] || " ").trim() ? "x" : "o"; if (/^# ./.test(w)) { w = w.slice(2); r = Math.round(roz * 1.45); waga = gruba; } wciecie = r * 1.25; }
    else if (m = w.match(/^- (.*)/)) { w = m[1]; znak = "-"; wciecie = r * .8; }
    else if (/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s)+$/u.test(l)) { r = Math.min(150, roz * 3); naklejka = true; }
    const f = `${waga} ${r}px "${pismo}", "Segoe UI Emoji", "Segoe UI", sans-serif`, max = SZER - 2 * brzeg - wciecie * (pasek ? 2 : 1), wys = Math.round(r * (naklejka ? 1.2 : interlinia));
    x.font = f;
    const wiersze = []; let biez = "";
    for (let slowo of w.split(" ")) {
      const proba = biez ? biez + " " + slowo : slowo;
      if (x.measureText(proba).width <= max) { biez = proba; continue; }
      if (biez) wiersze.push(biez);
      biez = "";
      for (const z of slowo) { if (biez && x.measureText(biez + z).width > max) { wiersze.push(biez); biez = z; } else biez += z; }
    }
    wiersze.push(biez);
    if (pasek) { linie.push({tlo: wiersze.length * wys + 8, y: y + 2}); y += 6; }
    wiersze.forEach((t, i) => { linie.push({t, f, r, wys, wciecie, pasek, naklejka, znak: i ? "" : znak, y}); y += wys; });
    if (pasek) y += 8;
  }
  const podpis = ust.podpis && {y: y + 8, t: String(ust.podpisTekst || "")};
  if (podpis) y += 60;
  y += Math.min(gora, 42);
  c.width = SZER; c.height = Math.min(16000, Math.ceil(y));
  x.fillStyle = "#fff"; x.fillRect(0, 0, SZER, c.height);
  x.fillStyle = x.strokeStyle = "#000"; x.textBaseline = "middle";
  for (const l of linie) {
    if (l.wzor) { linia(x, l.wzor, brzeg, SZER - brzeg, l.y, roz); continue; }
    if (l.tlo) { x.beginPath(); x.roundRect(brzeg, l.y, SZER - 2 * brzeg, l.tlo, 8); x.fill(); continue; }
    x.font = l.f; const s = l.y + l.wys / 2;
    const px = l.naklejka || srodek && (!l.wciecie || l.pasek) ? (SZER - x.measureText(l.t).width) / 2 : brzeg + l.wciecie;
    if (l.znak === "-") { x.beginPath(); x.arc(brzeg + l.r * .3, s, l.r * .13, 0, 7); x.fill(); }
    else if (l.znak) {
      const b = Math.round(l.r * .72), g = Math.round(s - b / 2); x.lineWidth = 3; x.strokeRect(brzeg + 2, g, b, b);
      if (l.znak === "x") { x.beginPath(); x.moveTo(brzeg + 2 + b * .2, g + b * .5); x.lineTo(brzeg + 2 + b * .42, g + b * .75); x.lineTo(brzeg + 2 + b * .82, g + b * .22); x.stroke(); }
    }
    x.fillStyle = l.pasek ? "#fff" : "#000"; x.fillText(l.t, px, s); x.fillStyle = "#000";
  }
  if (podpis) {
    x.font = `${zwykla} 28px "${pismo}", "Segoe UI Emoji", "Segoe UI", sans-serif`;
    const max = SZER - 2 * brzeg - 66, w = Math.min(max, x.measureText(podpis.t).width), a = SZER - brzeg - w - (w ? 64 : 56);
    kapibara(x, a + 27, podpis.y + 26, 23); if (w) x.fillText(podpis.t, a + 62, podpis.y + 26, max);
  }
  ramka(x, ust.ramka, SZER, c.height);
  return c.toDataURL("image/png");
}

function zadanie() {
  const j = JAKOSC[ust.jakosc], o = {
    kropki: $("kropki").value, jasnosc: +$("jasnosc").value, kontrast: +$("kontrast").value,
    ciemnosc: Math.min(5, Math.max(1, +$("ciemnosc").value + j.c)), ostrosc: j.o, margines: ust.margines,
  };
  if (tryb === "notatka") {
    const obraz = rysujNotatke();
    return obraz && {obraz, opcje: {...o, przytnij: false}};
  }
  return plik && {id: plik.id, opcje: {...o, przytnij: $("przytnij").checked, obrot: $("obrot").checked, szerokosc: +$("szerokosc").value, strony: $("strony").value}};
}

// ---------- podgląd ----------
let czas;
function odswiez() { gotowy = null; przyciski(); clearTimeout(czas); czas = setTimeout(podglad, 180); }
async function podglad() {
  const n = ++numer, z = zadanie();
  const pokaz = (src, tekst) => { $("podglad").hidden = !src; $("pusto").hidden = !!src; if (src) $("podglad").src = src; else { $("podglad").removeAttribute("src"); $("pusto").textContent = tekst; } };
  if (!z) { pokaz(null, t(tryb === "plik" ? "Dodaj plik. Tu zobaczysz dokładnie to, co się wydrukuje." : "Napisz notatkę. Tu zobaczysz dokładnie to, co się wydrukuje.")); return; }
  try {
    const w = await api("podglad", z);
    if (n !== numer) return;
    $("podglad").onload = podazaj; pokaz(w.png); gotowy = {z, cm: w.cm}; $("strony").removeAttribute("aria-invalid");
    $("podglad").alt = t(tryb === "plik" ? "Podgląd wydruku pliku {nazwa}, {cm} cm" : "Podgląd notatki, {cm} cm", {nazwa: plik?.nazwa, cm: String(w.cm).replace(".", jezyk === "pl" ? "," : ".")});
  } catch (e) { if (n === numer) { pokaz(null, e.message); if (tryb === "plik" && $("strony").value) $("strony").setAttribute("aria-invalid", "true"); } }
  if (n === numer) przyciski();
}
// aria-disabled zamiast disabled: przycisk nie gubi fokusu klawiatury i da się przeczytać, co robi
const wylacz = (id, tak) => $(id).setAttribute("aria-disabled", tak);
const wylaczony = id => $(id).getAttribute("aria-disabled") === "true";
function przyciski() {
  const cm = gotowy && (gotowy.cm * ileKopii()).toFixed(1).replace(".", jezyk === "pl" ? "," : ".");
  wylacz("drukuj", zajete || (polaczona && !gotowy));
  $("drukuj").textContent = !polaczona ? t("Połącz drukarkę") : gotowy ? t("Drukuj {cm} cm", {cm}) : t("Drukuj");
  for (const id of ["cofnij", "wysun"]) wylacz(id, !polaczona || zajete);
  wylacz("polacz", zajete);
  if (!polaczona && document.activeElement === $("polacz")) $("drukuj").focus();
  $("polacz").hidden = !polaczona;
  document.querySelectorAll(".kot").forEach(k => k.classList.toggle("polaczony", polaczona));
}
const ileKopii = () => Math.min(10, Math.max(1, Math.round(+$("kopie").value) || 1));
async function robota(opis, f, cicho = false) {
  if (zajete) return;
  zajete = true; $("stan").textContent = t(opis); przyciski();
  try { return await f(); }
  catch (e) { powiedz(e.message, cicho !== true); return null; }
  finally { zajete = false; await sprawdzStan(); }
}

// ---------- profile i jakość ----------
const wszystkie = () => ({...WBUDOWANE, ...ust.profile});
function rysujProfile() {
  const fokus = $("profile").contains(document.activeElement);
  $("profile").replaceChildren(...Object.keys(wszystkie()).map(n => {
    const b = document.createElement("button"); b.textContent = n in WBUDOWANE ? t(n) : n; b.setAttribute("aria-pressed", n === profil); b.onclick = () => wezProfil(n); return b;
  }));
  if (fokus) [...$("profile").children].find(b => b.getAttribute("aria-pressed") === "true")?.focus();
  $("usun-profil").hidden = !(profil in ust.profile);
  document.querySelectorAll("[data-j]").forEach(b => b.setAttribute("aria-pressed", b.dataset.j === ust.jakosc));
  $("jakosc-opis").textContent = t(JAKOSC[ust.jakosc].opis);
}
function wezProfil(n) {
  profil = n; const p = wszystkie()[n];
  POLA.forEach(k => $(k).value = p[k]);
  if (p.jakosc in JAKOSC) ust.jakosc = p.jakosc;
  liczby(); rysujProfile(); odswiez();
}
function liczby() {
  for (const k of ["ciemnosc", "jasnosc", "kontrast"]) $(k).nextElementSibling.textContent = $(k).value;
  $("o-szerokosc").textContent = $("szerokosc").value + "%"; $("szerokosc").setAttribute("aria-valuetext", $("szerokosc").value + "%");
  $("o-rozmiar").textContent = $("rozmiar").value;
}
POLA.forEach(k => $(k).addEventListener("input", () => { profil = ""; liczby(); rysujProfile(); odswiez(); }));
document.querySelectorAll("[data-j]").forEach(b => b.onclick = () => { ust.jakosc = b.dataset.j; rysujProfile(); zapisz(); odswiez(); });
$("nowy-profil").onsubmit = e => {
  e.preventDefault(); const n = $("nazwa-profilu").value.trim();
  if (!n) return;
  if (n in WBUDOWANE || Object.keys(WBUDOWANE).some(k => EN[k] === n) || n === "__proto__") return powiedz(t("Ta nazwa jest zajęta. Wybierz inną."), true);
  ust.profile[n] = {kropki: $("kropki").value, ciemnosc: +$("ciemnosc").value, jasnosc: +$("jasnosc").value, kontrast: +$("kontrast").value, jakosc: ust.jakosc};
  profil = n; $("nazwa-profilu").value = ""; rysujProfile(); zapisz();
};
$("usun-profil").onclick = () => { delete ust.profile[profil]; wezProfil("Tekst"); zapisz(); $("profile").firstChild.focus(); };

// ---------- zakładki, notatka, pliki ----------
// Zakładki według wzorca ARIA: strzałki, Home i End, jeden przystanek dla Tab
function wybierzZakladke(lista, b) {
  for (const x of lista.querySelectorAll("[role=tab]")) {
    const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $(x.getAttribute("aria-controls")).hidden = !on;
  }
}
document.querySelectorAll("[role=tablist]").forEach(lista => {
  lista.addEventListener("keydown", e => {
    const w = [...lista.querySelectorAll("[role=tab]:not([hidden])")], i = w.indexOf(document.activeElement);
    const n = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: w.length - 1}[e.key];
    if (i < 0 || n === undefined) return;
    e.preventDefault(); const b = w[(n + w.length) % w.length]; b.click(); b.focus();
  });
});
const ostatnie = {notatka: "n-pismo", plik: "n-uklad"};
$("paski").onclick = e => { const b = e.target.closest("[role=tab]"); if (b) { ostatnie[tryb] = b.id; wybierzZakladke($("paski"), b); } };
function pokazTryb(nowy) {
  tryb = nowy; wybierzZakladke(document.querySelector(".glowne"), $("z-" + nowy));
  document.querySelectorAll("[data-dla]").forEach(b => b.hidden = b.dataset.dla !== nowy);
  wybierzZakladke($("paski"), $(ostatnie[nowy]));
}
$("z-notatka").onclick = () => { pokazTryb("notatka"); wezProfil("Tekst"); };
$("z-plik").onclick = () => { pokazTryb("plik"); wezProfil(plik ? plik.profil : "Zdjęcie"); };
let pisze = false;
$("tekst").oninput = () => { ust.tekst = $("tekst").value; pisze = true; zapisz(); odswiez(); };
// Podgląd podąża za kursorem, żeby pisany wiersz był zawsze widoczny
function podazaj() {
  if (!pisze || tryb !== "notatka") return;
  pisze = false; const pole = $("tekst"), tor = $("tor"), wiersze = pole.value.split("\n").length;
  const ile = pole.value.slice(0, pole.selectionStart).split("\n").length;
  tor.scrollTop = ile === wiersze ? tor.scrollHeight : ile / wiersze * tor.scrollHeight - tor.clientHeight / 2;
}
for (const k of ["wyrownanie", "rozmiar", "strony", "szerokosc", "obrot", "przytnij"]) $(k).addEventListener("input", () => {
  liczby(); odswiez();
  if (NOTATKA.includes(k)) { ust[k] = $(k).value; zapisz(); }
});
$("kopie").oninput = przyciski;
document.querySelectorAll("[data-wstaw]").forEach(b => b.onclick = () => wstaw(b.dataset.wstaw));
// insertText zamiast podmiany wartości: Ctrl+Z cofa też wstawione ozdoby
function podmien(od, dokad, tekst) {
  const pole = $("tekst"); pole.focus(); pole.setSelectionRange(od, dokad);
  if (!document.execCommand(tekst ? "insertText" : "delete", false, tekst)) { pole.setRangeText(tekst, od, dokad, "end"); pole.oninput(); }
}
function wstaw(w) {
  const pole = $("tekst"), v = pole.value, p = pole.selectionStart, pocz = v.lastIndexOf("\n", p - 1) + 1;
  if (w in LINIE) { let k = v.indexOf("\n", p); if (k < 0) k = v.length; podmien(k, k, (k > pocz ? "\n" : "") + w + "\n"); }
  else {
    // nagłówek, zadanie i pasek zastępują się nawzajem, a drugie kliknięcie zdejmuje styl
    const stary = v.slice(pocz).match(/^(# |! |\[[ xX]?\] )?/)[0], nowy = stary === w ? "" : w, k = Math.max(pocz + nowy.length, p + nowy.length - stary.length);
    podmien(pocz, pocz + stary.length, nowy); pole.setSelectionRange(k, k);
  }
}
$("wyczysc").onclick = () => { if ($("tekst").value) { podmien(0, $("tekst").value.length, ""); powiedz(t("Notatka wyczyszczona. Ctrl+Z ją przywróci.")); } };

// ---------- ozdoby i pisma ----------
function kafelek(rysunek, nazwa, klik, wcisniety) {
  const b = document.createElement("button"); b.append(rysunek, t(nazwa)); b.onclick = klik;
  if (wcisniety !== undefined) b.setAttribute("aria-pressed", wcisniety);
  return b;
}
function rysujOzdoby() {
  $("ramki").replaceChildren(...Object.entries(RAMKI).map(([k, [nazwa]]) => {
    const c = miniatura(x => ramka(x, k, 200, 130), 200, 130); c.style.width = "60px";
    return kafelek(c, nazwa, () => { ust.ramka = k; [...$("ramki").children].forEach((b, i) => b.setAttribute("aria-pressed", Object.keys(RAMKI)[i] === k)); zapisz(); odswiez(); }, ust.ramka === k);
  }));
  $("linie").replaceChildren(...Object.entries(LINIE).map(([znak, k]) => {
    const c = k === "duza" ? miniatura(x => kapibara(x, 90, 25, 17, true), 180, 40) : miniatura(x => linia(x, k, 10, 170, 20, 34), 180, 40); c.style.width = "64px";
    return kafelek(c, NAZWY_LINII[k], () => wstaw(znak));
  }));
}
$("podpis").onchange = e => { ust.podpis = e.target.checked; zapisz(); odswiez(); };
$("podpis-tekst").oninput = e => { ust.podpisTekst = e.target.value; if (ust.podpisTekst) ust.podpis = $("podpis").checked = true; zapisz(); odswiez(); };
let zKomputera = [];
function rysujPisma() {
  const opcja = (w, n) => { const o = new Option(n, w); o.style.fontFamily = `"${w}"`; return o; };
  const wlasne = zKomputera.includes(ust.pismo) || ust.pismo in PISMA ? zKomputera : [ust.pismo, ...zKomputera];
  $("pismo").replaceChildren(...Object.entries(PISMA).map(([w, [n]]) => opcja(w, t(n))));
  if (wlasne.length) { const g = document.createElement("optgroup"); g.label = t("Z tego komputera"); g.append(...wlasne.map(w => opcja(w, w))); $("pismo").append(g); }
  if ("queryLocalFonts" in window && !zKomputera.length) $("pismo").append(new Option(t("Więcej z tego komputera…"), "+"));
  $("pismo").value = ust.pismo;
}
$("pismo").onchange = async e => {
  if (e.target.value === "+") {
    try { zKomputera = [...new Set((await queryLocalFonts()).map(f => f.family))].filter(n => !/["\\]/.test(n) && !(n in PISMA)).sort((a, b) => a.localeCompare(b)); } catch { zKomputera = []; }
    powiedz(t(zKomputera.length ? "Fonty dodane. Rozwiń listę jeszcze raz." : "Nie mam dostępu do fontów. Zezwól na niego w przeglądarce."));
  } else ust.pismo = e.target.value;
  rysujPisma(); zapisz(); odswiez();
};
function opiszPlik() {
  if (!plik) return;
  $("plik-nazwa").textContent = plik.nazwa === "Wydruk z Windows" ? t(plik.nazwa) : plik.nazwa;
  $("plik-opis").textContent = (plik.rodzaj === "pdf" ? t("PDF, stron: {n}.", {n: plik.stron}) + " " : "") + t("Kliknij albo upuść inny plik, żeby zmienić.");
}
function ustawPlik(p) {
  plik = {...p, profil: p.rodzaj === "obraz" ? "Zdjęcie" : p.tekst ? "Tekst" : "Grafika"};
  opiszPlik();
  $("strony").disabled = p.stron < 2; $("strony").value = ""; $("rada-tekst").hidden = !p.tekst;
  $("obrot").checked = false; $("szerokosc").value = 100;
  pokazTryb("plik"); wezProfil(plik.profil);
}
function doNotatki(tresc) { $("tekst").value = tresc; $("tekst").oninput(); pokazTryb("notatka"); wezProfil("Tekst"); }
async function wczytaj(f) {
  if (!f) return;
  try {
    if (/\.txt$/i.test(f.name)) {
      const b = await f.arrayBuffer(); let s;
      try { s = new TextDecoder("utf-8", {fatal: true}).decode(b); } catch { s = new TextDecoder("windows-1250").decode(b); }
      return doNotatki(s.replace(/\r\n/g, "\n"));
    }
    if (/\.(docx?|odt|pptx?|xlsx?)$/i.test(f.name)) throw new Error(t("Taki plik otwórz w jego programie i wydrukuj na drukarkę Drukus albo zapisz jako PDF."));
    if (f.size > 80 * 1024 * 1024) throw new Error(t("Ten plik jest za duży (najwyżej 80 MB)."));
    ustawPlik(await api("plik?nazwa=" + encodeURIComponent(f.name || t("Wklejony obrazek")), null, f));
  } catch (e) { powiedz(e.message, true); }
}
$("wybor").onchange = e => { wczytaj(e.target.files[0]); e.target.value = ""; };
$("przepisz").onclick = () => {
  if (ust.tekst.trim() && ust.tekst !== plik.tekst && !confirm(t("Zastąpić obecną notatkę tekstem z pliku?"))) return;
  doNotatki(plik.tekst);
};
addEventListener("dragover", e => { e.preventDefault(); $("zrzut").classList.add("nad"); });
addEventListener("dragleave", () => $("zrzut").classList.remove("nad"));
addEventListener("drop", e => { e.preventDefault(); $("zrzut").classList.remove("nad"); wczytaj(e.dataTransfer.files[0]); });
addEventListener("paste", e => { const f = [...e.clipboardData.files][0]; if (f) { e.preventDefault(); wczytaj(f); } });

// ---------- drukarka ----------
$("polacz").onclick = () => wylaczony("polacz") || robota("Rozłączam", async () => { await api("rozlacz"); polaczona = false; });
const polacz = cicho => robota("Szukam drukarki", async () => {
      const {drukarki} = await api("szukaj");
      if (!drukarki.length) throw new Error(t("Nie widzę drukarki. Włącz ją, postaw blisko i zamknij Fun Print w telefonie."));
      let d = drukarki.find(x => x.adres === ust.adres) || drukarki[0];
      if (drukarki.length > 1 && d.adres !== ust.adres && !confirm(t("Znalazłem kilka drukarek. Połączyć z {nazwa} ({adres})?", d))) throw new Error(t("Wyłącz pozostałe drukarki i spróbuj jeszcze raz."));
      $("stan").textContent = t("Łączę z {nazwa}", d);
      await api("polacz", {adres: d.adres}); ust.adres = d.adres; zapisz();
    }, cicho);
function drukuj() {
  if (!polaczona || wylaczony("drukuj")) return;
  const {z, cm} = gotowy, kopie = ileKopii();
  if (ust.pytajDlugi && cm * kopie > 50 && !confirm(t("Ten wydruk zużyje {cm} cm papieru. Drukować?", {cm: Math.round(cm * kopie)}))) return;
  $("tor").style.setProperty("--czas", Math.min(20, 1 + cm / 3) + "s"); $("tor").classList.add("drukuje"); $("tor").scrollTop = 1e6;
  robota("Drukuję", async () => { await api("drukuj", {...z, kopie}); powiedz(t("Wydruk wysłany do drukarki.")); }).finally(() => $("tor").classList.remove("drukuje"));
}
$("drukuj").onclick = () => wylaczony("drukuj") ? null : polaczona ? drukuj() : polacz();
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "Enter" || e.key.toLowerCase() === "p")) {
    e.preventDefault();
    if (document.querySelector("dialog[open]")) return;
    if (!polaczona) powiedz(t("Najpierw połącz drukarkę."), true); else if (!gotowy) powiedz(t("Nie ma jeszcze nic do wydrukowania.")); else drukuj();
  }
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) zamknijDymek();
});
$("wysun").onclick = () => wylaczony("wysun") || robota("Wysuwam papier", () => api("papier", {kierunek: "wysun"}));
$("cofnij").onclick = () => wylaczony("cofnij") || robota("Cofam papier", () => api("papier", {kierunek: "cofnij"}));

// ---------- Windows ----------
function rysujWindows(s) {
  systemowa = s.systemowa; windows = s.windows; $("w-skrot").hidden = !windows;
  $("win-dodaj").textContent = t(systemowa ? "Usuń drukarkę z Windows" : "Dodaj drukarkę do Windows");
  wylacz("win-dodaj", !s.windows);
  const opisWin = t(!s.windows ? "Ta część działa tylko w Windows."
    : systemowa ? "W oknie drukowania wybierz drukarkę Drukus. Wydruk pojawi się tutaj, więc zostaw ten program otwarty."
    : "Doda do Windows zwykłą drukarkę o nazwie Drukus. Windows poprosi o zgodę administratora.");
  if ($("win-opis").textContent !== opisWin) $("win-opis").textContent = opisWin;
}
async function drukarkaWindows(usun) {
  powiedz(t("Windows zapyta o zgodę. Potem wszystko zrobi się samo."));
  try { await api("systemowa", {usun}); powiedz(t(usun ? "Drukarka usunięta z Windows." : "Drukarka Drukus jest już w Windows.")); }
  catch (e) { powiedz(e.message, true); return false; }
  finally { if (!zajete) await sprawdzStan(); }
  return true;
}
$("win-dodaj").onclick = async () => { if (wylaczony("win-dodaj")) return; wylacz("win-dodaj", true); await drukarkaWindows(systemowa); };
$("skrot-dodaj").onclick = () => api("skrot").then(() => powiedz(t("Skrót jest na pulpicie.")), e => powiedz(e.message, true));

// ---------- pierwsze uruchomienie ----------
function pierwszyRaz() {
  $("s-drukarka-w").hidden = !windows || systemowa; $("s-skrot-w").hidden = !windows;
  $("okno-start").showModal(); $("s-start").focus();
}
$("okno-start").onclose = () => { ust.przywitane = true; zapisz(); $("tekst").focus(); };
$("s-pomin").onclick = () => $("okno-start").close();
$("s-start").onclick = async () => {
  const drukarka = !$("s-drukarka-w").hidden && $("s-drukarka").checked, skrot = !$("s-skrot-w").hidden && $("s-skrot").checked;
  zmien("autoPolacz", $("s-auto").checked); $("okno-start").close();
  if (skrot) await api("skrot").catch(e => powiedz(e.message, true));
  if (drukarka) await drukarkaWindows(false);
  await polacz();
};
$("od-razu").onchange = e => { ust.odRazu = e.target.checked; zapisz(); };

// ---------- ustawienia ----------
const IKONA_KAPI = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#8a5a30"><circle cx="6" cy="11" r="4"/><circle cx="26" cy="11" r="4"/></g><rect x="2" y="9" width="28" height="21" rx="9" fill="#a9723f"/><circle cx="16" cy="6" r="5" fill="#f5912b"/><rect x="9" y="18" width="14" height="12" rx="5" fill="#8a5a30"/><path d="M5 15h3v4H5zM24 15h3v4h-3zM12 21h2v2h-2zM18 21h2v2h-2z" fill="#33231a"/></svg>');
const ciemnySystem = matchMedia("(prefers-color-scheme: dark)");
function rysujUstawienia() {
  const d = document.documentElement.dataset;
  d.motyw = ust.motyw === "system" ? (ciemnySystem.matches ? "ciemny" : "jasny") : ust.motyw; d.kot = ust.kot;
  d.tryb = ust.kapibara ? "kapibara" : "kot"; $("tryb-kapi").setAttribute("aria-pressed", !!ust.kapibara);
  document.title = document.querySelector("h1").textContent = ust.kapibara ? "Kapibarowa Drukarnia" : "Kocia Drukarnia";
  const ikona = document.querySelector("link[rel=icon]"); ikona.dataset.kot ??= ikona.href;
  ikona.href = ust.kapibara ? IKONA_KAPI : ikona.dataset.kot;
  document.querySelectorAll("[data-u]").forEach(b => b.setAttribute("aria-pressed", ust[b.dataset.u] === b.dataset.w));
  $("u-margines").value = ust.margines; $("o-margines").textContent = ust.margines + " mm"; $("u-margines").setAttribute("aria-valuetext", ust.margines + " mm");
  $("u-auto").checked = ust.autoPolacz; $("u-dlugi").checked = ust.pytajDlugi; $("u-notatka").checked = ust.pamietajNotatke;
}
function zmien(k, w) { ust[k] = w; rysujUstawienia(); zapisz(); }
ciemnySystem.onchange = rysujUstawienia;
document.querySelectorAll("[data-u]").forEach(b => b.onclick = () => zmien(b.dataset.u, b.dataset.w));
$("tryb-kapi").onclick = () => zmien("kapibara", !ust.kapibara);
$("u-margines").oninput = e => { zmien("margines", +e.target.value); odswiez(); };
$("u-auto").onchange = e => zmien("autoPolacz", e.target.checked);
$("u-dlugi").onchange = e => zmien("pytajDlugi", e.target.checked);
$("u-notatka").onchange = e => zmien("pamietajNotatke", e.target.checked);
$("u-reset").onclick = () => { Object.assign(ust, DOMYSLNE); rysujUstawienia(); zapisz(); odswiez(); };
$("otworz-ust").onclick = () => $("okno-ust").showModal();
$("u-gotowe").onclick = () => $("okno-ust").close();

// ---------- język ----------
function ustawJezyk(j) {
  jezyk = j; document.documentElement.lang = j; stale.forEach(f => f());
  document.querySelectorAll("[data-jezyk]").forEach(b => b.setAttribute("aria-pressed", b.dataset.jezyk === j));
  $("dymek").hidden = true; liczby(); rysujProfile(); rysujOzdoby(); rysujPisma(); opiszPlik(); przyciski();
}
document.querySelectorAll("[data-jezyk]").forEach(b => b.onclick = () => { ust.jezyk = b.dataset.jezyk; ustawJezyk(ust.jezyk); zapisz(); odswiez(); if (!zajete) sprawdzStan(); });

let bezPolaczenia = 0;
async function sprawdzStan() {
  try {
    const s = await api("stan"); bezPolaczenia = 0;
    if (polaczona && !s.polaczona && !zajete) powiedz(t("Drukarka się rozłączyła."), true);
    polaczona = s.polaczona;
    const nowyStan = t(polaczona ? "Gotowa do pracy" : "Nie połączono");
    if (!zajete && $("stan").textContent !== nowyStan) $("stan").textContent = nowyStan;
    rysujWindows(s); przyciski();
    for (const p of s.nowe) {
      ustawPlik(p);
      if (ust.odRazu && polaczona && !zajete) { clearTimeout(czas); await podglad(); drukuj(); }
      else powiedz(t("Przyszedł wydruk z Windows. Sprawdź podgląd i kliknij Drukuj."));
    }
  } catch (e) { if (++bezPolaczenia === 3) powiedz(e.message, true); }
}
addEventListener("pagehide", () => {
  const k = "?k=" + encodeURIComponent(klucz);
  if (wczytane) navigator.sendBeacon("/api/zapisz" + k, JSON.stringify(doZapisu()));
  navigator.sendBeacon("/api/pa" + k);
});

(async () => {
  try { const u = await api("ustawienia"); ust = {...ust, ...u, profile: u.profile || {}}; wczytane = true; } catch (e) { powiedz(e.message, true); }
  if (!Object.hasOwn(RAMKI, ust.ramka)) ust.ramka = "brak";
  if (typeof ust.pismo !== "string" || /["\\]/.test(ust.pismo)) ust.pismo = "Nunito";
  if (!(ust.jakosc in JAKOSC)) ust.jakosc = "normalna";
  $("tekst").value = ust.tekst || ""; $("od-razu").checked = ust.odRazu; $("podpis").checked = ust.podpis; $("podpis-tekst").value = ust.podpisTekst || "";
  for (const k of NOTATKA) if (ust[k]) $(k).value = ust[k];
  rysujUstawienia();
  await Promise.all(Object.entries(PISMA).flatMap(([n, [, a, b]]) => [a, b].map(w => document.fonts.load(`${w} 20px "${n}"`, "aąćęłńóśźż"))));
  ustawJezyk(["pl", "en"].includes(ust.jezyk) ? ust.jezyk : /^pl/i.test(navigator.language) ? "pl" : "en");
  pokazTryb("notatka"); wezProfil("Tekst"); await sprawdzStan(); setInterval(() => { if (!zajete) sprawdzStan(); }, 1200);
  $("tekst").focus();
  if (!ust.przywitane) pierwszyRaz();
  else if (ust.autoPolacz && !polaczona) polacz(true);
})();
