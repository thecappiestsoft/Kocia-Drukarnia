# Kocia Drukarnia

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [Kocia Drukarnia na CappySoft.pl](https://cappysoft.pl/2027/01/01/kocia-drukarnia/)

**Polski** | [English](#english)

Prosty program na Windows, Maca i Linuksa do małych drukarek termicznych z Bluetooth. Powstał z myślą o drukarce Drukuś (PD01).

![Okno programu z ozdobną notatką i podglądem wydruku](zrzuty/program-pl.png)

![Capybara mode: zielone tło, kapibara z mandarynką i notatka z kapibarami](zrzuty/capybara-mode.png)

## Co potrafi

- drukuje notatki, listy, obrazki, PDF-y i pliki TXT
- pokazuje podgląd kropka po kropce i długość papieru
- ma ramki, ozdobne linie, czarne paski i osiem krojów pisma z polskimi literami
- ma Capybara mode, kapibarę do ramek i własny podpis z kapibarą
- ma profile do tekstu, zdjęć i grafiki oraz trzy poziomy jakości
- w Windows dodaje zwykłą drukarkę, więc można drukować na przykład z Worda
- działa po polsku i angielsku, w jasnym i ciemnym wyglądzie

## Pobierz

| System | Plik |
|---|---|
| Windows 10 / 11 | [Kocia-Drukarnia-Windows.zip](../../releases/latest/download/Kocia-Drukarnia-Windows.zip) |
| Mac, procesor Apple (M1 i nowsze) | [Kocia-Drukarnia-macOS-Apple-Silicon.zip](../../releases/latest/download/Kocia-Drukarnia-macOS-Apple-Silicon.zip) |
| Mac, procesor Intel | [Kocia-Drukarnia-macOS-Intel.zip](../../releases/latest/download/Kocia-Drukarnia-macOS-Intel.zip) |
| Linux (x86_64) | [Kocia-Drukarnia-Linux.tar.gz](../../releases/latest/download/Kocia-Drukarnia-Linux.tar.gz) |

Wszystko, czego potrzeba, jest w środku. Niczego nie trzeba doinstalowywać.

## Jak uruchomić

Włącz drukarkę, zamknij jej aplikację w telefonie i rozpakuj pobrany plik. Potem:

- **Windows:** uruchom `START.bat` i kliknij „Zaczynamy”.
- **Mac:** przenieś „Kocia Drukarnia” do Aplikacji i otwórz. Program nie jest podpisany u Apple, więc za pierwszym razem system go zablokuje. Wejdź wtedy w Ustawienia systemowe → Prywatność i ochrona i wybierz „Otwórz mimo to”. Zgódź się też na użycie Bluetooth.
- **Linux:** uruchom plik `Kocia-Drukarnia`. Potrzebny jest działający Bluetooth (BlueZ).

Drukarka systemowa Drukus (druk z Worda) i skrót na pulpicie działają tylko w Windows. Na Macu i Linuksie zapisz dokument jako PDF i otwórz go w programie. Wersja na Windows była używana z prawdziwą drukarką PD01. Wersje na Maca i Linuksa przeszły dotąd tylko próby automatyczne, więc zgłoszenia są mile widziane.

<details><summary>Uruchomienie z kodu i nowe wydanie</summary>

Z kodu (Python 3.11 lub nowszy): `python3 -m pip install -r requirements.txt`, a potem `python3 -m kocia`. W Windows wystarczy `START.bat`.

Nowe wydanie: Actions → Nowe wydanie → Run workflow, wpisz numer wersji. GitHub sam zbuduje, wypróbuje i wystawi wszystkie paczki.

</details>

Prywatność opisuje `CZYTAJ.txt`.

## Dostępność

Interfejs był projektowany z myślą o WCAG 2.2 na poziomie AA. Można go obsłużyć samą klawiaturą, ma tryb wysokiego kontrastu, działa przy dużym powiększeniu i respektuje ograniczenie animacji w systemie.

Sprawdzono go narzędziem axe-core i testami klawiatury. Nie był jeszcze sprawdzany przez użytkowników czytników ekranu ani audytora, więc nie jest to deklaracja pełnej zgodności. Podgląd wydruku jest obrazem, a jego treść jest dostępna w polu notatki.

Skróty: Ctrl+Enter lub Ctrl+P drukuje, Esc zamyka komunikat, strzałki przełączają zakładki.

## Udział AI

Interfejs powstał z pomocą AI (Claude firmy Anthropic): kod, tłumaczenie i dokumentacja. Pomysł, wymagania i próby na prawdziwej drukarce są dziełem człowieka. Sama aplikacja nie korzysta z AI i nie wysyła Twoich plików do internetu.

W kodzie mogą być błędy. Jeśli jakiś znajdziesz, zgłoś go w Issues.

## Autorzy i licencja

Interfejs: © 2026 [CappySoft.pl](https://cappysoft.pl/). Projekt jest na licencji [Apache 2.0](LICENSE). Drukarki obsługuje [TiMini-Print](https://github.com/Dejniel/TiMini-Print), © 2026 Daniel Banecki, również Apache 2.0. Fonty są na licencji OFL. Szczegóły i lista zmian są w pliku [NOTICE](NOTICE).

To nieoficjalny projekt, niezwiązany z autorem TiMini-Print ani z producentem drukarki.

---

## English

🌐 **Description, screenshots and tips for teachers:** [Kocia Drukarnia on CappySoft.pl](https://cappysoft.pl/en/2027/01/01/kocia-drukarnia-thermal-printer-app/)

A simple app for Windows, Mac and Linux, made for small Bluetooth thermal printers, with the Drukuś (PD01) printer in mind.

![The app window with a decorated note and a print preview](zrzuty/program-en.png)

### What it does

- prints notes, lists, images, PDFs and TXT files
- shows a dot-by-dot preview and the length of paper needed
- has frames, decorative lines, black banners and eight fonts
- has a Capybara mode, capybara patterns and a capybara sign-off
- has profiles for text, photos and graphics, and three quality levels
- on Windows, adds a regular printer, so you can print from Word, for example
- works in Polish and English, with light and dark looks

### Download

| System | File |
|---|---|
| Windows 10 / 11 | [Kocia-Drukarnia-Windows.zip](../../releases/latest/download/Kocia-Drukarnia-Windows.zip) |
| Mac, Apple processor (M1 or newer) | [Kocia-Drukarnia-macOS-Apple-Silicon.zip](../../releases/latest/download/Kocia-Drukarnia-macOS-Apple-Silicon.zip) |
| Mac, Intel processor | [Kocia-Drukarnia-macOS-Intel.zip](../../releases/latest/download/Kocia-Drukarnia-macOS-Intel.zip) |
| Linux (x86_64) | [Kocia-Drukarnia-Linux.tar.gz](../../releases/latest/download/Kocia-Drukarnia-Linux.tar.gz) |

Everything you need is inside. There is nothing else to install.

### Getting started

Turn the printer on, close its app on your phone and extract the downloaded file. Then:

- **Windows:** run `START.bat` and click “Let's go”.
- **Mac:** move “Kocia Drukarnia” to Applications and open it. The app isn't signed with Apple, so the system blocks it the first time. Go to System Settings → Privacy & Security and choose “Open Anyway”. Allow Bluetooth too.
- **Linux:** run the file `Kocia-Drukarnia`. You need working Bluetooth (BlueZ).

The system printer Drukus (printing from Word) and the desktop shortcut are Windows only. On Mac and Linux, save the document as a PDF and open it in the app. The Windows version has been used with a real PD01 printer. The Mac and Linux versions have only been through automated checks so far, so reports are welcome.

To run from source (Python 3.11 or newer): `python3 -m pip install -r requirements.txt`, then `python3 -m kocia`.

See `README.txt` for privacy.

### Accessibility

The interface was designed with WCAG 2.2 level AA in mind. It works with a keyboard alone, has a high contrast mode, works at high zoom and respects the system's reduced motion setting.

It was checked with axe-core and keyboard tests. It hasn't yet been tested by screen reader users or an auditor, so this is not a claim of full conformance. The print preview is an image; its content is available in the note field.

Shortcuts: Ctrl+Enter or Ctrl+P prints, Esc closes a message, arrow keys switch tabs.

### Use of AI

The interface was made with the help of AI (Claude by Anthropic): code, translation and documentation. The idea, the requirements and the trials on a real printer are the work of a human. The app itself doesn't use AI and doesn't send your files to the internet.

The code may contain bugs. If you find one, please report it in Issues.

### Credits and licence

Interface: © 2026 [CappySoft.pl](https://cappysoft.pl/). The project is licensed under [Apache 2.0](LICENSE). Printer support comes from [TiMini-Print](https://github.com/Dejniel/TiMini-Print), © 2026 Daniel Banecki, also Apache 2.0. The fonts use the OFL licence. See [NOTICE](NOTICE) for details and the list of changes.

This is an unofficial project, not affiliated with the author of TiMini-Print or the printer maker.
