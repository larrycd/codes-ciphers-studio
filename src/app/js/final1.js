/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.6, part 1: signalling (spelling alphabets, brevity codes, DTMF, heliograph and Aldis lamp, Braille as a code)
   and section 18: numbers, check digits and data codes (Hamming, Gray, Manchester, Base32/58/85, Luhn, ISBN, TFN, ABN,
   Soundex, and the number systems of Rome, the Maya, Babylon and Egypt). */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ, mod = CC.mod;
CC.chapters[18] = 'Numbers, check digits and data codes';
var need = function (ok, m) { if (!ok) throw new Error(m); };
var digits = function (s) { return String(s).replace(/[\s-]/g, ''); };

/* =====================================================================
   Section 1 - signalling
   ===================================================================== */
CC.SPELL = {
  icao: { A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu', 0: 'Zero', 1: 'One', 2: 'Two', 3: 'Tree', 4: 'Four', 5: 'Fife', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Niner' },
  ww2: { A: 'Able', B: 'Baker', C: 'Charlie', D: 'Dog', E: 'Easy', F: 'Fox', G: 'George', H: 'How', I: 'Item', J: 'Jig', K: 'King', L: 'Love', M: 'Mike', N: 'Nan', O: 'Oboe', P: 'Peter', Q: 'Queen', R: 'Roger', S: 'Sugar', T: 'Tare', U: 'Uncle', V: 'Victor', W: 'William', X: 'X-ray', Y: 'Yoke', Z: 'Zebra', 0: 'Zero', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine' }
};
CC.reg({ id: 'spelling', ch: 1, name: 'Spelling alphabets (NATO and WWII)', kind: 'code',
  keys: [{ id: 'set', label: 'Alphabet', type: 'select', def: 'icao', options: [['icao', 'NATO / ICAO (1956 to today)'], ['ww2', 'Able Baker (Allied forces, Second World War)']] }],
  about: 'Spelling alphabets give every letter a word that cannot be misheard over a crackly radio or telephone. The NATO alphabet (Alfa, Bravo, Charlie ...), adopted by the International Civil Aviation Organization in 1956, was tested on speakers of many languages so the words survive accents; numbers are said Tree, Fife and Niner. The Allied forces of the Second World War used Able, Baker, Charlie ... Word breaks are shown with /.',
  enc: function (s, k) { var T = CC.SPELL[k.set] || CC.SPELL.icao; return String(s).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().split(/ +/).filter(Boolean).map(function (w) { return w.split('').map(function (c) { return T[c]; }).join(' '); }).join(' / '); },
  dec: function (s, k) { var T = CC.SPELL[k.set] || CC.SPELL.icao, inv = {}; for (var c in T) inv[T[c].toUpperCase().replace(/-/g, '')] = c; return String(s).split('/').map(function (w) { return w.trim().split(/\s+/).filter(Boolean).map(function (x) { return inv[x.toUpperCase().replace(/[^A-Z]/g, '')] || '?'; }).join(''); }).join(' '); },
  vectors: [{ k: { set: 'icao' }, p: 'SOS 1', c: 'Sierra Oscar Sierra / One', src: 'the ICAO spelling alphabet' }],
  sample: 'Meet at gate 9'
});
CC.BREVITY = {
  q: [['QRA', 'what is the name of your station'], ['QRG', 'your exact frequency'], ['QRK', 'the readability of your signals'], ['QRL', 'I am busy'], ['QRM', 'there is interference'], ['QRN', 'there is static'], ['QRO', 'increase power'], ['QRP', 'decrease power'], ['QRQ', 'send faster'], ['QRS', 'send more slowly'], ['QRT', 'stop sending'], ['QRU', 'I have nothing for you'], ['QRV', 'I am ready'], ['QRX', 'wait'], ['QRZ', 'who is calling me'], ['QSB', 'your signals are fading'], ['QSL', 'I acknowledge receipt'], ['QSO', 'I can communicate with'], ['QSY', 'change frequency'], ['QTH', 'my location is'], ['QTR', 'the correct time is']],
  ten: [['10-1', 'receiving poorly'], ['10-2', 'receiving well'], ['10-3', 'stop transmitting'], ['10-4', 'message received'], ['10-5', 'relay message'], ['10-6', 'busy, stand by'], ['10-7', 'out of service'], ['10-8', 'in service'], ['10-9', 'repeat message'], ['10-20', 'my location is'], ['10-36', 'the correct time is']]
};
CC.reg({ id: 'brevity', ch: 1, name: 'Brevity codes (Q codes and ten-codes)', kind: 'code',
  keys: [{ id: 'set', label: 'Code', type: 'select', def: 'q', options: [['q', 'Q codes (radio and Morse operators, from 1909)'], ['ten', 'Ten-codes (US police radio, APCO 1974)']] }],
  about: 'Brevity codes squeeze common phrases into a few characters. Q codes, three letters starting with Q, were agreed for ship and shore wireless in 1909 and are still used by radio amateurs: QTH is "my location", QRT "stop sending", QSL "I acknowledge receipt". Ten-codes were devised for American police radio from the 1930s; 10-4 ("message received") passed into everyday speech. Encode swaps the phrases below for their codes; Decode swaps codes back. Only codes whose meaning is widely agreed are included: ten-codes in particular differ from place to place.',
  enc: function (s, k) { var t = String(s); (CC.BREVITY[k.set] || CC.BREVITY.q).slice().sort(function (a, b) { return b[1].length - a[1].length; }).forEach(function (p) { t = t.replace(new RegExp('\\b' + p[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), p[0]); }); return t; },
  dec: function (s, k) { var t = String(s); (CC.BREVITY[k.set] || CC.BREVITY.q).forEach(function (p) { t = t.replace(new RegExp('(^|[^A-Za-z0-9-])' + p[0].replace('-', '\\-') + '(?![0-9A-Za-z])', 'g'), '$1' + p[1]); }); return t; },
  show: function (k) { return '<table style="width:auto;margin:auto">' + (CC.BREVITY[k.set] || CC.BREVITY.q).map(function (p) { return '<tr><td style="font:14px Consolas,monospace;color:#ffd75e">' + p[0] + '</td><td>' + p[1] + '</td></tr>'; }).join('') + '</table>'; }, object: 'acakey',
  vectors: [{ k: { set: 'q' }, p: 'my location is Sydney, stop sending', c: 'QTH Sydney, QRT', src: 'the ITU Q codes' }],
  sample: 'I acknowledge receipt, my location is Brisbane, wait'
});
CC.DTMF_ROWS = [697, 770, 852, 941]; CC.DTMF_COLS = [1209, 1336, 1477, 1633]; CC.DTMF_KEYS = ['123A', '456B', '789C', '*0#D'];
CC.PHONE_LETTERS = { A: 2, B: 2, C: 2, D: 3, E: 3, F: 3, G: 4, H: 4, I: 4, J: 5, K: 5, L: 5, M: 6, N: 6, O: 6, P: 7, Q: 7, R: 7, S: 7, T: 8, U: 8, V: 8, W: 9, X: 9, Y: 9, Z: 9 };
CC.dtmfOf = function (c) { for (var r = 0; r < 4; r++) { var i = CC.DTMF_KEYS[r].indexOf(c); if (i >= 0) return [CC.DTMF_ROWS[r], CC.DTMF_COLS[i]]; } return null; };
CC.reg({ id: 'dtmf', ch: 1, name: 'Touch-tone dialling (DTMF)', kind: 'code', object: 'dtmf',
  keys: [{ id: 'letters', label: 'Letters', type: 'select', def: 'keypad', options: [['keypad', 'dial them as on a phone keypad (ABC = 2 ...)'], ['drop', 'leave them out']] }],
  about: 'Dual-tone multi-frequency signalling, introduced by Bell in 1963 as Touch-Tone: every key sends two notes at once, one for its row (697, 770, 852 or 941 Hz) and one for its column (1209, 1336, 1477 or 1633 Hz). No note is a harmonic of another, so speech rarely fools the exchange. The fourth column, A to D, was for military and network use. Press Play in the model to hear the tones; Decode reads the frequency pairs back to keys.',
  enc: function (s, k) { return String(s).toUpperCase().split('').map(function (c) { if (/[A-Z]/.test(c)) { if (k.letters === 'drop') return null; c = String(CC.PHONE_LETTERS[c]); } var f = CC.dtmfOf(c); return f ? f[0] + '+' + f[1] : null; }).filter(Boolean).join(' '); },
  dec: function (s) { return (String(s).match(/\d{3,4}\s*\+\s*\d{3,4}/g) || []).map(function (p) { var f = p.split('+').map(Number), r = CC.DTMF_ROWS.indexOf(f[0]), c = CC.DTMF_COLS.indexOf(f[1]); return r >= 0 && c >= 0 ? CC.DTMF_KEYS[r][c] : '?'; }).join(''); },
  vectors: [{ k: { letters: 'keypad' }, p: '000', c: '941+1336 941+1336 941+1336', src: 'the DTMF frequency table (Australia\'s emergency number)' }],
  sample: '131 444'
});
CC.reg({ id: 'heliograph', ch: 1, name: 'Heliograph and Aldis lamp', kind: 'code', object: 'morse',
  about: 'Morse code sent by light. The heliograph, a tilting mirror that flashed sunlight, carried messages up to 80 km on clear days; it served the British Army in India and Africa and the Australian forces in the Boer War and Palestine. The Aldis lamp (1916), a shuttered signalling lamp, still lets ships talk in radio silence. A short flash is a dot, a long one a dash, with the same spacing as Morse. Press Play in the model to watch the lamp.',
  enc: function (s) { return CC.byId.morse.enc(s); }, dec: function (s) { return CC.byId.morse.dec(s); },
  sample: 'SOS'
});
CC.BRAILLE = { A: 1, B: 12, C: 14, D: 145, E: 15, F: 124, G: 1245, H: 125, I: 24, J: 245, K: 13, L: 123, M: 134, N: 1345, O: 135, P: 1234, Q: 12345, R: 1235, S: 234, T: 2345, U: 136, V: 1236, W: 2456, X: 1346, Y: 13456, Z: 1356, ',': 2, ';': 23, ':': 25, '.': 256, '!': 235, '?': 236, "'": 3, '-': 36 };
CC.brailleCell = function (dots) { var n = 0; String(dots).split('').forEach(function (d) { n |= 1 << (+d - 1); }); return String.fromCharCode(0x2800 + n); };
CC.reg({ id: 'braillecode', ch: 1, name: 'Braille (as a code)', kind: 'code',
  about: 'Louis Braille, blinded as a boy, published his raised-dot code in 1829, aged 20. Each cell has six dot positions (1-2-3 down the left, 4-5-6 down the right). A to J use only the top four dots; K to T add dot 3; U to Z add dots 3 and 6 (W came later, as French had no W). A number sign (dots 3-4-5-6) turns A-J into the digits 1-0, and a capital sign (dot 6) marks a capital letter. This is uncontracted (grade 1) English Braille, written with the Unicode Braille characters.',
  enc: function (s) { var o = '', num = false; String(s).split('').forEach(function (c) { if (/[0-9]/.test(c)) { if (!num) { o += CC.brailleCell(3456); num = true; } o += CC.brailleCell(CC.BRAILLE['JABCDEFGHI'[+c]]); return; } if (num && /[A-Za-z]/.test(c) && 'ABCDEFGHIJ'.indexOf(c.toUpperCase()) >= 0) o += CC.brailleCell(56); num = false; if (c === ' ') { o += '\u2800'; return; } if (/[A-Z]/.test(c)) { o += CC.brailleCell(6); c = c.toLowerCase(); } var d = CC.BRAILLE[c.toUpperCase()]; if (d) o += CC.brailleCell(d); }); return o; },
  dec: function (s) { var inv = {}; for (var c in CC.BRAILLE) inv[CC.brailleCell(CC.BRAILLE[c])] = c; var o = '', num = false, cap = false; Array.from(String(s)).forEach(function (ch) { if (ch === '\u2800' || ch === ' ') { o += ' '; num = false; return; } if (ch === CC.brailleCell(3456)) { num = true; return; } if (ch === CC.brailleCell(56)) { num = false; return; } if (ch === CC.brailleCell(6)) { cap = true; return; } var x = inv[ch]; if (!x) { o += '?'; return; } if (num && 'ABCDEFGHIJ'.indexOf(x) >= 0) { o += '1234567890'['ABCDEFGHIJ'.indexOf(x)]; return; } num = false; o += cap ? x : x.toLowerCase(); cap = false; }); return o; },
  vectors: [{ k: {}, p: 'Hi 12', c: '\u2820\u2813\u280a\u2800\u283c\u2801\u2803', src: 'Unicode Braille patterns for capital H, i, space, number sign, 1, 2' }],
  sample: 'Louis Braille, 1829'
});

/* =====================================================================
   Section 18 - numbers, check digits and data codes
   ===================================================================== */
var bitsOf = function (s) { return CC.utf8(s).map(function (b) { return ('0000000' + b.toString(2)).slice(-8); }).join(''); };
var unbits = function (b) { var o = []; for (var i = 0; i + 8 <= b.length; i += 8) o.push(parseInt(b.substr(i, 8), 2)); return CC.unutf8(o); };
/* Hamming (7,4): four data bits, three parity bits; any single flipped bit is found and corrected */
CC.ham = function (d) { var b = d.split('').map(Number), p1 = b[0] ^ b[1] ^ b[3], p2 = b[0] ^ b[2] ^ b[3], p3 = b[1] ^ b[2] ^ b[3]; return '' + p1 + p2 + b[0] + p3 + b[1] + b[2] + b[3]; };
CC.reg({ id: 'hamming', ch: 18, name: 'Hamming code (7,4)', kind: 'code',
  keys: [{ id: 'noise', label: 'Damage: flip one bit in every n-th codeword (0 = none)', type: 'number', def: 0, min: 0, max: 20 }],
  about: 'Richard Hamming, tired of the Bell Labs computer stopping on weekends at every misread punched card, invented error-correcting codes in 1950. Each four bits of data get three parity bits, at positions 1, 2 and 4 of a seven-bit codeword, each checking a different set of positions. If one bit is damaged, the three checks that fail spell out its position in binary, so the receiver flips it back. The message is turned into bytes, then four-bit halves; set the damage key to flip a bit and watch Decode repair it.',
  enc: function (s, k) { var b = bitsOf(s), o = [], n = +k.noise || 0; for (var i = 0; i < b.length; i += 4) o.push(CC.ham(b.substr(i, 4))); if (n) o = o.map(function (w, j) { if ((j + 1) % n) return w; var p = j % 7; return w.slice(0, p) + (w[p] === '0' ? '1' : '0') + w.slice(p + 1); }); if (n) this.lastNote = 'A bit was flipped in every ' + n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th') + ' codeword. Decode will find and repair them.'; return o.join(' '); },
  dec: function (s) { var w = String(s).replace(/[^01]/g, ''), d = '', fixed = 0; for (var i = 0; i + 7 <= w.length; i += 7) { var c = w.substr(i, 7).split('').map(Number), s1 = c[0] ^ c[2] ^ c[4] ^ c[6], s2 = c[1] ^ c[2] ^ c[5] ^ c[6], s3 = c[3] ^ c[4] ^ c[5] ^ c[6], pos = s1 + 2 * s2 + 4 * s3; if (pos) { c[pos - 1] ^= 1; fixed++; } d += '' + c[2] + c[4] + c[5] + c[6]; } this.lastNote = fixed ? fixed + ' damaged bit' + (fixed > 1 ? 's were' : ' was') + ' found and corrected.' : 'No damage found.'; return unbits(d); },
  vectors: [{ k: { noise: 0 }, p: 'A', c: '1001100 1101001', src: 'Hamming (7,4) with parity at positions 1, 2 and 4: A = 0100 0001' }],
  sample: 'Hello'
});
CC.reg({ id: 'graycode', ch: 18, name: 'Gray code', kind: 'code',
  keys: [{ id: 'bits', label: 'Bits', type: 'number', def: 8, min: 2, max: 16 }],
  about: 'Frank Gray of Bell Labs patented this way of counting in binary in 1953: from each number to the next, only one bit changes (0 000, 1 001, 2 011, 3 010, 4 110 ...). A rotating shaft encoder or a robot\'s position sensor read halfway between two positions can then be wrong by only one step, never wildly. To make it, take the number and XOR it with itself shifted right by one. Type numbers separated by spaces.',
  enc: function (s, k) { var n = +k.bits || 8; return (String(s).match(/\d+/g) || []).map(function (x) { var v = +x; need(v < Math.pow(2, n), x + ' needs more than ' + n + ' bits.'); return ('0'.repeat(n) + (v ^ (v >> 1)).toString(2)).slice(-n); }).join(' '); },
  dec: function (s) { return (String(s).match(/[01]+/g) || []).map(function (g) { var v = parseInt(g, 2), b = v; for (var sh = v >> 1; sh; sh >>= 1) b ^= sh; return String(b); }).join(' '); },
  vectors: [{ k: { bits: 3 }, p: '0 1 2 3 4 5 6 7', c: '000 001 011 010 110 111 101 100', src: 'the 3-bit Gray code' }],
  sample: '0 1 2 3 4 5 6 7 8 9 10'
});
CC.reg({ id: 'manchester', ch: 18, name: 'Manchester code', kind: 'code',
  keys: [{ id: 'conv', label: 'Convention', type: 'select', def: 'ieee', options: [['ieee', 'IEEE 802.3 (Ethernet): 0 = high-low, 1 = low-high'], ['thomas', 'G. E. Thomas (1949): 0 = low-high, 1 = high-low']] }],
  about: 'Devised for the Manchester Mark 1 computer\'s magnetic drum in 1949, and used by early Ethernet: every bit is sent as a change in the middle of its time slot, high-to-low or low-to-high, so the receiver can keep its clock in step from the signal itself and long runs of 0s or 1s never look like a dead line. The cost is twice the bandwidth. The two conventions use opposite directions. Here 1 is high and 0 is low, two half-slots per bit.',
  enc: function (s, k) { var t = k.conv === 'thomas'; return bitsOf(s).split('').map(function (b) { return (b === '1') !== t ? '01' : '10'; }).join(' '); },
  dec: function (s, k) { var t = k.conv === 'thomas', p = String(s).replace(/[^01]/g, ''), b = ''; for (var i = 0; i + 1 < p.length; i += 2) { var h = p.substr(i, 2); need(h === '01' || h === '10', 'Every Manchester bit has a change in the middle (01 or 10); ' + h + ' is not one.'); b += (h === '01') !== t ? '1' : '0'; } return unbits(b); },
  vectors: [{ k: { conv: 'ieee' }, p: 'A', c: '10 01 10 10 10 10 10 01', src: 'IEEE 802.3 convention: A = 01000001' }],
  sample: 'OK'
});
/* Base32 (RFC 4648), Base58 (Bitcoin), Ascii85 (Adobe) */
var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
CC.base32 = function (b) { var bits = b.map(function (x) { return ('0000000' + x.toString(2)).slice(-8); }).join(''), o = ''; for (var i = 0; i < bits.length; i += 5) o += B32[parseInt((bits.substr(i, 5) + '0000').slice(0, 5), 2)]; while (o.length % 8) o += '='; return o; };
CC.unbase32 = function (s) { var t = String(s).toUpperCase().replace(/[^A-Z2-7]/g, ''), bits = t.split('').map(function (c) { return ('0000' + B32.indexOf(c).toString(2)).slice(-5); }).join(''), o = []; for (var i = 0; i + 8 <= bits.length; i += 8) o.push(parseInt(bits.substr(i, 8), 2)); return o; };
CC.base58 = function (b) { var n = 0n; b.forEach(function (x) { n = n * 256n + BigInt(x); }); var o = ''; while (n > 0n) { o = B58[Number(n % 58n)] + o; n /= 58n; } for (var i = 0; i < b.length && b[i] === 0; i++) o = '1' + o; return o; };
CC.unbase58 = function (s) { var t = String(s).trim(), n = 0n; for (var i = 0; i < t.length; i++) { var v = B58.indexOf(t[i]); need(v >= 0, '"' + t[i] + '" is not a Base58 character (0, O, I and l are left out on purpose).'); n = n * 58n + BigInt(v); } var o = []; while (n > 0n) { o.unshift(Number(n % 256n)); n /= 256n; } for (i = 0; i < t.length && t[i] === '1'; i++) o.unshift(0); return o; };
CC.ascii85 = function (b) { var o = ''; for (var i = 0; i < b.length; i += 4) { var n = Math.min(4, b.length - i), v = 0; for (var j = 0; j < 4; j++) v = v * 256 + (b[i + j] || 0); if (v === 0 && n === 4) { o += 'z'; continue; } var g = ''; for (j = 0; j < 5; j++) { g = String.fromCharCode(33 + v % 85) + g; v = Math.floor(v / 85); } o += g.slice(0, n + 1); } return o; };
CC.unascii85 = function (s) { var t = String(s).replace(/^<~|~>$/g, '').replace(/\s/g, '').replace(/z/g, '!!!!!'), o = []; for (var i = 0; i < t.length; i += 5) { var g = t.substr(i, 5), n = g.length; g = (g + 'uuuu').slice(0, 5); var v = 0; for (var j = 0; j < 5; j++) v = v * 85 + (g.charCodeAt(j) - 33); var by = [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; o = o.concat(by.slice(0, n - 1)); } return o; };
CC.reg({ id: 'baseN', ch: 18, name: 'Base32, Base58 and Ascii85', kind: 'code',
  keys: [{ id: 'base', label: 'Encoding', type: 'select', def: '32', options: [['32', 'Base32 (RFC 4648)'], ['58', 'Base58 (Bitcoin addresses)'], ['85', 'Ascii85 (PostScript and PDF)']] }],
  about: 'Ways of writing any bytes as plain printable characters, cousins of the Base64 in section 1. Base32 uses A-Z and 2-7 only, so it survives being read aloud or typed into anything that ignores capitals; it is how authenticator-app secrets are written. Base58, from Bitcoin (2009), leaves out 0, O, I and l, which look alike, and has no punctuation, so an address can be copied by hand. Ascii85, from Adobe\'s PostScript, packs four bytes into five characters, the tightest of the three.',
  enc: function (s, k) { var b = CC.utf8(s); return k.base === '58' ? CC.base58(b) : k.base === '85' ? CC.ascii85(b) : CC.base32(b); },
  dec: function (s, k) { return CC.unutf8(k.base === '58' ? CC.unbase58(s) : k.base === '85' ? CC.unascii85(s) : CC.unbase32(s)); },
  vectors: [{ k: { base: '32' }, p: 'foobar', c: 'MZXW6YTBOI======', src: 'RFC 4648 test vector' }, { k: { base: '58' }, p: 'Hello World!', c: '2NEpo7TZRRrLZSi2U', src: 'the common Base58 test string' }, { k: { base: '85' }, p: 'Man ', c: '9jqo^', src: 'Wikipedia\'s Ascii85 example' }],
  sample: 'Codes & Ciphers'
});
/* check digits */
CC.luhnSum = function (d) { var s = 0; d.split('').reverse().forEach(function (c, i) { var x = +c; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; }); return s; };
CC.reg({ id: 'luhn', ch: 18, name: 'Luhn check digit (credit cards)', kind: 'code',
  about: 'Hans Peter Luhn of IBM patented this check in 1960. It is on every credit and debit card number and on many identity numbers. From the right, every second digit is doubled (9 taken off if it passes 9) and everything is added up; the last digit makes the total a multiple of 10. It catches any single wrong digit and almost every swap of two neighbouring digits. Encode adds the check digit; Decode checks a full number.',
  enc: function (s) { var d = digits(s); need(/^\d+$/.test(d), 'Type digits only.'); return d + (10 - CC.luhnSum(d + '0') % 10) % 10; },
  dec: function (s) { var d = digits(s); need(/^\d{2,}$/.test(d), 'Type a number with its check digit.'); this.lastNote = CC.luhnSum(d) % 10 === 0 ? 'Valid: the Luhn check passes.' : 'NOT valid: a digit is wrong or two are swapped.'; return d; },
  vectors: [{ k: {}, p: '7992739871', c: '79927398713', src: 'Wikipedia\'s Luhn example', dir: 'enc' }],
  sample: '4111 1111 1111 111'
});
CC.reg({ id: 'isbn', ch: 18, name: 'ISBN check digit (books)', kind: 'code',
  about: 'The International Standard Book Number. The old ten-digit ISBN (1970) weights the digits 10, 9, 8 ... 1 and makes the total divisible by 11, so its check digit can be X (meaning 10). Since 2007 books have 13 digits starting 978 or 979, checked like a shop barcode (EAN-13): weights 1, 3, 1, 3 ... to a multiple of 10. Type 9 or 12 digits to get the check digit, or a whole ISBN to check it.',
  enc: function (s) { var d = digits(s).toUpperCase(); if (/^\d{9}$/.test(d)) { var t = 0; for (var i = 0; i < 9; i++) t += (10 - i) * +d[i]; var c = (11 - t % 11) % 11; return d + (c === 10 ? 'X' : c); } need(/^\d{12}$/.test(d), 'Type 9 digits (ISBN-10) or 12 digits (ISBN-13) to get the check digit.'); return d + CC.eanCheck(d); },
  dec: function (s) { var d = digits(s).toUpperCase(), ok; if (/^\d{9}[\dX]$/.test(d)) { var t = 0; for (var i = 0; i < 10; i++) t += (10 - i) * (d[i] === 'X' ? 10 : +d[i]); ok = t % 11 === 0; } else { need(/^\d{13}$/.test(d), 'An ISBN has 10 or 13 characters.'); ok = CC.eanCheck(d) === d[12]; } this.lastNote = ok ? 'Valid ISBN.' : 'NOT a valid ISBN: a digit is wrong.'; return d; },
  vectors: [{ k: {}, p: '030640615', c: '0306406152', src: 'Wikipedia\'s ISBN-10 example', dir: 'enc' }, { k: {}, p: '978030640615', c: '9780306406157', src: 'Wikipedia\'s ISBN-13 example', dir: 'enc' }],
  sample: '978014300723'
});
CC.tfnOk = function (d) { var w = [1, 4, 3, 7, 5, 8, 6, 9, 10], s = 0; for (var i = 0; i < 9; i++) s += w[i] * +d[i]; return s % 11 === 0; };
CC.abnOk = function (d) { var w = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19], s = 0; for (var i = 0; i < 11; i++) s += w[i] * (+d[i] - (i === 0 ? 1 : 0)); return s % 89 === 0; };
CC.reg({ id: 'ausnumbers', ch: 18, name: 'Australian TFN and ABN checks', kind: 'code',
  keys: [{ id: 'kind', label: 'Number', type: 'select', def: 'abn', options: [['abn', 'ABN (Australian Business Number, 11 digits)'], ['tfn', 'TFN (Tax File Number, 9 digits)']] }],
  about: 'Australian Taxation Office numbers carry their own check. A Tax File Number is valid when its nine digits, weighted 1, 4, 3, 7, 5, 8, 6, 9, 10, add up to a multiple of 11. An ABN takes 1 from its first digit, weights the eleven digits 10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19 and must total a multiple of 89; its first two digits are the check. Encode finds the check digits for the rest of a number; Decode checks a whole one. A number that passes may still not be issued: the check only catches typing mistakes.',
  enc: function (s, k) { var d = digits(s); if (k.kind === 'tfn') { need(/^\d{8}$/.test(d), 'Type the first 8 digits of a TFN.'); for (var c = 0; c < 10; c++) if (CC.tfnOk(d + c)) return d + c; throw new Error('No last digit makes ' + d + ' a valid TFN.'); } need(/^\d{9}$/.test(d), 'Type the last 9 digits of an ABN; the first two (the check) are worked out.'); for (var x = 10; x < 100; x++) if (CC.abnOk(x + d)) return x + d; throw new Error('No check digits make this a valid ABN.'); },
  dec: function (s, k) { var d = digits(s), ok; if (k.kind === 'tfn') { need(/^\d{9}$/.test(d), 'A TFN has 9 digits.'); ok = CC.tfnOk(d); } else { need(/^\d{11}$/.test(d), 'An ABN has 11 digits.'); ok = CC.abnOk(d); } this.lastNote = ok ? 'The check passes.' : 'The check FAILS: a digit is wrong.'; return d; },
  vectors: [{ k: { kind: 'abn' }, p: '824753556', c: '51824753556', src: 'the ATO\'s ABN example 51 824 753 556', dir: 'enc' }, { k: { kind: 'tfn' }, p: '12345678', c: '123456782', src: 'the commonly cited valid TFN 123 456 782', dir: 'enc' }],
  sample: '824753556'
});
CC.soundex = function (w) { var t = CC.letters(w); if (!t) return ''; var code = { B: 1, F: 1, P: 1, V: 1, C: 2, G: 2, J: 2, K: 2, Q: 2, S: 2, X: 2, Z: 2, D: 3, T: 3, L: 4, M: 5, N: 5, R: 6 }, o = t[0], last = code[t[0]] || 0; for (var i = 1; i < t.length && o.length < 4; i++) { var c = t[i], v = code[c] || 0; if (c === 'H' || c === 'W') continue; if (v && v !== last) o += v; last = v; } return (o + '000').slice(0, 4); };
CC.reg({ id: 'soundex', ch: 18, name: 'Soundex (names that sound alike)', kind: 'tool',
  about: 'Patented by Robert Russell and Margaret Odell in 1918 and used to index the US censuses, Soundex turns a surname into a letter and three digits so that names that sound alike file together: Robert and Rupert are both R163. Vowels, H, W and Y are dropped after the first letter, similar consonants share a digit, and a run of the same digit counts once (also across an H or W). It is a code that cannot be reversed: Reverse only lists the digit groups.',
  enc: function (s) { return String(s).split(/[^A-Za-z']+/).filter(Boolean).map(CC.soundex).join(' '); },
  dec: function (s) { this.lastNote = 'Soundex cannot be reversed: many names share each code. 1 = B F P V, 2 = C G J K Q S X Z, 3 = D T, 4 = L, 5 = M N, 6 = R.'; return String(s); },
  vectors: [{ k: {}, p: 'Robert Rupert Tymczak Pfister', c: 'R163 R163 T522 P236', src: 'the US National Archives\' Soundex examples', dir: 'enc' }],
  sample: 'Dalton Dolton Smith Smyth'
});
/* number systems */
CC.roman = function (n) { need(n >= 1 && n <= 3999, 'Roman numerals here run from 1 to 3999.'); var v = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1], r = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'], o = ''; v.forEach(function (x, i) { while (n >= x) { o += r[i]; n -= x; } }); return o; };
CC.unroman = function (s) { var m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, t = s.toUpperCase(), n = 0; for (var i = 0; i < t.length; i++) { var a = m[t[i]], b = m[t[i + 1]] || 0; n += a < b ? -a : a; } return n; };
CC.EGYPT = ['\u{133FA}', '\u{13386}', '\u{13362}', '\u{131BC}', '\u{130AD}', '\u{13190}', '\u{13068}'];
CC.NUMSYS = { roman: 'Roman', mayan: 'Maya', babylonian: 'Babylonian', egyptian: 'Egyptian hieroglyphic' };
CC.numTo = function (n, sys) {
  if (sys === 'roman') return CC.roman(n);
  if (sys === 'egyptian') { need(n >= 1 && n < 10000000, 'Egyptian numerals here run from 1 to 9,999,999.'); var o = ''; for (var p = 6; p >= 0; p--) { var d = Math.floor(n / Math.pow(10, p)) % 10; o += CC.EGYPT[p].repeat(d); } return o; }
  var base = sys === 'mayan' ? 20 : 60, g = []; need(n >= 0 && n < Math.pow(base, 5), 'That number is too large to show here.'); do { g.unshift(n % base); n = Math.floor(n / base); } while (n > 0); return g.join(sys === 'mayan' ? '.' : ',');
};
CC.numFrom = function (s, sys) {
  if (sys === 'roman') return CC.unroman(s);
  if (sys === 'egyptian') { var n = 0; Array.from(s).forEach(function (c) { var p = CC.EGYPT.indexOf(c); if (p >= 0) n += Math.pow(10, p); }); return n; }
  var base = sys === 'mayan' ? 20 : 60; return String(s).split(/[.,]/).reduce(function (a, x) { return a * base + (+x || 0); }, 0);
};
CC.reg({ id: 'numerals', ch: 18, name: 'Number systems: Roman, Maya, Babylonian, Egyptian', kind: 'code', object: 'numerals',
  keys: [{ id: 'sys', label: 'Number system', type: 'select', def: 'mayan', options: [['mayan', 'Maya (base 20, dots and bars)'], ['babylonian', 'Babylonian (base 60, wedges)'], ['egyptian', 'Egyptian hieroglyphic (powers of ten)'], ['roman', 'Roman']] }],
  about: 'Four ways of writing numbers. The Maya counted in twenties with dots (1), bars (5) and a shell for zero, stacking the places upwards; they had a true zero by the 4th century. The Babylonians (from about 2000 BC) counted in sixties with two wedges, one for 1 and one for 10, which is why there are 60 minutes in an hour and 360 degrees in a circle; the text form here writes each place as a number, separated by commas. Egyptian hieroglyphs repeat a sign for each power of ten: a stroke, a heel bone, a coil of rope, a lotus, a finger, a tadpole and the god Heh for a million. Romans wrote I, V, X, L, C, D, M, with IV for 4. Type numbers; the model draws them.',
  enc: function (s, k) { return String(s).replace(/\d+/g, function (x) { return CC.numTo(+x, k.sys); }); },
  dec: function (s, k) { var sys = k.sys; if (sys === 'roman') return String(s).replace(/\b[IVXLCDM]+\b/gi, function (x) { return String(CC.unroman(x)); }); if (sys === 'egyptian') return String(s).replace(/[\u{13000}-\u{1342F}]+/gu, function (x) { return String(CC.numFrom(x, sys)); }); return String(s).replace(/\d+(?:[.,]\d+)*/g, function (x) { return String(CC.numFrom(x, sys)); }); },
  vectors: [{ k: { sys: 'roman' }, p: '1984', c: 'MCMLXXXIV', src: 'Roman numerals' }, { k: { sys: 'mayan' }, p: '400', c: '1.0.0', src: 'base 20: 400 = 1 x 20 x 20' }, { k: { sys: 'babylonian' }, p: '3661', c: '1,1,1', src: 'base 60: 3661 = 3600 + 60 + 1' }],
  sample: 'Australia Day 26 January 1788'
});

var gm = CC.groupMode;
CC.groupMode = function (d, k) { if (/^(spelling|brevity|dtmf|braillecode|hamming|graycode|manchester|baseN|luhn|isbn|ausnumbers|soundex|numerals)$/.test(d.id)) return 'This code is not put into groups.'; if (d.id === 'heliograph') return gm(CC.byId.morse, k); return gm(d, k); };

if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
