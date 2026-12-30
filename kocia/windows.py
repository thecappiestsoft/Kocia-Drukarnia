"""Rzeczy potrzebne tylko w Windows: drukarka systemowa, skrót i okno programu."""
from __future__ import annotations

import os
import sys
from pathlib import Path

from .obraz import BladPliku

NAZWA = "Drukus"
WINDOWS = sys.platform == "win32"
IKONA = Path(__file__).with_name("ikona.ico")


def _powershell() -> str:
    return os.path.join(os.environ["SystemRoot"], r"System32\WindowsPowerShell\v1.0\powershell.exe")


def port_drukarki() -> str | None:
    """Drukarka Drukus to „Microsoft Print to PDF” piszący do stałego pliku."""
    if not WINDOWS:
        return None
    import winreg

    try:
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, rf"SYSTEM\CurrentControlSet\Control\Print\Printers\{NAZWA}") as k:
            return str(winreg.QueryValueEx(k, "Port")[0])
    except OSError:
        return None


def zmien_drukarke(plik: Path, usun: bool) -> None:
    """Dodaje lub usuwa drukarkę w tle. Windows sam pyta o zgodę administratora."""
    if not WINDOWS:
        raise BladPliku("To działa tylko w Windows.")
    import ctypes
    from ctypes import wintypes

    class Info(ctypes.Structure):
        _fields_ = [
            ("cbSize", wintypes.DWORD), ("fMask", wintypes.ULONG), ("hwnd", wintypes.HWND), ("lpVerb", wintypes.LPCWSTR),
            ("lpFile", wintypes.LPCWSTR), ("lpParameters", wintypes.LPCWSTR), ("lpDirectory", wintypes.LPCWSTR), ("nShow", ctypes.c_int),
            ("hInstApp", wintypes.HINSTANCE), ("lpIDList", ctypes.c_void_p), ("lpClass", wintypes.LPCWSTR), ("hkeyClass", wintypes.HKEY),
            ("dwHotKey", wintypes.DWORD), ("hIcon", wintypes.HANDLE), ("hProcess", wintypes.HANDLE),
        ]

    skrypt = Path(__file__).with_name("drukarka-windows.ps1")
    arg = f'-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "{skrypt}" -Plik "{plik}"' + (" -Usun" if usun else "")
    info = Info(fMask=0x40, lpVerb="runas", lpFile=_powershell(), lpParameters=arg, nShow=0)
    info.cbSize = ctypes.sizeof(info)
    shell32 = ctypes.WinDLL("shell32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]
    kernel32.GetExitCodeProcess.argtypes = [wintypes.HANDLE, ctypes.POINTER(wintypes.DWORD)]
    kernel32.CloseHandle.argtypes = [wintypes.HANDLE]
    if not shell32.ShellExecuteExW(ctypes.byref(info)) or not info.hProcess:
        raise BladPliku("Windows nie dostał zgody administratora, więc nic nie zmieniłem.")
    kod = wintypes.DWORD(1)
    try:
        if kernel32.WaitForSingleObject(info.hProcess, 90_000) != 0:
            raise BladPliku("Dodawanie drukarki trwa dłużej niż zwykle. Zajrzyj za chwilę do ustawień.")
        kernel32.GetExitCodeProcess(info.hProcess, ctypes.byref(kod))
    finally:
        kernel32.CloseHandle(info.hProcess)
    if kod.value == 2:
        raise BladPliku("Na tym komputerze wyłączono „Microsoft Print to PDF”. Włącz go w funkcjach systemu Windows i spróbuj jeszcze raz.")
    if kod.value == 3:
        raise BladPliku("Na tym komputerze jest już inna drukarka o nazwie Drukus. Nic nie zmieniłem.")
    if kod.value:
        raise BladPliku("Windows nie pozwolił zmienić drukarki. Na komputerze szkolnym zrobi to administrator.")


def skrot_na_pulpicie() -> None:
    if not WINDOWS:
        raise BladPliku("To działa tylko w Windows.")
    import subprocess

    polecenie = (
        "$s=New-Object -ComObject WScript.Shell;"
        "$l=$s.CreateShortcut((Join-Path $s.SpecialFolders.Item('Desktop') 'Kocia Drukarnia.lnk'));"
        "$l.TargetPath=$env:KD_CEL;$l.Arguments='-m kocia';$l.WorkingDirectory=$env:KD_FOLDER;$l.IconLocation=$env:KD_IKONA;$l.Save()"
    )
    cel = Path(sys.executable).with_name("pythonw.exe")
    srodowisko = dict(os.environ, KD_CEL=str(cel), KD_FOLDER=str(Path(__file__).resolve().parent.parent), KD_IKONA=str(IKONA))
    wynik = subprocess.run([_powershell(), "-NoProfile", "-NonInteractive", "-Command", "$ErrorActionPreference='Stop';" + polecenie], env=srodowisko, capture_output=True, creationflags=0x08000000, timeout=30)
    if wynik.returncode:
        raise BladPliku("Nie udało się utworzyć skrótu na pulpicie.")


def otworz_okno(url: str) -> None:
    import subprocess
    import webbrowser

    if WINDOWS:
        for baza in ("ProgramFiles(x86)", "ProgramFiles"):
            edge = Path(os.environ.get(baza, "")) / "Microsoft/Edge/Application/msedge.exe"
            if edge.is_file():
                subprocess.Popen([str(edge), f"--app={url}", "--window-size=1180,860"])
                return
    # Spakowany program na Linuksie podmienia ścieżkę bibliotek; przeglądarka musi dostać systemową
    if getattr(sys, "frozen", False) and sys.platform.startswith("linux"):
        stara = os.environ.pop("LD_LIBRARY_PATH_ORIG", None)
        os.environ.pop("LD_LIBRARY_PATH", None)
        if stara:
            os.environ["LD_LIBRARY_PATH"] = stara
    webbrowser.open(url)
