"""Zbiera licencje Pythona i zainstalowanych bibliotek do licencje/biblioteki."""
import shutil
import sys
import sysconfig
from importlib.metadata import distributions
from pathlib import Path

cel = Path(__file__).resolve().parent.parent / "licencje" / "biblioteki"
cel.mkdir(parents=True, exist_ok=True)
POMIN = {"pip", "setuptools", "wheel"}
for d in distributions():
    nazwa = d.metadata["Name"]
    if not nazwa or nazwa.lower() in POMIN:
        continue
    for plik in d.files or []:
        if ".dist-info" in str(plik) and any(s in plik.name.lower() for s in ("licen", "copying", "notice")):
            zrodlo = Path(d.locate_file(plik))
            if zrodlo.is_file():
                shutil.copyfile(zrodlo, cel / f"{nazwa}-{plik.name}")
for p in (Path(sys.base_prefix) / "LICENSE.txt", Path(sysconfig.get_path("stdlib")) / "LICENSE.txt"):
    if p.is_file():
        shutil.copyfile(p, cel / "Python-LICENSE.txt")
print(len(list(cel.iterdir())), "plików licencji")
