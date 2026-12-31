/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.4: section 17, bars, barcodes and symbol alphabets: the bar cipher (a full bar alphabet, keyed or plain, as
   letters or as one strip), Code 39, Code 128, EAN-13, the QR code built step by step, and the sky-and-nature symbol
   alphabet with a designer for your own. Also: Typex (section 15) and the Gold-Bug and Dancing Men (section 3). */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ, mod = CC.mod;
CC.chapters[17] = 'Bars, barcodes and symbol alphabets';

/* ---------- standard tables (as published in the Code 39 and Code 128 specifications) ---------- */
CC.C39_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%";
CC.C39 = ["101000111011101","111010001010111","101110001010111","111011100010101","101000111010111","111010001110101","101110001110101","101000101110111","111010001011101","101110001011101","111010100010111","101110100010111","111011101000101","101011100010111","111010111000101","101110111000101","101010001110111","111010100011101","101110100011101","101011100011101","111010101000111","101110101000111","111011101010001","101011101000111","111010111010001","101110111010001","101010111000111","111010101110001","101110101110001","101011101110001","111000101010111","100011101010111","111000111010101","100010111010111","111000101110101","100011101110101","100010101110111","111000101011101","100011101011101","100010001000101","100010001010001","100010100010001","101000100010001"];
CC.C128 = ["11011001100","11001101100","11001100110","10010011000","10010001100","10001001100","10011001000","10011000100","10001100100","11001001000","11001000100","11000100100","10110011100","10011011100","10011001110","10111001100","10011101100","10011100110","11001110010","11001011100","11001001110","11011100100","11001110100","11101101110","11101001100","11100101100","11100100110","11101100100","11100110100","11100110010","11011011000","11011000110","11000110110","10100011000","10001011000","10001000110","10110001000","10001101000","10001100010","11010001000","11000101000","11000100010","10110111000","10110001110","10001101110","10111011000","10111000110","10001110110","11101110110","11010001110","11000101110","11011101000","11011100010","11011101110","11101011000","11101000110","11100010110","11101101000","11101100010","11100011010","11101111010","11001000010","11110001010","10100110000","10100001100","10010110000","10010000110","10000101100","10000100110","10110010000","10110000100","10011010000","10011000010","10000110100","10000110010","11000010010","11001010000","11110111010","11000010100","10001111010","10100111100","10010111100","10010011110","10111100100","10011110100","10011110010","11110100100","11110010100","11110010010","11011011110","11011110110","11110110110","10101111000","10100011110","10001011110","10111101000","10111100010","11110101000","11110100010","10111011110","10111101110","11101011110","11110101110","11010000100","11010010000","11010011100"];
CC.C39_EDGE = '100010111011101';

CC.C128_STOP = '1100011101011';
/* modules (1 = dark) to bar widths, and back */
CC.runs = function (m) { var o = [], n = 1; for (var i = 1; i <= m.length; i++) { if (m[i] === m[i - 1]) n++; else { o.push(n); n = 1; } } return o; };

/* =====================================================================
   The bar cipher: a full bar alphabet. Each character is five bars of width 1, 2 or 3 (always 9 units of ink) with four
   gaps, one of them wide. 180 such shapes exist; 83 are used. A keyword re-deals the shapes, which makes it a cipher.
   ===================================================================== */
CC.BAR_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,?!\'"-:;()&/@#+=*%$';
CC.barShapes = (function () {
  var out = [];
  for (var n = 0; n < 243; n++) {
    var b = [], x = n; for (var i = 0; i < 5; i++) { b.push(x % 3 + 1); x = Math.floor(x / 3); }
    if (b[0] + b[1] + b[2] + b[3] + b[4] !== 9) continue;
    for (var g = 0; g < 4; g++) { var gaps = [1, 1, 1, 1]; gaps[g] = 2; out.push(b[0] + '' + gaps[0] + b[1] + gaps[1] + b[2] + gaps[2] + b[3] + gaps[3] + b[4]); }
  }
  /* deal them out in a fixed, well-mixed order so neighbouring letters look different */
  var r = CC.seeded(1874), a = out.slice();
  for (var j = a.length - 1; j > 0; j--) { var t = r(j + 1), s = a[j]; a[j] = a[t]; a[t] = s; }
  return a;
})();
CC.BAR_START = '111111111'; CC.BAR_STOP = '313111313';
/* the keyed order: keyword characters first (no repeats), then the rest in the usual order */
CC.barTable = function (k) {
  var key = String((k && k.key) || ''), order = '';
  for (var i = 0; i < key.length; i++) { var c = key[i]; if (CC.BAR_CHARS.indexOf(c) < 0) { var u = c.toUpperCase(); c = CC.BAR_CHARS.indexOf(u) >= 0 ? u : ''; } if (c && order.indexOf(c) < 0) order += c; }
  for (i = 0; i < CC.BAR_CHARS.length; i++) if (order.indexOf(CC.BAR_CHARS[i]) < 0) order += CC.BAR_CHARS[i];
  var enc = {}, dec = {};
  for (i = 0; i < order.length; i++) { enc[order[i]] = CC.barShapes[i]; dec[CC.barShapes[i]] = order[i]; }
  return { order: order, enc: enc, dec: dec };
};
/* characters the bar alphabet has no shape for are swapped for the nearest it has */
CC.barClean = function (s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ')
    .split('').filter(function (c) { return CC.BAR_CHARS.indexOf(c) >= 0; }).join('');
};
CC.barCheck = function (t, T) { var s = 0; for (var i = 0; i < t.length; i++) s += (i + 1) * T.order.indexOf(t[i]); return T.order[s % T.order.length]; };
/* the glyphs to draw: [{ch, shape, role}] */
CC.barGlyphs = function (s, k) {
  var T = CC.barTable(k), t = CC.barClean(s), g = t.split('').map(function (c) { return { ch: c, shape: T.enc[c], role: 'data' }; });
  if (k && k.strip === 'yes') { var ck = CC.barCheck(t, T); g.unshift({ ch: 'start', shape: CC.BAR_START, role: 'guard' }); g.push({ ch: ck, shape: T.enc[ck], role: 'check' }); g.push({ ch: 'stop', shape: CC.BAR_STOP, role: 'guard' }); }
  return g;
};
CC.reg({ id: 'barcipher', ch: 17, name: 'Bar cipher (the full bar alphabet)', kind: 'cipher', object: 'bars',
  keys: [{ id: 'key', label: 'Keyword that re-deals the bars (blank = the plain bar alphabet)', type: 'text', def: '' },
         { id: 'strip', label: 'Draw it as', type: 'select', def: 'no', options: [['no', 'separate characters with the letters beneath'], ['yes', 'one strip with start, check and stop bars']] }],
  about: 'A bar cipher writes each character as a little block of upright bars, like a shop barcode. This one is a full bar alphabet made for the studio: capitals, small letters, the ten digits, the space and 20 punctuation marks, 83 characters in all. Every character is five bars, each one, two or three units wide (always nine units of ink), with four gaps, one of them wide, so each block is the same width and no two are alike. Written out as numbers, each block is nine figures: bar, gap, bar, gap ... in units. With no keyword it is a code anyone with the chart can read. Give a keyword and the bars are dealt out again (the keyword\'s characters take the first shapes, the rest follow in order), which makes it a true cipher: without the keyword the chart is no help. As one strip it gets a start block, a check block (so a mistake in copying shows up) and a stop block, like a real barcode. Note that this is a cipher for people to read and draw; a phone cannot scan it. For bars a phone can read, see Code 39, Code 128 and the QR code in this section.',
  enc: function (s, k) {
    var g = CC.barGlyphs(s, k);
    if (!g.length) throw new Error('Type a message: letters, digits, spaces and common punctuation have bars.');
    var dropped = String(s).replace(/\s+/g, ' ').length - CC.barClean(s).length;
    if (dropped > 0) this.lastNote = dropped + ' character' + (dropped > 1 ? 's' : '') + ' with no bar shape (such as accents or emoji) were left out or simplified.';
    return g.map(function (x) { return x.shape; }).join(' ');
  },
  dec: function (s, k) {
    var T = CC.barTable(k), parts = String(s).trim().split(/[^1-3]+/).filter(Boolean), o = '', bad = 0, strip = false;
    parts.forEach(function (p, i) {
      if (p === CC.BAR_START || p === CC.BAR_STOP) { strip = true; return; }
      var c = T.dec[p]; if (c === undefined) { bad++; o += '\uFFFD'; } else o += c;
    });
    if (!parts.length) throw new Error('Bar cipher text is blocks of nine figures 1, 2 and 3, one block per character, for example ' + CC.barShapes[0] + '.');
    if (strip && o.length) {
      var body = o.slice(0, -1), ck = o.slice(-1);
      this.lastNote = CC.barCheck(body, T) === ck ? 'The check block agrees: the strip was copied correctly.' : 'The check block does not agree: a block was miscopied, or the keyword is wrong.';
      o = body;
    }
    if (bad) this.lastNote = bad + ' block' + (bad > 1 ? 's are' : ' is') + ' not in the bar alphabet (shown as \uFFFD).';
    return o;
  },
  sample: 'Meet me at the old mill, 9 pm.'
});

/* =====================================================================
   Code 39 (Intermec, 1974): 43 characters, each 5 bars and 4 gaps, 3 of the 9 wide. Phones and shop scanners read it.
   ===================================================================== */
/* Full ASCII Code 39: the other characters written as two (for example a small a is +A) */
CC.c39Full = (function () {
  var m = {};
  for (var i = 0; i < 128; i++) {
    var c = String.fromCharCode(i), v;
    if (/[0-9A-Z \-.]/.test(c)) v = c;
    else if (i === 0) v = '%U';
    else if (i < 27) v = '$' + AZ[i - 1];
    else if (i < 32) v = '%' + 'ABCDE'[i - 27];
    else if (c === '$' || c === '%' || c === '+' || c === '/') v = '/' + 'DEKO'['$%+/'.indexOf(c)];
    else if (i < 45) v = '/' + 'ABCDEFGHIJKL'['!"#$%&\'()*+,'.indexOf(c)];
    else if (c === '/') v = '/O';
    else if (c === ':') v = '/Z';
    else if (i > 58 && i < 64) v = '%' + 'FGHIJ'[i - 59];
    else if (i === 64) v = '%V';
    else if (i > 90 && i < 96) v = '%' + 'KLMNO'[i - 91];
    else if (i === 96) v = '%W';
    else if (i > 96 && i < 123) v = '+' + AZ[i - 97];
    else if (i > 122 && i < 128) v = '%' + 'PQRST'[i - 123];
    m[c] = v;
  }
  m['/'] = '/O'; m['$'] = '/D'; m['%'] = '/E'; m['+'] = '/K';
  return m;
})();
CC.c39Unfull = (function () { var r = {}; for (var c in CC.c39Full) if (CC.c39Full[c].length === 2) r[CC.c39Full[c]] = c; return r; })();
CC.c39Text = function (s, k) {
  var full = k.mode === 'full', t = String(s), body = '';
  if (!full) { t = t.toUpperCase(); var badc = t.replace(/[0-9A-Z\-. $\/+%]/g, ''); if (badc) throw new Error('Standard Code 39 has only A-Z, 0-9, space and - . $ / + %. Choose "Full ASCII" for small letters and other marks (this one has ' + JSON.stringify(badc.slice(0, 6)) + ').'); body = t; }
  else for (var i = 0; i < t.length; i++) { var v = CC.c39Full[t[i]]; if (v === undefined) throw new Error('Full ASCII Code 39 covers only the 128 ASCII characters; ' + JSON.stringify(t[i]) + ' is not one of them.'); body += v; }
  if (!body) throw new Error('Type something to put in the barcode.');
  if (k.check === 'yes') { var sum = 0; for (i = 0; i < body.length; i++) sum += CC.C39_CHARS.indexOf(body[i]); body += CC.C39_CHARS[sum % 43]; }
  return body;
};
/* the whole barcode as modules, start * and stop * included, narrow gaps between characters */
CC.c39Modules = function (body) { var m = CC.C39_EDGE; for (var i = 0; i < body.length; i++) m += '0' + CC.C39[CC.C39_CHARS.indexOf(body[i])]; return m + '0' + CC.C39_EDGE; };
CC.reg({ id: 'code39', ch: 17, name: 'Code 39 (a barcode a phone can read)', kind: 'code', object: 'barcode',
  keys: [{ id: 'mode', label: 'Characters', type: 'select', def: 'std', options: [['std', 'Standard (A-Z, 0-9, space - . $ / + %; small letters become capitals)'], ['full', 'Full ASCII (small letters and all marks, written as pairs)']] },
         { id: 'check', label: 'Check character (modulo 43)', type: 'select', def: 'no', options: [['no', 'no'], ['yes', 'yes']] }],
  about: 'Code 39 was devised by David Allais and Ray Stevens at Intermec in 1974 and became the first barcode for letters as well as digits; it is still printed on name badges, car parts and military stores. Each character is five bars and four gaps, and exactly three of the nine are wide, which gives the name. Every barcode starts and ends with the * character. Standard Code 39 has 43 characters (A-Z, 0-9, space and - . $ / + %); Full ASCII Code 39 writes the rest as pairs, so a small a is +A and ! is /A, and a scanner set for Full ASCII puts them back (many phone apps are not, and show the pairs; for small letters Code 128 is the better choice). The result shown here is the text the bars carry. The picture above is a real barcode: save it, print it or hold your phone\'s camera or a barcode-scanner app up to the screen and it reads back your message.',
  enc: function (s, k) { return '*' + CC.c39Text(s, k) + '*'; },
  dec: function (s, k) {
    var t = String(s).trim().replace(/^\*|\*$/g, ''), o = '';
    if (k.check === 'yes' && t.length > 1) { var body = t.slice(0, -1), sum = 0; for (var i = 0; i < body.length; i++) sum += CC.C39_CHARS.indexOf(body[i]); this.lastNote = CC.C39_CHARS[sum % 43] === t.slice(-1) ? 'The check character agrees.' : 'The check character does not agree: the text was changed or miscopied.'; t = body; }
    if (k.mode !== 'full') return t;
    for (i = 0; i < t.length; i++) { var pair = t.substr(i, 2); if ('$%/+'.indexOf(t[i]) >= 0 && CC.c39Unfull[pair] !== undefined) { o += CC.c39Unfull[pair]; i++; } else o += t[i]; }
    return o;
  },
  vectors: [{ k: { mode: 'std', check: 'yes' }, p: 'CODE39', c: '*CODE39W*', src: 'the modulo-43 check character for CODE39 is W' }],
  sample: 'Hello from Larry'
});

/* =====================================================================
   Code 128 (1981): 107 patterns of 11 modules (3 bars, 3 gaps). Set B for text, set C packs two digits in one.
   ===================================================================== */
CC.c128Values = function (s) {
  var t = String(s), v = [], i = 0, set = null;
  for (var j = 0; j < t.length; j++) { var cc = t.charCodeAt(j); if (cc < 32 || cc > 126) throw new Error('This Code 128 maker takes the printable ASCII characters (space to ~); ' + JSON.stringify(t[j]) + ' is not one.'); }
  if (!t) throw new Error('Type something to put in the barcode.');
  function digitsAt(p) { var n = 0; while (p + n < t.length && /\d/.test(t[p + n])) n++; return n; }
  while (i < t.length) {
    var d = digitsAt(i), useC = d >= 4 || (set === 'C' && d >= 2) || (i === 0 && d === t.length && d >= 2 && d % 2 === 0);
    if (useC) {
      if (set === null) { v.push(105); set = 'C'; } else if (set !== 'C') { v.push(99); set = 'C'; }
      var n = d - d % 2; for (var q = 0; q < n; q += 2) v.push(+t.substr(i + q, 2)); i += n;
    } else {
      if (set === null) { v.push(104); set = 'B'; } else if (set !== 'B') { v.push(100); set = 'B'; }
      v.push(t.charCodeAt(i) - 32); i++;
    }
  }
  var sum = v[0]; for (var w = 1; w < v.length; w++) sum += w * v[w];
  v.push(sum % 103);
  return v;
};
CC.c128Modules = function (vals) { return vals.map(function (x) { return CC.C128[x]; }).join('') + CC.C128_STOP; };
CC.reg({ id: 'code128', ch: 17, name: 'Code 128 (shipping-label barcode)', kind: 'code', object: 'barcode',
  about: 'Code 128 (Computer Identics, 1981) packs far more into the same width than Code 39 and carries every ASCII character. It is the barcode on most parcel and shipping labels (GS1-128). Each symbol is 11 modules: three bars and three gaps of one to four modules. There are three character sets: A (capitals and control codes), B (capitals and small letters) and C, which packs two digits into one symbol, so long numbers take half the room. The studio picks B for text and switches to C for runs of digits, as a good printer does. A check symbol (the start value plus each symbol times its position, modulo 103) is added before the stop pattern. The result shown here is the list of symbol values, start and check included; Decode reads such a list back and tests the check. The picture is a real barcode: a phone\'s barcode-scanner app reads it.',
  enc: function (s) { return CC.c128Values(s).join(' '); },
  dec: function (s) {
    var v = String(s).match(/\d+/g); if (!v || v.length < 3) throw new Error('Code 128 text here is the list of symbol values, for example 104 40 69 76 76 79 37.');
    v = v.map(Number); var sum = v[0], o = '', set = { 103: 'A', 104: 'B', 105: 'C' }[v[0]];
    if (!set) throw new Error('The first value must be a start code: 103 (set A), 104 (set B) or 105 (set C).');
    for (var w = 1; w < v.length - 1; w++) sum += w * v[w];
    this.lastNote = sum % 103 === v[v.length - 1] ? 'The check symbol agrees (' + v[v.length - 1] + ').' : 'The check symbol does not agree: a value was changed.';
    for (w = 1; w < v.length - 1; w++) {
      var x = v[w];
      if (set === 'C') { if (x < 100) o += ('0' + x).slice(-2); else if (x === 100) set = 'B'; else if (x === 101) set = 'A'; }
      else if (set === 'B') { if (x < 95) o += String.fromCharCode(x + 32); else if (x === 99) set = 'C'; else if (x === 101) set = 'A'; }
      else { if (x < 64) o += String.fromCharCode(x + 32); else if (x < 96) o += String.fromCharCode(x - 64); else if (x === 99) set = 'C'; else if (x === 100) set = 'B'; }
    }
    return o;
  },
  vectors: [{ k: {}, p: 'DCODE', c: '104 36 35 47 36 37 62', src: 'dCode\'s Code 128 (set B) example DCODE, check symbol 62' }],
  sample: 'Parcel 2026-12-31 for Larry, order 12345678'
});

/* =====================================================================
   EAN-13 (1976): the shop barcode. 12 digits and a check digit; the first digit is hidden in the pattern of the next six.
   ===================================================================== */
CC.EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
CC.EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
CC.EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
CC.EAN_FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
CC.eanCheck = function (d12) { var s = 0; for (var i = 0; i < 12; i++) s += (+d12[i]) * (i % 2 ? 3 : 1); return String((10 - s % 10) % 10); };
CC.eanDigits = function (s) {
  var d = String(s).replace(/[\s-]/g, '');
  if (!/^\d{12,13}$/.test(d)) throw new Error('EAN-13 takes 12 digits (the 13th, the check digit, is worked out), or all 13 to check them.');
  if (d.length === 13 && CC.eanCheck(d) !== d[12]) throw new Error('The check digit should be ' + CC.eanCheck(d) + ', not ' + d[12] + ': one of the digits is wrong.');
  return d.slice(0, 12) + CC.eanCheck(d);
};
CC.eanModules = function (d) {
  var p = CC.EAN_FIRST[+d[0]], m = '101';
  for (var i = 1; i < 7; i++) m += (p[i - 1] === 'L' ? CC.EAN_L : CC.EAN_G)[+d[i]];
  m += '01010';
  for (i = 7; i < 13; i++) m += CC.EAN_R[+d[i]];
  return m + '101';
};
CC.reg({ id: 'ean13', ch: 17, name: 'EAN-13 (the barcode on shop goods)', kind: 'code', object: 'barcode',
  about: 'The European Article Number (1976), grown from the American UPC of 1973, is on almost everything sold in a shop. It carries 13 digits: a country or company prefix (Australian goods start 93), an item number and a check digit. The check digit is worked out by adding the digits, the 2nd, 4th, 6th ... counted three times, and taking what makes the total up to the next ten, so a misread digit is caught. The bars hold only 12 digits: the first is hidden in the pattern of odd and even codes used for the next six, a trick that let EAN stay readable by the older UPC scanners. Guard bars at the two ends and the middle reach lower than the rest. Type 12 digits and the studio adds the check digit; type 13 and it checks them. A phone reads the picture.',
  enc: function (s) { return CC.eanDigits(s); },
  dec: function (s) { var d = CC.eanDigits(s); this.lastNote = 'Check digit ' + d[12] + ' agrees. First digit ' + d[0] + ' is carried by the pattern ' + CC.EAN_FIRST[+d[0]].split('').join(' ') + ' of the left-hand six.'; return d; },
  vectors: [{ k: {}, p: '400638133393', c: '4006381333931', src: 'Wikipedia\'s EAN-13 example 4006381333931', dir: 'enc' }],
  sample: '930000000001'
});

/* =====================================================================
   QR code (Denso Wave, 1994), versions 1 to 10, byte mode, all four error-correction levels, built step by step
   ===================================================================== */
var QR_EC = { L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24], H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28] };
var QR_BLOCKS = { L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8], H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8] };
var QR_FMT = { L: 1, M: 0, Q: 3, H: 2 };
CC.qrRawModules = function (v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
CC.qrDataCodewords = function (v, ec) { return Math.floor(CC.qrRawModules(v) / 8) - QR_EC[ec][v] * QR_BLOCKS[ec][v]; };
CC.qrAlign = function (v) { if (v === 1) return []; var n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, r = [6]; for (var p = v * 4 + 10; r.length < n; p -= step) r.splice(1, 0, p); return r; };
/* Reed-Solomon over GF(256), polynomial 0x11D */
CC.gfMul = function (x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
CC.rsDivisor = function (deg) { var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1); var root = 1; for (i = 0; i < deg; i++) { for (var j = 0; j < r.length; j++) { r[j] = CC.gfMul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = CC.gfMul(root, 2); } return r; };
CC.rsRemainder = function (data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= CC.gfMul(c, f); }); }); return r; };
/* the data: mode 0100 (bytes), the length, the bytes, a terminator, padding 0xEC 0x11 */
CC.qrPlan = function (text, ec, want) {
  var bytes = CC.utf8(text), v = 0, lo = want ? +want : 1, hi = want ? +want : 10;
  for (var t = lo; t <= hi; t++) { var lenBits = t < 10 ? 8 : 16; if (4 + lenBits + 8 * bytes.length <= CC.qrDataCodewords(t, ec) * 8) { v = t; break; } }
  if (!v) throw new Error(want ? 'That message is too long for version ' + want + ' at level ' + ec + ' (it holds ' + (CC.qrDataCodewords(+want, ec) - (+want < 10 ? 2 : 3)) + ' bytes). Choose "smallest that fits", a larger version or a lower level.' : 'The studio builds QR versions 1 to 10; at level ' + ec + ' they hold at most ' + (CC.qrDataCodewords(10, ec) - 3) + ' bytes, and this message is ' + bytes.length + '. Shorten it or choose level L.');
  var bits = [], push = function (val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(4, 4); push(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { push(b, 8); });
  var cap = CC.qrDataCodewords(v, ec) * 8;
  push(0, Math.min(4, cap - bits.length)); push(0, (8 - bits.length % 8) % 8);
  var data = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
  for (var pad = 0xEC; data.length < cap / 8; pad ^= 0xEC ^ 0x11) data.push(pad);
  /* split into blocks, add error correction to each, interleave */
  var nb = QR_BLOCKS[ec][v], ecl = QR_EC[ec][v], raw = Math.floor(CC.qrRawModules(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = CC.rsDivisor(ecl), blocks = [], k = 0;
  for (i = 0; i < nb; i++) { var dl = shortLen - ecl + (i < nShort ? 0 : 1), d = data.slice(k, k + dl); k += dl; blocks.push({ data: d, ec: CC.rsRemainder(d, div) }); }
  var all = [];
  for (i = 0; i <= shortLen - ecl; i++) blocks.forEach(function (bl) { if (i < bl.data.length) all.push(bl.data[i]); });
  for (i = 0; i < ecl; i++) blocks.forEach(function (bl) { all.push(bl.ec[i]); });
  return { v: v, ec: ec, bytes: bytes, data: data, blocks: blocks, codewords: all, size: v * 4 + 17 };
};
CC.qrMaskFn = [function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
  function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
CC.qrFormatBits = function (ec, mask) { var d = QR_FMT[ec] << 3 | mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); return ((d << 10) | r) ^ 0x5412; };
CC.qrVersionBits = function (v) { var r = v; for (var i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); return v << 12 | r; };
/* build the grid in stages; stages[i] = {name, m (0/1/null), fn (function module?)} */
CC.qrBuild = function (text, k) {
  var P = CC.qrPlan(text, k.ec || 'M', k.version && k.version !== 'auto' ? k.version : 0), n = P.size, m = [], fn = [], role = [], stages = [];
  for (var y = 0; y < n; y++) { m.push(new Array(n).fill(null)); fn.push(new Array(n).fill(false)); role.push(new Array(n).fill('')); }
  function set(x, y, dark, r) { if (x < 0 || y < 0 || x >= n || y >= n) return; m[y][x] = dark ? 1 : 0; fn[y][x] = true; role[y][x] = r; }
  function snap(name, what) { stages.push({ name: name, what: what, m: m.map(function (r) { return r.slice(); }), role: role.map(function (r) { return r.slice(); }) }); }
  function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4, d === 4 ? 'sep' : 'finder'); } }
  finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
  snap('Finder patterns', 'Three big squares in the corners, each with a white border (the separator). A scanner finds them first, from any angle, and so knows where the code is, how big and which way up.');
  for (var i = 0; i < n; i++) { if (!fn[6][i]) set(i, 6, i % 2 === 0, 'timing'); if (!fn[i][6]) set(6, i, i % 2 === 0, 'timing'); }
  snap('Timing patterns', 'A dotted line of alternating dark and light modules joins the finders across and down. It tells the scanner how wide one module is all the way along.');
  var al = CC.qrAlign(P.v);
  al.forEach(function (ay, a) { al.forEach(function (ax, b) { if ((a === 0 && b === 0) || (a === 0 && b === al.length - 1) || (a === al.length - 1 && b === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1, 'align'); }); });
  snap('Alignment patterns', al.length ? 'Smaller squares (' + (al.length * al.length - 3) + ' here) help the scanner follow a code printed on a curved or crumpled surface. Version 1 has none; larger versions have more.' : 'Version 1 is small enough to need no alignment patterns.');
  /* reserve format (and version) areas, dark module */
  for (i = 0; i < 9; i++) { if (!fn[8][i]) set(i, 8, 0, 'format'); if (!fn[i][8]) set(8, i, 0, 'format'); }
  for (i = 0; i < 8; i++) { set(n - 1 - i, 8, 0, 'format'); set(8, n - 1 - i, 0, 'format'); }
  set(8, n - 8, 1, 'dark');
  if (P.v >= 7) for (i = 0; i < 18; i++) { var a1 = n - 11 + i % 3, b1 = Math.floor(i / 3); set(a1, b1, 0, 'version'); set(b1, a1, 0, 'version'); }
  snap('Reserved areas', 'Strips beside the finders are kept for the format information (the error-correction level and the mask), filled in last. One module is always dark.' + (P.v >= 7 ? ' Versions 7 and up also keep two blocks for the version number.' : ''));
  /* data placement: zig-zag in two-module columns from the bottom right */
  var bits = []; P.codewords.forEach(function (b) { for (var j = 7; j >= 0; j--) bits.push((b >>> j) & 1); });
  var order = [], bi = 0;
  for (var right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < n; vert++) for (var j = 0; j < 2; j++) {
      var x = right - j, up = ((right + 1) & 2) === 0, yy = up ? n - 1 - vert : vert;
      if (!fn[yy][x]) { var bit = bi < bits.length ? bits[bi] : 0; m[yy][x] = bit; role[yy][x] = bi < bits.length ? 'data' + Math.floor(bi / 8) : 'rem'; order.push([x, yy]); bi++; }
    }
  }
  snap('Data and error correction', 'Your message as bytes, ' + P.data.length + ' data codewords' + ' and ' + (P.codewords.length - P.data.length) + ' Reed-Solomon error-correction codewords, laid in two-module columns that zig-zag up and down from the bottom right, skipping the patterns. Level ' + P.ec + ' lets a scanner rebuild about ' + { L: '7', M: '15', Q: '25', H: '30' }[P.ec] + '% of the code if it is damaged or covered.');
  /* masks: try all 8, score them with the four penalty rules, keep the best (or the one asked for) */
  function apply(mask, src) { return src.map(function (row, yy) { return row.map(function (c, x) { return fn[yy][x] ? c : c ^ (CC.qrMaskFn[mask](x, yy) ? 1 : 0); }); }); }
  function withFormat(g, mask) {
    g = g.map(function (r) { return r.slice(); }); var f = CC.qrFormatBits(P.ec, mask), b = function (i) { return (f >>> i) & 1; };
    for (var i = 0; i <= 5; i++) g[i][8] = b(i); g[7][8] = b(6); g[8][8] = b(7); g[8][7] = b(8); for (i = 9; i < 15; i++) g[8][14 - i] = b(i);
    for (i = 0; i < 8; i++) g[8][n - 1 - i] = b(i); for (i = 8; i < 15; i++) g[n - 15 + i][8] = b(i); g[n - 8][8] = 1;
    if (P.v >= 7) { var vb = CC.qrVersionBits(P.v); for (i = 0; i < 18; i++) { var bit = (vb >>> i) & 1, aa = n - 11 + i % 3, bb = Math.floor(i / 3); g[bb][aa] = bit; g[aa][bb] = bit; } }
    return g;
  }
  function penalty(g) {
    var s = 0, x, yy, run, dark = 0;
    for (var pass = 0; pass < 2; pass++) for (yy = 0; yy < n; yy++) { run = 1; for (x = 1; x <= n; x++) { var c = x < n ? (pass ? g[x][yy] : g[yy][x]) : -1, p = pass ? g[x - 1][yy] : g[yy][x - 1]; if (c === p) run++; else { if (run >= 5) s += run - 2; run = 1; } } }
    for (yy = 0; yy < n - 1; yy++) for (x = 0; x < n - 1; x++) { var c0 = g[yy][x]; if (c0 === g[yy][x + 1] && c0 === g[yy + 1][x] && c0 === g[yy + 1][x + 1]) s += 3; }
    var pat = [1, 0, 1, 1, 1, 0, 1], line = function (get) { var t = 0; for (var st = 0; st + 7 <= n; st++) { var ok = true; for (var q = 0; q < 7; q++) if (get(st + q) !== pat[q]) { ok = false; break; } if (!ok) continue; var before = true, after = true; for (q = 1; q <= 4; q++) { if (st - q >= 0 && get(st - q) !== 0) before = false; if (st + 6 + q < n && get(st + 6 + q) !== 0) after = false; } if (before || after) t += 40; } return t; };
    for (yy = 0; yy < n; yy++) { (function (r) { s += line(function (i) { return g[r][i]; }) + line(function (i) { return g[i][r]; }); })(yy); }
    g.forEach(function (r) { r.forEach(function (c) { dark += c; }); });
    s += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return s;
  }
  var scores = [], best = 0;
  for (var mk = 0; mk < 8; mk++) { scores.push(penalty(withFormat(apply(mk, m), mk))); if (scores[mk] < scores[best]) best = mk; }
  var mask = k.mask && k.mask !== 'auto' ? +k.mask : best, masked = apply(mask, m);
  var savedM = m; m = masked; snap('Mask ' + mask, 'A mask flips the data modules in a fixed pattern so the code has no big blank patches or shapes that look like a finder. All eight masks are tried and scored (penalties: ' + scores.join(', ') + '); mask ' + best + ' scores lowest' + (mask !== best ? ', but mask ' + mask + ' was chosen in the key' : '') + '.');
  m = withFormat(masked, mask);
  snap('Format information', 'Finally the level (' + P.ec + ') and the mask (' + mask + ') are written twice, in 15 bits with their own error correction, beside the finders' + (P.v >= 7 ? ', and the version number twice in 18 bits' : '') + '. The code is finished: a phone can read it.');
  m = savedM;
  return { plan: P, stages: stages, final: stages[stages.length - 1].m, mask: mask, scores: scores, order: order };
};
CC.qrText = function (P, mask) {
  return 'Version ' + P.v + ' (' + P.size + ' x ' + P.size + ' modules), level ' + P.ec + ', mask ' + mask + '\n' +
    'Data codewords (' + P.data.length + '): ' + CC.toHex(P.data).replace(/(..)/g, '$1 ').trim() + '\n' +
    'Error-correction codewords (' + (P.codewords.length - P.data.length) + ' in ' + P.blocks.length + ' block' + (P.blocks.length > 1 ? 's' : '') + '): ' + P.blocks.map(function (b) { return CC.toHex(b.ec).replace(/(..)/g, '$1 ').trim(); }).join(' | ');
};
/* reading the data codewords back: mode, length, bytes */
CC.qrReadData = function (data, v) {
  var bits = []; data.forEach(function (b) { for (var j = 7; j >= 0; j--) bits.push((b >>> j) & 1); });
  var p = 0, take = function (nb) { var x = 0; for (var i = 0; i < nb; i++) x = (x << 1) | (bits[p++] || 0); return x; }, mode = take(4);
  if (mode !== 4) throw new Error('These codewords are not in byte mode (mode ' + mode.toString(2) + '), which is the only mode this studio writes.');
  var len = take(v < 10 ? 8 : 16), out = []; for (var i = 0; i < len; i++) out.push(take(8));
  return CC.unutf8(out);
};
CC.reg({ id: 'qrcode', ch: 17, name: 'QR code, built step by step', kind: 'code', object: 'qr',
  keys: [{ id: 'ec', label: 'Error correction', type: 'select', def: 'M', options: [['L', 'L - about 7% can be lost'], ['M', 'M - about 15%'], ['Q', 'Q - about 25%'], ['H', 'H - about 30%']] },
         { id: 'version', label: 'Version (size)', type: 'select', def: 'auto', options: [['auto', 'smallest that fits']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (v) { return [String(v), v + ' (' + (v * 4 + 17) + ' x ' + (v * 4 + 17) + ')']; })) },
         { id: 'mask', label: 'Mask', type: 'select', def: 'auto', options: [['auto', 'best (lowest penalty)']].concat([0, 1, 2, 3, 4, 5, 6, 7].map(function (v) { return [String(v), 'mask ' + v]; })) }],
  about: 'The QR (Quick Response) code was invented by Masahiro Hara at Denso Wave in Japan in 1994 to track car parts, and the company let anyone use it free. Watch one being built: the three finder squares, the timing lines, the alignment squares, the message turned into bytes with Reed-Solomon error correction (so a scanner can rebuild a damaged code), the bytes laid in a zig-zag, a mask to break up patches, and last the format bits that say which level and mask were used. The result shown is the codewords themselves; Decode reads the data codewords back into the message. The finished picture is a real QR code: point your phone\'s camera at it. The studio makes versions 1 to 10 (up to 271 bytes) in byte mode.',
  enc: function (s, k) { var b = CC.qrBuild(s, k); return CC.qrText(b.plan, b.mask); },
  dec: function (s) {
    var t = String(s), vm = t.match(/Version\s+(\d+)/i), dm = t.match(/Data codewords[^:]*:\s*([0-9A-Fa-f ]+)/);
    if (!vm || !dm) throw new Error('Decode reads the result of Encode: the version line and the data codewords.');
    return CC.qrReadData(CC.fromHex(dm[1]), +vm[1]);
  },
  vectors: [],
  sample: 'https://github.com/larrycd/codes-ciphers-studio'
});

/* =====================================================================
   Australia Post 4-state customer barcode (1999): bars of four heights; a delivery point ID and Reed-Solomon over GF(64)
   ===================================================================== */
CC.AP_N = ['00', '01', '02', '10', '11', '12', '20', '21', '22', '30'];
CC.AP_C = (function () { var m = {}, up = '000 001 002 010 011 012 020 021 022 100 101 102 110 111 112 120 121 122 200 201 202 210 211 212 220 221'.split(' '), lo = '023 030 031 032 033 103 113 123 130 131 132 133 203 213 223 230 231 232 233 303 313 323 330 331 332 333'.split(' '), dg = '222 300 301 302 310 311 312 320 321 322'.split(' ');
  for (var i = 0; i < 26; i++) { m[AZ[i]] = up[i]; m[AZ[i].toLowerCase()] = lo[i]; } for (i = 0; i < 10; i++) m[String(i)] = dg[i]; m[' '] = '003'; m['#'] = '013'; return m; })();
CC.AP_FMT = { '11': { name: 'Standard Customer Barcode', bars: 37, cust: 0 }, '59': { name: 'Customer Barcode 2', bars: 52, cust: 16 }, '62': { name: 'Customer Barcode 3', bars: 67, cust: 31 } };
CC.apRS = (function () {
  var exp = [], log = [], x = 1; for (var i = 0; i < 63; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 64) x ^= 0x43; }
  var mul = function (a, b) { return a && b ? exp[(log[a] + log[b]) % 63] : 0; }, g = [1];
  for (var r = 1; r <= 4; r++) { var ng = new Array(g.length + 1).fill(0); g.forEach(function (c, j) { ng[j] ^= c; ng[j + 1] ^= mul(c, exp[r]); }); g = ng; }
  return function (bars) { var rem = [0, 0, 0, 0]; for (var j = 0; j < bars.length; j += 3) { var f = parseInt(bars.substr(j, 3), 4) ^ rem[0]; rem = rem.slice(1).concat(0); for (var q = 0; q < 4; q++) rem[q] ^= mul(g[q + 1], f); } return rem.map(function (v) { return ('00' + v.toString(4)).slice(-3); }).join(''); };
})();
CC.apBars = function (s, k) {
  var fcc = k.format || '11', F = CC.AP_FMT[fcc], t = String(s).trim(), m = t.match(/^(\d{8})\s*(.*)$/);
  if (!m) throw new Error('Start with the 8-digit Delivery Point Identifier (DPID), for example 39549554' + (F.cust ? ', then the customer information' : '') + '.');
  var bars = fcc.split('').map(function (d) { return CC.AP_N[+d]; }).join('') + m[1].split('').map(function (d) { return CC.AP_N[+d]; }).join(''), cust = m[2];
  if (!F.cust && cust) throw new Error('The Standard Customer Barcode holds only the DPID. Choose Customer Barcode 2 or 3 to add customer information.');
  if (F.cust) {
    var cb = '';
    if (k.table === 'N') { if (/\D/.test(cust)) throw new Error('Table N holds digits only; choose table C for letters.'); cb = cust.split('').map(function (d) { return CC.AP_N[+d]; }).join(''); }
    else for (var i = 0; i < cust.length; i++) { var v = CC.AP_C[cust[i]]; if (!v) throw new Error('Table C holds A-Z, a-z, 0-9, space and #; ' + JSON.stringify(cust[i]) + ' is not one of them.'); cb += v; }
    if (cb.length > F.cust) throw new Error(F.name + ' has room for ' + F.cust + ' bars of customer information: ' + Math.floor(F.cust / (k.table === 'N' ? 2 : 3)) + (k.table === 'N' ? ' digits' : ' characters') + ' with table ' + (k.table || 'C') + '.');
    while (cb.length < F.cust) cb += '3';
    bars += cb;
  } else bars += '3';
  return '13' + bars + CC.apRS(bars) + '13';
};
CC.reg({ id: 'auspost', ch: 17, name: 'Australia Post 4-state barcode', kind: 'code', object: 'auspost',
  keys: [{ id: 'format', label: 'Format', type: 'select', def: '11', options: [['11', 'Standard Customer Barcode (37 bars, DPID only)'], ['59', 'Customer Barcode 2 (52 bars)'], ['62', 'Customer Barcode 3 (67 bars)']] },
         { id: 'table', label: 'Customer information table', type: 'select', def: 'C', options: [['C', 'C - letters, digits, space, # (3 bars each)'], ['N', 'N - digits only (2 bars each)']] }],
  about: 'The row of short and tall bars above the address on bulk letters in Australia, used since 1999 (a cousin of Royal Mail\'s). Each bar has one of four states: full height (H, value 0), ascender (A, 1, reaching up), descender (D, 2, reaching down) or the short tracker (T, 3). The barcode holds a format code, the 8-digit Delivery Point Identifier (DPID) that Australia Post gives every address, and in the longer formats some customer information. Digits take two bars (table N); letters take three (table C). Twelve Reed-Solomon bars, worked out over the 64-element field GF(64), let the sorting machine correct damaged bars. The result shown is the bar values, 0 to 3; Decode reads them back and checks the Reed-Solomon bars. Mail-sorting machines read it; phones cannot.',
  enc: function (s, k) { return CC.apBars(s, k); },
  dec: function (s, k) {
    var b = String(s).replace(/[^0-3]/g, '');
    if (b.slice(0, 2) !== '13' || b.slice(-2) !== '13') throw new Error('An Australia Post barcode starts and ends with the bars 1 3 (ascender, tracker).');
    var fcc = '' + CC.AP_N.indexOf(b.substr(2, 2)) + CC.AP_N.indexOf(b.substr(4, 2)), F = CC.AP_FMT[fcc];
    if (!F || F.bars !== b.length) throw new Error('Format code ' + fcc + ' with ' + b.length + ' bars is not a Standard (11, 37 bars) or Customer (59, 52 bars; 62, 67 bars) barcode.');
    var dpid = ''; for (var i = 0; i < 8; i++) dpid += CC.AP_N.indexOf(b.substr(6 + 2 * i, 2));
    var info = b.slice(2, b.length - 14), par = b.slice(b.length - 14, b.length - 2), ok = CC.apRS(info) === par, cust = '';
    if (F.cust) { var c = b.substr(22, F.cust);
      if (k.table === 'N') { c = c.replace(/3+$/, ''); for (i = 0; i + 1 < c.length; i += 2) cust += CC.AP_N.indexOf(c.substr(i, 2)); }
      else { var inv = {}, gr = []; for (var ch in CC.AP_C) inv[CC.AP_C[ch]] = ch; for (i = 0; i + 3 <= c.length; i += 3) gr.push(c.substr(i, 3)); while (gr.length && gr[gr.length - 1] === '333') gr.pop(); cust = gr.map(function (x) { return inv[x] || '?'; }).join(''); } }
    this.lastNote = F.name + ', format code ' + fcc + '. Reed-Solomon bars ' + (ok ? 'agree.' : 'do NOT agree: some bars are damaged or miscopied.');
    return dpid + (cust ? ' ' + cust : '');
  },
  vectors: [{ k: { format: '11' }, p: '54516251', c: '1301011211120120021201303030220222213', src: 'Australia Post\'s recognised-barcode sheet (2012), 37-bar example' },
            { k: { format: '62', table: 'C' }, p: '54516251 01Presort', c: '1320021211120120021201222300120232033233223232303333320313312232313', src: 'Australia Post\'s recognised-barcode sheet (2012), 67-bar example', dir: 'enc' }],
  sample: '39549554'
});

/* =====================================================================
   Typex (Britain, 1937), section 15: five rotors, two of them fixed stators, multi-notch stepping, rotors that can be
   put in back to front. Its real rotor wirings have never been made public, so the wirings here are examples.
   ===================================================================== */
CC.TYPEX = (function () {
  var R = {}, names = 'ABCDEFGH';
  for (var k = 0; k < 8; k++) { var r = CC.seeded(9370 + 31 * k), a = AZ.split(''); for (var i = 25; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } R[names[k]] = a.join(''); }
  var rr = CC.seeded(1937), left = AZ.split(''), refl = new Array(26);
  for (i = 25; i > 0; i--) { j = rr(i + 1); t = left[i]; left[i] = left[j]; left[j] = t; }
  for (i = 0; i < 26; i += 2) { refl[AZ.indexOf(left[i])] = left[i + 1]; refl[AZ.indexOf(left[i + 1])] = left[i]; }
  return { rotors: R, reflector: refl.join(''), notches: 'ACEINQTVY' };
})();
CC.typexParse = function (k) {
  var ro = String(k.rotors || '').toUpperCase().replace(/[^A-H]/g, ''), rev = String(k.reversed || '00000').replace(/[^01]/g, ''), pos = String(k.pos || 'AAAAA').toUpperCase().replace(/[^A-Z]/g, '');
  if (ro.length !== 5 || CC.dedupe(ro).length !== 5) throw new Error('Choose five different rotors from A to H, left to right, for example ABCDE (the right-hand two are the fixed stators).');
  if (rev.length !== 5) throw new Error('Reversed needs five figures, 0 (normal) or 1 (back to front), one per rotor, for example 00100.');
  if (pos.length !== 5) throw new Error('The setting needs five letters, one per rotor window, for example AAAAA.');
  var W = ro.split('').map(function (n, i) { var w = CC.TYPEX.rotors[n].split('').map(function (c) { return AZ.indexOf(c); }); if (rev[i] === '1') { var inv = []; w.forEach(function (o, x) { inv[o] = x; }); w = w.map(function (o, x) { return mod(-inv[mod(-x, 26)], 26); }); } return w; });
  return { W: W, P: pos.split('').map(function (c) { return AZ.indexOf(c); }), names: ro, rev: rev };
};
CC.typexRun = function (s, k, trace, dec) {
  var T = CC.typexParse(k), W = T.W, P = T.P.slice(), inv = W.map(function (w) { var v = []; w.forEach(function (o, x) { v[o] = x; }); return v; }), refl = CC.TYPEX.reflector, N = CC.TYPEX.notches, out = '';
  var notch = function (i) { return N.indexOf(AZ[P[i]]) >= 0; };
  var t = String(s).toUpperCase().replace(/ /g, dec ? '' : 'X').replace(/[^A-Z]/g, '');
  for (var n = 0; n < t.length; n++) {
    if (notch(1)) { P[1] = mod(P[1] + 1, 26); P[0] = mod(P[0] + 1, 26); } else if (notch(2)) P[1] = mod(P[1] + 1, 26);
    P[2] = mod(P[2] + 1, 26);
    var x = AZ.indexOf(t[n]), path = [AZ[x]];
    for (var i = 4; i >= 0; i--) { x = mod(W[i][mod(x + P[i], 26)] - P[i], 26); path.push(AZ[x]); }
    x = AZ.indexOf(refl[x]); path.push(AZ[x]);
    for (i = 0; i <= 4; i++) { x = mod(inv[i][mod(x + P[i], 26)] - P[i], 26); path.push(AZ[x]); }
    out += AZ[x];
    if (trace) trace.push({ pos: P.map(function (q) { return AZ[q]; }).join(''), path: path, inp: t[n], out: AZ[x] });
  }
  return out;
};
CC.reg({ id: 'typex', ch: 15, name: 'Typex (British rotor machine)', kind: 'cipher', object: 'typex',
  keys: [{ id: 'rotors', label: 'Rotors left to right (five of A-H; the right two are stators)', type: 'text', def: 'ABCDE' },
         { id: 'reversed', label: 'Back to front (1) or normal (0), one figure per rotor', type: 'text', def: '00100' },
         { id: 'pos', label: 'Setting: the five window letters', type: 'text', def: 'AOAKN' }],
  about: 'Typex was Britain\'s answer to Enigma, built in 1937 from the commercial Enigma with RAF officer O. G. W. Lywood\'s improvements, and used by the British armed forces and government right through the Second World War. It printed its own output on paper tape, so one operator could work alone. Five rotors sit in a row: the right-hand two are stators that stay still (they take the place of Enigma\'s plugboard), and the left three step like an odometer, but each rotor rim has several notches, so the next rotor moves several times per turn, not once. Rotors could be put in back to front, which doubled the choice. As in Enigma, the current goes through the rotors to a reflector and back, so the same setting enciphers and deciphers and no letter becomes itself; the space bar types X. German codebreakers studied Typex but never broke it. Its real rotor wirings have never been made public, so the eight rotors and the reflector here are example wirings made for the studio, with notches at ' + 'A C E I N Q T V Y' + '; the mechanism follows Kelly, Stamp and Low, "Cryptanalysis of Typex" (Cryptologia, 2014).',
  enc: function (s, k) { return CC.typexRun(s, k); },
  dec: function (s, k) { return CC.typexRun(s, k, null, true); },
  sample: 'Convoy sails at dawn'
});

/* =====================================================================
   Sky-and-nature symbol alphabet (made for this studio): each symbol starts with its letter, A anchor, B bird ... Z zigzag.
   Or design your own: pick any symbol for any letter.
   ===================================================================== */
CC.SIGIL_SKY = ['anchor', 'bird', 'comet', 'drop', 'eye', 'flame', 'galaxy', 'heart', 'ice', 'jewel', 'key', 'leaf', 'mountain', 'nova', 'orbit', 'pine', 'quartermoon', 'rain', 'sun', 'tulip', 'arrow', 'valley', 'wave', 'xstar', 'yinyang', 'zigzag'];
CC.SIGIL_EXTRA = ['star4', 'star5', 'star6', 'fullmoon', 'halfmoon', 'ring', 'triangle', 'hourglass', 'infinity', 'cross', 'dots', 'feather', 'shell', 'crown', 'bell', 'lantern'];
CC.SIGIL_ALL = CC.SIGIL_SKY.concat(CC.SIGIL_EXTRA);
CC.sigilSet = function (k) {
  if (!k || k.set !== 'mine') return CC.SIGIL_SKY.slice();
  var a = String(k.mine || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (a.length !== 26) throw new Error('Your own alphabet needs 26 symbols, one for each letter (it has ' + a.length + '). Pick them in the designer above, or choose the sky-and-nature set.');
  a.forEach(function (n) { if (CC.SIGIL_ALL.indexOf(n) < 0) throw new Error('"' + n + '" is not one of the studio\'s symbols.'); });
  var seen = {}, dup = []; a.forEach(function (n, i) { if (seen[n] !== undefined) dup.push(AZ[seen[n]] + ' and ' + AZ[i]); else seen[n] = i; });
  if (dup.length) throw new Error('Two letters share a symbol (' + dup.join(', ') + '), so a reader could not tell them apart. Give each letter its own.');
  return a;
};
CC.reg({ id: 'sigils', ch: 17, name: 'Symbol alphabet (sky and nature, or design your own)', kind: 'cipher', object: 'sigils',
  keys: [{ id: 'set', label: 'Symbols', type: 'select', def: 'sky', options: [['sky', 'Sky and nature (made for this studio)'], ['mine', 'My own (pick them in the designer)']] },
         { id: 'mine', label: 'My own symbols, A to Z (filled in by the designer)', type: 'text', def: CC.SIGIL_SKY.slice(13).concat(CC.SIGIL_SKY.slice(0, 13)).join(' '), wide: true }],
  about: 'Secret alphabets of little pictures are as old as writing, and they are popular again as tattoos: a name or a date that only the wearer can read. This set was drawn for the studio, and every symbol starts with its own letter, which makes it easy to learn: A anchor, B bird, C comet, D drop, E eye, F flame, G galaxy, H heart, I ice crystal, J jewel, K key, L leaf, M mountain, N nova, O orbit, P pine, Q quarter moon, R rain, S sun, T tulip, U up-arrow, V valley, W wave, X crossed stars, Y yin and yang, Z zigzag. Or design your own: click a letter in the designer, then click a symbol for it (42 to choose from). Type a name to see it as a card you can save. It is still a simple substitution, so a long message can be broken by letter counting; a single name is far safer.',
  enc: function (s, k) { CC.sigilSet(k); return String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim(); },
  dec: function (s, k) { CC.sigilSet(k); return String(s).toUpperCase().replace(/[^A-Z ]/g, ''); },
  symbolic: true, sample: 'Larry'
});

/* =====================================================================
   Ciphers from fiction (section 3): Poe's Gold-Bug (1843) and Conan Doyle's Dancing Men (1903)
   ===================================================================== */
/* Legrand's key from the story; Poe's message needs only these 20 letters. The studio adds symbols for j k q w x z. */
CC.GOLDBUG = { a: '5', b: '2', c: '\u2014', d: '\u2020', e: '8', f: '1', g: '3', h: '4', i: '6', l: '0', m: '9', n: '*', o: '\u2021', p: '.', r: '(', s: ')', t: ';', u: '?', v: '\u00b6', y: ':', j: ']', k: '[', q: '\u00a7', w: '%', x: '|', z: '&' };
CC.GOLDBUG_STORY = 'abcdefghilmnoprstuvy';
CC.GOLDBUG_CT = '53\u2021\u2021\u2020305))6*;4826)4\u2021.)4\u2021);806*;48\u20208\u00b660))85;1\u2021(;:\u2021*8\u202083(88)5*\u2020;46(;88*96*?;8)*\u2021(;485);5*\u20202:*\u2021(;4956*2(5*\u20144)8\u00b68*;4069285);)6\u20208)4\u2021\u2021;1(\u20219;48081;8:8\u20211;48\u202085;4)485\u2020528806*81(\u20219;48;(88;4(\u2021?34;48)4\u2021;161;:188;\u2021?;';
CC.reg({ id: 'goldbug', ch: 3, name: 'The Gold-Bug cipher (Poe, 1843)', kind: 'cipher', object: 'goldbug',
  about: 'In Edgar Allan Poe\'s story "The Gold-Bug" (1843), William Legrand finds a parchment of printer\'s marks and digits and reads it by counting: the commonest mark, 8, must be e; the group ;48, seen seven times, must be "the"; and so on until the whole message comes out and leads to Captain Kidd\'s treasure. The story made letter counting famous, and many later codebreakers said it was what first drew them in. This is Legrand\'s own key, symbol for letter. Poe\'s message uses only 20 letters, so the studio has added marks for J, K, Q, W, X and Z (shown in the key) so that any message can be written. Word spaces are left out, as on the parchment. Open the Famous page to decode the parchment itself, live.',
  enc: function (s) { return String(s).toLowerCase().replace(/[^a-z]/g, '').split('').map(function (c) { return CC.GOLDBUG[c]; }).join(''); },
  dec: function (s) { var inv = {}; for (var c in CC.GOLDBUG) inv[CC.GOLDBUG[c]] = c; return Array.from(String(s).replace(/[\u2013-]/g, '\u2014')).map(function (c) { return inv[c] || (/\s/.test(c) ? '' : c); }).join(''); },
  vectors: [{ k: {}, p: 'agoodglassinthebishopshostel', c: '53\u2021\u2021\u2020305))6*;4826)4\u2021.)4\u2021);80', src: 'the opening of Legrand\'s parchment in the story' }],
  sample: 'Dig beneath the old oak'
});
/* Dancing men: the story's messages use 17 letters; the figures here are drawn for the studio, one pose per letter,
   and as in the story a figure holding a flag ends a word. */
CC.DANCE_STORY = 'ABCEGHILMNOPRSTVY';
CC.DANCE_CASE = [['AM HERE ABE SLANEY', 'the first full message Elsie Cubitt received'], ['AT ELRIGES', 'where Slaney was staying'], ['COME ELSIE', 'his demand'], ['NEVER', 'Elsie\'s only reply'], ['ELSIE PREPARE TO MEET THY GOD', 'the last, threatening message'], ['COME HERE AT ONCE', 'Holmes\'s own message, in the dancing men, that drew Slaney into the trap']];
CC.reg({ id: 'dancingmen', ch: 3, name: 'The Dancing Men (Conan Doyle, 1903)', kind: 'cipher', object: 'dancing',
  about: 'In "The Adventure of the Dancing Men" (1903), rows of little stick figures chalked on a Norfolk manor\'s walls terrify Elsie Cubitt. Sherlock Holmes breaks them as a simple substitution: the commonest figure is E, and a figure holding a flag marks the end of a word. He then writes a message of his own in the same figures to trap the man behind them. The story\'s messages use only 17 letters. The figures here were drawn for the studio (the story\'s own figures are different drawings): one pose per letter, with a flag at the end of each word, as Holmes found. Open the Famous page to read the messages from the story, live.',
  enc: function (s) { return String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim(); },
  dec: function (s) { return String(s).toUpperCase().replace(/[^A-Z ]/g, ''); },
  symbolic: true, sample: 'Come here at once'
});

/* groups and self-checks for the version 1.4 entries */
var gm17 = CC.groupMode;
CC.groupMode = function (d, k) {
  var m = { barcipher: 'Bar cipher blocks are already written one per character, so they are not put into groups.', code39: 'Barcode text is not put into groups.', code128: 'Code 128 values are not put into groups.', ean13: 'An EAN-13 number is not put into groups.',
    qrcode: 'QR codewords are not put into groups.', auspost: 'Australia Post bar values are not put into groups.', sigils: 'Symbols are drawn, not grouped.', goldbug: 'Poe\'s marks are left as on the parchment, not grouped.', dancingmen: 'Dancing men are drawn, not grouped.', typex: 'upper' }[d.id];
  return m || gm17(d, k);
};
CC.extraChecks = CC.extraChecks || [];
CC.extraChecks.push(
  { name: 'Bar cipher: every one of the 83 characters has its own bar shape, and a keyed strip with its check block comes back exactly', fn: function () {
      var T = CC.barTable({ key: 'LIGHTHOUSE' }), shapes = {}; CC.BAR_CHARS.split('').forEach(function (c) { shapes[T.enc[c]] = 1; });
      var k = { key: 'LIGHTHOUSE', strip: 'yes' }, m = 'Meet me at the old mill, 9 pm.', d = CC.byId.barcipher;
      return Object.keys(shapes).length === 83 && d.dec(d.enc(m, k), k) === m; } },
  { name: 'Code 39 Full ASCII and Code 128: round trips of small letters, digits and marks (every barcode the studio draws was also read back by the zbar barcode reader when 1.4 was built)', fn: function () {
      var a = 'Hello, World! ~{}', c = CC.byId.code39, d = CC.byId.code128;
      return c.dec(c.enc(a, { mode: 'full', check: 'yes' }), { mode: 'full', check: 'yes' }) === a && d.dec(d.enc('Order 12345678 x7', {}), {}) === 'Order 12345678 x7'; } },
  { name: 'QR code: versions 1, 4 and 10 at levels L and H read back to the message from their data codewords; the format bits for level M, mask 0 are 101010000010010 (the published table)', fn: function () {
      var ok = CC.qrFormatBits('M', 0).toString(2) === '101010000010010';
      [[1, 'L'], [4, 'H'], [10, 'L']].forEach(function (x) { var t = 'x'.repeat(CC.qrDataCodewords(x[0], x[1]) - (x[0] < 10 ? 2 : 3)), b = CC.qrBuild(t, { ec: x[1], version: String(x[0]) }); ok = ok && CC.qrReadData(b.plan.data, x[0]) === t && b.final.length === x[0] * 4 + 17; });
      return ok; } },
  { name: 'Australia Post: the 52-bar Customer Barcode 2 on Australia Post\'s recognised-barcode sheet (2012), Reed-Solomon bars included', fn: function () {
      return CC.apBars('54516251 12345', { format: '59', table: 'N' }) === '1312301211120120021201010210111233333331211322212013'; } },
  { name: 'The Gold-Bug: Legrand\'s key turns the whole parchment into Poe\'s message', fn: function () {
      return CC.byId.goldbug.dec(CC.GOLDBUG_CT) === 'agoodglassinthebishopshostelinthedevilsseatfortyonedegreesandthirteenminutesnortheastandbynorthmainbranchseventhlimbeastsideshootfromthelefteyeofthedeathsheadabeelinefromthetreethroughtheshotfiftyfeetout'; } },
  { name: 'Typex: the same setting deciphers, no letter becomes itself, and the middle rotor moves several times per turn of the fast rotor', fn: function () {
      var k = { rotors: 'ABCDE', reversed: '00100', pos: 'AOAKN' }, t = CC.randLetters(300), e = CC.typexRun(t, k), tr = [];
      CC.typexRun(Array(27).join('A'), k, tr); var moves = 0; for (var i = 1; i < tr.length; i++) if (tr[i].pos[1] !== tr[i - 1].pos[1]) moves++;
      return CC.typexRun(e, k) === t && t.split('').every(function (c, i) { return c !== e[i]; }) && moves >= 4; } }
);

if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
