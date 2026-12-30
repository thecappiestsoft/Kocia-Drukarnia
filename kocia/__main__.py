"""Start programu. Gdy coś się nie uda, pokazuje okno zamiast zniknąć bez śladu."""
from __future__ import annotations

import os
import sys
import traceback
from pathlib import Path


def start() -> None:
    dane = Path(os.environ.get("KOCIA_DANE") or Path.home() / "KociaDrukarnia-dane")
    dziennik = dane / "dziennik.txt"
    try:
        dane.mkdir(parents=True, exist_ok=True)
        if os.environ.get("KOCIA_DEMO") != "1":
            sys.stdout = sys.stderr = open(dziennik, "a", encoding="utf-8", buffering=1)
        from kocia.program import main, sprawdz

        if "--sprawdz" in sys.argv:
            sprawdz()
        else:
            main()
    except Exception:
        traceback.print_exc()
        if "--sprawdz" not in sys.argv and sys.platform == "win32":
            import ctypes

            ctypes.windll.user32.MessageBoxW(None, f"Program nie mógł się uruchomić. Szczegóły są w pliku:\nThe app could not start. Details are in:\n\n{dziennik}", "Kocia Drukarnia", 0x10)
        sys.exit(1)


if __name__ == "__main__":
    start()
