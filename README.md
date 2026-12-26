# C-Suite

A cryptography and cipher workbench for Windows 11 (and any computer with a web browser). It is a single file, `cipher-suite.html`. There is nothing to install and it works with no internet connection. Open the file in Edge, Chrome or Firefox.

It is built for someone who enjoys writing ciphers on paper and wants to make, read and solve ciphers and codes of every era, with a focus on methods from before 1990. Every method carries the date it was invented, or says "Uncertain" when that could not be confirmed.

## What it does

Tabs: Make or read, Try everything, My ciphers, Zodiac, My symbols, Solve alphabet, Challenge, Library, Helper, Claude's Labyrinth, Famous ciphers, Create a cipher, My books, Links, Import, Documentary, Backup, Help.

- **87 methods** to encode and decode, listed oldest first (Atbash and Caesar through Playfair, ADFGVX, Enigma I, Chaocipher, Hill, Monome-Dinome, Cadenus, Vernam and more), plus a dated library, a workshop for chaining methods into your own cipher, and your own symbol alphabets drawn in the app or read from a photo of paper.
- **Challenge**: give it any cipher text and it tries everything it has: every method with many keywords, a Vigenère key-length attack, column rearrangements, a made-up-alphabet solver that handles several symbols per letter, and a Zodiac-style search for a hidden rearrangement. It ranks results with two tests (letter patterns and real-word coverage) and says plainly when nothing reads as English.
- **Famous ciphers**: Beale 1 to 3 (1885), D'Agapeyeff (1939), Tamam Shud, Dorabella, the Gaines challenge cipher, an NSA challenge, and the Zodiac ciphers, each with date, source and status.
- **Zodiac dossier**: an editable record, a separate "my version" timeline, your own files, and a documentary builder that keeps the record and your theory clearly labelled.
- **Import**: add information from pack files (see `docs/PACK_FORMAT.md`). Packs hold data only, never program code. The app can produce ready-made instructions to paste into an online AI so it returns a valid pack.
- **Helper**: a rule-based helper (not a language model) with many settings: how many guesses, detail level, dates, keywords, imported rules and answers, and which story questions it asks.
- **Claude's Labyrinth**: a new cipher designed for testing the app. It has not been reviewed by cryptographers. Do not protect anything important with it.
- **My books**: add plain-text books (for example from Project Gutenberg), search inside them and scan them for cipher-looking blocks.
- **Backup**: saves and restores everything, including packs and settings.

## Using it

1. Download `cipher-suite.html` (or clone this repository) and open it in a browser.
2. Your notes, drawings, packs and books are stored in the browser on that computer. Keep the file in one place and use the same browser. Press **Back up everything** in the Backup tab often.
3. The Help tab inside the app explains each tab, keys, solving from paper, packs and settings.

## Accuracy and limits

- Many methods were checked against published worked examples (Gaines 1939, the American Cryptogram Association, Wikipedia, the Beale pamphlet). Not all were. Several American Cryptogram Association puzzle types have an uncertain origin date and say so.
- Known fact checks run in `tests/` (`npm install` then `npm test`).
- The solver works on English. Short texts, other languages, book ciphers and keyed grid ciphers can defeat it.
- The Zodiac Z340 cipher as mailed is **not** solved automatically: its real rearrangement is split into blocks with imperfect patches, and the quick solver scores are too noisy to find it in minutes. With the published 2020 rearrangement applied, the solver recovers roughly half of the letters. Z408 is solved to about 95%.
- Still to add: Phillips, Portax, Alberti, Bazeries, Dancing Men, semaphore, the war-time machines (M-209, Typex, SIGABA, Purple, Lorenz), and transcriptions of the Debosnys, Levasseur, Rohonc and Voynich texts.

## Sources and credit

Zodiac cipher texts come from David Oranchak's Zodiac Cipher Explorer. The Beale ciphers and the Declaration of Independence key come from the 1885 pamphlet as reproduced on Wikisource. The Dorabella transcription is Klaus Schmeh's. The Tamam Shud transcription comes from University of Adelaide student projects. The common-word list and letter-pattern tables were derived from the `wordfreq` package's data; check its licence terms before choosing a licence for this repository.

## Licence

None chosen yet.
