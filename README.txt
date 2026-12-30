KOCIA DRUKARNIA ("Cat Print Shop") - an interface for TiMini Print, made with the PD01 (Drukus) in mind

GETTING STARTED
1. Extract the whole ZIP file to the folder where the app should stay.
2. Turn the printer on. Close Fun Print on your phone and the TiMini Print app.
3. Double-click START.bat, then click "Let's go". There is nothing else to install.
   Windows asks once for permission to add the Drukus printer.
Next time, use the desktop shortcut. If you move the folder, add the shortcut again in Settings.
Switch the language with PL | EN at the top of the window.
(If there is no python subfolder, you need Python 3.11 or newer and the internet.)

MAC AND LINUX
Mac: open "Kocia Drukarnia" and allow Bluetooth. If the system blocks the app, go to System Settings >
Privacy & Security > "Open Anyway". Linux: run the file Kocia-Drukarnia.
The system printer and the desktop shortcut are Windows only.

PRINTING FROM WORD
In Word, choose the printer called Drukus. You can add or remove it in the app's settings
(this needs administrator permission).
Kocia Drukarnia must be open at the time. The printer uses the built-in "Microsoft Print to PDF".

PRIVACY
Files and prints stay on this computer. Settings, profiles, the last note and the error log
are in the KociaDrukarnia-dane folder in your user folder.

REMOVING IT
First remove the printer from Windows in the app settings, then delete this folder and KociaDrukarnia-dane.

USE OF AI
The interface was made with the help of AI (Claude by Anthropic). The app itself does not use AI.

AUTHORS AND LICENCES
Interface: © 2026 CappySoft.pl, https://cappysoft.pl/
The whole project: Apache License 2.0 (LICENSE file), except the fonts.
Printer support: TiMini-Print, Copyright 2026 Daniel Banecki, Apache License 2.0
https://github.com/Dejniel/TiMini-Print (version 361af97, 19 December 2026).
Changes: removed the original interface (timiniprint/app and timiniprint/__main__.py), added the kocia folder,
START.bat, CZYTAJ.txt and this file. Unofficial project, not affiliated with the author of TiMini-Print or the printer maker.
The ready-made package also contains Python 3.13 (PSF licence, conda-forge build) and the libraries Pillow,
pypdfium2, Bleak, PyWinRT, typing_extensions and others. Their licences are in licencje/python and python/Lib/site-packages.
Fonts Nunito, Baloo 2, Patrick Hand, Pacifico, Bangers, Playfair Display, Courier Prime and Pixelify Sans: OFL licence. Licence texts are in the licencje folder.
