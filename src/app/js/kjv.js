/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.5: secret writing with the King James Bible (section 11). The whole KJV (31,102 verses) is the shared book:
   words or letters as verse references, a passage as the running key, and a message hidden in an innocent reading plan. */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ, mod = CC.mod;
CC.KJV = null; /* loaded by the app from data/kjv.json */
CC.KJV_ABBR = ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1 Sam', '2 Sam', '1 Kgs', '2 Kgs', '1 Chr', '2 Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal', 'Matt', 'Mark', 'Luke', 'John', 'Acts', 'Rom', '1 Cor', '2 Cor', 'Gal', 'Eph', 'Phil', 'Col', '1 Thess', '2 Thess', '1 Tim', '2 Tim', 'Titus', 'Phlm', 'Heb', 'Jas', '1 Pet', '2 Pet', '1 John', '2 John', '3 John', 'Jude', 'Rev'];
CC.KJV_SCOPES = { all: [0, 65], ot: [0, 38], nt: [39, 65], wisdom: [17, 21], gospels: [39, 42], psalms: [18, 18] };
var need = function (ok, m) { if (!ok) throw new Error(m); };
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
CC.kjvReady = function () { need(CC.KJV && CC.KJV.books, 'The King James text is still loading; try again in a moment.'); if (CC.kjvIdx) return CC.kjvIdx;
  var V = [], words = {}, initials = {}, starts = {}, bookStart = [];
  CC.KJV.books.forEach(function (bk, b) { bookStart[b] = V.length; bk[1].forEach(function (ch, c) { ch.forEach(function (t, v) { var w = t.split(/\s+/).map(function (x) { return x.replace(/[^A-Za-z]/g, '').toUpperCase(); }); V.push({ b: b, c: c + 1, v: v + 1, t: t, w: w }); }); }); });
  V.forEach(function (x, i) { x.w.forEach(function (u, wi) { if (!u) return; (words[u] = words[u] || []).push(i * 256 + wi); (initials[u[0]] = initials[u[0]] || []).push(i * 256 + wi); }); var f = (x.w.find(function (u) { return u; }) || '')[0]; if (f) (starts[f] = starts[f] || []).push(i); });
  bookStart.push(V.length);
  CC.kjvIdx = { V: V, words: words, initials: initials, starts: starts, bookStart: bookStart }; return CC.kjvIdx; };
CC.kjvRef = function (vi) { var x = CC.kjvIdx.V[vi]; return CC.KJV_ABBR[x.b] + ' ' + x.c + ':' + x.v; };
/* parse a book name or abbreviation */
CC.kjvBook = function (s) { var t = String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); if (!t) return -1; var names = CC.KJV.books.map(function (b) { return b[0]; });
  for (var i = 0; i < 66; i++) { var a = CC.KJV_ABBR[i].toLowerCase().replace(/\s/g, ''), n = names[i].toLowerCase().replace(/\s/g, ''); if (t === a || t === n || (t === 'psalm' && i === 18) || (t === 'songofsongs' && i === 21) || (t === 'revelations' && i === 65)) return i; }
  for (i = 0; i < 66; i++) { n = names[i].toLowerCase().replace(/\s/g, ''); if (t.length >= 3 && n.indexOf(t) === 0 && /^\d/.test(t) === /^\d/.test(n)) return i; }
  return -1; };
/* "John 3:16" or "John 3" (chapter) -> verse index */
CC.kjvFind = function (ref) { var I = CC.kjvReady(), m = String(ref).trim().match(/^(.+?)\s+(\d+)(?::(\d+))?$/); need(m, 'Write a passage as Book chapter:verse, for example Psalm 23:1 or John 3:16.'); var b = CC.kjvBook(m[1]); need(b >= 0, 'No book called "' + m[1] + '" (try for example Gen, Ps, Isa, Matt, John, Rom).');
  for (var i = I.bookStart[b]; i < I.bookStart[b + 1]; i++) if (I.V[i].c === +m[2] && I.V[i].v === (+m[3] || 1)) return i;
  throw new Error(CC.KJV_ABBR[b] + ' ' + m[2] + (m[3] ? ':' + m[3] : '') + ' is not in the King James Bible.'); };
function pick(list, k) { var r = CC.KJV_SCOPES[k.scope] || CC.KJV_SCOPES.all, I = CC.kjvIdx, lo = I.bookStart[r[0]] * 256, hi = I.bookStart[r[1] + 1] * 256, ok = (list || []).filter(function (x) { return x >= lo && x < hi; }); return ok.length ? ok[CC.rand(ok.length)] : null; }
/* tokens: "John 3:16 #2" (word 2) or "John 3:16 @2" (first letter of word 2) */
CC.kjvTok = function (code, mark) { var vi = Math.floor(code / 256), wi = code % 256; return CC.kjvRef(vi) + ' ' + mark + (wi + 1); };
CC.kjvParse = function (s) { var I = CC.kjvReady(), out = [], re = /([1-3]?\s?[A-Za-z]+(?:\s+of\s+Solomon)?)\s+(\d+):(\d+)\s*([#@])\s*(\d+)|(\/)|(\[)|(\])/g, m;
  while ((m = re.exec(String(s)))) { if (m[6]) { out.push({ sep: 1 }); continue; } if (m[7]) { out.push({ open: 1 }); continue; } if (m[8]) { out.push({ close: 1 }); continue; } var vi = CC.kjvFind(m[1] + ' ' + m[2] + ':' + m[3]), w = I.V[vi].w.filter(function (x) { return true; }), word = w[+m[5] - 1] || ''; out.push({ vi: vi, wi: +m[5] - 1, mark: m[4], word: word }); }
  return out; };
var scopeKey = { id: 'scope', label: 'Take the references from', type: 'select', def: 'all', options: [['all', 'the whole Bible'], ['ot', 'the Old Testament'], ['nt', 'the New Testament'], ['gospels', 'the four Gospels'], ['wisdom', 'Job to Song of Solomon'], ['psalms', 'the Psalms']] };
var KJV_NOTE = 'The text is the King James Version (the 1769 Oxford text, public domain), all 31,102 verses. Books are written in short form (Gen, Exod ... Ps ... Matt, John ... Rev); Decipher also accepts full names.';

CC.reg({ id: 'kjvword', ch: 11, name: 'KJV verse-reference words', kind: 'cipher', random: true, object: 'kjv',
  keys: [scopeKey],
  about: 'A book cipher on the King James Bible. Each word of the message is replaced by a place where that word appears: John 3:16 #2 means the second word of John 3:16. The studio picks one of the places at random, so a word that is used again gets a different reference, and the message looks like a list of Bible references. A word the Bible does not contain (a name, say) is spelled out in square brackets from the first letters of other words, written with @ instead of # (no KJV word begins with X, so a spelled X is written KS). ' + KJV_NOTE,
  enc: function (s, k) { var I = CC.kjvReady(), miss = {}; return String(s).toUpperCase().replace(/[^A-Z' ]/g, ' ').split(/\s+/).filter(Boolean).map(function (w) { w = w.replace(/'/g, ''); if (!w) return ''; var c = pick(I.words[w], k); if (c !== null) return CC.kjvTok(c, '#');
    return '[' + w.replace(/X/g, 'KS').split('').map(function (ch) { var x = pick(I.initials[ch], k); if (x === null) { miss[ch] = 1; return '?'; } return CC.kjvTok(x, '@'); }).join('; ') + ']'; }).filter(Boolean).join('; '); },
  dec: function (s) { var T = CC.kjvParse(s), o = [], cur = null; T.forEach(function (t) { if (t.open) { cur = ''; return; } if (t.close) { o.push(cur || ''); cur = null; return; } if (t.sep) return; if (cur !== null) cur += (t.word || '?')[0]; else o.push(t.mark === '@' ? (t.word || '?')[0] : t.word || '?'); }); return o.join(' '); },
  sample: 'Meet me at the gate in the evening'
});
CC.reg({ id: 'kjvletter', ch: 11, name: 'KJV verse-reference letters', kind: 'cipher', random: true, object: 'kjv',
  keys: [scopeKey],
  about: 'Like the Beale cipher, but with the King James Bible as the book. Every letter of the message is the first letter of a word somewhere in the Bible: Gen 1:1 @4 means the first letter of the fourth word of Genesis 1:1 (G, from God). Each letter is picked at random from the many possibilities, so even a repeated letter looks different every time; a / marks the end of a word. Any message can be written, names included (no KJV word begins with X, so X is written KS). ' + KJV_NOTE,
  enc: function (s, k) { var I = CC.kjvReady(); if (/X/i.test(s)) this.lastNote = 'No word in the King James Bible begins with X, so X is written as KS.'; return String(s).toUpperCase().replace(/X/g, 'KS').replace(/[^A-Z ]/g, '').trim().split(/ +/).filter(Boolean).map(function (w) { return w.split('').map(function (ch) { var x = pick(I.initials[ch], k); return x === null ? '?' : CC.kjvTok(x, '@'); }).join('; '); }).join(' / '); },
  dec: function (s) { var o = ''; CC.kjvParse(s).forEach(function (t) { if (t.sep) o += ' '; else if (t.word !== undefined) o += (t.word || '?')[0]; }); return o; },
  sample: 'Larry will meet you Tuesday'
});
CC.kjvKeyStream = function (k, n) { var I = CC.kjvReady(), vi = CC.kjvFind(k.passage), s = ''; while (s.length < n && vi < I.V.length) { s += I.V[vi].w.join(''); vi++; } need(s.length >= n, 'The passage runs out at the end of the Bible: choose an earlier start.'); return s.slice(0, n); };
CC.reg({ id: 'kjvkey', ch: 11, name: 'KJV passage as the key', kind: 'cipher', object: 'kjv',
  keys: [{ id: 'passage', label: 'Key passage: where the key starts (Book chapter:verse)', type: 'text', def: 'Psalm 23:1' }],
  about: 'A running-key cipher whose key is a Bible passage: both sides agree only where to start, say Psalm 23:1, and the letters of the King James text from there on (running into the next verses as needed) are the key. Each message letter is moved along the alphabet by its key letter, as in the Vigenère, but the key never repeats. Long a favourite of spies, because a Bible on the shelf raises no questions. ' + KJV_NOTE,
  enc: function (s, k) { var t = CC.letters(s), K = CC.kjvKeyStream(k, t.length); return t.split('').map(function (c, i) { return AZ[(AZ.indexOf(c) + AZ.indexOf(K[i])) % 26]; }).join(''); },
  dec: function (s, k) { var t = CC.letters(s), K = CC.kjvKeyStream(k, t.length); return t.split('').map(function (c, i) { return AZ[mod(AZ.indexOf(c) - AZ.indexOf(K[i]), 26)]; }).join(''); },
  sample: 'The parcel is under the third pew'
});
CC.reg({ id: 'kjvplan', ch: 13, name: 'Hidden Bible reading plan', kind: 'stego', random: true, object: 'kjv',
  keys: [scopeKey, { id: 'start', label: 'Plan starts on (day/month)', type: 'text', def: '1/1' }],
  about: 'Steganography: the message is hidden as an ordinary-looking daily Bible reading plan. Each day\'s verse begins with the next letter of the message (Day 1: Ps 34:8 begins "O taste and see", so it carries O). Verses are picked at random, so the plan is different every time. No verse in the King James Bible begins with X, so an X is written as KS; Q has only four verses to choose from. Reveal reads the first letters back. ' + KJV_NOTE,
  enc: function (s, k) { var I = CC.kjvReady(), t = CC.letters(s).replace(/X/g, 'KS'), m = String(k.start || '1/1').match(/(\d+)\D+(\d+)/), d0 = new Date(2027, m ? +m[2] - 1 : 0, m ? +m[1] : 1), miss = 0;
    var o = t.split('').map(function (ch, i) { var r = CC.KJV_SCOPES[k.scope] || CC.KJV_SCOPES.all, lo = I.bookStart[r[0]], hi = I.bookStart[r[1] + 1], ok = (I.starts[ch] || []).filter(function (v) { return v >= lo && v < hi; }); if (!ok.length) ok = I.starts[ch] || []; if (!ok.length) { miss++; return '?'; } var d = new Date(d0.getTime() + i * 864e5); return d.getDate() + '/' + (d.getMonth() + 1) + '  ' + CC.kjvRef(ok[CC.rand(ok.length)]); });
    if (/X/.test(CC.letters(s))) this.lastNote = 'X has no verse of its own, so it was written as KS.'; return o.join('\n'); },
  dec: function (s) { var I = CC.kjvReady(), o = ''; String(s).split(/\n|;/).forEach(function (ln) { var m = ln.match(/([1-3]?\s?[A-Za-z]+(?:\s+of\s+Solomon)?)\s+(\d+):(\d+)\s*$/); if (m) { var vi = CC.kjvFind(m[1] + ' ' + m[2] + ':' + m[3]); o += (I.V[vi].w.find(function (x) { return x; }) || '?')[0]; } }); return o; },
  sample: 'Meet at noon'
});
CC.kjvExtraChecks = function () { return CC.extraChecks.push(
  { name: 'KJV: the text has all 66 books and 31,102 verses, and John 3:16 and Psalm 23:1 read as in the 1769 text', fn: function () { var I = CC.kjvReady(); return I.V.length === 31102 && I.V[CC.kjvFind('John 3:16')].t.indexOf('For God so loved the world') === 0 && I.V[CC.kjvFind('Ps 23:1')].t === 'The LORD is my shepherd; I shall not want.'; } },
  { name: 'KJV: words, letters, a running key and a reading plan all come back exactly (random references each time)', fn: function () { var m = 'Meet me at the gate in the evening', ok = CC.byId.kjvword.dec(CC.byId.kjvword.enc(m, { scope: 'all' })) === m.toUpperCase(); var n = 'Larry Dalton'; ok = ok && CC.byId.kjvletter.dec(CC.byId.kjvletter.enc(n, { scope: 'nt' })) === n.toUpperCase(); var k = { passage: 'Psalm 23:1' }; ok = ok && CC.byId.kjvkey.dec(CC.byId.kjvkey.enc('Under the third pew', k), k) === 'UNDERTHETHIRDPEW'; ok = ok && CC.byId.kjvplan.dec(CC.byId.kjvplan.enc('Meet at noon', { scope: 'all', start: '1/1' })) === 'MEETATNOON'; return ok; } }
); };
CC.kjvExtraChecks();

var gm = CC.groupMode;
CC.groupMode = function (d, k) { if (/^kjv(word|letter|plan)$/.test(d.id)) return 'References are not put into groups.'; if (d.id === 'kjvkey') return 'upper'; return gm(d, k); };

if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
