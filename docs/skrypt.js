"use strict";
// Adres repozytorium wynika z adresu strony (nick.github.io/Kocia-Drukarnia).
// Przy własnej domenie wpisz go w <meta name="repozytorium" content="nick/Kocia-Drukarnia">.
const REPO = (() => {
  const wpisane = document.querySelector("meta[name=repozytorium]")?.content.trim();
  if (/^[\w.-]+\/[\w.-]+$/.test(wpisane || "")) return wpisane;
  const m = location.hostname.match(/^([\w-]+)\.github\.io$/i), folder = location.pathname.split("/")[1];
  return m && folder ? `${m[1]}/${folder}` : null;
})();
if (REPO) {
  const baza = "https://github.com/" + REPO;
  document.querySelectorAll("[data-plik]").forEach(a => a.href = `${baza}/releases/latest/download/${a.dataset.plik}`);
  document.querySelectorAll("[data-repo]").forEach(a => a.href = baza + a.dataset.repo);
}
// Główny przycisk dopasowany do systemu
const g = document.getElementById("glowny"), ua = navigator.userAgent;
if (/Android|iPhone|iPad/.test(ua)) { g.textContent = g.dataset.inne; g.href = "#pobierz"; }
else if (/Macintosh/.test(ua)) { g.textContent = g.dataset.mac; g.href = "#pobierz"; }
else if (/Linux|X11/.test(ua)) { g.textContent = g.dataset.linux; const l = document.querySelector("[data-plik$='Linux.tar.gz']"); g.href = l.href; }
// Capybara mode
const guzik = document.getElementById("kapi"), html = document.documentElement;
function tryb(k) {
  html.dataset.tryb = k ? "kapibara" : "kot"; guzik.setAttribute("aria-pressed", k);
  document.querySelector(".nazwa").textContent = k ? "Kapibarowa Drukarnia" : "Kocia Drukarnia";
}
let kapi = false;
try { kapi = localStorage.getItem("kapibara") === "1"; } catch {}
tryb(kapi);
guzik.hidden = false;
guzik.onclick = () => { kapi = !kapi; tryb(kapi); try { localStorage.setItem("kapibara", kapi ? "1" : "0"); } catch {} };
