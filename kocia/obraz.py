"""Zamiana plików na jeden długi pasek o szerokości papieru."""
from __future__ import annotations

import io
import re

import pypdfium2 as pdfium
from PIL import Image, ImageEnhance, ImageOps

SZER = 384          # punktów na linię w PD01
PUNKTY_MM = 8       # ok. 203 dpi
MAX_WYS = 16000     # 2 metry papieru
MAX_STRON = 30


class BladPliku(Exception):
    """Błąd, który można pokazać użytkownikowi: polski szablon i jego dane."""

    def __init__(self, szablon: str, **dane) -> None:
        super().__init__(szablon.format(**dane))
        self.szablon, self.dane = szablon, dane


class Zrodlo:
    def __init__(self, dane: bytes, nazwa: str) -> None:
        self.nazwa = nazwa
        self.tekst = ""
        self._pdf = None
        self._obraz = None
        self._cache: dict[int, Image.Image] = {}
        if dane[:1024].lstrip().startswith(b"%PDF"):
            self.rodzaj = "pdf"
            self._dane = dane
            try:
                with_pdf = pdfium.PdfDocument(dane)
            except pdfium.PdfiumError as exc:
                raise BladPliku("Nie mogę otworzyć tego PDF-a. Może jest uszkodzony albo ma hasło.") from exc
            self._pdf = with_pdf
            self.stron = len(with_pdf)
            czesci = []
            for i in range(min(self.stron, MAX_STRON)):
                strona = with_pdf[i].get_textpage()
                czesci.append(strona.get_text_bounded())
            self.tekst = re.sub(r"\n{3,}", "\n\n", "\n\n".join(czesci).replace("\r\n", "\n").replace("\ufffe", "")).strip()
        else:
            self.rodzaj = "obraz"
            self.stron = 1
            try:
                with Image.open(io.BytesIO(dane)) as im:
                    im = ImageOps.exif_transpose(im)
                    im = im.convert("RGBA")
                    tlo = Image.new("RGBA", im.size, "white")
                    self._obraz = Image.alpha_composite(tlo, im).convert("L")
            except Exception as exc:
                raise BladPliku("Tego pliku nie umiem otworzyć. Działają obrazki (PNG, JPG, GIF, BMP, WEBP), PDF i TXT.") from exc

    def strona(self, i: int) -> Image.Image:
        if self._obraz is not None:
            return self._obraz
        if i not in self._cache:
            s = self._pdf[i]
            skala = min(4.0, max(1.0, SZER * 3 / max(1, s.get_width())))
            if len(self._cache) >= MAX_STRON:
                self._cache.clear()
            self._cache[i] = s.render(scale=skala, grayscale=True).to_pil().convert("L")
        return self._cache[i]


def zakres(tekst: str, ile: int) -> list[int]:
    """'1-3, 5' -> [0, 1, 2, 4]; pusty = wszystkie."""
    tekst = (tekst or "").replace(" ", "")
    if not tekst:
        wynik = list(range(ile))
    else:
        wynik = []
        for cz in tekst.split(","):
            m = re.fullmatch(r"(\d{1,5})(?:-(\d{1,5}))?", cz)
            if not m:
                raise BladPliku("Strony wpisz na przykład tak: 1-3, 5")
            a = int(m[1])
            b = int(m[2] or a)
            if a < 1 or b > ile or a > b:
                raise BladPliku("Ten plik ma strony od 1 do {ile}.", ile=ile)
            wynik += range(a - 1, b)
    if len(wynik) > MAX_STRON:
        raise BladPliku("To {ile} stron. Wybierz najwyżej {max} naraz.", ile=len(wynik), max=MAX_STRON)
    return wynik


def _liczba(o: dict, klucz: str, domyslnie: float, a: float, b: float) -> float:
    try:
        return min(b, max(a, float(o.get(klucz, domyslnie))))
    except (TypeError, ValueError):
        return domyslnie


def uloz(zrodlo: Zrodlo, o: dict) -> Image.Image:
    strony = [zrodlo.strona(i) for i in zakres(o.get("strony", ""), zrodlo.stron)]
    if o.get("obrot"):
        strony = [s.transpose(Image.Transpose.ROTATE_270) for s in strony]
    if o.get("przytnij", True):
        ramki = [s.point(lambda v: 255 if v < 245 else 0).getbbox() for s in strony]
        pary = [(s, r) for s, r in zip(strony, ramki) if r]
        if not pary:
            raise BladPliku("Tu nie ma nic do wydrukowania, wszystko jest białe.")
        # wspólne boki, żeby kolejne strony miały tę samą skalę
        lewo = min(r[0] / s.width for s, r in pary)
        prawo = max(r[2] / s.width for s, r in pary)
        strony = [s.crop((int(lewo * s.width), r[1], max(int(lewo * s.width) + 1, round(prawo * s.width)), r[3])) for s, r in pary]

    szer = int(SZER * _liczba(o, "szerokosc", 100, 20, 100) / 100)
    odstep = 40
    wysokosci = [max(1, round(s.height * szer / s.width)) for s in strony]
    razem = sum(wysokosci) + odstep * (len(strony) - 1)
    razem += int(_liczba(o, "margines", 0, 0, 30) * PUNKTY_MM)
    if razem > MAX_WYS:
        raise BladPliku("Wydruk jest za długi, zużyłby ponad {m} m papieru. Wybierz mniej stron albo mniejszą szerokość.", m=int(razem / PUNKTY_MM / 1000))
    pasek = Image.new("L", (SZER, razem), 255)
    y = 0
    for s, h in zip(strony, wysokosci):
        pasek.paste(s.resize((szer, h), Image.Resampling.LANCZOS), ((SZER - szer) // 2, y))
        y += h + odstep

    jasnosc = _liczba(o, "jasnosc", 0, -50, 50)
    kontrast = _liczba(o, "kontrast", 0, -50, 50)
    ostrosc = _liczba(o, "ostrosc", 0, 0, 3)
    if kontrast:
        pasek = ImageEnhance.Contrast(pasek).enhance(1 + kontrast / 50)
    if jasnosc:
        # krzywa, nie przesunięcie: biel zostaje biała, czerń czarna
        g = 2 ** (-jasnosc / 25)
        pasek = pasek.point([round(255 * (v / 255) ** g) for v in range(256)])
    if ostrosc:
        pasek = ImageEnhance.Sharpness(pasek).enhance(1 + ostrosc)
    return pasek
