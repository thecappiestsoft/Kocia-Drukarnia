"""Uruchamia gotową paczkę z udawaną drukarką i sprawdza, czy naprawdę działa.

Użycie: python narzedzia/proba.py PROGRAM [ARGUMENTY...]
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

polecenie = sys.argv[1:]
KROPKA = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg=="
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    srodowisko = dict(os.environ, KOCIA_DANE=tmp)
    kod = subprocess.run([*polecenie, "--sprawdz"], env=srodowisko, timeout=120).returncode
    if kod:
        dziennik = Path(tmp, "dziennik.txt")
        print(dziennik.read_text("utf-8") if dziennik.exists() else "brak dziennika")
        sys.exit("Brakuje bibliotek w paczce")
    p = subprocess.Popen(polecenie, env=dict(srodowisko, KOCIA_DEMO="1"))
    try:
        adres = Path(tmp, "dziala.txt")
        for _ in range(240):
            if adres.exists() and "/#" in adres.read_text("utf-8"):
                break
            if p.poll() is not None:
                sys.exit("Program zamknął się od razu")
            time.sleep(0.25)
        else:
            sys.exit("Program nie wystartował w minutę")
        baza, klucz = adres.read_text("utf-8").split("/#")
        siec = urllib.request.build_opener(urllib.request.ProxyHandler({}))

        def api(co, **dane):
            z = urllib.request.Request(f"{baza}/api/{co}", json.dumps(dane).encode(), {"X-Klucz": klucz})
            with siec.open(z, timeout=60) as r:
                return json.load(r)

        for plik in ("", "app.js", "styl.css", "fonts/nunito-latin.woff2"):
            assert siec.open(f"{baza}/{plik}", timeout=30).status == 200
        api("szukaj")
        api("polacz", adres="DE:MO")
        zadanie = {"obraz": "data:image/png;base64," + KROPKA, "opcje": {"przytnij": False}}
        assert base64.b64decode(api("podglad", **zadanie)["png"].split(",")[1])[:4] == b"\x89PNG"
        api("drukuj", **zadanie)
        assert api("stan")["polaczona"]
        print("Paczka działa")
    finally:
        p.kill()
        p.wait()
