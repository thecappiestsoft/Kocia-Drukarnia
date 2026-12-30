# PyInstaller: paczki na macOS i Linux. Uruchamiaj z głównego folderu:
#   python -m PyInstaller --noconfirm narzedzia/paczka.spec
import os
import sys

from PyInstaller.utils.hooks import collect_all, collect_submodules

GLOWNY = os.path.dirname(SPECPATH)
sys.path.insert(0, GLOWNY)
datas = [(os.path.join(GLOWNY, a), b) for a, b in [
    ("kocia/web", "kocia/web"), ("kocia/ikona.ico", "kocia"), ("timiniprint/data", "timiniprint/data"),
    ("licencje", "licencje"), ("LICENSE", "."), ("NOTICE", "."),
]]
binaries, hiddenimports = [], collect_submodules("timiniprint")
for pakiet in ["bleak", "pypdfium2", "pypdfium2_raw"] + (["dbus_fast"] if sys.platform.startswith("linux") else []):
    d, b, h = collect_all(pakiet)
    datas += d
    binaries += b
    hiddenimports += h
if sys.platform == "darwin":
    hiddenimports += ["objc", "Foundation", "CoreBluetooth", "libdispatch"]

a = Analysis([os.path.join(GLOWNY, "uruchom.py")], pathex=[GLOWNY], datas=datas, binaries=binaries, hiddenimports=hiddenimports, excludes=["tkinter"])
exe = EXE(PYZ(a.pure), a.scripts, exclude_binaries=True, name="Kocia-Drukarnia", console=False, icon=os.path.join(GLOWNY, "kocia/ikona.ico"))
folder = COLLECT(exe, a.binaries, a.datas, name="Kocia-Drukarnia")
if sys.platform == "darwin":
    BUNDLE(
        folder,
        name="Kocia Drukarnia.app",
        icon=os.path.join(GLOWNY, "kocia/ikona.ico"),
        bundle_identifier="pl.cappysoft.kociadrukarnia",
        version=os.environ.get("WERSJA", "0.0.0"),
        info_plist={
            "NSBluetoothAlwaysUsageDescription": "Kocia Drukarnia używa Bluetooth, żeby połączyć się z drukarką. / Bluetooth is used to connect to your printer.",
            "LSUIElement": True,
        },
    )
