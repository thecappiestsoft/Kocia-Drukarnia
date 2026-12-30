"""Lokalny serwer interfejsu. Słucha tylko na tym komputerze (127.0.0.1)."""
from __future__ import annotations

import asyncio
import base64
import hmac
import io
import json
import os
import secrets
import sys
import tempfile
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from timiniprint.devices import PrinterCatalog
from timiniprint.printing.connected import connect_printer
from timiniprint.printing.document_renderer import DocumentRenderer, RenderDocument
from timiniprint.printing.errors import PrinterNotReadyError
from timiniprint.printing.settings import ImageMode, PrintSettings
from timiniprint.transport.bluetooth import BleakBluetoothConnector, BluetoothDiscovery

from . import windows
from .angielski import EN
from .obraz import PUNKTY_MM, SZER, BladPliku, Zrodlo, uloz

WEB = Path(__file__).with_name("web")
DEMO = os.environ.get("KOCIA_DEMO") == "1"
DANE = Path(os.environ.get("KOCIA_DANE") or Path.home() / "KociaDrukarnia-dane")
WYDRUK = DANE / "z-windows" / "wydruk.pdf"
MAX_PLIK = 80 * 1024 * 1024
TYPY = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2"}
POWODY = {
    "paper_out": "Skończył się papier. Włóż nową rolkę i spróbuj jeszcze raz.",
    "cover_open": "Klapka jest otwarta. Zamknij ją i spróbuj jeszcze raz.",
    "overheated": "Drukarka jest za gorąca. Daj jej kilka minut odpocząć.",
    "low_battery": "Bateria jest słaba. Podłącz ładowanie.",
    "busy": "Drukarka jest zajęta. Poczekaj chwilę.",
}


class DemoDrukarka:
    """Udawana drukarka do sprawdzania interfejsu bez sprzętu."""

    def __init__(self, urzadzenie):
        self.u = urzadzenie
        self.wyslane = []

    def printer_device(self):
        return self.u

    def print_capabilities(self):
        return None

    async def print_file(self, sciezka, *, settings):
        from timiniprint.printing.builder import PrintJobBuilder

        self.wyslane.append(PrintJobBuilder(self.u, settings=settings).build_from_file(sciezka))
        await asyncio.sleep(1.2)

    async def feed(self):
        await asyncio.sleep(0.2)

    retract = disconnect = feed


class Aplikacja:
    def __init__(self) -> None:
        self.katalog = PrinterCatalog.load()
        self.wzor = self.katalog.detect_device("PD01")
        self.loop = asyncio.new_event_loop()
        threading.Thread(target=self.loop.run_forever, daemon=True).start()
        self.szukacz = BluetoothDiscovery(self.katalog)
        self.lacznik = BleakBluetoothConnector()
        self.drukarka = None
        self.znalezione: dict[str, object] = {}
        self.zajete = threading.Lock()
        self.czynnosc = ""
        self.zrodla: dict[str, Zrodlo] = {}
        self.poczekalnia: list[dict] = []
        self.zamek = threading.Lock()
        self.pdf_zamek = threading.Lock()  # pdfium nie działa wielowątkowo
        DANE.mkdir(parents=True, exist_ok=True)
        WYDRUK.parent.mkdir(exist_ok=True)
        self.plik_ustawien = DANE / "ustawienia.json"

    def czekaj(self, coro, limit: float):
        zadanie = asyncio.run_coroutine_threadsafe(coro, self.loop)
        try:
            return zadanie.result(limit)
        except TimeoutError:
            zadanie.cancel()
            raise BladPliku("Drukarka nie odpowiada. Wyłącz ją, włącz i połącz ponownie.") from None

    def zajmij(self, co: str):
        app = self

        class Zajecie:
            def __enter__(self):
                if not app.zajete.acquire(blocking=False):
                    raise BladPliku("Chwilka, kończę poprzednie zadanie.")
                app.czynnosc = co

            def __exit__(self, *_):
                app.czynnosc = ""
                app.zajete.release()

        return Zajecie()

    # --- drukarka ---
    def szukaj(self):
        with self.zajmij("szukam"):
            if DEMO:
                time.sleep(0.6)
                self.znalezione = {"DE:MO": self.wzor}
                return [{"adres": "DE:MO", "nazwa": "PD01"}]
            # PD01 rozmawia przez Bluetooth LE, klasycznego skanu nie trzeba
            brak = "Bluetooth w komputerze nie działa. Sprawdź, czy jest włączony w ustawieniach komputera."
            try:
                wynik = self.czekaj(self.szukacz.scan_report(include_classic=False), 40)
            except BladPliku:
                raise BladPliku("Szukanie trwało za długo. Wyłącz i włącz Bluetooth, potem spróbuj jeszcze raz.") from None
            except Exception as exc:
                traceback.print_exc()
                if isinstance(exc.__cause__ or exc, ImportError) or "import" in str(exc).lower() or "No module" in str(exc):
                    raise BladPliku("Programowi brakuje pliku do obsługi Bluetooth. Pobierz paczkę jeszcze raz albo wyślij plik dziennik.txt.") from exc
                raise BladPliku(brak) from exc
            if wynik.failures and not wynik.raw_endpoints:
                raise BladPliku(brak)
            self.znalezione = {}
            for u in wynik.devices:
                self.znalezione[u.transport_target.display_address] = u
            return [{"adres": a, "nazwa": u.display_name} for a, u in self.znalezione.items()]

    def polacz(self, adres):
        u = self.znalezione.get(adres)
        if u is None:
            raise BladPliku("Nie widzę już tej drukarki. Poszukaj jeszcze raz.")
        with self.zajmij("lacze"):
            if DEMO:
                self.drukarka = DemoDrukarka(u)
                return {"nazwa": "PD01"}
            try:
                self.drukarka = self.czekaj(connect_printer(u, self.lacznik), 45)
            except BladPliku:
                raise
            except Exception as exc:
                traceback.print_exc()
                raise BladPliku("Nie udało się połączyć. Zamknij Fun Print w telefonie i program TiMini Print, potem spróbuj jeszcze raz.") from exc
            return {"nazwa": u.display_name}

    def rozlacz(self):
        with self.zajmij("rozlaczam"):
            d, self.drukarka = self.drukarka, None
            if d:
                try:
                    self.czekaj(d.disconnect(), 8)
                except Exception:
                    traceback.print_exc()

    def _wykonaj(self, co, robota, limit):
        if self.drukarka is None:
            raise BladPliku("Najpierw połącz drukarkę.")
        with self.zajmij(co):
            try:
                self.czekaj(robota(self.drukarka), limit)
            except PrinterNotReadyError as exc:
                raise BladPliku(next((POWODY[p.value] for p in exc.reasons if p.value in POWODY), "Drukarka zgłasza problem. Sprawdź papier i klapkę.")) from exc
            except BladPliku:
                self.drukarka = None
                raise
            except Exception as exc:
                traceback.print_exc()
                stara, self.drukarka = self.drukarka, None
                try:
                    self.czekaj(stara.disconnect(), 5)
                except Exception:
                    pass
                raise BladPliku("Połączenie z drukarką się urwało. Połącz ją ponownie. Część mogła się już wydrukować.") from exc

    def papier(self, kierunek):
        self._wykonaj("papier", lambda d: d.feed() if kierunek == "wysun" else d.retract(), 15)

    # --- dokumenty ---
    def dodaj(self, dane: bytes, nazwa: str) -> dict:
        with self.pdf_zamek:
            z = Zrodlo(dane, nazwa)
        ident = secrets.token_hex(8)
        with self.zamek:
            while len(self.zrodla) >= 12:
                self.zrodla.pop(next(iter(self.zrodla)))
            self.zrodla[ident] = z
        return {"id": ident, "nazwa": nazwa, "rodzaj": z.rodzaj, "stron": z.stron, "tekst": z.tekst}

    def _przygotuj(self, zad: dict):
        o = zad.get("opcje") or {}
        if zad.get("obraz"):
            z = Zrodlo(base64.b64decode(zad["obraz"].split(",", 1)[-1]), "notatka")
        else:
            z = self.zrodla.get(zad.get("id"))
            if z is None:
                raise BladPliku("Dodaj ten plik jeszcze raz.")
        with self.pdf_zamek:
            pasek = uloz(z, o)
        ust = PrintSettings(
            image_mode=ImageMode(o.get("kropki", "atkinson")),
            blackening=min(5, max(1, int(o.get("ciemnosc", 3)))),
            text_mode=False,
            trim_side_margins=False,
            trim_top_bottom_margins=False,
        )
        return pasek, ust

    def _plik(self, pasek):
        uchwyt, nazwa = tempfile.mkstemp(suffix=".png", prefix="kocia-")
        with os.fdopen(uchwyt, "wb") as f:
            pasek.save(f, "PNG", compress_level=1)
        return nazwa

    def podglad(self, zad):
        pasek, ust = self._przygotuj(zad)
        d = self.drukarka.printer_device() if self.drukarka else self.wzor
        plik = self._plik(pasek)
        try:
            r = DocumentRenderer()
            plan = r.plan_document(RenderDocument(plik), d, ust)
            s = r.preview_page(plan, plan.pages[0], d, ust)
        finally:
            os.unlink(plik)
        return {"png": "data:image/png;base64," + base64.b64encode(s.png).decode(), "w": s.width, "h": s.height, "cm": round(s.height / PUNKTY_MM / 10, 1)}

    def drukuj(self, zad):
        kopie = min(10, max(1, int(zad.get("kopie", 1))))
        pasek, ust = self._przygotuj(zad)
        plik = self._plik(pasek)

        async def robota(d):
            for _ in range(kopie):
                await d.print_file(plik, settings=ust)

        try:
            self._wykonaj("drukuje", robota, 90 + kopie * pasek.height / 15)
        finally:
            os.unlink(plik)

    # --- wydruki z Windows ---
    def pilnuj(self):
        while True:
            time.sleep(0.7)
            try:
                if not WYDRUK.is_file():
                    continue
                r = WYDRUK.stat().st_size
                time.sleep(0.4)
                if r < 100 or WYDRUK.stat().st_size != r:
                    continue
                with open(WYDRUK, "rb") as f:
                    f.seek(max(0, r - 2048))
                    if b"%%EOF" not in f.read():
                        continue
                cel = WYDRUK.with_name(f"odebrany-{secrets.token_hex(4)}.pdf")
                os.replace(WYDRUK, cel)  # nie uda się, dopóki Windows jeszcze pisze
                try:
                    self.poczekalnia.append(self.dodaj(cel.read_bytes(), "Wydruk z Windows"))
                finally:
                    cel.unlink()
            except OSError:
                continue
            except BladPliku:
                traceback.print_exc()

    def ustawienia(self):
        try:
            u = json.loads(self.plik_ustawien.read_text("utf-8"))
            return u if isinstance(u, dict) else {}
        except (OSError, ValueError):
            return {}

    def zapisz_ustawienia(self, u):
        tymcz = self.plik_ustawien.with_suffix(f".{secrets.token_hex(3)}.tmp")
        tymcz.write_text(json.dumps(u, ensure_ascii=False, indent=1), "utf-8")
        os.replace(tymcz, self.plik_ustawien)

    def stan(self):
        nowe, self.poczekalnia = self.poczekalnia, []
        return {
            "polaczona": self.drukarka is not None,
            "czynnosc": self.czynnosc,
            "nowe": nowe,
            "windows": windows.WINDOWS,
            "systemowa": (windows.port_drukarki() or "").lower() == str(WYDRUK).lower(),
        }


def zbuduj_serwer(app: Aplikacja):
    klucz = secrets.token_urlsafe(24)
    ostatnio = {"t": time.monotonic(), "pa": None}

    class H(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def _odp(self, kod, dane: bytes, typ="application/json; charset=utf-8"):
            self.send_response(kod)
            self.send_header("Content-Type", typ)
            self.send_header("Content-Length", str(len(dane)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
            self.end_headers()
            self.wfile.write(dane)

        def _json(self, d, kod=200):
            self._odp(kod, json.dumps(d, ensure_ascii=False).encode())

        def _blad(self, szablon, kod, **dane):
            if self.headers.get("X-Jezyk") == "en":
                szablon = EN.get(szablon, szablon)
            self._json({"blad": szablon.format(**dane)}, kod)

        def _swoj(self):
            return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

        def do_GET(self):
            if not self._swoj():
                return self._odp(403, b"{}")
            sciezka = urlparse(self.path).path
            plik = (WEB / ("index.html" if sciezka == "/" else sciezka.lstrip("/"))).resolve()
            if not plik.is_relative_to(WEB.resolve()) or not plik.is_file():
                return self._odp(404, b"{}")
            self._odp(200, plik.read_bytes(), TYPY.get(plik.suffix, "application/octet-stream"))

        def do_POST(self):
            u = urlparse(self.path)
            q = parse_qs(u.query)
            podany = self.headers.get("X-Klucz") or q.get("k", [""])[0]
            if not self._swoj() or not hmac.compare_digest(podany.encode(), klucz.encode()):
                return self._blad("Otwórz program jeszcze raz.", 403)
            dl = int(self.headers.get("Content-Length") or 0)
            if dl > MAX_PLIK:
                self.close_connection = True
                return self._blad("Ten plik jest za duży (najwyżej 80 MB).", 413)
            tresc = self.rfile.read(dl)
            ostatnio["t"] = time.monotonic()
            if u.path == "/api/pa":
                ostatnio["pa"] = time.monotonic()
                return self._json({})
            if u.path == "/api/stan":
                ostatnio["pa"] = None
            try:
                if u.path == "/api/plik":
                    return self._json(app.dodaj(tresc, unquote(q.get("nazwa", ["plik"])[0])[:120]))
                d = json.loads(tresc or b"{}")
                akcje = {
                    "/api/zyje": lambda: {},
                    "/api/stan": lambda: app.stan(),
                    "/api/szukaj": lambda: {"drukarki": app.szukaj()},
                    "/api/polacz": lambda: app.polacz(d.get("adres")),
                    "/api/rozlacz": lambda: app.rozlacz(),
                    "/api/podglad": lambda: app.podglad(d),
                    "/api/drukuj": lambda: app.drukuj(d),
                    "/api/papier": lambda: app.papier(d.get("kierunek")),
                    "/api/ustawienia": lambda: app.ustawienia(),
                    "/api/zapisz": lambda: app.zapisz_ustawienia(d),
                    "/api/skrot": lambda: windows.skrot_na_pulpicie(),
                    "/api/systemowa": lambda: windows.zmien_drukarke(WYDRUK, bool(d.get("usun"))),
                }
                if u.path not in akcje:
                    return self._json({"blad": "?"}, 404)
                self._json(akcje[u.path]() or {})
            except BladPliku as exc:
                self._blad(exc.szablon, 400, **exc.dane)
            except (ConnectionError, BrokenPipeError):
                pass
            except Exception:
                traceback.print_exc()
                self._blad("Coś poszło nie tak. Szczegóły są w pliku dziennik.txt.", 500)

    serwer = ThreadingHTTPServer(("127.0.0.1", 0), H)
    serwer.daemon_threads = True

    def straznik():
        while True:
            time.sleep(1)
            t = time.monotonic()
            zamkniete = ostatnio["pa"] and t - ostatnio["pa"] > 6
            if (zamkniete or t - ostatnio["t"] > 600) and not app.zajete.locked():
                serwer.shutdown()
                return

    threading.Thread(target=straznik, daemon=True).start()
    return serwer, f"http://127.0.0.1:{serwer.server_port}/#{klucz}"


def dzialajacy(plik: Path) -> str | None:
    """Adres już uruchomionego programu, żeby nie startować drugiego."""
    import urllib.request

    try:
        url = plik.read_text("utf-8")
        baza, klucz = url.split("/#")
        if not baza.startswith("http://127.0.0.1:"):
            return None
        zap = urllib.request.Request(baza + "/api/zyje", b"{}", {"X-Klucz": klucz})
        bez_proxy = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with bez_proxy.open(zap, timeout=2):
            return url
    except (OSError, ValueError):
        return None


def sprawdz() -> None:
    """Próba po zbudowaniu paczki: czy są biblioteki Bluetooth dla tego systemu i dane drukarek."""
    import importlib

    system = {"win32": "winrt", "darwin": "corebluetooth"}.get(sys.platform, "bluezdbus")
    for modul in ("scanner", "client"):
        importlib.import_module(f"bleak.backends.{system}.{modul}")
    assert PrinterCatalog.load().detect_device("PD01") is not None


def main() -> None:
    DANE.mkdir(parents=True, exist_ok=True)
    adres = DANE / "dziala.txt"
    if stary := dzialajacy(adres):
        if DEMO:
            print("juz dziala", stary, flush=True)
        else:
            windows.otworz_okno(stary)
        return
    app = Aplikacja()
    threading.Thread(target=app.pilnuj, daemon=True).start()
    serwer, url = zbuduj_serwer(app)
    adres.write_text(url, "utf-8")
    if DEMO:
        print(url, flush=True)
    else:
        windows.otworz_okno(url)
    serwer.serve_forever()
    serwer.server_close()
    adres.unlink(missing_ok=True)
    if app.drukarka:
        try:
            app.rozlacz()
        except Exception:
            traceback.print_exc()

