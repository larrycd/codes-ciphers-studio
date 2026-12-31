/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.6, part 4: famous people, fiction and secret societies; more steganography. */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
var mod = function (a, n) { return ((a % n) + n) % n; };
var need = function (ok, m) { if (!ok) throw new Error(m); };
CC.chapters[19] = 'Famous people, fiction and secret societies';

/* ---------- Navajo code talkers ---------- */
CC.NAVAJO = { A: ['WOL-LA-CHEE', 'ant'], B: ['SHUSH', 'bear'], C: ['MOASI', 'cat'], D: ['BE', 'deer'], E: ['DZEH', 'elk'], F: ['MA-E', 'fox'], G: ['KLIZZIE', 'goat'], H: ['LIN', 'horse'],
  I: ['TKIN', 'ice'], J: ['AH-YA-TSINNE', 'jaw'], K: ['KLIZZIE-YAZZIE', 'kid'], L: ['DIBEH-YAZZIE', 'lamb'], M: ['NA-AS-TSO-SI', 'mouse'], N: ['NESH-CHEE', 'nut'], O: ['NE-AHS-JAH', 'owl'],
  P: ['BI-SO-DIH', 'pig'], Q: ['CA-YEILTH', 'quiver'], R: ['GAH', 'rabbit'], S: ['DIBEH', 'sheep'], T: ['THAN-ZIE', 'turkey'], U: ['NO-DA-IH', 'Ute'], V: ['A-KEH-DI-GLINI', 'victor'],
  W: ['GLOE-IH', 'weasel'], X: ['AL-NA-AS-DZOH', 'cross'], Y: ['TSAH-AS-ZIH', 'yucca'], Z: ['BESH-DO-TLIZ', 'zinc'] };
CC.NAVAJO_ALT = { A: [['BE-LA-SANA', 'apple'], ['TSE-NILL', 'axe']], B: [['NA-HASH-CHID', 'badger'], ['TOISH-JEH', 'barrel']], C: [['TLA-GIN', 'coal'], ['BA-GOSHI', 'cow']],
  D: [['CHINDI', 'devil'], ['LHA-CHA-EH', 'dog']], E: [['AH-JAH', 'ear'], ['AH-NAH', 'eye']], I: [['A-CHI', 'intestine']], J: [['TKELE-CHO-GI', 'jackass']], N: [['TSAH', 'needle']], P: [['NE-ZHONI', 'pretty']], S: [['KLESH', 'snake']] };
var NAV_REV = {}; Object.keys(CC.NAVAJO).forEach(function (L) { NAV_REV[CC.NAVAJO[L][0]] = L; (CC.NAVAJO_ALT[L] || []).forEach(function (a) { NAV_REV[a[0]] = L; }); });
CC.reg({ id: 'navajo', ch: 19, name: 'Navajo code talkers\' alphabet', kind: 'code', object: 'acakey', random: true,
  keys: [{ id: 'vary', label: 'Words for each letter', type: 'select', def: 'one', options: [['one', 'One word per letter'], ['vary', 'Vary the words, as the code talkers did']] }],
  about: 'From 1942 about 400 Navajo Marines carried US messages across the Pacific - Guadalcanal, Tarawa, Peleliu, Iwo Jima - and the Japanese never broke it. About 450 military words had their own Navajo code word (a submarine was an "iron fish"); anything else was spelled with this alphabet, where each English letter is a Navajo word for something beginning with that letter (A = wol-la-chee, ant). Common letters had two or three words so that letter counting would not work. The words are from the Navajo Code Talkers\' Dictionary (revised 15 June 1945, declassified), spelled as the dictionary spells them.',
  show: function () { return '<table class="mini">' + Object.keys(CC.NAVAJO).map(function (L) { return '<tr><td><b>' + L + '</b></td><td>' + CC.NAVAJO[L][0].toLowerCase() + ' (' + CC.NAVAJO[L][1] + ')' + (CC.NAVAJO_ALT[L] || []).map(function (a) { return ', ' + a[0].toLowerCase() + ' (' + a[1] + ')'; }).join('') + '</td></tr>'; }).join('') + '</table>'; },
  enc: function (s, k) { return CC.letters(s).split('').map(function (L) { var opts = [CC.NAVAJO[L]].concat(k.vary === 'vary' ? CC.NAVAJO_ALT[L] || [] : []); return opts[k.vary === 'vary' ? CC.rand(opts.length) : 0][0]; }).join(' '); },
  dec: function (s) { return String(s).toUpperCase().split(/[\s,]+/).filter(Boolean).map(function (w) { return NAV_REV[w] || '?'; }).join(''); },
  vectors: [{ p: 'IWO JIMA', c: 'TKIN GLOE-IH NE-AHS-JAH AH-YA-TSINNE TKIN NA-AS-TSO-SI WOL-LA-CHEE' }],
  sample: 'Navy'
});

/* ---------- Culper Ring ---------- */
CC.CULPER_ALPHA = 'EFGHIJABCDOMNPQRKLUVWXYZST';
CC.CULPER_CODE = { 'GENERAL WASHINGTON': 711, 'WASHINGTON': 711, 'CLINTON': 712, 'TRYON': 713, 'ERSKINE': 714, 'VAUGHAN': 715, 'ROBINSON': 716, 'BROWN': 717, 'GARTH': 718, 'LORD NORTH': 719, 'GERMAIN': 720,
  'JOHN BOLTON': 721, 'BOLTON': 721, 'SAMUEL CULPER': 722, 'CULPER JUNIOR': 723, 'AUSTIN ROE': 724, 'ROE': 724, 'BREWSTER': 725, 'RIVINGTON': 726, 'NEW YORK': 727, 'LONG ISLAND': 728, 'SETAUKET': 729, 'ENGLAND': 745,
  'ENCLOSED': 167, 'INK': 286, 'INSTRUCTIONS': 300, 'LETTER': 356, 'OFF': 432, 'SEND': 591, 'TO': 634 };
var CUL_REV = {}; Object.keys(CC.CULPER_CODE).forEach(function (w) { var n = CC.CULPER_CODE[w]; if (!CUL_REV[n] || w.length > CUL_REV[n].length) CUL_REV[n] = w; });
CC.reg({ id: 'culper', ch: 19, name: 'Culper Ring code (Washington\'s spies)', kind: 'code', object: 'acakey',
  keys: [],
  about: 'In 1778 Major Benjamin Tallmadge set up a ring of spies in British-held New York for George Washington. His code book gave numbers to 710 common words and 53 names and places: Washington was 711, New York 727, and Tallmadge himself (alias John Bolton) 721. Anything not in the book was spelled with a scrambled alphabet (A became E, J became D, K became O). The studio holds the numbers that survive in the ring\'s letters (from the Founders Online transcriptions of Tallmadge\'s 1779 letters); other words go through the alphabet. Only four copies of the book were made, and the British never caught a member of the ring.',
  show: function () { return '<div style="font:14px Consolas,monospace">plain&nbsp; ' + AZ.toLowerCase() + '<br>cipher ' + CC.CULPER_ALPHA.toLowerCase() + '</div><table class="mini">' + Object.keys(CUL_REV).map(function (n) { return '<tr><td>' + n + '</td><td>' + CUL_REV[n].toLowerCase() + '</td></tr>'; }).join('') + '</table>'; },
  enc: function (s) {
    var t = ' ' + String(s).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    Object.keys(CC.CULPER_CODE).sort(function (a, b) { return b.length - a.length; }).forEach(function (w) { t = t.split(' ' + w + ' ').join(' ' + CC.CULPER_CODE[w] + ' ').split(' ' + w + ' ').join(' ' + CC.CULPER_CODE[w] + ' '); });
    return t.trim().split(' ').map(function (w) { return /^\d+$/.test(w) ? w : w.split('').map(function (c) { return CC.CULPER_ALPHA[AZ.indexOf(c)] || c; }).join('').toLowerCase(); }).join(' ');
  },
  dec: function (s) { return String(s).trim().split(/\s+/).map(function (w) { return /^\d+$/.test(w) ? (CUL_REV[w] || w) : w.toUpperCase().split('').map(function (c) { var i = CC.CULPER_ALPHA.indexOf(c); return i < 0 ? c : AZ[i]; }).join(''); }).join(' '); },
  vectors: [{ p: 'SEND INK TO GENERAL WASHINGTON AT NEW YORK', c: '591 286 634 711 ev 727' }, { p: 'JAK', c: 'deo' }],
  sample: 'Send the letter to Clinton'
});

/* ---------- Lewis Carroll's Alphabet Cipher ---------- */
CC.reg({ id: 'carroll', ch: 19, name: 'Lewis Carroll\'s Alphabet Cipher', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'key', label: 'Secret word', type: 'text', def: 'VIGILANCE' }],
  about: 'In 1868 Charles Dodgson - Lewis Carroll - printed a card called "The Alphabet-Cipher": a 26 by 26 table and the instruction to write a secret word over and over above the message. It is the Vigenère cipher again (Carroll called it unbreakable; Charles Babbage and Friedrich Kasiski had already broken it). His own worked example uses the word VIGILANCE.',
  show: function (k) { var key = CC.letters(k.key || 'A'); return '<div style="font:12px Consolas,monospace;line-height:1.25">' + AZ.split('').map(function (r, i) { return '<span style="color:' + (key.indexOf(r) >= 0 ? '#ffd75e' : '#e8dcb8') + '">' + r + ' ' + (AZ.slice(i) + AZ.slice(0, i)) + '</span>'; }).join('<br>') + '</div>'; },
  enc: function (s, k) { return CC.byId.vigenere.enc(s, k); },
  dec: function (s, k) { return CC.byId.vigenere.dec(s, k); },
  vectors: [{ k: { key: 'VIGILANCE' }, p: 'MEET ME ON TUESDAY EVENING AT SEVEN', c: 'HMKBXEBPXPMYLLYRXIIQTOLTFGZZV', src: 'Carroll\'s card, 1868' }],
  sample: 'Meet me on Tuesday evening at seven'
});

/* ---------- Musical cryptograms ---------- */
var GER = { A: 'A', B: 'B\u266d', C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', H: 'B\u266e', S: 'E\u266d' };
CC.reg({ id: 'musical', ch: 19, name: 'Musical cryptograms (BACH, DSCH)', kind: 'code', object: 'music',
  keys: [{ id: 'method', label: 'Method', type: 'select', def: 'german', options: [['german', 'German note names (B = B flat, H = B natural, S = E flat)'], ['french', 'French method (letters wrap round the 7 notes)']] }],
  about: 'Composers have long hidden names in tunes. In German, B is B flat, H is B natural and S ("Es") is E flat, so J. S. Bach could sign a fugue B\u266d-A-C-B\u266e; Shostakovich wrote his initials D-S-C-H (D E\u266d C B\u266e) into his Tenth Symphony and Eighth String Quartet; Schumann spelled ASCH and ABEGG. For the 1909 Haydn centenary, French composers used a method where the letters wrap round the notes A to G (H to N, O to U, V to Z), keeping H as B: HAYDN became B-A-D-D-G. The picture plays the notes.',
  enc: function (s, k) {
    var t = CC.letters(s), out = [], skip = 0;
    if (k.method === 'french') { for (var i = 0; i < t.length; i++) out.push(t[i] === 'H' ? 'B' : 'ABCDEFG'[AZ.indexOf(t[i]) % 7]); return out.join(' '); }
    for (var j = 0; j < t.length; j++) { if (GER[t[j]]) out.push(GER[t[j]]); else skip++; }
    this.lastNote = skip ? skip + ' letter(s) have no German note name and were left out (only A-H and S do).' : '';
    return out.join(' ');
  },
  dec: function (s, k) {
    var notes = String(s).replace(/b(?=\s|$)/g, '\u266d').replace(/#/g, '\u266f').split(/[\s,-]+/).filter(Boolean);
    if (k.method === 'french') { this.lastNote = 'The French method is ambiguous: each note stands for 3 or 4 letters (A = A, H, O or V). The first choice is shown.'; return notes.map(function (n) { return n[0].toUpperCase(); }).join(''); }
    var rev = {}; Object.keys(GER).forEach(function (L) { rev[GER[L]] = L; }); rev.B = 'H';
    return notes.map(function (n) { return rev[n] || '?'; }).join('');
  },
  vectors: [{ k: { method: 'german' }, p: 'BACH', c: 'B\u266d A C B\u266e' }, { k: { method: 'german' }, p: 'DSCH', c: 'D E\u266d C B\u266e' }, { k: { method: 'french' }, p: 'HAYDN', c: 'B A D D G', dir: 'enc' }],
  sample: 'Bach'
});
CC.musicFreq = function (n) { var base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[n[0]]; if (base === undefined) return 0; if (/\u266d/.test(n)) base--; if (/\u266f/.test(n)) base++; return 440 * Math.pow(2, base / 12); };

/* ---------- Rosicrucian cipher ---------- */
CC.ROSI = ['ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQR', 'STU', 'VWX', 'YZ&'];
CC.reg({ id: 'rosicrucian', ch: 19, name: 'Rosicrucian cipher', kind: 'cipher', object: 'rosi',
  keys: [],
  about: 'A cousin of the pigpen, used by Rosicrucian and Masonic societies from the 1700s. Draw a noughts-and-crosses grid and write three letters in each of its nine cells. A letter is drawn as the shape of the lines round its cell, with one, two or three dots for the first, second or third letter in the cell. In text the studio writes each symbol as cell.dots (cells numbered 1 to 9 reading across), with / between words.',
  enc: function (s) { return String(s).toUpperCase().replace(/[^A-Z&\s]/g, '').trim().split(/\s+/).filter(Boolean).map(function (w) { return w.split('').map(function (c) { for (var i = 0; i < 9; i++) { var j = CC.ROSI[i].indexOf(c); if (j >= 0) return (i + 1) + '.' + (j + 1); } return ''; }).filter(Boolean).join(' '); }).join(' / '); },
  dec: function (s) { return String(s).split('/').map(function (w) { return (w.match(/[1-9]\.[1-3]/g) || []).map(function (t) { return CC.ROSI[+t[0] - 1][+t[2] - 1] || '?'; }).join(''); }).join(' '); },
  vectors: [{ p: 'ROSE', c: '6.3 5.3 7.1 2.2' }],
  sample: 'Rose cross'
});

/* ---------- Trithemius Ave Maria ---------- */
CC.AVE = { L: 'ABCDEFGHIKLMNOPQRSTUXYZW',
  w1: ['Deus', 'Creator', 'Conditor', 'Opifex', 'Dominus', 'Dominator', 'Consolator', 'Arbiter', 'Iudex', 'Illuminator', 'Illustrator', 'Rector', 'Rex', 'Imperator', 'Gubernator', 'Factor', 'Fabricator', 'Conservator', 'Redemptor', 'Auctor', 'Princeps', 'Pastor', 'Moderator', 'Salvator'],
  w2: ['clemens', 'clementissimus', 'pius', 'piissimus', 'magnus', 'excelsus', 'maximus', 'optimus', 'sapientissimus', 'invisibilis', 'immortalis', 'aeternus', 'sempiternus', 'gloriosus', 'fortissimus', 'sanctissimus', 'incomprehensibilis', 'omnipotens', 'pacificus', 'misericors', 'misericordissimus', 'cunctipotens', 'magnificus', 'excellentissimus'] };
CC.reg({ id: 'avemaria', ch: 13, name: 'Trithemius\' Ave Maria', kind: 'code', object: 'acakey',
  keys: [],
  about: 'Johannes Trithemius\' Polygraphia (1518), the first printed book on cryptography, fills most of its pages with tables in which every letter is a Latin word. Taking the words from one table, then the next, turns a secret message into what looks like a prayer praising God. The studio uses the first two tables (24 letters: I also stands for J, U for V, and W comes last). The message DCODE becomes "Opifex pius Imperator piissimus Dominus".',
  show: function () { return '<table class="mini">' + CC.AVE.L.split('').map(function (c, i) { return '<tr><td><b>' + c + '</b></td><td>' + CC.AVE.w1[i] + '</td><td>' + CC.AVE.w2[i] + '</td></tr>'; }).join('') + '</table>'; },
  enc: function (s) { return CC.letters(s).replace(/J/g, 'I').replace(/V/g, 'U').split('').map(function (c, i) { var j = CC.AVE.L.indexOf(c); return (i % 2 ? CC.AVE.w2 : CC.AVE.w1)[j]; }).join(' '); },
  dec: function (s) { var a1 = CC.AVE.w1.map(function (w) { return w.toLowerCase(); }), a2 = CC.AVE.w2; return String(s).toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean).map(function (w) { var j = a1.indexOf(w); if (j < 0) j = a2.indexOf(w); return j < 0 ? '' : CC.AVE.L[j]; }).join(''); },
  vectors: [{ p: 'DCODE', c: 'Opifex pius Imperator piissimus Dominus', src: 'dCode\'s example' }],
  sample: 'Fly at once'
});

/* ---------- Verne: Arne Saknussemm's cryptogram ---------- */
CC.reg({ id: 'saknussemm', ch: 19, name: 'Verne: Saknussemm\'s cryptogram (in its style)', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'rows', label: 'Letters down each column', type: 'number', def: 7, min: 2, max: 20 }],
  about: 'In Journey to the Centre of the Earth (1864) Professor Lidenbrock finds a parchment of runes. Turned into letters it is gibberish in groups, until his nephew Axel, fanning himself with it, sees Latin words when it is read backwards. The message tells the way down the crater of Snaefellsjokull. The studio does it the way Lidenbrock tries it on his own sentence: the letters are written down in columns, read off along the rows in groups, and the whole thing is then reversed. Verne\'s Latin answer is shown on the Famous page.',
  enc: function (s, k) { var t = CC.letters(s), r = Math.max(2, +k.rows || 7), cols = Math.ceil(t.length / r), out = []; for (var i = 0; i < r; i++) { var g = ''; for (var c = 0; c < cols; c++) g += t[c * r + i] || ''; out.push(g); } return out.join('').split('').reverse().join('').match(/.{1,7}/g).join(' ').toLowerCase(); },
  dec: function (s, k) { var t = CC.letters(s).split('').reverse().join(''), r = Math.max(2, +k.rows || 7), n = t.length, cols = Math.ceil(n / r), lens = [], o = new Array(n), p = 0; for (var i = 0; i < r; i++) { var L = 0; for (var c = 0; c < cols; c++) if (c * r + i < n) L++; lens.push(L); } for (i = 0; i < r; i++) for (c = 0; c < lens[i]; c++) o[c * r + i] = t[p++]; return o.join(''); },
  sample: 'Descend into the crater of Sneffels'
});
CC.reg({ id: 'jangada', ch: 19, name: 'Verne: La Jangada number key', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'key', label: 'Number key', type: 'text', def: '432513' }],
  about: 'In Verne\'s Eight Hundred Leagues on the Amazon (La Jangada, 1881), a man\'s life hangs on a document in which each letter has been moved along the alphabet by the digits of a secret number, used over and over (a Gronsfeld cipher). Judge Jarriquez tries every approach; the number, 432513, turns out to come from the name of the true criminal. The studio uses Verne\'s number by default.',
  show: function (k) { return '<div style="font:14px Consolas,monospace">' + String(k.key || '').replace(/\D/g, '').split('').join(' ') + ' ' + String(k.key || '').replace(/\D/g, '').split('').join(' ') + ' ...</div>'; },
  enc: function (s, k) { return CC.byId.gronsfeld.enc(s, k); }, dec: function (s, k) { return CC.byId.gronsfeld.dec(s, k); },
  sample: 'Joam Dacosta is innocent'
});

/* ======================= more steganography ======================= */
CC.ACRO = { A: ['All the roses opened early this spring.', 'After lunch we walked down to the river.'], B: ['Bread from the corner bakery is still the best.', 'Birds were busy in the gum trees all morning.'],
  C: ['Can you believe how quickly the year has gone?', 'Cousin Ruth sends her love to everyone.'], D: ['Do let me know when you are next in town.', 'Dinner on Sunday was a great success.'],
  E: ['Every afternoon the wind comes up from the south.', 'Even the cat has been sleeping more lately.'], F: ['Fresh tomatoes are finally ripening.', 'Father has taken up painting again.'],
  G: ['Gardening keeps me out of mischief.', 'Grandma\'s recipe for scones never fails.'], H: ['Have you seen the new library yet?', 'Half the street turned out for the fete.'],
  I: ['It rained solidly for three days.', 'In the end we chose the blue curtains.'], J: ['Just a short note this time.', 'June was colder than anyone expected.'],
  K: ['Keep well and stay warm.', 'Kevin from next door fixed the fence.'], L: ['Lemons from our tree are yours if you want them.', 'Last week the hens started laying again.'],
  M: ['Mother asks whether you got her parcel.', 'Most evenings we play cards after tea.'], N: ['Nothing much else to report.', 'Next month the school holidays begin.'],
  O: ['Our old car finally gave up the ghost.', 'Once the frost lifts we will plant the beans.'], P: ['Please give my regards to your brother.', 'Peaches were cheap at the market.'],
  Q: ['Quite a crowd came to the concert.', 'Quinces are stewing on the stove as I write.'], R: ['Remember the picnic at the lake?', 'Rosemary grows like a weed here.'],
  S: ['Some days it hardly seems worth getting up.', 'Snow fell on the hills last night.'], T: ['The dog sends a wag of the tail.', 'Tea with the vicar was rather long.'],
  U: ['Uncle Bert is mending well after his fall.', 'Up at the farm they are shearing.'], V: ['Very little news from this end.', 'Violets are out along the path.'],
  W: ['We hope to visit before Christmas.', 'Write soon and tell us everything.'], X: ['Xavier, the new curate, plays the organ.', 'X-rays showed nothing broken, thank goodness.'],
  Y: ['Yesterday the creek was running high.', 'Your last letter made us laugh.'], Z: ['Zinnias are my favourite this year.', 'Zoe has started piano lessons.'] };
CC.reg({ id: 'acrostic', ch: 13, name: 'Acrostic letter', kind: 'cipher', object: 'acakey', random: true,
  keys: [],
  about: 'The oldest trick in the book: a harmless letter in which the first letter of each line spells the secret. Poets used it for fun (Lewis Carroll hid Alice Liddell\'s name in the last poem of Through the Looking-Glass); prisoners and spies used it in earnest. The studio writes one plain sentence per letter of the message, chosen from its own stock of homely lines.',
  enc: function (s) { return CC.letters(s).split('').map(function (c) { var o = CC.ACRO[c]; return o[CC.rand(o.length)]; }).join('\n'); },
  dec: function (s) { return String(s).split(/\n/).map(function (l) { return (l.trim().match(/[A-Za-z]/) || [''])[0].toUpperCase(); }).join(''); },
  sample: 'Help'
});
CC.reg({ id: 'whitespace', ch: 13, name: 'Whitespace stego (SNOW style)', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'cover', label: 'Cover text (several lines)', type: 'textarea', def: 'Dear Sam,\nThanks for the photos from the trip.\nThe weather here has been lovely.\nWe are off to the coast next week.\nSee you at Christmas,\nJo' }],
  about: 'Spaces and tabs at the ends of lines are invisible on screen and in print previews. Matthew Kwan\'s SNOW program (1996) hid messages there. The studio turns each character of the message into 8 bits and hangs them on the end of a line as spaces (0) and tabs (1), one character per line, adding blank lines if the cover runs out. Select the output and the hidden characters show up.',
  enc: function (s, k) { var bytes = CC.utf8 ? CC.utf8(s) : Array.from(unescape(encodeURIComponent(String(s)))).map(function (c) { return c.charCodeAt(0); }), lines = String(k.cover || '').split('\n'); while (lines.length < bytes.length + 1) lines.push(''); return lines.map(function (l, i) { return l.replace(/[ \t]+$/, '') + (i < bytes.length ? ('0000000' + bytes[i].toString(2)).slice(-8).replace(/0/g, ' ').replace(/1/g, '\t') : ''); }).join('\n'); },
  dec: function (s) { var b = []; String(s).split('\n').forEach(function (l) { var m = l.match(/[ \t]{8}$/); if (m) b.push(parseInt(m[0].replace(/ /g, '0').replace(/\t/g, '1'), 2)); }); try { return decodeURIComponent(escape(String.fromCharCode.apply(null, b))); } catch (e) { return String.fromCharCode.apply(null, b); } },
  sample: 'Meet at noon'
});

/* hiding in a sound file: the lowest bit of each sample */
CC.wavHide = function (msg) {
  var bytes = Array.from(unescape(encodeURIComponent(String(msg)))).map(function (c) { return c.charCodeAt(0); }), bits = [], i, j;
  var n = bytes.length; for (j = 31; j >= 0; j--) bits.push((n >>> j) & 1); bytes.forEach(function (b) { for (j = 7; j >= 0; j--) bits.push((b >> j) & 1); });
  var rate = 8000, len = Math.max(rate, bits.length + 400), data = new Uint8Array(44 + len), dv = new DataView(data.buffer);
  var str = function (o, t) { for (var q = 0; q < t.length; q++) data[o + q] = t.charCodeAt(q); };
  str(0, 'RIFF'); dv.setUint32(4, 36 + len, true); str(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true); dv.setUint32(28, rate, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); str(36, 'data'); dv.setUint32(40, len, true);
  var tune = [523.25, 659.25, 783.99, 659.25];
  for (i = 0; i < len; i++) { var f = tune[Math.floor(i / (rate / 4)) % 4], v = Math.round(128 + 60 * Math.sin(2 * Math.PI * f * i / rate) * Math.min(1, (len - i) / 400)); data[44 + i] = (v & 0xFE) | (i < bits.length ? bits[i] : 0); }
  return data;
};
CC.wavReveal = function (data) {
  data = data instanceof Uint8Array ? data : new Uint8Array(data); need(data.length > 44 && String.fromCharCode(data[0], data[1], data[2], data[3]) === 'RIFF', 'That is not a WAV file.');
  var off = 12, start = -1, bps = 8; while (off + 8 <= data.length) { var id = String.fromCharCode(data[off], data[off + 1], data[off + 2], data[off + 3]), sz = data[off + 4] | data[off + 5] << 8 | data[off + 6] << 16 | data[off + 7] << 24; if (id === 'fmt ') bps = data[off + 22] | data[off + 23] << 8; if (id === 'data') { start = off + 8; break; } off += 8 + sz + (sz & 1); }
  need(start > 0, 'No sound data found in that file.'); var step = bps / 8, bit = function (i) { return data[start + i * step] & 1; }, n = 0, i;
  for (i = 0; i < 32; i++) n = n * 2 + bit(i); need(n >= 0 && 32 + n * 8 <= (data.length - start) / step, 'No hidden message found (or it was made by another program).');
  var out = ''; for (var b = 0; b < n; b++) { var v = 0; for (i = 0; i < 8; i++) v = v * 2 + bit(32 + b * 8 + i); out += String.fromCharCode(v); }
  try { return decodeURIComponent(escape(out)); } catch (e) { return out; }
};
var b64 = function (u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return typeof btoa !== 'undefined' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'); };
var unb64 = function (t) { var s = typeof atob !== 'undefined' ? atob(t) : Buffer.from(t, 'base64').toString('binary'), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
CC.reg({ id: 'audiostego', ch: 13, name: 'Message hidden in a sound file', kind: 'cipher', object: 'wav',
  keys: [],
  about: 'Every sample of a digital sound is a number; changing its lowest bit alters the sound by less than 1 part in 100 - far below hearing. The studio makes a short chiming WAV file and hides the message (its length, then its bytes) in the lowest bit of the samples. The output box holds the file written out as Base64 text; the picture below plays it, saves it as a .wav, and reads a .wav back. Real audio-stego tools work the same way, usually spreading the bits so that statistics give less away.',
  enc: function (s) { return b64(CC.wavHide(s)); },
  dec: function (s) { return CC.wavReveal(unb64(String(s).replace(/[^A-Za-z0-9+\/=]/g, ''))); },
  sample: 'The eagle has landed'
});
CC.reg({ id: 'microdot', ch: 13, name: 'Microdot', kind: 'tool', object: 'microdot',
  keys: [],
  about: 'German agents in the Second World War photographed a whole page down to a dot the size of a full stop and glued it over a full stop in an ordinary letter. J. Edgar Hoover called it "the enemy\'s masterpiece of espionage". The picture below shrinks your message onto a dot about 1 mm across on screen and lets you look at it through a magnifier.',
  enc: function (s) { return 'Microdot made of ' + String(s).length + ' characters: see the picture.'; },
  dec: function (s) { return String(s); },
  sample: 'Agent arrives Lisbon Tuesday by flying boat'
});

/* spam-mimic style: each choice of phrase carries two bits */
CC.MIMIC = [
  ['Dear friend,', 'Dear valued member,', 'Hello neighbour,', 'Greetings,'],
  ['our club', 'the committee', 'everyone here', 'the garden group'],
  ['is delighted to', 'would love to', 'wants to', 'is happy to'],
  ['invite you', 'remind you', 'tell you', 'let you know'],
  ['about the spring show.', 'about our next working bee.', 'about the plant swap.', 'about the bus trip.'],
  ['Bring', 'Please bring', 'Do bring', 'Feel free to bring'],
  ['a plate to share', 'your secateurs', 'some cuttings', 'a friend'],
  ['and a smile.', 'if you can.', 'on the day.', 'as usual.']
];
CC.reg({ id: 'mimic', ch: 13, name: 'Mimic text (looks like a newsletter)', kind: 'cipher', object: 'acakey',
  keys: [],
  about: 'A program called Spam Mimic (2000) hid messages in what looked like junk email: a grammar offers a choice of phrases at each point, and which phrase is picked carries the bits. The studio has its own small garden-club grammar: 8 choices of 4 phrases make one sentence and carry one byte. Anyone with the same grammar can read it back; anyone else sees a dull newsletter.',
  show: function () { return CC.MIMIC.map(function (o, i) { return (i + 1) + '. ' + o.map(function (x, j) { return '<b>' + j.toString(2).padStart(2, '0') + '</b> ' + x; }).join(' &nbsp; '); }).join('<br>'); },
  enc: function (s) { var bytes = Array.from(unescape(encodeURIComponent(String(s)))).map(function (c) { return c.charCodeAt(0); }), out = []; bytes.forEach(function (b) { var bits = []; for (var i = 0; i < 4; i++) bits.push((b >> (6 - 2 * i)) & 3); out.push(bits); });
    return out.map(function (bits) { var w = []; for (var j = 0; j < 4; j++) { var v = bits[j]; w.push(CC.MIMIC[2 * j][v]); w.push(CC.MIMIC[2 * j + 1][(v + j) % 4]); } return w.join(' '); }).join('\n'); },
  dec: function (s) { var lines = String(s).split('\n').filter(function (l) { return l.trim(); }), bytes = lines.map(function (l) { var t = l.trim(), b = 0; for (var j = 0; j < 4; j++) { var opts = CC.MIMIC[2 * j], v = -1; opts.forEach(function (o, i) { if (v < 0 && t.indexOf(o) === 0) v = i; }); need(v >= 0, 'This text was not made with the studio\'s grammar.'); t = t.slice(opts[v].length).trim(); var o2 = CC.MIMIC[2 * j + 1][(v + j) % 4]; t = t.indexOf(o2) === 0 ? t.slice(o2.length).trim() : t.replace(/^\S+\s*/, ''); b = b * 4 + v; } return b; });
    try { return decodeURIComponent(escape(String.fromCharCode.apply(null, bytes))); } catch (e) { return String.fromCharCode.apply(null, bytes); } },
  sample: 'Hi'
});

/* ---------- Famous page cards (shown by ui.js) ---------- */
CC.famousCards = [
  { t: 'The Somerton Man (Tamám Shud)', st: 'solved', s: 'identified 2022', p: 'A man found dead on Somerton Beach, Adelaide, on 1 December 1948. A scrap torn from a copy of the Rubaiyat of Omar Khayyam ("Tamám Shud", it is finished) was sewn into his trousers, and in the back of that book police found five lines of capital letters pencilled in. In 2022 DNA identified him as Melbourne electrical engineer Carl "Charles" Webb, but the letters have never been read. The usual transcription is below (some letters are disputed and the third line was crossed out). Most analysts think they are the first letters of words, because their frequencies match English word-initials far better than English text.', pre: 'WRGOABABD\nMLIAOI\nWTBIMPANETP  (crossed out)\nMLIABOAIAQC\nITTMTSAMSTGAB', btn: 'Compare with English first letters', run: function () { var t = 'WRGOABABDMLIAOIMLIABOAIAQCITTMTSAMSTGAB', n = {}; t.split('').forEach(function (c) { n[c] = (n[c] || 0) + 1; }); var init = { T: 16, A: 11.7, O: 7.6, I: 7, S: 6.7, W: 5.5, C: 5.2, B: 4.4, P: 4.3, H: 4.2, F: 4, M: 3.8, D: 3.2, R: 2.8, E: 2.8, L: 2.4, N: 2.3, G: 1.6, U: 1.2, V: 0.8, Y: 0.8, J: 0.5, K: 0.6, Q: 0.2 }; return 'letter  count  share   English first letters\n' + Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).map(function (c) { return '  ' + c + '     ' + String(n[c]).padStart(2) + '    ' + (100 * n[c] / t.length).toFixed(1).padStart(4) + '%    ' + (init[c] || 0).toFixed(1) + '%'; }).join('\n') + '\n\nA, T, I, M and S lead, as they do among the first letters of English words. Ordinary English text would have E, T and A at the top, and E is almost absent here.'; } },
  { t: 'Journey to the Centre of the Earth: the runic parchment', st: 'solved', s: 'fiction, 1864', p: 'Read backwards, Arne Saknussemm\'s cryptogram in Jules Verne\'s novel gives this Latin (Verne\'s own text): "In Sneffels Yoculis craterem kem delibat umbra Scartaris Julii intra calendas descende, audas viator, et terrestre centrum attinges. Kod feci. Arne Saknussemm." - Go down into the crater of Snaefell\'s glacier which the shadow of Scartaris touches before the calends of July, bold traveller, and you will reach the centre of the earth. I did it. Try the Saknussemm cipher in section 19.' },
  { t: 'The Choctaw code talkers', st: 'solved', s: 'never broken, 1918', p: 'The first American code talkers. In October 1918, in the Meuse-Argonne, a US officer heard two Choctaw soldiers talking and put Choctaw speakers on field telephones at each headquarters. The Germans, who had been tapping the lines, could make nothing of it; within days the tide of a battle had turned. Choctaw had no words for machine gun or artillery, so the men improvised ("little gun shoot fast"). Their example led to the Comanche and Navajo code talkers of the next war.' },
  { t: 'Benedict Arnold\'s book code', st: 'solved', s: 'read, 1780', p: 'Arnold, commanding West Point, sold its plans to the British. He and Major John André wrote in a book code: each word was three numbers, page.line.word, in an agreed edition of Blackstone\'s Commentaries or Bailey\'s Dictionary. The plot failed when André was caught with papers in his boot in September 1780. The studio\'s Book cipher (section 11) works the same way.' },
  { t: 'The Templar cipher', st: 'unsolved', s: 'legend', p: 'Books on secret societies often show a cipher said to have been used by the Knights Templar, its letters cut from the shape of the eight-pointed cross, to send letters of credit between their houses. There is no medieval evidence for it: it first appears in 19th-century writing. The studio therefore describes it rather than presenting a made-up alphabet as history. The Rosicrucian cipher in section 19 is a genuine society cipher of the 1700s.' },
  { t: 'Samuel Pepys\' diary', st: 'solved', s: 'transcribed 1819-22', p: 'Pepys kept his diary (1660-69) in Thomas Shelton\'s shorthand "tachygraphy", and wrote the most private passages in a mixture of French, Spanish and Latin. It was not a cipher so much as a code nobody had thought to read: John Smith spent three years transcribing it, not knowing that the key - Shelton\'s textbook - sat in the same library.' },
  { t: 'Commercial telegraph codes', st: 'solved', s: '1870s-1950s', p: 'Telegrams were charged by the word, so businesses bought code books such as the ABC Telegraphic Code (1873) and Bentley\'s (1906), in which one five-letter word stood for a whole phrase - a price, a ship\'s arrival, "Cannot accept your terms". They saved money rather than secrets, but anyone without the book could not read them, and some firms added their own private codes. The Zimmermann telegram (above) used a government version of the same idea.' },
  { t: 'Chinese telegraph code', st: 'solved', s: '1872 to today', p: 'Chinese has thousands of characters, so Morse could not send them directly. In 1872 a code book numbered about 10,000 characters from 0001 to 9999, and the four digits went by Morse. It is still used on Chinese telegrams, in Hong Kong identity cards and in police records. The studio does not hold the code table (it is in the Unicode Unihan database as kMainlandTelegraph).' },
  { t: 'Hobo signs', st: 'solved', s: 'about 1880-1940', p: 'Travelling workers in America chalked small symbols on fences and gateposts for the next person: a cat for "a kind lady lives here", a top hat for "a rich man", a circle with two arrows for "get out fast", wavy lines for "barking dog". A secret language in plain sight, though how widely it was really used is debated.' },
  { t: 'Moon type', st: 'solved', s: 'from 1845', p: 'William Moon, who lost his sight as a young man, designed raised letters made of simplified strokes of the Roman alphabet, easier for people who lose their sight late in life to learn than Braille\'s dots. Moon type is still printed in Britain today. Braille itself is in section 1 and section 18.' }
];

/* group mode for the new entries */
var gm = CC.groupMode;
CC.groupMode = function (d, k) {
  if (/^(sha3|hmac|pbkdf2|bcrypt|totp|shamir|knapsack|ecdh|zkp|mlkem|microdot)$/.test(d.id)) return 'This result is read as a whole, so it is not put into groups.';
  if (/^(blowfish|idea|tripledes)$/.test(d.id)) return 'case';
  if (/^(navajo|culper|musical|rosicrucian|avemaria)$/.test(d.id)) return 'Code words and symbols are shown as they are, so they are not put into groups.';
  if (/^(acrostic|whitespace|mimic|audiostego)$/.test(d.id)) return 'The hiding place must look natural, so it is not put into groups.';
  return gm(d, k);
};
if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
