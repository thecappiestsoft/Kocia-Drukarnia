"use strict";
// Klucz to polski tekst z programu, wartość to angielskie tłumaczenie.
const EN = {
  "Co drukujemy": "What to print", "Notatka": "Note", "Plik": "File", "Język": "Language",
  "Ustawienia": "Settings", "Wygląd": "Appearance", "Jak w systemie": "Match system", "Jasny": "Light", "Ciemny": "Dark",
  "Kolor kota": "Cat colour", "Żółty": "Yellow", "Różowy": "Pink", "Niebieski": "Blue", "Biały": "White",
  "Czysty papier na końcu": "Blank paper at the end", "Żeby łatwiej było oderwać wydruk.": "Makes the print easier to tear off.",
  "Łącz z drukarką od razu po uruchomieniu": "Connect to the printer on startup", "Drukarka musi być wtedy włączona.": "The printer has to be turned on.",
  "Pytaj przed wydrukiem dłuższym niż pół metra": "Ask before prints longer than half a metre",
  "Pamiętaj ostatnią notatkę": "Remember the last note", "Po wyłączeniu notatka znika przy zamknięciu programu.": "When off, the note is gone once you close the app.",
  "Przywróć domyślne": "Restore defaults", "Gotowe": "Done",
  "Ten wydruk zużyje {cm} cm papieru. Drukować?": "This print will use {cm} cm of paper. Print it?",
  "Czarny pasek": "Black banner", "Ozdoby": "Decorations", "Samo emoji w wierszu wydrukuje się duże, jak naklejka.": "An emoji alone on a line prints big, like a sticker.",
  "Brak": "None", "Zwykła": "Plain", "Podwójna": "Double", "Do wycięcia": "Cut-out", "Bilet": "Ticket", "Kotek": "Cat",
  "Serca": "Hearts", "Gwiazdki": "Stars", "Łapki": "Paws", "Śnieżynki": "Snowflakes", "Kwiatki": "Flowers", "Kreski": "Dashes", "Fala": "Wave", "Ząbki": "Zigzag",
  "Okrągłe": "Rounded", "Ozdobne": "Fancy", "Komiksowe": "Comic", "Eleganckie": "Elegant", "Maszyna do pisania": "Typewriter",
  "Z tego komputera": "From this computer", "Więcej z tego komputera…": "More from this computer…",
  "Fonty dodane. Rozwiń listę jeszcze raz.": "Fonts added. Open the list again.", "Nie mam dostępu do fontów. Zezwól na niego w przeglądarce.": "I can't access your fonts. Allow it in the browser.",
  "Kapibary": "Capybaras", "Duża kapibara": "Big capybara", "Podpis": "Sign-off", "Kapibara na końcu notatki": "Capybara at the end of the note", "Tekst podpisu": "Sign-off text",
  "Napisz coś, a podgląd pojawi się na papierze.": "Write something and the preview will appear on the paper.", "Ctrl+Enter drukuje.": "Ctrl+Enter prints.",
  "Wybierz plik albo upuść go tutaj": "Choose a file or drop it here", "Narzędzia": "Tools", "Wstaw": "Insert", "Ramka i podpis": "Frame and sign-off", "Układ": "Layout", "Jakość wydruku": "Print quality",
  "Krój": "Typeface", "Linie i naklejki": "Lines and stickers", "np. 1-3, 5": "e.g. 1-3, 5", "Zamknij": "Close",
  "Kolory": "Colours", "Wysoki kontrast": "High contrast", "Drukowanie": "Printing", "Zwykła drukarka w Windows": "Regular Windows printer", "Drukuj takie wydruki od razu, bez podglądu": "Print these right away, without a preview",
  "Napisz notatkę. Tu zobaczysz dokładnie to, co się wydrukuje.": "Write a note. Exactly what will be printed shows up here.", "Dodaj plik. Tu zobaczysz dokładnie to, co się wydrukuje.": "Add a file. Exactly what will be printed shows up here.",
  "Najpierw połącz drukarkę.": "Connect the printer first.", "Nie ma jeszcze nic do wydrukowania.": "There is nothing to print yet.",
  "Podgląd wydruku pliku {nazwa}, {cm} cm": "Print preview of the file {nazwa}, {cm} cm", "Podgląd notatki, {cm} cm": "Note preview, {cm} cm",
  "Wyczyść": "Clear", "Notatka wyczyszczona. Ctrl+Z ją przywróci.": "Note cleared. Ctrl+Z brings it back.", "Komunikaty": "Messages",
  "Skrót na pulpicie": "Desktop shortcut", "Dodaj skrót": "Add shortcut", "Skrót jest na pulpicie.": "The shortcut is on your desktop.",
  "Windows zapyta o zgodę. Potem wszystko zrobi się samo.": "Windows will ask for permission. The rest happens by itself.",
  "Drukarka usunięta z Windows.": "Printer removed from Windows.", "Drukarka Drukus jest już w Windows.": "The Drukus printer is now in Windows.",
  "Cześć! Przygotujmy drukarkę": "Hi! Let's set up your printer", "Włącz Drukusia i postaw go blisko komputera. Resztę zrobi program. To okno pojawia się tylko raz.": "Turn the printer on and put it near the computer. The app does the rest. This window appears only once.",
  "Dodaj drukarkę Drukus do Windows": "Add the Drukus printer to Windows", "Do drukowania z Worda i innych programów. Windows zapyta o zgodę.": "For printing from Word and other apps. Windows will ask for permission.",
  "Dodaj skrót na pulpicie": "Add a desktop shortcut", "Łącz z Drukusiem przy każdym uruchomieniu": "Connect to the printer every time the app starts", "Pomiń": "Skip", "Zaczynamy": "Let's go",
  "Naklejka": "Sticker", "Kupon": "Coupon", "Śnieg": "Snow", "Dopasuj": "Adjust", "Mój profil": "My profile", "Nazwa": "Name", "Zapisz": "Save", "Podpis z kapibarą na końcu notatki": "Capybara sign-off at the end of the note",
  "Obsługa drukarek:": "Printer support:",
  "Nagłówek": "Heading", "Do zrobienia": "To-do item", "Linia": "Line",
  "Pismo": "Font", "Zwykłe": "Regular", "Odręczne": "Handwritten", "Pikselowe": "Pixel",
  "Wyrównanie": "Align", "Do lewej": "Left", "Na środku": "Centre", "Rozmiar": "Size", "Ramka": "Frame",
  "Treść notatki": "Note text",
  "Napisz coś, a podgląd pojawi się na papierze obok.": "Write something and the preview will appear on the paper.",
  "Upuść plik tutaj albo kliknij, żeby wybrać": "Drop a file here or click to choose one",
  "Obrazek, PDF lub TXT. Możesz też wkleić obrazek skrótem Ctrl+V.": "Image, PDF or TXT. You can also paste an image with Ctrl+V.",
  "Strony": "Pages", "wszystkie": "all", "Szerokość": "Width", "Obróć": "Rotate", "Przytnij białe brzegi": "Trim white edges",
  "Strona A4 na wąskim papierze ma malutkie litery.": "An A4 page on narrow paper has tiny letters.",
  "Przepisz tekst do notatki": "Copy text to a note",
  "Profil": "Profile", "Tekst": "Text", "Zdjęcie": "Photo", "Grafika": "Graphics",
  "Jakość": "Quality", "Szkic": "Draft", "Normalna": "Normal", "Najlepsza": "Best",
  "Jaśniejszy wydruk, oszczędza baterię.": "Lighter print, saves battery.",
  "Dobra na co dzień.": "Good for everyday use.",
  "Ciemniej i z wyostrzeniem. Gęstość kropek jest zawsze ta sama, bo zależy od drukarki.": "Darker and sharpened. The dot density never changes, because it depends on the printer.",
  "Dopasuj ręcznie": "Adjust manually", "Ciemność": "Darkness", "Jasność": "Brightness", "Kontrast": "Contrast", "Rysowanie": "Drawing",
  "Czysta czerń i biel": "Pure black and white", "Kropki, miękkie": "Dots, soft", "Kropki, dużo szczegółów": "Dots, more detail", "Wzorek retro": "Retro pattern", "Wzorek drobny": "Fine pattern",
  "Nazwa profilu": "Profile name", "Zapisz jako mój profil": "Save as my profile", "Usuń ten profil": "Delete this profile",
  "Drukowanie z Worda i innych programów": "Printing from Word and other apps",
  "Drukuj od razu, bez podglądu": "Print right away, without a preview",
  "Dodaj drukarkę do Windows": "Add printer to Windows", "Usuń drukarkę z Windows": "Remove printer from Windows",
  "Ta część działa tylko w Windows.": "This part only works in Windows.",
  "W oknie drukowania wybierz drukarkę Drukus. Wydruk pojawi się tutaj, więc zostaw ten program otwarty.": "In the print window, choose the printer called Drukus. The print will show up here, so keep this app open.",
  "Doda do Windows zwykłą drukarkę o nazwie Drukus. Windows poprosi o zgodę administratora.": "Adds a regular printer called Drukus to Windows. Windows will ask for administrator permission.",
  "Podgląd i drukarka": "Preview and printer", "Podgląd wydruku": "Print preview",
  "Tu zobaczysz dokładnie to, co się wydrukuje.": "Exactly what will be printed shows up here.",
  "Nie połączono": "Not connected", "Połącz drukarkę": "Connect printer", "Rozłącz": "Disconnect", "Gotowa do pracy": "Ready",
  "Drukuj": "Print", "Drukuj {cm} cm": "Print {cm} cm", "Najpierw połącz drukarkę": "Connect the printer first",
  "Kopie": "Copies", "Cofnij papier": "Retract paper", "Wysuń papier": "Feed paper",
  "Rozłączam": "Disconnecting", "Szukam drukarki": "Looking for the printer", "Łączę z {nazwa}": "Connecting to {nazwa}", "Drukuję": "Printing", "Wysuwam papier": "Feeding paper", "Cofam papier": "Retracting paper",
  "Program został zamknięty. Uruchom go jeszcze raz.": "The app has been closed. Please start it again.",
  "Coś poszło nie tak.": "Something went wrong.",
  "Ta nazwa jest zajęta. Wybierz inną.": "That name is taken. Choose another one.",
  "PDF, stron: {n}.": "PDF, pages: {n}.", "Kliknij albo upuść inny plik, żeby zmienić.": "Click or drop another file to change it.",
  "Wydruk z Windows": "Print from Windows", "Wklejony obrazek": "Pasted image",
  "Taki plik otwórz w jego programie i wydrukuj na drukarkę Drukus albo zapisz jako PDF.": "Open this file in its own app and print it to the Drukus printer, or save it as a PDF.",
  "Ten plik jest za duży (najwyżej 80 MB).": "This file is too big (80 MB at most).",
  "Zastąpić obecną notatkę tekstem z pliku?": "Replace the current note with the text from the file?",
  "Nie widzę drukarki. Włącz ją, postaw blisko i zamknij Fun Print w telefonie.": "I can't see the printer. Turn it on, move it closer and close Fun Print on your phone.",
  "Znalazłem kilka drukarek. Połączyć z {nazwa} ({adres})?": "I found several printers. Connect to {nazwa} ({adres})?",
  "Wyłącz pozostałe drukarki i spróbuj jeszcze raz.": "Turn off the other printers and try again.",
  "Wydruk wysłany do drukarki.": "Sent to the printer.", "Drukarka się rozłączyła.": "The printer disconnected.",
  "Przyszedł wydruk z Windows. Sprawdź podgląd i kliknij Drukuj.": "A print arrived from Windows. Check the preview and click Print.",
};
let jezyk = "pl";
function t(pl, dane = {}) {
  if (jezyk === "en" && !Object.hasOwn(EN, pl)) console.warn("brak tłumaczenia: " + pl);
  const s = jezyk === "en" && Object.hasOwn(EN, pl) ? EN[pl] : pl;
  return s.replace(/\{(\w+)\}/g, (_, k) => dane[k]);
}
// Teksty z index.html: zapamiętaj polski oryginał i podmieniaj przy zmianie języka.
const stale = [];
(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; n = w.nextNode();) {
    const s = n.data.trim();
    if (/\p{L}{2}/u.test(s) && !/^(PL|EN)$/.test(s) && !n.parentElement.closest("script,h1,.jezyk button,#tryb-kapi,footer a")) { const [a, b] = n.data.split(s); stale.push(() => n.data = a + t(s) + b); }
  }
  for (const a of ["placeholder", "aria-label", "title", "alt"])
    document.querySelectorAll(`[${a}]`).forEach(e => { const s = e.getAttribute(a); if (!s || e.dataset.jezyk) return; stale.push(() => e.setAttribute(a, t(s))); });
})();
