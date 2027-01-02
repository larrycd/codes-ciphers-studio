# Codes & Ciphers Studio

**by Larry Dalton**

The most renowned codes, ciphers, secret messages and ways of hiding a message (steganography), 200 of them, each
working and 193 with a model you can watch step by step, arranged in 20 sections. They span three thousand years: the Spartan
scytale, Caesar and the Kama Sutra; the Renaissance ciphers of Alberti, della Porta and Vigenère; the Civil War disks and
Jefferson's wheel; Enigma, Lorenz, PURPLE and SIGABA; the spy ciphers of the Cold War; and the stream ciphers in your
phone, Wi-Fi and travel card; and now bar ciphers, real barcodes and QR codes your phone can scan. Everything runs on your own Windows computer at `http://localhost:8771/`; nothing you
type leaves the machine.

![Codes & Ciphers Studio](infographics/Codes-Ciphers-Studio-How-It-Works.png)

## New in 1.7: movement for 102 more ciphers

193 of the 200 now move. Every one of the 102 new step players is worked out by running the studio's own cipher, so what
you watch is exactly what the cipher does:

- **Letter by letter** for substitution, polyalphabetic and code ciphers (the key table lights up as each letter is used);
  pairs for the Playfair family, whole periods for the Bifid family
- **Rotor and strip machines** (Enigma G/K, the Uhr, KL-7, NEMA, Fialka, T52, Kryha, Hagelin C-36, M-138-A, Wheatstone):
  a key is pressed and a lamp lights
- **Transpositions** (Cadenus, Redefence, Swagman, Nihilist, Sequence, Saknussemm): each letter is followed to its new place
- **Modern cryptography**: Blowfish and IDEA round by round, Triple DES in three passes, AES-GCM counter blocks, RSA's
  square-and-multiply, PBKDF2 and bcrypt rounds, hashes and HMAC changing as the message grows, a live TOTP clock,
  Shamir's curve, elliptic-curve Diffie-Hellman on a small curve, the zero-knowledge and ML-KEM exchanges
- **Data codes**: Hamming parity, Manchester waveforms, Base32/58/85 regrouping, Luhn, ISBN, TFN and ABN checks digit by
  digit, Soundex rule by rule, Code 39, Code 128 and EAN-13 read bar by bar
- **Hidden messages**: zero-width bits, whitespace, Bacon's capitals, picture and sound-file low bits, a microdot magnified
- **The Bombe** turning through its 17,576 positions to the stops, and **Colossus** finding the best chi settings
- The cipher list stays where you scrolled it when you pick a cipher or press Encipher
- 1.7.1: Play runs to the end on the first press; touch-tone dialling plays the whole message, letters and all, and each step sounds its key

The seven without movement are lookups or plain text (null characters, spelling alphabets, brevity codes, Navajo words,
Headlines, mimic text and the Bible reading plan).

## Working models

| | |
|---|---|
| ![Cipher wheel](docs/images/caesar.png) | ![Alberti disk](docs/images/alberti.png) |
| ![Enigma](docs/images/enigma.png) | ![Lorenz](docs/images/lorenz.png) |

- **Cipher wheel** you can drag (Caesar, ROT13, ROT5, ROT18, ROT47, Avgad, Albam) and **Alberti's disk** that turns at each capital
- **Enigma** I / M3 / M4 with real rotor wirings, double stepping, plugboard cables and the current's path drawn
- **Lorenz SZ42** with its 12 pin wheels, and the **Hagelin M-209** pin wheels and lug cage
- **Scytale** rod that turns and a strip that unwinds; **turning grille** that rotates; trellis, crossword and Cardan grilles
- **Semaphore**, **Chappe telegraph**, **Cooke & Wheatstone** needles, **signal flags**, **Morse** lamp, sound and tap key, punched **teleprinter tape**
- Rail fence zig-zag, columns that slide into key order, route paths, Vigenère square, Polybius torches, knock code, Bifid, Trifid cube, Playfair, Two-square and Four-square

## New in 1.1: cipher wheels and devices

| | |
|---|---|
| ![Mexican Army wheel](docs/images/mexican.png) | ![Jefferson / M-94 cylinder](docs/images/jefferson.png) |
| ![Elvish (Tengwar) wheel](docs/images/tengwar.png) | ![Solitaire](docs/images/solitaire.png) |

- **Mexican Army cipher wheel** and the **Janelle cipher**: number rings you can drag; every letter has four numbers to choose from
- **Jefferson wheel cypher / M-94**: 25 disks in key order; deciphering finds the readable row by itself
- **Enigma slide cipher**, **Confederate Army cipher disk** (Manchester Bluff, Complete Victory, Come Retribution), **Chaocipher** (two stirred wheels) and **Solitaire** (a pack of cards you can watch shuffle)
- **Alphabet wheels**: Braille, runes, Elvish (Tolkien's Tengwar), Pharaoh's hieroglyphs, Ogham and Theban
- **Heath's deciphering dice**: Royal V. Heath's 1927 lightning-addition trick, with dice you can roll
- **ADFGVX / ADFGX** (German Army, 1918) and the **Hill cipher** (1929) join sections 5 and 6

## New in 1.6: the final release - everything else

| | |
|---|---|
| ![The Bombe](docs/images/bombe-out.png) | ![Elliptic curve](docs/images/ecdh.png) |
| ![Navajo code talkers](docs/images/navajo.png) | ![Musical cryptograms](docs/images/musical.png) |

- **Modern cryptography**: post-quantum **ML-KEM (Kyber, FIPS 203)** at all three sizes, checked byte for byte against kyber-py;
  **SHA-3/SHAKE**, **HMAC**, **PBKDF2**, **bcrypt**, **Blowfish**, **IDEA**, **Triple DES**, authenticator codes (**TOTP**) with a
  live countdown, **elliptic-curve Diffie-Hellman (P-256)**, **Shamir secret sharing**, the **Merkle-Hellman knapsack** and a
  **zero-knowledge proof** - each reproducing its published test vectors
- **Codebreaking machines**: the **Bombe** finds an Enigma setting from a crib, and **Colossus** sets Lorenz's chi wheels by counting
- **More cipher machines**: **Enigma G, Railway and Swiss K** (published wirings), the **Enigma Uhr**, **NEMA**, **KL-7**, the
  **Siemens T52**, **Fialka**, **Kryha**, **Hagelin C-36 and CX-52**, **M-138-A** strips and the **Wheatstone cryptograph**
  (where the real wiring or pins are secret, the studio says so and uses labelled example settings)
- **History and fiction**: the **Navajo code talkers'** alphabet (1945 dictionary), the **Culper Ring**, **Lewis Carroll's**
  Alphabet Cipher, **musical cryptograms** (BACH, DSCH) you can hear, the **Rosicrucian** cipher, **Trithemius' Ave Maria**, Verne's
  **Saknussemm** cryptogram and **La Jangada**; Famous-page notes on the Somerton Man, Choctaw code talkers, Benedict Arnold,
  Pepys, telegraph codes, hobo signs and more
- **Numbers and data codes**: spelling alphabets, Q codes, DTMF tones, heliograph, Braille, Hamming, Gray code, Manchester,
  Base32/58/85, Luhn, ISBN, Australian TFN and ABN checks, Soundex, and Maya, Babylonian, Egyptian and Roman numerals drawn
- **More steganography**: messages hidden in a **sound file**, in **whitespace**, in **acrostics**, in **mimic text**, and on a **microdot**

## New in 1.5: the ACA cipher types and the King James Bible

| | |
|---|---|
| ![Phillips](docs/images/phillips.png) | ![KJV verse-reference words](docs/images/kjvword.png) |

- **34 American Cryptogram Association cipher types** not already in the studio, each following the ACA's own sheet and
  reproducing its worked example wherever the sheet has a legible one (29 of the 34):
  - Substitution: Condi, Key Phrase, Numbered Key, Grandpré, Monome-Dinome, Tridigital, Syllabary, Headlines
  - Transposition: Bazeries, Cadenus, Redefence, Swagman (an Australian name), Nihilist transposition, Sequence transposition
  - Fractionation: CM Bifid, Digrafid, Morbit, Pollux, Compressocrat
  - Polygraphic: Seriated Playfair, Phillips, Phillips-RC, Portax, Slidefair, Tri-square
  - Polyalphabetic: Quagmire I, II and IV, Progressive Key, Interrupted Key, Ragbaby, Gromark, Periodic Gromark, Nicodemus
  - Each shows its key material (squares, slides, keyed alphabets) as you type the key
- **Secret writing with the King James Bible** (the whole 1769 text, 31,102 verses):
  - Verse-reference words (John 3:16 #2) and verse-reference letters (Gen 1:1 @4), picked at random each time, with the
    verses shown and the word or letter highlighted
  - A passage as the running key (agree only where to start, such as Psalm 23:1)
  - A message hidden in an innocent daily Bible reading plan

## New in 1.4: bars, barcodes and symbol alphabets

| | |
|---|---|
| ![Bar cipher](docs/images/barcipher.png) | ![QR code built step by step](docs/images/qrcode.png) |
| ![Symbol alphabet](docs/images/sigils.png) | ![The Dancing Men](docs/images/dancingmen.png) |

- **Bar cipher**: a full bar alphabet made for the studio, 83 characters (capitals, small letters, digits, space and
  punctuation), each five bars that always total nine units. A keyword deals the bars out again, which makes it a true
  cipher. Draw it as letters with their bars, or as one strip with start, check and stop blocks
- **Barcodes a phone can scan**: Code 39 (Standard and Full ASCII), Code 128 (switches to set C for runs of digits) and
  EAN-13 (works out the check digit and hides the first digit in the bar pattern). Show any of them full-screen for a
  phone, or save as PNG or SVG
- **QR code, built step by step**: finder squares, timing lines, alignment squares, your message with Reed-Solomon error
  correction, the zig-zag, all eight masks scored, and the format bits. Versions 1 to 10, levels L, M, Q and H
- **Australia Post 4-state barcode**: the bars above the address on bulk mail, with the DPID, customer information and
  Reed-Solomon over GF(64); it reproduces the three example barcodes on Australia Post's own sheet
- **Symbol alphabet**: sky and nature symbols drawn for the studio, each starting with its letter (A anchor ... Z
  zigzag), or design your own from 42 symbols; save a name as a card
- **From fiction**: Poe's **Gold-Bug** (1843) and Conan Doyle's **Dancing Men** (1903)
- **Typex** (Britain, 1937): five rotors, two of them stators, several notches per rotor, rotors that go in back to front
  (its real wirings were never made public, so the wirings are examples)
- **Famous page**: Legrand's parchment counted and decoded live, Holmes's casebook, the opening of the **Zimmermann
  Telegram** and Bazeries's first break into the **Great Cipher of Louis XIV**

## New in 1.3: the hundred

| | |
|---|---|
| ![DES](docs/images/des.png) | ![Hebern rotor machine](docs/images/hebern.png) |

- **DES**, the 1977 US standard: all 16 Feistel rounds shown with their round keys, and the f-function opened up
  (expansion, round key, the eight S-boxes, permutation)
- **Hebern rotor machine** (1917), the first rotor machine: watch the wire move as the rotor turns
- **ChaCha20**, which protects much of today's internet (TLS 1.3, WireGuard, SSH), on the same 4 x 4 grid as Salsa20
- **ElGamal** public-key encryption, built on Diffie-Hellman
- **Nihilist cipher** (Russian revolutionaries, 1880s), **Porta** (1563), **Gronsfeld**, **Quagmire III** (the Kryptos cipher),
  **AMSCO**, **Fractionated Morse** and the **Kama Sutra cipher**, each with its own working model

## New in 1.2: spy ciphers, cipher machines and stream ciphers

| | |
|---|---|
| ![PURPLE](docs/images/purple.png) | ![A5/1](docs/images/a51.png) |


- **PURPLE**, Japan's stepping-switch machine, with the wiring from *PURPLE Revealed*; the Famous page deciphers part 1 of the
  14-part message of 7 December 1941, live
- **SIGABA**, the American machine that was never broken: watch the control and index rotors pick which cipher rotors move
- **VIC cipher**, the KGB pencil cipher of the hollow-nickel case, with every key line A to S shown, and the **straddling checkerboard**
- **Stream ciphers in your pocket**: **A5/1** (GSM phones), **RC4** (Wi-Fi, early secure websites), **Crypto-1** (MIFARE Classic
  travel cards), **Salsa20** (ancestor of ChaCha20) and **Trivium**, each with its registers or table stepping bit by bit
- **Affine cipher** and **Diffie-Hellman key exchange** (with the paint-mixing picture)
- **Kryptos panel K1** deciphered live on the Famous page

## Sections

| Section | In the studio |
|---|---|
| 1 Communication codes | Signal flags, semaphore, Polybius square, tap code, Chappe, Cooke & Wheatstone, Morse, Baudot (1888 patent table), ITA2, ASCII/hex/Base64 |
| 2 Caesar ciphers | Caesar, ROT13, ROT5, ROT18, ROT47, Avgad, Albam, affine |
| 3 Substitution | Atbash, keyword, pigpen, symbol sets, homophonic, nulls, Kama Sutra cipher, the Gold-Bug, the Dancing Men |
| 4 Transposition | Scytale, rail fence, route, columnar, double columnar, Myszkowski, disrupted, trellis, Fleissner, crossword, AMSCO |
| 5 Fractionation | Bifid, Trifid, ADFGVX / ADFGX, Fractionated Morse |
| 6 Polygraphic | Playfair, Two-square, Four-square, Hill |
| 7 Polyalphabetic | Alberti, Trithemius, Vigenère, Beaufort, Variant Beaufort, Autokey, Hagelin M-209, Porta, Gronsfeld, Quagmire III |
| 8 Enigma | Enigma I / M3 / M4 |
| 9 Perfect ciphers | Vernam, one-time pad, Lorenz SZ40/42 |
| 10 Codewords | One-time code, nomenclator |
| 11 Book ciphers | Book word, book letter (Beale style), running key, KJV verse-reference words and letters, KJV passage as the key |
| 12 Computer cryptography | AES-256 (Web Crypto), RSA, SHA hashes and ECDSA signatures, Diffie-Hellman key exchange, DES, ElGamal |
| 13 Steganography | Null ciphers, Bacon's cipher, Cardan grille, invisible text, messages hidden in pictures |
| 14 Cipher wheels and devices | Mexican Army wheel, Janelle cipher, Enigma slide, Heath's dice, Braille, runes, Tengwar, hieroglyph, Ogham and Theban wheels, Confederate disk, Jefferson / M-94, Chaocipher, Solitaire |
| 15 Spy ciphers and cipher machines (1.2) | Straddling checkerboard, VIC, SIGABA, PURPLE, Nihilist cipher, Hebern rotor machine, Typex |
| 16 Stream ciphers in your pocket (1.2) | A5/1, RC4, Crypto-1, Salsa20, Trivium, ChaCha20 |
| 17 Bars, barcodes and symbol alphabets (1.4) | Bar cipher, Code 39, Code 128, EAN-13, QR code, Australia Post 4-state, symbol alphabet |

Plus a **Codebreaker** (letter counts, coincidence index, Caesar / Vigenère / substitution solvers, crib dragging)
and **Famous cryptograms**: Beale cipher no. 2 decoded live with the Declaration of Independence, and the 1977
RSA-129 "The Magic Words are Squeamish Ossifrage" message unlocked with the 1994 factors, and (1.4) Poe's Gold-Bug
parchment, Holmes's Dancing Men, the Zimmermann Telegram and the Great Cipher.

## Checked, not just drawn

Every one of the 148 codes and ciphers is tested: 382 engine checks (classic worked examples, standard published test
messages and a round trip through every cipher), 51,932 round trips through every cipher, key option and group size, and
1,378 checks in a real browser, all passing. In 1.4 every kind of barcode and QR code the studio draws (114 of them,
including all ten QR versions at all four levels) was also read back by the zbar barcode reader, letter for letter.

The Self-test page in the app runs 240 of these checks so you can watch them pass: classic worked examples (10
reproduced exactly; 2 differ for documented reasons), standard published test messages, the 1941 Operation Barbarossa Enigma message,
Enigma's double step, round trips through every cipher, AES, RSA, signatures and picture hiding, and (new in 1.1)
the published test messages for ADFGVX, Hill, Chaocipher and Solitaire, dCode's Mexican Army example and Heath's rule
for all 7,776 rolls of the dice; and (1.2) part 1 of the 1941 PURPLE message, the A5/1 reference frame, eSTREAM vectors for
Salsa20 and Trivium, Wikipedia's RC4, checkerboard, affine and Diffie-Hellman examples, the VIC key lines A to S, and Crypto-1
against the Proxmark3 crapto1 library; and (1.3) the classic DES worked example round by round, the RFC 8439 ChaCha20
examples, the Handbook of Applied Cryptography's ElGamal example, the American Cryptogram Association's AMSCO example, and
published examples for Porta, Nihilist, Quagmire III (Kryptos K1) and Fractionated Morse. While 1.3 was being built, DES and
ChaCha20 were also compared with the PyCryptodome library on 400 random keys and messages, with no differences.
`node test/vectors.js` runs the same engine checks from the command line.

Exhaustive tests: `node test/exhaustive.js` enciphers, groups (off, 3, 4, 5) and deciphers every code and cipher with
10 messages and every key option (31,088 round trips, all passing; in 8,672 of them the studio rightly refuses the setting:
mostly a test word typed where hexadecimal digits are needed, or a message too long for its cover text, or a Hill key that cannot be undone); `node test/ui-exhaustive.js` repeats that in a real
browser through the buttons, plays every step of every working model and checks the page fits the window (944 checks);
`node test/play-matches.js` and `node test/tabula.js` check that what each model highlights agrees with the result.

Honest notes: where a commonly printed worked example breaks the standard rule (Autokey, vertical Two-square,
Four-square direction), the studio follows the rule and says so. Chappe's letter-to-position table and the
M-209 and Lorenz pin settings are examples made for the studio. The Janelle cipher, Enigma slide and Heath's dice are
wooden products by Creative Crafthouse: the slide's method is the studio's reading of it (the maker keeps the instructions in
the box) and the dice faces are the studio's own, built on Heath's rule. The script wheels give each English letter one sign,
as cipher wheels do; real runes, Tengwar and hieroglyphs were written by sound. Jefferson's own disk alphabets are lost, so the
cylinder uses the US Army M-94's 25 disks. SIGABA's real rotor wirings were never published, so its wirings are examples; no
complete published VIC message with all its keys was available, so the VIC key lines are checked against the published example
and whole messages by round trips. Every Hebern rotor was wired differently, so its wiring is an example; the Kama Sutra does
not say how its letters are paired, so the keyword pairing is the studio's. DES (one block at a time, ECB) and ElGamal (no
padding) are teaching versions of the real algorithms.

## Install

Download `CodesCiphersStudio-Setup.exe` from Releases and run it, or unzip `CodesCiphersStudio-Package.zip`
and double-click `Install.cmd`. Installs for your Windows account only (no administrator rights), starts at
sign-in and is verified over HTTP; a failed install restores the previous version.

## Credits

Beale cipher 2, its solution and the Declaration of Independence: transcription by John Burkardt.
English letter-group scores counted from Shakespeare (public domain) and the Declaration.
Fonts: Noto Sans Runic and Noto Sans Ogham (The Noto Project Authors), Alcarin Tengwar (Toshi Omagari) and NewGardiner
(Mark-Jan Nederhof), all SIL Open Font License, subset and renamed; Theban from public-domain outlines on Wikimedia Commons.
See [NOTICE.md](NOTICE.md).
