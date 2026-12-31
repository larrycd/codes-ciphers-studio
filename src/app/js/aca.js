/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.5: the American Cryptogram Association's standard cipher types not already in the studio. Each one follows the
   ACA's own description and, where the ACA's sheet has a legible worked example, reproduces it (see Self-test). */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ, mod = CC.mod;
var A25 = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
var L = function (s) { return CC.letters(s); };
var L25 = function (s) { return CC.letters(s).replace(/J/g, 'I'); };
var rankOf = function (key) { var r = CC.keyOrder(key); return r; }; /* rank (0-based) of each column */
var orderOf = function (key) { var r = CC.keyOrder(key), o = []; r.forEach(function (x, i) { o[x] = i; }); return o; }; /* columns in key order */
var need = function (ok, msg) { if (!ok) throw new Error(msg); };
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
var sqHTML = function (cells, n, title) { var h = '<table style="width:auto;margin:4px auto;font:15px Consolas,monospace">' + (title ? '<caption class="hint">' + esc(title) + '</caption>' : ''); for (var r = 0; r < cells.length / n; r++) { h += '<tr>'; for (var c = 0; c < n; c++) h += '<td style="padding:2px 7px;text-align:center;border:1px solid #2c3638">' + esc(cells[r * n + c] || '') + '</td>'; h += '</tr>'; } return h + '</table>'; };
var line = function (label, s) { return '<div style="font:14px Consolas,monospace;margin:2px 0"><span class="hint">' + esc(label) + '</span> ' + esc(s) + '</div>'; };
function reg(d) { d.object = d.object || 'acakey'; d.aca = true; return CC.reg(d); }
CC.ACA_SRC = 'American Cryptogram Association, cipher-type sheet';

/* =====================================================================
   Section 3 - substitution
   ===================================================================== */
/* Condi: keyed alphabet; each letter moves by the position (1-26) of the plaintext letter before it */
CC.condiAlpha = function (k) { var a = CC.keyAlpha(k.key || ''), s = mod(+k.shift || 0, 26); return a.slice(26 - s) + a.slice(0, 26 - s); };
reg({ id: 'condi', ch: 3, name: 'Condi (consecutive digits)', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'STRANGE' }, { id: 'shift', label: 'Keyed alphabet slid right by', type: 'number', def: 5, min: 0, max: 25 }, { id: 'start', label: 'First offset', type: 'number', def: 25, min: 1, max: 26 }],
  about: 'An ACA cipher. A keyed alphabet is written out (here it may also be slid along). The first letter is moved along it by the agreed first offset; after that, each letter is moved by the position, 1 to 26, of the plaintext letter before it in the keyed alphabet, so the key runs off the message itself. Word breaks are kept.',
  enc: function (s, k) { var A = CC.condiAlpha(k), off = +k.start || 0; return CC.mapText(s, function (c) { var i = A.indexOf(c), o = A[mod(i + off, 26)]; off = i + 1; return o; }); },
  dec: function (s, k) { var A = CC.condiAlpha(k), off = +k.start || 0; return CC.mapText(s, function (c) { var p = A[mod(A.indexOf(c) - off, 26)]; off = A.indexOf(p) + 1; return p; }); },
  show: function (k) { return line('Keyed alphabet:', CC.condiAlpha(k).split('').join(' ')); },
  vectors: [{ k: { key: 'STRANGE', shift: 5, start: 25 }, p: 'Ours is a very green past', c: 'MORCPPDNBKEDJKPMRTDB', src: CC.ACA_SRC + ' (opening of the Condi example)', dir: 'enc' }],
  sample: 'One of our pastimes is solving ciphers'
});
/* Key phrase: a 26-letter phrase, letter for letter under A-Z; letters may repeat, so decoding gives choices */
CC.kpPhrase = function (k) { var p = L(k.phrase); need(p.length >= 26, 'The key phrase needs at least 26 letters (only the first 26 are used).'); return p.slice(0, 26); };
reg({ id: 'keyphrase', ch: 3, name: 'Key phrase', kind: 'cipher',
  keys: [{ id: 'phrase', label: 'Key phrase (first 26 letters used)', type: 'text', def: 'GIVE ME LIBERTY OR GIVE ME DEATH' }],
  about: 'An ACA cipher. The first 26 letters of a phrase are written under the plain alphabet A-Z and used as the cipher alphabet. Because a phrase repeats letters, one cipher letter can stand for several plain letters, which makes the cipher harder to solve but also means Decipher offers choices, shown in brackets.',
  enc: function (s, k) { var P = CC.kpPhrase(k); return CC.mapText(s, function (c, i) { return P[i]; }); },
  dec: function (s, k) { var P = CC.kpPhrase(k), amb = 0; var o = String(s).toUpperCase().replace(/[A-Z]/g, function (c) { var m = ''; for (var i = 0; i < 26; i++) if (P[i] === c) m += AZ[i]; if (m.length > 1) amb++; return m.length === 1 ? m : '[' + (m || '?') + ']'; }); this.lastNote = amb ? amb + ' letters could be more than one plain letter (in brackets): pick the reading that makes sense.' : ''; return o; },
  show: function (k) { try { return line('Plain: ', AZ.split('').join(' ')) + line('Cipher:', CC.kpPhrase(k).split('').join(' ')); } catch (e) { return ''; } },
  vectors: [{ k: { phrase: 'GIVEMELIBERTYORGIVEMEDEATH' }, p: 'a cipher text letter may stand for', c: 'G VBGIMV MMAM TMMMMV YGT EMGOE ERV', src: CC.ACA_SRC, dir: 'enc' }],
  sample: 'Meet me at the north gate'
});
/* Numbered key: a key phrase plus the missing letters, numbered from 00; a letter may take any of its numbers */
CC.nkExt = function (k) { var p = L(k.phrase), miss = AZ.split('').filter(function (c) { return p.indexOf(c) < 0; }).join(''); return p + miss; };
reg({ id: 'numberedkey', ch: 3, name: 'Numbered key', kind: 'cipher', random: true,
  keys: [{ id: 'phrase', label: 'Key phrase', type: 'text', def: 'I like ciphers' }, { id: 'start', label: 'Numbering starts at letter number (1 = first)', type: 'number', def: 19, min: 1, max: 99 }],
  about: 'An ACA cipher. Write a key phrase, add the letters it does not contain, and number the whole line from 00, starting anywhere and wrapping round. Each plain letter is replaced by one of its numbers, chosen freely, so common letters can hide behind several numbers.',
  enc: function (s, k) { var E = CC.nkExt(k), n = E.length, st = mod((+k.start || 1) - 1, n); var t = L(s); return t.split('').map(function (c) { var opts = []; for (var i = 0; i < n; i++) if (E[i] === c) opts.push(mod(i - st, n)); return ('0' + opts[CC.rand(opts.length)]).slice(-2); }).join(' '); },
  dec: function (s, k) { var E = CC.nkExt(k), n = E.length, st = mod((+k.start || 1) - 1, n); return (String(s).match(/\d+/g) || []).map(function (x) { return E[mod(+x + st, n)] || '?'; }).join(''); },
  show: function (k) { var E = CC.nkExt(k), n = E.length, st = mod((+k.start || 1) - 1, n); return sqHTML(E.split('').map(function (c, i) { return c + ' ' + ('0' + mod(i - st, n)).slice(-2); }), 10); },
  vectors: [{ k: { phrase: 'I like ciphers', start: 19 }, p: 'The road to success is always under construction', c: '04 19 20 21 02 23 25 04 02 22 05 16 16 15 22 22 11 22 23 12 07 23 09 22 05 01 25 20 21 16 02 01 22 04 21 05 16 04 17 02 01', src: CC.ACA_SRC, dir: 'dec' }],
  sample: 'Send help at once'
});
/* Grandpre: an 8x8 square of eight 8-letter words; each letter is written as row and column of any of its places */
CC.gpSquare = function (k) { var w = String(k.words || '').toUpperCase().split(/[^A-Z]+/).filter(Boolean); need(w.length >= 6 && w.every(function (x) { return x.length === w.length; }), 'Grandpré needs 6 to 10 words, all as long as there are words (for example eight 8-letter words).'); return w; };
reg({ id: 'grandpre', ch: 3, name: 'Grandpré', kind: 'cipher', random: true,
  keys: [{ id: 'words', label: 'Square words (one per row)', type: 'text', def: 'LADYBUGS AZIMUTHS CALFSKIN QUACKISH UNJOVIAL EVULSION ROWDYISM SEXTUPLY', wide: true }],
  about: 'An ACA cipher. Eight 8-letter words are stacked into a square (their first letters often spell a ninth word: here LACQUERS). Each plain letter is written as its row and column, 11 to 88, and a letter that appears in several places can be written any of those ways, which flattens the letter counts.',
  enc: function (s, k) { var W = CC.gpSquare(k), pos = {}; W.forEach(function (w, r) { w.split('').forEach(function (c, cc) { (pos[c] = pos[c] || []).push((r + 1) + '' + (cc + 1)); }); }); var miss = {}; var o = L(s).split('').map(function (c) { var p = pos[c]; if (!p) { miss[c] = 1; return '??'; } return p[CC.rand(p.length)]; }).join(' '); var m = Object.keys(miss); if (m.length) this.lastNote = 'The square has no ' + m.join(', ') + '; those letters are written ??.'; return o; },
  dec: function (s, k) { var W = CC.gpSquare(k); return (String(s).match(/\d\d/g) || []).map(function (x) { var w = W[+x[0] - 1]; return (w && w[+x[1] - 1]) || '?'; }).join(''); },
  show: function (k) { try { var W = CC.gpSquare(k); return sqHTML(W.join('').split(''), W.length, 'rows and columns numbered from 1'); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'thefirstcolum', c: '84 27 82 34 56 71 77 26 44 54 64 63 78', src: CC.ACA_SRC, dir: 'dec' }],
  sample: 'Each letter has many numbers'
});
/* Monome-dinome: a 3x8 grid; top-row letters are one digit, the rest two (row digit + column digit) */
CC.mdGrid = function (k) {
  var cd = String(k.cols || '').replace(/\D/g, ''), rd = String(k.rows || '').replace(/\D/g, '');
  need(cd.length === 8 && rd.length === 2 && CC.dedupe(cd + rd).length === 10, 'Monome-dinome needs 8 column digits and 2 row digits, using each of 0-9 once (for example 18927054 and 63).');
  var top = CC.dedupe(L25(k.key)).slice(0, 8); need(top.length === 8, 'The keyword needs at least 8 different letters for the top row.');
  var rest = A25.replace('Z', '').split('').filter(function (c) { return top.indexOf(c) < 0; }).join('');
  return { top: top, rest: rest, cd: cd, rd: rd };
};
reg({ id: 'monomedinome', ch: 3, name: 'Monome-dinome', kind: 'cipher',
  keys: [{ id: 'key', label: 'Top-row keyword (8 different letters)', type: 'text', def: 'NOTARIES' }, { id: 'cols', label: 'Column digits', type: 'text', def: '18927054' }, { id: 'rows', label: 'Row digits', type: 'text', def: '63' }],
  about: 'An ACA cipher, a cousin of the straddling checkerboard. A 3 x 8 grid holds 24 letters (I and J share, and Z is written as S... here simply left out). The eight top-row letters, chosen to be common ones, are written as a single digit; the others as two digits, row then column. The two row digits never head a column, so the reader always knows when a pair starts.',
  enc: function (s, k) { var G2 = CC.mdGrid(k); return L25(s).replace(/Z/g, 'S').split('').map(function (c) { var i = G2.top.indexOf(c); if (i >= 0) return G2.cd[i]; i = G2.rest.indexOf(c); return G2.rd[Math.floor(i / 8)] + G2.cd[i % 8]; }).join(' '); },
  dec: function (s, k) { var G2 = CC.mdGrid(k), d = String(s).replace(/\D/g, ''), o = ''; for (var i = 0; i < d.length; i++) { var r = G2.rd.indexOf(d[i]); if (r >= 0) { o += G2.rest[r * 8 + G2.cd.indexOf(d[i + 1])] || '?'; i++; } else o += G2.top[G2.cd.indexOf(d[i])] || '?'; } return o; },
  show: function (k) { try { var G2 = CC.mdGrid(k); return sqHTML([''].concat(G2.cd.split(''), [' '], G2.top.split(''), [G2.rd[0]], G2.rest.slice(0, 8).split(''), [G2.rd[1]], G2.rest.slice(8).split('')), 9); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'tencipher text', c: '9 5 1 68 0 38 60 5 7 9 5 35 9', src: CC.ACA_SRC }],
  sample: 'High frequency keys'
});
/* Tridigital: a 10-letter keyword numbers ten columns; the alphabet fills nine of them; the tenth digit marks word breaks */
CC.tdKey = function (k) { var w = L(k.key); need(w.length === 10, 'Tridigital needs a 10-letter keyword (for example NOVELCRAFT).'); var r = rankOf(w).map(function (x) { return String((x + 1) % 10); }); var A = CC.keyAlpha(k.alpha || ''), col = {}; for (var i = 0; i < 26; i++) col[A[i]] = r[i % 9]; return { digits: r, col: col, A: A }; };
reg({ id: 'tridigital', ch: 3, name: 'Tridigital', kind: 'cipher',
  keys: [{ id: 'key', label: 'Numbering keyword (10 letters)', type: 'text', def: 'NOVELCRAFT' }, { id: 'alpha', label: 'Alphabet keyword', type: 'text', def: 'DRAGONFLY' }],
  about: 'An ACA cipher. A keyword alphabet is written in three rows of nine under the digits of a 10-letter numbering keyword; each letter becomes the digit over its column, and the digit over the empty tenth column marks the break between words. Three letters share each digit, so Decipher shows the choices in brackets: the reader picks the words that make sense.',
  enc: function (s, k) { var T = CC.tdKey(k); return String(s).toUpperCase().replace(/[^A-Z ]/g, '').trim().split(/ +/).filter(Boolean).map(function (w) { return w.split('').map(function (c) { return T.col[c]; }).join(''); }).join(T.digits[9]); },
  dec: function (s, k) { var T = CC.tdKey(k), d = String(s).replace(/\D/g, ''); this.lastNote = 'Each digit stands for up to three letters; choose the ones that make words.'; return d.split('').map(function (x) { if (x === T.digits[9]) return ' '; var m = T.A.split('').filter(function (c) { return T.col[c] === x; }).join(''); return '[' + m + ']'; }).join(''); },
  show: function (k) { try { var T = CC.tdKey(k); return sqHTML(T.digits.concat(T.A.slice(0, 9).split(''), [''], T.A.slice(9, 18).split(''), [''], T.A.slice(18).split('')), 10); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'the ides of march', c: '03095607958910773', src: CC.ACA_SRC, dir: 'enc' }],
  sample: 'the ides of march'
});
/* Syllabary: a 10x10 square of letters, digits and common syllables; each cell is a two-digit pair */
CC.SYLLABARY = 'A 1 AL AN AND AR ARE AS AT ATE ATI B 2 BE C 3 CA CE CO COM D 4 DA DE E 5 EA ED EN ENT ER ERE ERS ES EST F 6 G 7 H 8 HAS HE I 9 IN ING ION IS IT IVE J 0 K L LA LE M ME N ND NE NT O OF ON OR OU P Q R RA RE RED RES RI RO S SE SH ST STO T TE TED TER TH THE THI THR TI TO U V VE W WE X Y Z'.split(' ');
CC.syCoords = function (k) { var c = String(k.cols || '').replace(/\D/g, ''), r = String(k.rows || '').replace(/\D/g, ''); need(CC.dedupe(c).length === 10 && c.length === 10 && CC.dedupe(r).length === 10 && r.length === 10, 'The row and column coordinates are each the ten digits 0-9 in some order.'); return { c: c, r: r }; };
reg({ id: 'syllabary', ch: 3, name: 'Syllabary', kind: 'cipher',
  keys: [{ id: 'cols', label: 'Column coordinates', type: 'text', def: '6719432508' }, { id: 'rows', label: 'Row coordinates', type: 'text', def: '8502341679' }],
  about: 'An ACA cipher. A 10 x 10 square holds the 26 letters, the ten digits (each just after its letter: A 1, B 2 ... J 0) and 64 common syllables and short words such as THE, ING and ION. Each cell is written as two digits, row then column, and a word can be built from letters or syllables in many ways, which hides the word patterns. The studio takes the longest syllable that fits at each step. This is the ACA\'s standard English chart; the row and column digits are the key.',
  enc: function (s, k) { var C = CC.syCoords(k), t = String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''), o = [];
    for (var i = 0; i < t.length;) { var best = -1, bl = 0; CC.SYLLABARY.forEach(function (x, j) { if (x.length > bl && t.substr(i, x.length) === x) { best = j; bl = x.length; } }); o.push(C.r[Math.floor(best / 10)] + C.c[best % 10]); i += bl; }
    return o.join(' '); },
  dec: function (s, k) { var C = CC.syCoords(k); return (String(s).match(/\d\d/g) || []).map(function (x) { return CC.SYLLABARY[C.r.indexOf(x[0]) * 10 + C.c.indexOf(x[1])]; }).join(''); },
  show: function (k) { try { var C = CC.syCoords(k), cells = [''].concat(C.c.split('')); for (var r = 0; r < 10; r++) cells = cells.concat([C.r[r]], CC.SYLLABARY.slice(r * 10, r * 10 + 10)); return sqHTML(cells, 11); } catch (e) { return ''; } },
  sample: 'Orders received'
});
/* Headlines (simplified): a mixed alphabet from a transposition block, used at a chosen setting */
CC.hlAlpha = function (k) { var kw = CC.dedupe(L(k.hat)); need(kw.length >= 3, 'The hat keyword needs at least 3 different letters.'); var rest = CC.keyAlpha(kw), rows = []; for (var i = 0; i < 26; i += kw.length) rows.push(rest.substr(i, kw.length)); var a = ''; orderOf(kw).forEach(function (c) { rows.forEach(function (r) { if (r[c]) a += r[c]; }); }); return a; };
reg({ id: 'headlines', ch: 3, name: 'Headlines', kind: 'cipher',
  keys: [{ id: 'hat', label: 'Hat keyword (makes the mixed alphabet)', type: 'text', def: 'APOTHECARY' }, { id: 'setting', label: 'Setting letter (under plain A)', type: 'text', def: 'D' }],
  about: 'An ACA puzzle form: five newspaper headlines, each a simple substitution on the same mixed alphabet slid to a different setting. Solvers break the headlines, rebuild the mixed alphabet, and read off the keywords. The mixed alphabet comes from a transposition block (the hat keyword across the top, the alphabet below, read down the columns in keyword order). Here one headline is enciphered at a time; change the setting letter for the next. (The ACA\'s full form also orders the columns by a second keyword; the studio uses one.)',
  enc: function (s, k) { var A = CC.hlAlpha(k), sh = mod(A.indexOf((L(k.setting) || 'A')[0]), 26); return CC.mapText(s, function (c) { return A[mod(A.indexOf(c) + sh, 26)]; }); },
  dec: function (s, k) { var A = CC.hlAlpha(k), sh = mod(A.indexOf((L(k.setting) || 'A')[0]), 26); return CC.mapText(s, function (c) { return A[mod(A.indexOf(c) - sh, 26)]; }); },
  show: function (k) { try { var A = CC.hlAlpha(k), sh = mod(A.indexOf((L(k.setting) || 'A')[0]), 26); return line('Mixed alphabet:', A.split('').join(' ')) + line('Plain A-Z:     ', A.split('').join(' ')) + line('Cipher:        ', (A.slice(sh) + A.slice(0, sh)).split('').join(' ')); } catch (e) { return ''; } },
  sample: 'Bush signs intelligence overhaul legislation'
});

/* =====================================================================
   Section 4 - transposition
   ===================================================================== */
/* Bazeries: a number spelled out keys the square; the number's digits cut the text into groups, each reversed */
var ONES = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'], TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
CC.numWords = function (n) { var w3 = function (x) { var o = []; if (x >= 100) { o.push(ONES[Math.floor(x / 100)], 'HUNDRED'); x %= 100; } if (x >= 20) { o.push(TENS[Math.floor(x / 10)]); x %= 10; } if (x) o.push(ONES[x]); return o.join(' '); }; return n >= 1000 ? (w3(Math.floor(n / 1000)) + ' THOUSAND ' + w3(n % 1000)).trim() : w3(n); };
CC.bazKey = function (k) { var n = +String(k.n || '').replace(/\D/g, ''); need(n > 0 && n < 1000000 && /[1-9]/.test(String(n)), 'Bazeries needs a number from 1 to 999,999 (for example 3752).'); var key = CC.keyAlpha(CC.numWords(n).replace(/J/g, 'I'), A25), plain = ''; for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) plain += A25[c * 5 + r]; return { n: n, key: key, plain: plain, d: String(n).split('').map(Number).filter(function (x) { return x; }) }; };
CC.bazGroups = function (len, d) { var g = [], i = 0, j = 0; while (i < len) { var n = d[j++ % d.length]; g.push([i, Math.min(n, len - i)]); i += n; } return g; };
reg({ id: 'bazeries', ch: 4, name: 'Bazeries', kind: 'cipher',
  keys: [{ id: 'n', label: 'Key number (under one million)', type: 'text', def: '3752' }],
  about: 'Devised by &Eacute;tienne Bazeries, the French codebreaker who broke the Great Cipher. A number such as 3752 is spelled out (THREE THOUSAND SEVEN HUNDRED FIFTY TWO) and its letters key a 5 x 5 square; a second square holds the plain alphabet written down the columns. The message is cut into groups by the number\'s digits (3, 7, 5, 2, 3, 7 ...), each group is written backwards, and every letter is swapped for the one in the same place in the keyed square: substitution and transposition in one.'.replace(/&Eacute;/g, '\u00c9'),
  enc: function (s, k) { var B = CC.bazKey(k), t = L25(s), o = ''; CC.bazGroups(t.length, B.d).forEach(function (g) { t.substr(g[0], g[1]).split('').reverse().forEach(function (c) { o += B.key[B.plain.indexOf(c)]; }); }); return o; },
  dec: function (s, k) { var B = CC.bazKey(k), t = L25(s).split('').map(function (c) { return B.plain[B.key.indexOf(c)]; }).join(''), o = ''; CC.bazGroups(t.length, B.d).forEach(function (g) { o += t.substr(g[0], g[1]).split('').reverse().join(''); }); return o; },
  show: function (k) { try { var B = CC.bazKey(k); return line('Number:', B.n + ' = ' + CC.numWords(B.n)) + '<div style="display:flex;gap:18px;justify-content:center">' + sqHTML(B.plain.split(''), 5, 'plain square (down the columns)') + sqHTML(B.key.split(''), 5, 'keyed square') + '</div>'; } catch (e) { return ''; } },
  vectors: [{ k: { n: '3752' }, p: 'simple substitution plus transposition', c: 'ACYYUXYMRQKXKCKGCRQIYITNKYXKCYGQGCI', src: CC.ACA_SRC }],
  sample: 'Simple substitution plus transposition'
});
/* Cadenus: 25 rows under a keyword; columns put in key order, each turned to start at the row its key letter names */
CC.CAD_ROWS = 'ABCDEFGHIJKLMNOPQRSTUVXYZ';
CC.cadPlan = function (k, n) { var K = L(k.key); need(K.length >= 2, 'Cadenus needs a keyword of at least 2 letters.'); return { K: K, w: K.length, order: orderOf(K), sh: K.split('').map(function (c) { return (25 - CC.CAD_ROWS.indexOf(c === 'W' ? 'V' : c)) % 25; }) }; };
reg({ id: 'cadenus', ch: 4, name: 'Cadenus', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'EASY' }],
  about: 'An ACA transposition. The message, a multiple of 25 letters long (the studio pads it with X), is written in rows as wide as the keyword, 25 rows deep. The columns are put into the keyword\'s alphabetical order, and each column is turned round so that it starts at the row named by its key letter (the rows are lettered A to Z with V and W together). The result is read off row by row.',
  enc: function (s, k) { var P = CC.cadPlan(k), t = L(s), w = P.w; while (t.length % (25 * w)) t += 'X'; var o = ''; for (var b = 0; b < t.length; b += 25 * w) { var blk = t.substr(b, 25 * w), cols = P.order.map(function (ci) { var col = []; for (var r = 0; r < 25; r++) col.push(blk[r * w + ci]); return col.slice(P.sh[ci]).concat(col.slice(0, P.sh[ci])); }); for (var r = 0; r < 25; r++) for (var c = 0; c < w; c++) o += cols[c][r]; } return o; },
  dec: function (s, k) { var P = CC.cadPlan(k), t = L(s), w = P.w; need(t.length % (25 * w) === 0, 'Cadenus ciphertext is a multiple of 25 x the keyword length (' + 25 * w + ') letters.'); var o = ''; for (var b = 0; b < t.length; b += 25 * w) { var blk = t.substr(b, 25 * w), out = []; P.order.forEach(function (ci, c) { var col = []; for (var r = 0; r < 25; r++) col.push(blk[r * w + c]); var sh = P.sh[ci], back = col.slice(25 - sh).concat(col.slice(0, 25 - sh)); for (r = 0; r < 25; r++) out[r * w + ci] = back[r]; }); o += out.join(''); } return o; },
  show: function (k) { try { var P = CC.cadPlan(k); return line('Column order:', P.order.map(function (i) { return P.K[i]; }).join(' ')) + line('Each column starts at row:', P.K.split('').map(function (c, i) { return c + '\u2192' + (P.sh[i] + 1); }).join('  ')); } catch (e) { return ''; } },
  vectors: [{ k: { key: 'EASY' }, p: 'A severe limitation on the usefulness of the Cadenus is that every message must be a multiple of twenty five letters long', c: 'SYSTRETOMTATTLUSOATLEEESFIYHEASDFNMSCHBHNEUVSNPMTOFARENUSEIEEIELTARLMENTIEETOGEVESITFAISLTNGEEUVOWUL', src: CC.ACA_SRC }],
  sample: 'A severe limitation on the usefulness of the Cadenus is that every message must be a multiple of twenty five letters long'
});
/* Redefence: a rail fence whose rails are read in key order, starting anywhere in the zig-zag */
CC.rdPlan = function (k, n) { var key = String(k.key || '').replace(/\D/g, ''); need(key.length >= 2 && key.split('').sort().join('') === '123456789'.slice(0, key.length), 'The key is the rails\' reading order, for example 213 or 24315 (each of 1 to the number of rails once).'); var rails = key.length, cyc = 2 * rails - 2, off = mod(+k.offset || 0, cyc), rowOf = []; for (var i = 0; i < n; i++) { var q = (i + off) % cyc; rowOf.push(q < rails ? q : cyc - q); } return { key: key, rails: rails, rowOf: rowOf }; };
reg({ id: 'redefence', ch: 4, name: 'Redefence (keyed rail fence)', kind: 'cipher',
  keys: [{ id: 'key', label: 'Order to read the rails (e.g. 213)', type: 'text', def: '213' }, { id: 'offset', label: 'Start this many places into the zig-zag', type: 'number', def: 0, min: 0, max: 20 }],
  about: 'An ACA transposition: a rail fence whose rails are read off in the order of a key, not top to bottom, and which may start part-way through the zig-zag. The Civil War telegraphers\' "rail fence" was often used this way.',
  enc: function (s, k) { var t = L(s), P = CC.rdPlan(k, t.length), rails = []; for (var r = 0; r < P.rails; r++) rails.push(''); for (var i = 0; i < t.length; i++) rails[P.rowOf[i]] += t[i]; var o = ''; for (var n = 1; n <= P.rails; n++) o += rails[P.key.indexOf(String(n))]; return o; },
  dec: function (s, k) { var t = L(s), P = CC.rdPlan(k, t.length), cnt = []; for (var r = 0; r < P.rails; r++) cnt.push(0); P.rowOf.forEach(function (x) { cnt[x]++; }); var rails = [], at = 0; for (var n = 1; n <= P.rails; n++) { var ri = P.key.indexOf(String(n)); rails[ri] = t.substr(at, cnt[ri]).split(''); at += cnt[ri]; } return P.rowOf.map(function (x) { return rails[x].shift(); }).join(''); },
  show: function (k) { return line('Rails read in the order:', String(k.key)); },
  vectors: [{ k: { key: '213', offset: 0 }, p: 'Civil war field cipher', c: 'IIWRILCPECLFDHVAEIR', src: CC.ACA_SRC }],
  sample: 'Civil war field cipher'
});
/* Swagman: a Latin square of row numbers says where each letter of each column goes */
CC.swSquare = function (k) { var rows = String(k.square || '').trim().split(/[\/;\n]+/).map(function (r) { return r.replace(/\D/g, '').split('').map(Number); }), n = rows.length;
  need(n >= 3 && n <= 9 && rows.every(function (r) { return r.length === n && r.slice().sort().join('') === Array.from({ length: n }, function (_, i) { return i + 1; }).join(''); }), 'The key square has n rows of n digits, each row using 1 to n once (rows separated by /).');
  for (var c = 0; c < n; c++) { var col = rows.map(function (r) { return r[c]; }); need(col.slice().sort().join('') === rows[0].slice().sort().join(''), 'Each column of the key square must also use 1 to n once.'); } return rows; };
reg({ id: 'swagman', ch: 4, name: 'Swagman', kind: 'cipher',
  keys: [{ id: 'square', label: 'Key square, rows separated by /', type: 'text', def: '32145/15324/24531/53412/41253' }],
  about: 'An ACA transposition with an Australian name. The key is a square of numbers in which no number repeats along a row or down a column (a Latin square). The message is written across as many rows as the square is high (padded with X). Column by column, the key square\'s column says which row each letter moves to; the new block is read off downwards.',
  enc: function (s, k) { var Q = CC.swSquare(k), n = Q.length, t = L(s); while (t.length % n) t += 'X'; var w = t.length / n, out = []; for (var c = 0; c < w; c++) for (var r = 0; r < n; r++) out[(Q[r][c % n] - 1) * w + c] = t[r * w + c]; var o = ''; for (c = 0; c < w; c++) for (r = 0; r < n; r++) o += out[r * w + c]; return o; },
  dec: function (s, k) { var Q = CC.swSquare(k), n = Q.length, t = L(s); need(t.length % n === 0, 'Swagman ciphertext is a multiple of ' + n + ' letters.'); var w = t.length / n, o = []; for (var c = 0; c < w; c++) for (var r = 0; r < n; r++) o[r * w + c] = t[c * n + Q[r][c % n] - 1]; return o.join(''); },
  show: function (k) { try { var Q = CC.swSquare(k); return sqHTML([].concat.apply([], Q), Q.length, 'key square'); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'Dont be afraid to take a big leap if one is indicated you cannot cross a river or a chasm in two small jumps', c: 'ENDSCMORDANIBOISICTNASTGBLTEWAOAREEFSAIDVPYRMOEAIAFUILRLDOCOTJNRAAENOUNCMITSOAPHSKATI', src: CC.ACA_SRC }],
  sample: 'Dont be afraid to take a big leap if one is indicated'
});
/* Nihilist transposition: a square; columns then rows put into key order */
CC.ntKey = function (k) { var key = String(k.key || '').replace(/\D/g, ''); need(key.length >= 2 && key.split('').sort().join('') === '123456789'.slice(0, key.length), 'The key is digits 1 to n in some order (for example 2134).'); return key.split('').map(function (d) { return +d - 1; }); };
reg({ id: 'nihilisttrans', ch: 4, name: 'Nihilist transposition', kind: 'cipher',
  keys: [{ id: 'key', label: 'Key (digits 1 to n)', type: 'text', def: '2134' }, { id: 'read', label: 'Read off by', type: 'select', def: 'rows', options: [['rows', 'rows'], ['cols', 'columns']] }],
  about: 'An ACA transposition. The message fills a square, n x n, row by row (the studio pads with X and uses more squares for longer messages). The columns are put into the key\'s order, then the rows into the same order, and the square is read off by rows or by columns.',
  enc: function (s, k) { var K = CC.ntKey(k), n = K.length, t = L(s); while (t.length % (n * n)) t += 'X'; var o = ''; for (var b = 0; b < t.length; b += n * n) { var g = []; for (var r = 0; r < n; r++) { g.push([]); for (var c = 0; c < n; c++) g[r][c] = t[b + K[r] * n + K[c]]; } for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) o += k.read === 'cols' ? g[j][i] : g[i][j]; } return o; },
  dec: function (s, k) { var K = CC.ntKey(k), n = K.length, t = L(s); need(t.length % (n * n) === 0, 'This ciphertext should be a multiple of ' + n * n + ' letters.'); var o = []; for (var b = 0; b < t.length; b += n * n) for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var r = k.read === 'cols' ? j : i, c = k.read === 'cols' ? i : j; o[b + K[r] * n + K[c]] = t[b + i * n + j]; } return o.join(''); },
  show: function (k) { return line('Columns and rows taken in the order:', String(k.key)); },
  sample: 'Meet at the old bridge'
});
/* Sequence transposition: a primer grows into a running digit sequence; each letter goes under the column with its digit */
CC.stPlan = function (k, n) { var w = L(k.key); need(w.length === 10, 'Sequence transposition needs a 10-letter keyword (for example GUMMYBEARS).'); var p = String(k.primer || '').replace(/\D/g, ''); need(p.length === 5, 'The primer is five digits (for example 69315).'); var q = p.split('').map(Number); while (q.length < n) q.push((q[q.length - 5] + q[q.length - 4]) % 10); return { cols: rankOf(w).map(function (x) { return (x + 1) % 10; }), seq: q.slice(0, n) }; };
reg({ id: 'seqtrans', ch: 4, name: 'Sequence transposition', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword (10 letters)', type: 'text', def: 'GUMMYBEARS' }, { id: 'primer', label: 'Primer (5 digits)', type: 'text', def: '69315' }],
  about: 'An ACA transposition. A five-digit primer is stretched into a long sequence by adding each pair of digits five places back and keeping the last figure (6+9 = 15, write 5), as in the Gromark. The ten columns are numbered by the keyword\'s letters in alphabetical order (the 10th is 0). Each letter goes under the column whose number is its sequence digit, and the columns are then read off from left to right.',
  enc: function (s, k) { var t = L(s), P = CC.stPlan(k, t.length), o = ''; P.cols.forEach(function (d) { for (var i = 0; i < t.length; i++) if (P.seq[i] === d) o += t[i]; }); return o; },
  dec: function (s, k) { var t = L(s), P = CC.stPlan(k, t.length), o = [], at = 0; P.cols.forEach(function (d) { for (var i = 0; i < t.length; i++) if (P.seq[i] === d) o[i] = t[at++]; }); return o.join(''); },
  show: function (k) { try { var P = CC.stPlan(k, 30); return line('Column numbers:', P.cols.join(' ')) + line('Sequence:', P.seq.join(' ') + ' ...'); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'The early bird gets the worm', c: 'YHOMARTBDETHIGWLRESEERT', src: CC.ACA_SRC }],
  sample: 'The early bird gets the worm'
});

/* =====================================================================
   Section 5 - fractionation
   ===================================================================== */
/* CM Bifid: a Bifid whose numbers are read back through a second square */
CC.sq25 = function (key) { return CC.keyAlpha(L25(key), A25); };
reg({ id: 'cmbifid', ch: 5, name: 'CM Bifid (conjugated matrix)', kind: 'cipher',
  keys: [{ id: 'key1', label: 'First square keyword', type: 'text', def: 'EXTRAORDINARY' }, { id: 'key2', label: 'Second square keyword', type: 'text', def: 'NOVELTY' }, { id: 'period', label: 'Period', type: 'number', def: 7, min: 2, max: 20 }],
  about: 'An ACA cipher: a Bifid with two squares. Within each period the letters\' row numbers are written under them, then their column numbers; the numbers are read across in pairs and turned back into letters through a second square, which hides the first square from the solver.',
  enc: function (s, k) { var s1 = k.sq1 || CC.sq25(k.key1), s2 = k.sq2 || CC.sq25(k.key2), t = L25(s), per = +k.period || 7, o = ''; for (var b = 0; b < t.length; b += per) { var blk = t.substr(b, per), R = [], C = []; blk.split('').forEach(function (c) { var i = s1.indexOf(c); R.push(Math.floor(i / 5)); C.push(i % 5); }); var all = R.concat(C); for (var i = 0; i < all.length; i += 2) o += s2[all[i] * 5 + all[i + 1]]; } return o; },
  dec: function (s, k) { var s1 = k.sq1 || CC.sq25(k.key1), s2 = k.sq2 || CC.sq25(k.key2), t = L25(s), per = +k.period || 7, o = ''; for (var b = 0; b < t.length; b += per) { var blk = t.substr(b, per), all = []; blk.split('').forEach(function (c) { var i = s2.indexOf(c); all.push(Math.floor(i / 5), i % 5); }); var n = blk.length; for (var i = 0; i < n; i++) o += s1[all[i] * 5 + all[n + i]]; } return o; },
  show: function (k) { return '<div style="display:flex;gap:18px;justify-content:center">' + sqHTML((k.sq1 || CC.sq25(k.key1)).split(''), 5, 'first square') + sqHTML((k.sq2 || CC.sq25(k.key2)).split(''), 5, 'second square') + '</div>'; },
  vectors: [{ k: { sq1: 'EXTRAKLMPOHWZQDGVUSIFCBYN', sq2: 'NCDRSOBFQUVAGPWEYHMXLTIKZ', period: 7 }, p: 'Odd periods are popular', c: 'FANXZEXFENUKKRBYNKAK', src: CC.ACA_SRC + ' (with its squares as printed)' }],
  sample: 'Odd periods are popular'
});
/* Digrafid: two 27-character alphabets (3 x 9 and 9 x 3); each digraph becomes three digits, fractionated like Trifid */
CC.dgAlphas = function (k) { var a = CC.keyAlpha(k.key1 || '') + '#', b = CC.keyAlpha(k.key2 || '') + '#'; return { H: a, V: b }; };
CC.dgRun = function (t, k, dir) { var A = CC.dgAlphas(k), H = A.H, V = A.V, per = +k.period || 3, o = '';
  if (t.length % 2) t += 'X';
  var pairs = []; for (var i = 0; i < t.length; i += 2) pairs.push([t[i], t[i + 1]]);
  var num = function (a, c) { var ia = H.indexOf(a), ic = V.indexOf(c); return [ia % 9, 3 * Math.floor(ia / 9) + ic % 3, Math.floor(ic / 3)]; };
  var let2 = function (c, m, r) { return H[Math.floor(m / 3) * 9 + c] + V[r * 3 + m % 3]; };
  for (var b = 0; b < pairs.length; b += per) { var blk = pairs.slice(b, b + per), n = blk.length, D = blk.map(function (p) { return num(p[0], p[1]); });
    if (dir > 0) { var all = D.map(function (x) { return x[0]; }).concat(D.map(function (x) { return x[1]; }), D.map(function (x) { return x[2]; })); for (i = 0; i < all.length; i += 3) o += let2(all[i], all[i + 1], all[i + 2]); }
    else { var flat = [].concat.apply([], D); for (i = 0; i < n; i++) o += let2(flat[i], flat[n + i], flat[2 * n + i]); } }
  return o; };
reg({ id: 'digrafid', ch: 5, name: 'Digrafid', kind: 'cipher',
  keys: [{ id: 'key1', label: 'Across alphabet keyword (3 rows of 9)', type: 'text', def: 'KEYWORD' }, { id: 'key2', label: 'Down alphabet keyword (9 rows of 3)', type: 'text', def: 'VERTICAL' }, { id: 'period', label: 'Period (digraphs per group)', type: 'number', def: 3, min: 2, max: 20 }],
  about: 'An ACA cipher that fractionates pairs of letters. Two 27-character alphabets (26 letters and #) are laid out, one across in 3 rows of 9, one down in 9 rows of 3. Each digraph becomes three digits: the column of its first letter, a middle digit where the two meet, and the row of its second letter. Within each period the digits are written in three rows and read across in threes, as in the Trifid, and turned back into digraphs.',
  enc: function (s, k) { return CC.dgRun(L(s), k, 1); },
  dec: function (s, k) { return CC.dgRun(String(s).toUpperCase().replace(/[^A-Z#]/g, ''), k, -1); },
  show: function (k) { var A = CC.dgAlphas(k); return '<div style="display:flex;gap:18px;justify-content:center;align-items:flex-start">' + sqHTML(A.H.split(''), 9, 'across: columns 1-9') + sqHTML(A.V.split(''), 3, 'down: rows 1-9') + '</div>'; },
  vectors: [{ k: { key1: 'KEYWORD', key2: 'VDPEFQRGSTHUIJWCKXAMYLNZBO', period: 3 }, p: 'This is the forest pri', c: 'HJMXWSWJADWGFCSPYI', src: CC.ACA_SRC + ' (fractionation 3)' }, { k: { key1: 'KEYWORD', key2: 'VDPEFQRGSTHUIJWCKXAMYLNZBO', period: 4 }, p: 'This is the forest pri', c: 'HJTKVHYUFFWDSQYPRI', src: CC.ACA_SRC + ' (fractionation 4)' }],
  sample: 'This is the forest primeval'
});
/* Morbit and Pollux: Morse with x between letters, then pairs (Morbit) or single signs (Pollux) as digits */
CC.morseX = function (s) { return String(s).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().split(/ +/).filter(Boolean).map(function (w) { return w.split('').map(function (c) { return CC.morse[c]; }).join('x'); }).join('xx'); };
CC.unmorseX = function (m) { var inv = {}; for (var c in CC.morse) if (/^[A-Z0-9]$/.test(c)) inv[CC.morse[c]] = c; return m.replace(/x+$/, '').split('xx').map(function (w) { return w.split('x').filter(Boolean).map(function (q) { return inv[q] || '?'; }).join(''); }).join(' '); };
CC.MORBIT_PAIRS = ['..', '.-', '.x', '-.', '--', '-x', 'x.', 'x-', 'xx'];
CC.morbitNums = function (k) { var w = L(k.key); need(w.length === 9, 'Morbit needs a 9-letter keyword (for example WISECRACK).'); return rankOf(w).map(function (x) { return String(x + 1); }); };
reg({ id: 'morbit', ch: 5, name: 'Morbit', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword (9 letters)', type: 'text', def: 'WISECRACK' }],
  about: 'An ACA cipher. The message is written in Morse code with x between letters and xx between words; the dots, dashes and x\'s are taken in pairs, and each of the nine possible pairs is given a digit by the alphabetical order of a 9-letter keyword. So the ciphertext is only digits, two Morse signs to each.',
  enc: function (s, k) { var N = CC.morbitNums(k), m = CC.morseX(s) + 'x'; if (m.length % 2) m += 'x'; var o = ''; for (var i = 0; i < m.length; i += 2) o += N[CC.MORBIT_PAIRS.indexOf(m.substr(i, 2))]; return o; },
  dec: function (s, k) { var N = CC.morbitNums(k), m = String(s).replace(/\D/g, '').split('').map(function (d) { return CC.MORBIT_PAIRS[N.indexOf(d)] || ''; }).join(''); return CC.unmorseX(m); },
  show: function (k) { try { var N = CC.morbitNums(k); return sqHTML(CC.MORBIT_PAIRS.map(function (p, i) { return p.replace(/\./g, '\u2022').replace(/-/g, '\u2013') + ' = ' + N[i]; }), 3); } catch (e) { return ''; } },
  vectors: [{ k: { key: 'WISECRACK' }, p: 'Once upon a time', c: '27435881512827465679378', src: CC.ACA_SRC }],
  sample: 'Once upon a time'
});
CC.polluxSets = function (k) { var d = String(k.dots || '').replace(/\D/g, ''), h = String(k.dashes || '').replace(/\D/g, ''), all = d + h; need(d && h && CC.dedupe(all).length === all.length, 'Give different digits for dots and for dashes (the rest stand for x).'); var x = '0123456789'.split('').filter(function (c) { return all.indexOf(c) < 0; }).join(''); need(x.length, 'Leave at least one digit for x.'); return { '.': d, '-': h, x: x }; };
reg({ id: 'pollux', ch: 5, name: 'Pollux', kind: 'cipher', random: true,
  keys: [{ id: 'dots', label: 'Digits for a dot', type: 'text', def: '0346' }, { id: 'dashes', label: 'Digits for a dash', type: 'text', def: '278' }],
  about: 'An ACA cipher. The message is written in Morse with x between letters and xx between words, and every dot, dash and x is replaced by one of the digits chosen for it, picked at random each time. Ten digits share three signs, so the same message enciphers differently every time.',
  enc: function (s, k) { var S = CC.polluxSets(k); return CC.morseX(s).split('').map(function (c) { var o = S[c]; return o[CC.rand(o.length)]; }).join(''); },
  dec: function (s, k) { var S = CC.polluxSets(k); return CC.unmorseX(String(s).replace(/\D/g, '').split('').map(function (d) { return S['.'].indexOf(d) >= 0 ? '.' : S['-'].indexOf(d) >= 0 ? '-' : 'x'; }).join('')); },
  show: function (k) { try { var S = CC.polluxSets(k); return line('dot \u2022 :', S['.'].split('').join(' ')) + line('dash \u2013:', S['-'].split('').join(' ')) + line('x      :', S.x.split('').join(' ')); } catch (e) { return ''; } },
  vectors: [{ k: {}, p: 'luck helps', c: '086393425702417685963041456234908745360', src: CC.ACA_SRC, dir: 'dec' }],
  sample: 'Luck helps'
});
/* Compressocrat: letters to a variable-length code of 1s, 2s and 3s (common letters short), then threes to letters */
CC.COMP = { A: '13', B: '32112', C: '1112', D: '213', E: '31', F: '3213', G: '32113', H: '113', I: '322', J: '321112', K: '11112', L: '212', M: '2111', N: '23', O: '22', P: '3212', Q: '11113', R: '323', S: '112', T: '12', U: '1113', V: '11111', W: '2112', X: '321111', Y: '2113', Z: '321113' };
reg({ id: 'compressocrat', ch: 5, name: 'Compressocrat', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword alphabet', type: 'text', def: 'YZFRACTION' }],
  about: 'An ACA cipher that squeezes the message before hiding it. Each letter becomes a short string of the figures 1, 2 and 3, the commoner the letter the shorter (E is 31, T is 12, but Z is 321113), so the ciphertext is shorter than the message. The figures are run together, cut into threes (padded with 1), and each three, 111 to 332, is a letter of a keyword alphabet.',
  enc: function (s, k) { var A = CC.keyAlpha(k.key || ''), d = L(s).split('').map(function (c) { return CC.COMP[c]; }).join(''); while (d.length % 3) d += '1'; var o = ''; for (var i = 0; i < d.length; i += 3) o += A[(+d[i] - 1) * 9 + (+d[i + 1] - 1) * 3 + (+d[i + 2] - 1)]; return o; },
  dec: function (s, k) { var A = CC.keyAlpha(k.key || ''), d = L(s).split('').map(function (c) { var n = A.indexOf(c); return '' + (Math.floor(n / 9) + 1) + (Math.floor(n / 3) % 3 + 1) + (n % 3 + 1); }).join(''), inv = {}, o = '', cur = ''; for (var c in CC.COMP) inv[CC.COMP[c]] = c; for (var i = 0; i < d.length; i++) { cur += d[i]; if (inv[cur]) { o += inv[cur]; cur = ''; } } return o; },
  show: function (k) { var A = CC.keyAlpha(k.key || ''); return sqHTML(Object.keys(CC.COMP).map(function (c) { return c + ' ' + CC.COMP[c]; }), 9, 'letter codes') + sqHTML(A.split('').map(function (c, n) { return c + ' ' + (Math.floor(n / 9) + 1) + (Math.floor(n / 3) % 3 + 1) + (n % 3 + 1); }), 9, 'threes to letters'); },
  vectors: [{ k: { key: 'YZFRACTION' }, p: 'the key word may be shifted', c: 'ROYZPFNGVDNFNXZMROHDCRM', src: CC.ACA_SRC + ' (its example continues past this phrase; the last letter here is padding)', dir: 'enc' }],
  sample: 'The key word may be shifted'
});

/* =====================================================================
   Section 6 - polygraphic substitution
   ===================================================================== */
CC.pfPair = function (sq, a, b, dir) { var i = sq.indexOf(a), j = sq.indexOf(b), ra = Math.floor(i / 5), ca = i % 5, rb = Math.floor(j / 5), cb = j % 5, d = dir || 1; if (ra === rb) return sq[ra * 5 + mod(ca + d, 5)] + sq[rb * 5 + mod(cb + d, 5)]; if (ca === cb) return sq[mod(ra + d, 5) * 5 + ca] + sq[mod(rb + d, 5) * 5 + cb]; return sq[ra * 5 + cb] + sq[rb * 5 + ca]; };
reg({ id: 'seriatedplayfair', ch: 6, name: 'Seriated Playfair', kind: 'cipher',
  keys: [{ id: 'key', label: 'Square keyword', type: 'text', def: 'LOGARITHM' }, { id: 'period', label: 'Period', type: 'number', def: 6, min: 2, max: 20 }],
  about: 'An ACA cipher. The message is written in pairs of lines as long as the period, and each letter is paired with the one below it; the vertical pairs are enciphered by the ordinary Playfair rules. A pair that would be a double letter gets an X slipped in. The result is read off line by line.',
  enc: function (s, k) { var sq = CC.sq25(k.key), per = +k.period || 6, t = L25(s), o = ''; while (t.length) { var top = t.substr(0, per); t = t.slice(top.length); var bot = ''; while (bot.length < top.length) { if (!t.length) bot += top[bot.length] === 'X' ? 'Q' : 'X'; else if (t[0] === top[bot.length]) bot += top[bot.length] === 'X' ? 'Q' : 'X'; else { bot += t[0]; t = t.slice(1); } } var T = '', B = ''; for (var i = 0; i < top.length; i++) { var e = CC.pfPair(sq, top[i], bot[i]); T += e[0]; B += e[1]; } o += T + B; } return o; },
  dec: function (s, k) { var sq = CC.sq25(k.key), per = +k.period || 6, t = L25(s), o = ''; for (var b = 0; b < t.length;) { var n = Math.min(per, (t.length - b) / 2), T = t.substr(b, n), B = t.substr(b + n, n), top = '', bot = ''; for (var i = 0; i < n; i++) { var e = CC.pfPair(sq, T[i], B[i], -1); top += e[0]; bot += e[1]; } o += top + bot; b += 2 * n; } return o; },
  show: function (k) { return sqHTML(CC.sq25(k.key).split(''), 5); },
  vectors: [{ k: { key: 'LOGARITHM', period: 6 }, p: 'Come quickly we need help immediately tom', c: 'NLBCSPCDFGXZQQCDCMGCGQTBHCFTRHFGWHGB', src: CC.ACA_SRC, dir: 'enc' }],
  sample: 'Come quickly we need help immediately'
});
/* Phillips: eight squares made by moving rows of a keyed square; one square for each group of five letters */
CC.phSquares = function (k) { var b = CC.keyAlpha(L25(k.key), A25), rows = [0, 1, 2, 3, 4].map(function (r) { var x = b.substr(r * 5, 5); return k.fill === 'alt' && r % 2 ? x.split('').reverse().join('') : x; }), P = [[0, 1, 2, 3, 4]], cur = [0, 1, 2, 3, 4], i, r;
  for (i = 0; i < 4; i++) { r = cur.splice(i, 1)[0]; cur.splice(i + 1, 0, r); P.push(cur.slice()); }
  cur = [0, 1, 2, 3, 4]; for (i = 1; i < 4; i++) { r = cur.splice(i, 1)[0]; cur.splice(i + 1, 0, r); P.push(cur.slice()); }
  return P.map(function (p) { return k.rc ? p.map(function (rr) { return p.map(function (cc) { return rows[rr][cc]; }).join(''); }).join('') : p.map(function (rr) { return rows[rr]; }).join(''); }); };
function phRun(s, k, d) { var S = CC.phSquares(k), t = L25(s), o = ''; for (var g = 0; g * 5 < t.length; g++) { var f = S[g % 8]; t.substr(g * 5, 5).split('').forEach(function (c) { var i = f.indexOf(c), r = Math.floor(i / 5), cc = i % 5; o += f[mod(r + d, 5) * 5 + mod(cc + d, 5)]; }); } return o; }
var phKeys = [{ id: 'key', label: 'Keyword', type: 'text', def: 'DIAGONALS' }, { id: 'fill', label: 'Fill the square', type: 'select', def: 'alt', options: [['alt', 'rows alternately left and right'], ['rows', 'row by row']] }];
reg({ id: 'phillips', ch: 6, name: 'Phillips', kind: 'cipher', keys: phKeys,
  about: 'An ACA cipher. A keyed 5 x 5 square gives eight squares: in squares 2 to 5 the top row is moved down one place at a time, and in squares 6 to 8 the second row is. The message is cut into groups of five, the groups use squares 1 to 8 in turn, and each letter is replaced by the one diagonally below and to its right.',
  enc: function (s, k) { return phRun(s, k, 1); }, dec: function (s, k) { return phRun(s, k, -1); },
  show: function (k) { return '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">' + CC.phSquares(k).map(function (q, i) { return sqHTML(q.split(''), 5, 'square ' + (i + 1)); }).join('') + '</div>'; },
  vectors: [{ k: { key: 'DIAGONALS', fill: 'alt' }, p: 'Squares one and five are actually the same as are squares two and eight the overall period is forty', c: 'KZWLYTGEDTQETARBTYGTLFXWLPPOXLTYKUTKGKYTKZWLYTGXSEQETIRZQAAQTCITYKPPVBLHEFHGREYXO', src: CC.ACA_SRC }],
  sample: 'Squares one and five are actually the same'
});
reg({ id: 'phillipsrc', ch: 6, name: 'Phillips-RC', kind: 'cipher', keys: phKeys,
  about: 'The ACA\'s Phillips with both rows and columns moved: each of the eight squares rearranges the columns in the same way as the rows. Otherwise it works like Phillips: one square for each group of five letters, each letter replaced by the one diagonally below and to its right.',
  enc: function (s, k) { return phRun(s, Object.assign({}, k, { rc: 1 }), 1); }, dec: function (s, k) { return phRun(s, Object.assign({}, k, { rc: 1 }), -1); },
  show: function (k) { return '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">' + CC.phSquares(Object.assign({}, k, { rc: 1 })).map(function (q, i) { return sqHTML(q.split(''), 5, 'square ' + (i + 1)); }).join('') + '</div>'; },
  sample: 'Squares one and five are actually the same'
});
/* Portax: a slide of four rows; letters in each column are paired with the letters a period below */
CC.portaxPair = function (a, b, s) { var rot = function (x, i) { i = mod(i, x.length); return x.slice(i) + x.slice(0, i); }, U = ['ABCDEFGHIJKLM', rot('NOPQRSTUVWXYZ', s)], D = [rot('ACEGIKMOQSUWY', s), rot('BDFHJLNPRTVXZ', s)];
  var ar = U[0].indexOf(a) >= 0 ? 0 : 1, ac = U[ar].indexOf(a), br = D[0].indexOf(b) >= 0 ? 0 : 1, bc = D[br].indexOf(b);
  if (ac === bc) return U[1 - ar][ac] + D[1 - br][bc]; return U[ar][bc] + D[br][ac]; };
reg({ id: 'portax', ch: 6, name: 'Portax', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword (its length is the period)', type: 'text', def: 'EASY' }],
  about: 'An ACA cipher built on Porta\'s idea. The message is written in rows as long as the keyword, and each letter is paired with the letter below it in the next row. For each column the key letter sets a slide of four rows (A-M, N-Z moved along, and the alphabet split into odd and even letters); the pair are the corners of a rectangle on the slide and are replaced by the other two corners (or, in one column, by the two letters beside them). The studio pads the last row with X.',
  enc: function (s, k) { return CC.portaxRun(s, k); }, dec: function (s, k) { return CC.portaxRun(s, k); },
  sample: 'The early bird gets the worm'
});
CC.portaxRun = function (s, k) { var K = L(k.key); need(K.length >= 1, 'Portax needs a keyword.'); var w = K.length, t = L(s); while (t.length % (2 * w)) t += 'X'; var o = t.split(''); for (var r = 0; r < t.length; r += 2 * w) for (var c = 0; c < w; c++) { var e = CC.portaxPair(t[r + c], t[r + w + c], Math.floor(AZ.indexOf(K[c]) / 2)); o[r + c] = e[0]; o[r + w + c] = e[1]; } return o.join(''); };
CC.byId.portax.vectors = [{ k: { key: 'EASY' }, p: 'the early bird gets the wormx', c: 'NIJAMPBGQCWKHQJEUIKYMPAT', src: CC.ACA_SRC }];
/* Slidefair: digraphs on a Vigenere slide set by each key letter */
reg({ id: 'slidefair', ch: 6, name: 'Slidefair', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'DIGRAPH' }],
  about: 'An ACA digraph cipher on a slide. For each pair of letters the next key letter sets a Vigenère slide: the plain alphabet on top, the alphabet starting at the key letter below. The first letter is found on the top strip and the second on the lower one; they are corners of a rectangle and are replaced by the other two corners. If they stand in the same column, each is replaced by the letter to its right. A last odd letter is paired with X.',
  enc: function (s, k) { return CC.sfRun(s, k, 1); }, dec: function (s, k) { return CC.sfRun(s, k, -1); },
  vectors: [{ k: { key: 'DIGRAPH' }, p: 'The slidefair can be used with Vigenere variant or Beaufort', c: 'EWKMCRNUAFCXTJYQMMYYFUTIGWZPKHJMPKBSAIECKVCFMIILCI', src: CC.ACA_SRC }],
  sample: 'The slidefair can be used with Vigenere'
});
CC.sfRun = function (s, k, d) { var K = L(k.key); need(K.length, 'Slidefair needs a keyword.'); var t = L(s), o = ''; if (t.length % 2) t += 'X'; for (var i = 0, j = 0; i < t.length; i += 2, j++) { var a = t[i], b = t[i + 1], sh = AZ.indexOf(K[j % K.length]), row = AZ.slice(sh) + AZ.slice(0, sh), ca = AZ.indexOf(a), cb = row.indexOf(b); o += ca === cb ? AZ[mod(ca + d, 26)] + row[mod(cb + d, 26)] : AZ[cb] + row[ca]; } return o; };
/* Tri-square: three squares; each digraph becomes three letters, two of them chosen freely */
reg({ id: 'trisquare', ch: 6, name: 'Tri-square', kind: 'cipher', random: true,
  keys: [{ id: 'key1', label: 'Square 1 keyword', type: 'text', def: 'READING' }, { id: 'key2', label: 'Square 2 keyword', type: 'text', def: 'NSFMUPASTI' }, { id: 'key3', label: 'Square 3 keyword', type: 'text', def: 'CRYPTOGRAM' }],
  about: 'An ACA cipher that turns each pair of letters into three. The first letter is found in square 1 and the second in square 2. The middle cipher letter is in square 3, where the first letter\'s row meets the second letter\'s column. The first cipher letter is any letter in the first letter\'s column of square 1, and the last is any letter in the second letter\'s row of square 2, chosen at random, so the same message comes out differently each time.',
  enc: function (s, k) { var S1 = CC.sq25(k.key1), S2 = CC.sq25(k.key2), S3 = CC.sq25(k.key3), t = L25(s), o = []; if (t.length % 2) t += 'X'; for (var i = 0; i < t.length; i += 2) { var a = S1.indexOf(t[i]), b = S2.indexOf(t[i + 1]), ra = Math.floor(a / 5), ca = a % 5, rb = Math.floor(b / 5), cb = b % 5; o.push(S1[CC.rand(5) * 5 + ca] + S3[ra * 5 + cb] + S2[rb * 5 + CC.rand(5)]); } return o.join(' '); },
  dec: function (s, k) { var S1 = CC.sq25(k.key1), S2 = CC.sq25(k.key2), S3 = CC.sq25(k.key3), t = L25(s), o = ''; for (var i = 0; i + 2 < t.length; i += 3) { var c1 = S1.indexOf(t[i]) % 5, m = S3.indexOf(t[i + 1]), r1 = Math.floor(m / 5), c2 = m % 5, r2 = Math.floor(S2.indexOf(t[i + 2]) / 5); o += S1[r1 * 5 + c1] + S2[r2 * 5 + c2]; } return o; },
  show: function (k) { return '<div style="display:flex;gap:12px;justify-content:center">' + [k.key1, k.key2, k.key3].map(function (x, i) { return sqHTML(CC.sq25(x).split(''), 5, 'square ' + (i + 1)); }).join('') + '</div>'; },
  sample: 'Three keyed squares used'
});

/* =====================================================================
   Section 7 - polyalphabetic
   ===================================================================== */
/* Quagmires I, II and IV (III is already in the studio): keyed alphabets slid under an indicator */
function quagReg(id, n, about, keys, alphas) {
  reg({ id: id, ch: 7, name: 'Quagmire ' + n, kind: 'cipher', keys: keys, about: about,
    enc: function (s, k) { return CC.quagRun(s, k, alphas(k), 1); }, dec: function (s, k) { return CC.quagRun(s, k, alphas(k), -1); },
    show: function (k) { var A = alphas(k), ind = L(k.ind), under = (L(k.under) || 'A')[0]; return line('Plain: ', A.P.split('').join(' ')) + ind.split('').map(function (c) { var sh = mod(A.C.indexOf(c) - A.P.indexOf(under), 26); return line('   ' + c + ':  ', (A.C.slice(sh) + A.C.slice(0, sh)).split('').join(' ')); }).join(''); },
    sample: 'Attack the east wall at dawn' });
}
CC.quagRun = function (s, k, A, d) { var ind = L(k.ind); need(ind.length, 'Give an indicator keyword (it sets the period).'); var under = (L(k.under) || 'A')[0], i = 0; return CC.mapText(s, function (c) { var sh = mod(A.C.indexOf(ind[i % ind.length]) - A.P.indexOf(under), 26); i++; return d > 0 ? A.C[mod(A.P.indexOf(c) + sh, 26)] : A.P[mod(A.C.indexOf(c) - sh, 26)]; }); };
var indKeys = [{ id: 'ind', label: 'Indicator keyword (sets the period)', type: 'text', def: 'FLOWER' }, { id: 'under', label: 'Indicator stands under plain letter', type: 'text', def: 'A' }];
quagReg('quagmire1', 'I', 'An ACA periodic cipher. The plain alphabet is keyed (keyword, then the rest), the cipher alphabet is the ordinary A-Z, slid so that each letter of an indicator keyword stands under a chosen plain letter in turn. One cipher alphabet per indicator letter, used in rotation.',
  [{ id: 'key', label: 'Plain alphabet keyword', type: 'text', def: 'SPRINGFEVER' }].concat(indKeys), function (k) { return { P: CC.keyAlpha(k.key || ''), C: AZ }; });
quagReg('quagmire2', 'II', 'An ACA periodic cipher, the reverse of Quagmire I: the plain alphabet is the ordinary A-Z and the cipher alphabet is keyed, slid so that each letter of the indicator keyword stands under the chosen plain letter in turn.',
  [{ id: 'key', label: 'Cipher alphabet keyword', type: 'text', def: 'SPRINGFEVER' }].concat(indKeys), function (k) { return { P: AZ, C: CC.keyAlpha(k.key || '') }; });
quagReg('quagmire4', 'IV', 'An ACA periodic cipher with three keywords: one keys the plain alphabet, a second keys the cipher alphabet, and an indicator keyword sets how the cipher alphabet is slid for each letter in turn (each indicator letter is placed under a chosen plain letter).',
  [{ id: 'key', label: 'Plain alphabet keyword', type: 'text', def: 'SENSORY' }, { id: 'key2', label: 'Cipher alphabet keyword', type: 'text', def: 'PERCEPTION' }, { id: 'ind', label: 'Indicator keyword (sets the period)', type: 'text', def: 'EXTRA' }, { id: 'under', label: 'Indicator stands under plain letter', type: 'text', def: 'S' }], function (k) { return { P: CC.keyAlpha(k.key || ''), C: CC.keyAlpha(k.key2 || '') }; });
CC.byId.quagmire1.vectors = [{ k: { key: 'SPRINGFEVER', ind: 'FLOWER', under: 'A' }, p: 'the quag one is a periodic cipher with a keyed plain alphabet run against a straight cipher alphabet', c: 'QPMGQRBUJUYIFDMPYAIFQYYJJJHJYCJLUUTPIDVWYMFSGAESDWHIZRBLIRVCFCZPELBPZYYJJJHWLJJLPUP', src: CC.ACA_SRC }];
CC.byId.quagmire2.vectors = [{ k: { key: 'SPRINGFEVER', ind: 'FLOWER', under: 'A' }, p: 'In the Quag Two a straight plain alphabet is run against a keyed cipher alphabet', c: 'JICICOSLYKILFVCHEBDXCCORJIOEWAFMWKKTXBGWHRJIBKEDBJWZABUXWHEHUXOXCU', src: CC.ACA_SRC }];
CC.byId.quagmire4.vectors = [{ k: { key: 'SENSORY', key2: 'PERCEPTION', ind: 'EXTRA', under: 'S' }, p: 'this one employs three keywords', c: 'VBMRFCYISPMPBRRHEICXRREIGDX', src: CC.ACA_SRC }];
/* Progressive key: Vigenere, then each period moved on by the progression index */
reg({ id: 'progressive', ch: 7, name: 'Progressive key', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'GRAPEFRUIT' }, { id: 'index', label: 'Progression index', type: 'number', def: 1, min: 1, max: 25 }],
  about: 'An ACA cipher that defeats the usual way of finding a Vigenère period. The message is enciphered with a Vigenère keyword as usual; then each whole period is moved along the alphabet once more by the progression index times the number of periods gone (0 for the first period, 1 for the second, 2 for the third ...), so the key never quite repeats.',
  enc: function (s, k) { var K = L(k.key); need(K.length, 'Give a keyword.'); var i = 0, x = +k.index || 1; return CC.mapText(s, function (c) { var o = AZ[mod(AZ.indexOf(c) + AZ.indexOf(K[i % K.length]) + Math.floor(i / K.length) * x, 26)]; i++; return o; }); },
  dec: function (s, k) { var K = L(k.key); need(K.length, 'Give a keyword.'); var i = 0, x = +k.index || 1; return CC.mapText(s, function (c) { var o = AZ[mod(AZ.indexOf(c) - AZ.indexOf(K[i % K.length]) - Math.floor(i / K.length) * x, 26)]; i++; return o; }); },
  vectors: [{ k: { key: 'GRAPEFRUIT', index: 1 }, p: 'This cipher can be used with any of th', c: 'ZYIHGNGBMKJSORJAKZMQQMJRTFHBDC', src: CC.ACA_SRC }],
  sample: 'This cipher can be used with any of the periodics'
});
/* Interrupted key: the key starts again from its first letter at interruptions */
CC.ikRuns = function (k) { var n = String(k.runs || '').split(/[^0-9]+/).filter(Boolean).map(Number); need(n.length && n.every(function (x) { return x > 0; }), 'Interruptions: a list of run lengths, for example 4 6 2 3 (the key starts again after each run).'); return n; };
function ikRun(s, k, d) { var K = L(k.key); need(K.length, 'Give a keyword.'); var R = CC.ikRuns(k), t = L(s), o = '', i = 0, ri = 0;
  while (i < t.length) { var n = R[ri++ % R.length]; for (var j = 0; j < n && i < t.length; j++, i++) o += AZ[mod(AZ.indexOf(t[i]) + d * AZ.indexOf(K[j % K.length]), 26)]; } return o; }
reg({ id: 'interrupted', ch: 7, name: 'Interrupted key', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'ORANGE' }, { id: 'runs', label: 'Interruptions: run lengths (e.g. 4 6 2 3), the key restarting after each', type: 'text', def: '4 6 2 3 4 3 1 1 5 1 2 3 5' }],
  about: 'An ACA Vigenère in which the key is cut short and starts again from its first letter at irregular places: after 4 letters, then 6, then 2 ... (agreed in advance or marked somehow), so there is no fixed period to find. The whole keyword must be used at least once.',
  enc: function (s, k) { return ikRun(s, k, 1); }, dec: function (s, k) { return ikRun(s, k, -1); },
  vectors: [{ k: { key: 'ORANGE', runs: '4 6 2 3 4 3 1 1 5 1 2 3 5' }, p: 'this cipher can be used with any of the periodics', c: 'HYIFQZPUKVQRBSEIJEQKZTVOBPOSZVSGSIICUIPY', src: CC.ACA_SRC }],
  sample: 'This cipher can be used with any of the periodics'
});
/* Ragbaby: a 24-letter keyed alphabet; each word's letters move 1, 2, 3 ... places, the next word starting one further on */
CC.RAG = 'ABCDEFGHIKLMNOPQRSTUVWYZ';
function ragRun(s, k, d) { var A = CC.keyAlpha(L(k.key).replace(/J/g, 'I').replace(/X/g, 'W'), CC.RAG), w = 0; return String(s).replace(/[A-Za-z][A-Za-z'\-]*/g, function (word) { w++; var n = w - 1; return word.replace(/[A-Za-z]/g, function (ch) { n++; var u = ch.toUpperCase().replace('J', 'I').replace('X', 'W'), c = A[mod(A.indexOf(u) + d * n, 24)]; return ch === ch.toUpperCase() ? c : c.toLowerCase(); }); }); }
reg({ id: 'ragbaby', ch: 7, name: 'Ragbaby', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'GROSBEAK' }],
  about: 'An ACA cipher on a 24-letter keyed alphabet (I and J together, W and X together). In the first word the letters move 1, 2, 3 ... places along the keyed alphabet; the second word starts at 2, the third at 3, and so on. Word breaks are kept, which makes it look easy; it is not.',
  enc: function (s, k) { return ragRun(s, k, 1); }, dec: function (s, k) { return ragRun(s, k, -1); },
  show: function (k) { return line('Keyed alphabet (24):', CC.keyAlpha(L(k.key).replace(/J/g, 'I').replace(/X/g, 'W'), CC.RAG).split('').join(' ')); },
  vectors: [{ k: { key: 'GROSBEAK' }, p: 'Word divisions are kept', c: 'YBBL HNGQDUFGL DEF HFYR', src: CC.ACA_SRC, dir: 'enc' }],
  sample: 'Word divisions are kept'
});
/* Gromark and Periodic Gromark: a mixed alphabet from a transposition block; a running digit key from a primer */
CC.gromarkAlpha = function (kw) { var k = CC.dedupe(L(kw)); need(k.length >= 2, 'Give a keyword.'); var rest = CC.keyAlpha(k), rows = []; for (var i = 0; i < 26; i += k.length) rows.push(rest.substr(i, k.length)); var a = ''; orderOf(k).forEach(function (c) { rows.forEach(function (r) { if (r[c]) a += r[c]; }); }); return a; };
CC.gromarkKey = function (p, n, w) { var k = String(p).split('').map(Number); while (k.length < n) k.push((k[k.length - w] + k[k.length - w + 1]) % 10); return k; };
reg({ id: 'gromark', ch: 7, name: 'Gromark', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword (for the mixed alphabet)', type: 'text', def: 'ENIGMA' }, { id: 'primer', label: 'Primer (5 digits)', type: 'text', def: '23452' }],
  about: 'An ACA cipher (GROnsfeld with Mixed Alphabet and Running Key). The keyword heads a block with the rest of the alphabet below; reading its columns in keyword order gives a mixed cipher alphabet. A five-digit primer grows into a running key, each new digit the sum of the two five and four places back (last figure only). Each plain letter moves along the straight alphabet by its key digit and is written as the mixed-alphabet letter in that place.',
  enc: function (s, k) { var A = CC.gromarkAlpha(k.key), p = String(k.primer || '').replace(/\D/g, ''); need(p.length === 5, 'The primer is five digits.'); var t = L(s), K = CC.gromarkKey(p, t.length, 5); return t.split('').map(function (c, i) { return A[(AZ.indexOf(c) + K[i]) % 26]; }).join(''); },
  dec: function (s, k) { var A = CC.gromarkAlpha(k.key), p = String(k.primer || '').replace(/\D/g, ''); need(p.length === 5, 'The primer is five digits.'); var t = L(s), K = CC.gromarkKey(p, t.length, 5); return t.split('').map(function (c, i) { return AZ[mod(A.indexOf(c) - K[i], 26)]; }).join(''); },
  show: function (k) { try { return line('Mixed alphabet:', CC.gromarkAlpha(k.key).split('').join(' ')) + line('Key digits:', CC.gromarkKey(String(k.primer).replace(/\D/g, ''), 25, 5).join(' ') + ' ...'); } catch (e) { return ''; } },
  vectors: [{ k: { key: 'ENIGMA', primer: '23452' }, p: 'There are up to ten substitutes per letter', c: 'NFYCKBTIJCNWZYCACJNAYNLQPWWSTWPJQFL', src: CC.ACA_SRC }],
  sample: 'There are up to ten substitutes per letter'
});
reg({ id: 'periodicgromark', ch: 7, name: 'Periodic Gromark', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'ENIGMA' }],
  about: 'An ACA variant of the Gromark. The keyword\'s own alphabetical numbering is the primer (ENIGMA gives 264351), stretched by adding pairs of digits as far back as the keyword is long. The mixed alphabet is built as in the Gromark, and for each period it is slid along to start at the next letter of the keyword, so the alphabet changes with every period.',
  enc: function (s, k) { return CC.pgRun(s, k, 1); }, dec: function (s, k) { return CC.pgRun(s, k, -1); },
  vectors: [{ k: { key: 'ENIGMA' }, p: 'Wintry shower swill continue forth enext few days accord ingtot', c: 'RHNAAXNRUZBNIUARXCRTPATBRLIGDSVCIRCVOYPVRAAZZMUSREQYEV', src: CC.ACA_SRC }],
  sample: 'Wintry showers will continue for the next few days'
});
CC.pgRun = function (s, k, d) { var kw = CC.dedupe(L(k.key)), A = CC.gromarkAlpha(kw), w = kw.length, prim = rankOf(kw).map(function (x) { return x + 1; }), t = L(s), K = prim.slice(); while (K.length < t.length) K.push((K[K.length - w] + K[K.length - w + 1]) % 10); return t.split('').map(function (c, i) { var sh = A.indexOf(kw[Math.floor(i / w) % w]); return d > 0 ? A[mod(AZ.indexOf(c) + K[i] + sh, 26)] : AZ[mod(A.indexOf(c) - K[i] - sh, 26)]; }).join(''); };
/* Nicodemus: Vigenere down the columns, then a columnar transposition read in blocks of five rows */
reg({ id: 'nicodemus', ch: 7, name: 'Nicodemus', kind: 'cipher',
  keys: [{ id: 'key', label: 'Keyword', type: 'text', def: 'CAT' }],
  about: 'An ACA cipher that combines a Vigenère with a transposition. The message is written in rows under the keyword and each column is enciphered with its key letter; the columns are then put in the keyword\'s alphabetical order and read off downwards five rows at a time, block by block.',
  enc: function (s, k) { var K = L(k.key); need(K.length >= 2, 'Nicodemus needs a keyword of at least 2 letters.'); var w = K.length, t = L(s), e = t.split('').map(function (c, i) { return AZ[(AZ.indexOf(c) + AZ.indexOf(K[i % w])) % 26]; }), rows = Math.ceil(t.length / w), O = orderOf(K), o = ''; for (var b = 0; b < rows; b += 5) O.forEach(function (ci) { for (var r = b; r < Math.min(b + 5, rows); r++) if (r * w + ci < t.length) o += e[r * w + ci]; }); return o; },
  dec: function (s, k) { var K = L(k.key); need(K.length >= 2, 'Nicodemus needs a keyword of at least 2 letters.'); var w = K.length, t = L(s), n = t.length, rows = Math.ceil(n / w), O = orderOf(K), e = [], at = 0; for (var b = 0; b < rows; b += 5) O.forEach(function (ci) { for (var r = b; r < Math.min(b + 5, rows); r++) if (r * w + ci < n) e[r * w + ci] = t[at++]; }); return e.map(function (c, i) { return AZ[mod(AZ.indexOf(c) - AZ.indexOf(K[i % w]), 26)]; }).join(''); },
  vectors: [{ k: { key: 'CAT' }, p: 'the early bird gets the worm', c: 'HAYREVGNKIXKUWMTWMUGTAH', src: CC.ACA_SRC }],
  sample: 'The early bird gets the worm'
});

/* groups for the 1.5 entries */
var gm15 = CC.groupMode;
CC.groupMode = function (d, k) {
  if (d.aca) { if (/^(numberedkey|grandpre|monomedinome|tridigital|syllabary|morbit|pollux|trisquare|keyphrase|digrafid)$/.test(d.id)) return 'This cipher\'s own form is kept, not put into groups.'; if (/^(condi|ragbaby|headlines)$/.test(d.id)) return 'Word breaks are part of this cipher, so it is not put into groups.'; return 'upper'; }
  return gm15(d, k);
};

if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
