/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.6, part 5: more cipher machines, and the machines that broke them (Bombe, Colossus). */
(function (G) {
'use strict';
var CC = G.CC, AZ = CC.AZ || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
var mod = function (a, n) { return ((a % n) + n) % n; };
var need = function (ok, m) { if (!ok) throw new Error(m); };
CC.chapters[20] = 'More cipher machines, and the machines that broke them';
var EX = ' (example settings made by the studio; the real ones were secret or changed daily)';
var perm = function (seed, n) { var r = CC.seeded(seed), a = []; for (var i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var pins = function (seed, n) { var r = CC.seeded(seed), a = []; for (var i = 0; i < n; i++) a.push(r(2)); return a; };
var inv = function (p) { var q = []; p.forEach(function (v, i) { q[v] = i; }); return q; };

/* ---------- commercial-family Enigmas: Railway, Swiss K, Abwehr G ---------- */
var QWERTZ = 'QWERTZUIOASDFGHJKPYXCVBNML';
CC.ENIGMA_X = {
  railway: { name: 'Railway (Reichsbahn) Enigma', rotors: [['JGDQOXUSCAMIFRVTPNEWKBLZYH', 'N'], ['NTZPSFBOKMWRCJDIVLAEYUXHGQ', 'E'], ['JVIUBHTCDYAKEQZPOSGXNRMWFL', 'Y']], refl: 'QYHOGNECVPUZTFDJAXWMKISRBL', gear: false },
  swissk: { name: 'Swiss K Enigma', rotors: [['PEZUOHXSCVFMTBGLRINQJWAYDK', 'Y'], ['ZOUESYDKFWPCIQXHMVBLGNJRAT', 'E'], ['EHRVXGAOBQUSIMZFLYNWKTPDJC', 'N']], refl: 'IMETCGFRAYSQBZXWLHKDVUPOJN', gear: false },
  abwehr: { name: 'Abwehr Enigma G', rotors: [['DMTWSILRUYQNKFEJCAZBPGXOHV', 'SUVWZABCEFGIKLOPQ'], ['HQZGPJTMOBLNCIFDYAWVEUSRKX', 'STVYZACDFGHKMNQ'], ['UQNTLSZFMREHDPXKIBVYGJCWOA', 'UWXAEFHKMNR']], refl: 'RULQMZJSYGOCETKWDAHNBXPVIF', gear: true }
};
CC.EnigmaX = function (k) {
  var M = CC.ENIGMA_X[k.model] || CC.ENIGMA_X.railway, L = function (s, n) { s = String(s || '').toUpperCase().replace(/[^A-Z]/g, ''); while (s.length < n) s += 'A'; return s.slice(0, n).split('').map(function (c) { return AZ.indexOf(c); }); };
  var order = String(k.order || '1 2 3').match(/[123]/g) || ['1', '2', '3']; need(order.length === 3 && new Set(order).size === 3, 'Give the three rotors in an order, such as 3 1 2.');
  this.M = M; this.w = order.map(function (o) { return M.rotors[+o - 1][0]; }); this.n = order.map(function (o) { return M.rotors[+o - 1][1]; });
  this.pos = L(k.pos, 3); this.ring = L(k.rings, 3); this.u = L(k.refl, 1)[0];
};
CC.EnigmaX.prototype.step = function () {
  var p = this.pos, n = this.n, at = function (i) { return n[i].indexOf(AZ[p[i]]) >= 0; };
  if (this.M.gear) { var r = at(2), m = at(1), l = at(0); p[2] = (p[2] + 1) % 26; if (r) { p[1] = (p[1] + 1) % 26; if (m) { p[0] = (p[0] + 1) % 26; if (l) this.u = (this.u + 1) % 26; } } return; }
  if (at(1)) { p[0] = (p[0] + 1) % 26; p[1] = (p[1] + 1) % 26; } else if (at(2)) p[1] = (p[1] + 1) % 26;
  p[2] = (p[2] + 1) % 26;
};
CC.EnigmaX.prototype.press = function (ch) {
  this.step(); var c = QWERTZ.indexOf(ch), self = this, path = [ch];
  var thr = function (c, i, back) { var sh = self.pos[i] - self.ring[i], x = mod(c + sh, 26); x = back ? self.w[i].indexOf(AZ[x]) : AZ.indexOf(self.w[i][x]); return mod(x - sh, 26); };
  for (var i = 2; i >= 0; i--) { c = thr(c, i, false); path.push(AZ[c]); }
  c = mod(AZ.indexOf(this.M.refl[mod(c + this.u, 26)]) - this.u, 26); path.push(AZ[c]);
  for (i = 0; i <= 2; i++) { c = thr(c, i, true); path.push(AZ[c]); }
  var out = QWERTZ[c]; path.push(out); return { out: out, path: path };
};
CC.reg({ id: 'enigmax', ch: 20, name: 'Enigma G, Railway and Swiss K', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'model', label: 'Machine', type: 'select', def: 'railway', options: [['railway', 'Railway Enigma (Deutsche Reichsbahn)'], ['swissk', 'Swiss K (Swiss army and air force)'], ['abwehr', 'Abwehr Enigma G (German secret service)']] },
         { id: 'order', label: 'Rotor order, left to right', type: 'text', def: '1 2 3' }, { id: 'rings', label: 'Ring settings', type: 'text', def: 'AAA' }, { id: 'pos', label: 'Start positions', type: 'text', def: 'AAA' }, { id: 'refl', label: 'Reflector position', type: 'text', def: 'A' }],
  about: 'Before the army\'s plugboard Enigma there were commercial models with no plugboard, a reflector that could be set to any of 26 positions, and keys wired in keyboard order (QWERTZU). The German railways rewired their own (the Railway Enigma, read at Bletchley Park in 1941); Switzerland used the K with its own rotors until the 1950s, suspecting rightly that its Enigma traffic was being read. The Abwehr\'s G had rotors with 11 to 17 notches, moved by gears like a mileage counter (no double step), and a reflector that turned too - Dilly Knox and his team broke it in December 1941. The wirings are the published ones (Cipher Machines and Cryptology, Dirk Rijmenants and others).',
  show: function (k) { var M = CC.ENIGMA_X[k.model] || CC.ENIGMA_X.railway; return '<div style="font:13px Consolas,monospace">' + M.rotors.map(function (r, i) { return 'rotor ' + (i + 1) + ' ' + r[0] + '  turns at ' + r[1]; }).join('<br>') + '<br>reflector ' + M.refl + '<br>keys    ' + QWERTZ + ' (entry wheel)</div>'; },
  enc: function (s, k) { var m = new CC.EnigmaX(k); return CC.letters(s).split('').map(function (c) { return m.press(c).out; }).join(''); },
  dec: function (s, k) { return this.enc(s, k); },
  sample: 'Fahrplan fuer morgen'
});
CC.extraChecks.push({ name: 'enigma G/Railway/K: reciprocal and never a letter to itself', fn: function () { return ['railway', 'swissk', 'abwehr'].every(function (m) { var k = { model: m, order: '3 1 2', rings: 'BCD', pos: 'XYZ', refl: 'Q' }, t = 'THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA', c = CC.byId.enigmax.enc(t, k); return CC.byId.enigmax.dec(c, k) === t && c.split('').every(function (x, i) { return x !== t[i]; }); }); } });

/* ---------- Enigma with the Uhr ---------- */
CC.reg({ id: 'enigmauhr', ch: 20, name: 'Enigma with the Uhr', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'rotors', label: 'Rotors, left to right', type: 'text', def: 'I II III' }, { id: 'pos', label: 'Start positions', type: 'text', def: 'AAA' }, { id: 'rings', label: 'Rings', type: 'text', def: 'AAA' },
         { id: 'pairs', label: 'Ten plug cords (red end first)', type: 'text', def: 'AB CD EF GH IJ KL MN OP QR ST' }, { id: 'uhr', label: 'Uhr setting (0-39)', type: 'number', def: 7, min: 0, max: 39 }],
  about: 'From 1944 some Luftwaffe units plugged the Uhr - a box with a 40-position dial - into the Enigma plugboard. With ordinary plug cords A joined to B meant B joined to A, and the Bombe\'s "diagonal board" relied on that. Through the Uhr, A might go to B while B went to M, and the dial changed the pattern. In the studio\'s version, setting 0 behaves like ordinary cords and every other setting shifts the red and white ends against each other; the real Uhr\'s internal wiring is different' + EX + '. Messages still decipher with the same settings.',
  plug: function (k) { var P = String(k.pairs || '').toUpperCase().match(/[A-Z]{2}/g) || [], a = P.map(function (p) { return AZ.indexOf(p[0]); }), b = P.map(function (p) { return AZ.indexOf(p[1]); }), n = P.length, s = mod(+k.uhr || 0, 40), f = []; for (var i = 0; i < 26; i++) f[i] = i;
    need(new Set(a.concat(b)).size === 2 * n, 'Each letter can be on only one cord.'); for (i = 0; i < n; i++) { f[a[i]] = b[(i + s) % n]; f[b[i]] = a[(i + 3 * s) % n]; } return f; },
  enc: function (s, k) { var f = this.plug(k), fi = inv(f), m = new CC.Enigma({ rotors: String(k.rotors || 'I II III').split(/\s+/), pos: k.pos, rings: k.rings, reflector: 'B' });
    return CC.letters(s).split('').map(function (c) { return AZ[fi[AZ.indexOf(m.press(AZ[f[AZ.indexOf(c)]]).out)]]; }).join(''); },
  dec: function (s, k) { return this.enc(s, k); },
  show: function (k) { var f = this.plug(k); return '<div style="font:13px Consolas,monospace">in&nbsp; ' + AZ + '<br>out ' + f.map(function (x) { return AZ[x]; }).join('') + '</div><div class="hint">Look: the mapping is no longer in pairs (except at setting 0).</div>'; },
  sample: 'Angriff im Morgengrauen'
});

/* ---------- Kryha ---------- */
CC.KRYHA_STEPS = [7, 6, 9, 8, 7, 5, 8, 6, 9, 7, 8, 6, 5, 7, 8, 9, 6];
CC.reg({ id: 'kryha', ch: 20, name: 'Kryha cipher machine', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'outer', label: 'Outer (plain) ring keyword', type: 'text', def: '' }, { id: 'inner', label: 'Inner (cipher) ring keyword', type: 'text', def: 'KRYHA' }, { id: 'start', label: 'Start offset (0-25)', type: 'number', def: 0, min: 0, max: 25 }, { id: 'sector', label: 'Start sector of the control wheel (1-17)', type: 'number', def: 1, min: 1, max: 17 }],
  about: 'Alexander von Kryha\'s clockwork box (1924) was sold to diplomats and businesses with the claim of 4.57 x 10^50 keys. Inside, an inner ring of cipher letters turns against an outer ring of plain letters; after each letter a spring motor moves the inner ring by the number of teeth in the next sector of a 17-sector control wheel. In 1933 William Friedman and his team read a 1,135-letter Kryha message in 2 hours 41 minutes. The step pattern here is an example' + EX + '.',
  setup: function (k) { return { o: CC.keyAlpha(k.outer || '', AZ), i: CC.keyAlpha(k.inner || '', AZ) }; },
  run: function (t, k, dir) { var S = this.setup(k), off = mod(+k.start || 0, 26), sec = mod((+k.sector || 1) - 1, 17), out = ''; for (var j = 0; j < t.length; j++) { if (dir > 0) out += S.i[mod(S.o.indexOf(t[j]) + off, 26)]; else out += S.o[mod(S.i.indexOf(t[j]) - off, 26)]; off = (off + CC.KRYHA_STEPS[sec]) % 26; sec = (sec + 1) % 17; } return out; },
  enc: function (s, k) { return this.run(CC.letters(s), k, 1); }, dec: function (s, k) { return this.run(CC.letters(s), k, -1); },
  show: function (k) { var S = this.setup(k); return '<div style="font:13px Consolas,monospace">outer ' + S.o + '<br>inner ' + S.i + '<br>steps ' + CC.KRYHA_STEPS.join(' ') + '</div>'; },
  sample: 'The ambassador leaves on Friday'
});

/* ---------- Wheatstone cryptograph ---------- */
CC.reg({ id: 'wheatstone', ch: 20, name: 'Wheatstone cryptograph', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'key', label: 'Inner ring keyword', type: 'text', def: 'CRYPTOGRAPH' }],
  about: 'Shown by Charles Wheatstone at the Paris Exposition of 1867. Two hands, geared like a clock, point to an outer ring of 26 letters plus a blank (27 places) and an inner ring of 26 mixed letters. Turn the long hand clockwise to each plain letter; the short hand moves the same number of places on the smaller inner ring, so the two rings slip one place against each other on every turn, and the short hand shows the cipher letter. A doubled letter would need a full turn, so the second of a pair is replaced by Q (or X after a Q). The blank is passed for each space.',
  run: function (t, k, dir) { var outer = AZ + ' ', inner = CC.keyAlpha(k.key || '', AZ), po = 26, pi = 0, out = '', prev = ''; t = String(t).toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ');
    if (dir > 0) t = t.split('').map(function (c) { var r = c !== ' ' && c === prev ? (c === 'Q' ? 'X' : 'Q') : c; prev = r; return r; }).join('');
    for (var j = 0; j < t.length; j++) { var c = t[j]; if (dir > 0) { var d = mod(outer.indexOf(c) - po, 27) || 27; po = outer.indexOf(c); pi = mod(pi + d, 26); out += c === ' ' ? ' ' : inner[pi]; }
      else { if (c === ' ') { d = mod(26 - po, 27) || 27; po = 26; pi = mod(pi + d, 26); out += ' '; continue; } for (d = 1; d <= 26; d++) if (inner[mod(pi + d, 26)] === c) break; po = mod(po + d, 27); pi = mod(pi + d, 26); out += outer[po]; } }
    return out; },
  enc: function (s, k) { return this.run(s, k, 1); }, dec: function (s, k) { return this.run(s, k, -1); },
  show: function (k) { return '<div style="font:13px Consolas,monospace">outer ' + AZ + '+ (blank)<br>inner ' + CC.keyAlpha(k.key || '', AZ) + '</div>'; },
  sample: 'Wheatstone and Playfair'
});

/* ---------- M-138-A strip cipher ---------- */
CC.M138 = (function () { var s = []; for (var i = 0; i < 100; i++) s.push(perm(13800 + i, 26).map(function (x) { return AZ[x]; }).join('')); return s; })();
CC.reg({ id: 'm138', ch: 20, name: 'M-138-A strip cipher', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'strips', label: 'The 30 strips used today (numbers 1-100)', type: 'text', def: '17 4 88 23 61 9 45 72 30 96 2 58 13 77 40 66 28 91 5 50 83 36 19 70 99 11 54 63 8 41' }, { id: 'row', label: 'Send the row this far down (1-25)', type: 'number', def: 6, min: 1, max: 25 }],
  about: 'The Jefferson wheel unrolled: from 1934 the US State Department, Army and Navy used the M-138-A, an aluminium board holding 30 sliding paper strips chosen each day from a set of 100, each strip a scrambled alphabet written twice. Slide the strips until the message reads across one row, then send any other row. It was used for diplomatic and naval messages well into the Second World War, and some of its traffic was read by the Germans and Japanese. The 100 strip alphabets here are examples' + EX + '.',
  order: function (k) { var n = (String(k.strips || '').match(/\d+/g) || []).map(Number).filter(function (x) { return x >= 1 && x <= 100; }); need(n.length, 'Give at least one strip number between 1 and 100.'); return n; },
  run: function (t, k, dir) { var o = this.order(k), row = mod(+k.row || 1, 26), out = ''; for (var i = 0; i < t.length; i++) { var S = CC.M138[o[i % o.length] - 1]; out += S[mod(S.indexOf(t[i]) + dir * row, 26)]; } return out; },
  enc: function (s, k) { return this.run(CC.letters(s), k, 1); }, dec: function (s, k) { return this.run(CC.letters(s), k, -1); },
  show: function (k) { var o = this.order(k).slice(0, 30); return '<div style="font:12px Consolas,monospace">' + o.map(function (n) { return String(n).padStart(3) + ' ' + CC.M138[n - 1]; }).join('<br>').replace(/ /g, '&nbsp;') + '</div>'; },
  sample: 'Fleet sails at dawn'
});

/* ---------- Hagelin family: C-36 and CX-52 (C-38 is the M-209 in section 7) ---------- */
CC.HAGELIN = { c36: { wheels: [25, 23, 21, 19, 17], lugs: [1, 2, 3, 6, 13], name: 'C-36' }, cx52: { wheels: [47, 43, 41, 37, 31, 29], lugs: [1, 2, 4, 5, 8, 12], name: 'CX-52' } };
CC.hagelinRun = function (t, k, trace) {
  var M = CC.HAGELIN[k.model] || CC.HAGELIN.c36, W = M.wheels, seed = +k.seed || 1936, P = W.map(function (n, i) { return pins(seed * 7 + i, n); });
  var pos = (String(k.start || '').match(/\d+/g) || []).map(Number); pos = W.map(function (n, i) { return mod(pos[i] || 0, n); });
  var out = '';
  for (var j = 0; j < t.length; j++) {
    var act = W.map(function (n, i) { return P[i][pos[i]]; }), sh = 0; act.forEach(function (a, i) { if (a) sh += M.lugs[i]; });
    out += AZ[mod(25 - AZ.indexOf(t[j]) + sh, 26)];
    if (trace) trace.push({ act: act, shift: sh % 26 });
    pos = pos.map(function (p, i) { var extra = k.model === 'cx52' && P[(i + 1) % W.length][pos[(i + 1) % W.length]] ? 1 : 0; return (p + 1 + extra) % W[i]; });
  }
  return out;
};
CC.reg({ id: 'hagelin', ch: 20, name: 'Hagelin C-36 and CX-52', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'model', label: 'Machine', type: 'select', def: 'c36', options: [['c36', 'C-36 (1936): 5 pin wheels, fixed lugs'], ['cx52', 'CX-52 (1952): 6 wheels, irregular stepping']] }, { id: 'start', label: 'Wheel start positions', type: 'text', def: '0 0 0 0 0 0' }, { id: 'seed', label: 'Pin pattern number', type: 'number', def: 1936 }],
  about: 'Boris Hagelin\'s pin-wheel machines were sold worldwide. Each wheel has pins pushed in or out; at each letter the active pins push bars, the number of bars pushed is the shift, and the letter is turned round the alphabet (Beaufort style, so the same setting deciphers). The C-36 of 1936 led to the C-38, built in its thousands as the US M-209 (section 7). The CX-52 of 1952 made the wheels step irregularly; it was sold to some 60 countries, and through Crypto AG - secretly owned from 1970 by the CIA and West German BND ("Operation Rubicon") - many of their messages were read. Pins and lug counts here are examples' + EX + '.',
  show: function (k) { var M = CC.HAGELIN[k.model] || CC.HAGELIN.c36, seed = +k.seed || 1936; return '<div style="font:12px Consolas,monospace">' + M.wheels.map(function (n, i) { return 'wheel ' + (i + 1) + ' (' + String(n).padStart(2) + ' pins, ' + M.lugs[i] + ' bars): ' + pins(seed * 7 + i, n).map(function (b) { return b ? '\u25cf' : '\u00b7'; }).join(''); }).join('<br>') + '</div>'; },
  enc: function (s, k) { return CC.hagelinRun(CC.letters(s), k); }, dec: function (s, k) { return CC.hagelinRun(CC.letters(s), k); },
  sample: 'Neutral ships report at noon'
});

/* ---------- NEMA ---------- */
CC.reg({ id: 'nema', ch: 20, name: 'NEMA (Swiss Neue Maschine)', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'pos', label: 'Start positions of the four cipher wheels and reflector', type: 'text', def: 'AAAAA' }, { id: 'drive', label: 'Start positions of the four drive wheels', type: 'text', def: 'AAAA' }],
  about: 'Switzerland, knowing its Enigma K traffic was being read, built its own machine in 1947: NEMA. Ten wheels in a row - four cipher wheels, four drive wheels with notch rings that decide when the cipher wheels move, a reflector that also moves, and an entry wheel - so the wheels step irregularly, not like a mileage counter. It served the Swiss army until the 1970s. The wirings and notch rings here are examples' + EX + '.',
  W: (function () { return [1, 2, 3, 4].map(function (i) { return perm(1947 + i, 26); }); })(),
  D: (function () { return [1, 2, 3, 4].map(function (i) { return pins(4700 + i, 26); }); })(),
  R: (function () { var p = perm(19470, 26), r = []; for (var i = 0; i < 26; i += 2) { r[p[i]] = p[i + 1]; r[p[i + 1]] = p[i]; } return r; })(),
  run: function (t, k) { var self = this, L = function (s, n) { s = String(s || '').toUpperCase().replace(/[^A-Z]/g, ''); while (s.length < n) s += 'A'; return s.slice(0, n).split('').map(function (c) { return AZ.indexOf(c); }); };
    var p = L(k.pos, 5), d = L(k.drive, 4), out = '';
    for (var j = 0; j < t.length; j++) {
      d[3] = (d[3] + 1) % 26; for (var i = 3; i > 0; i--) if (d[i] === 0) d[i - 1] = (d[i - 1] + 1) % 26;
      for (i = 0; i < 4; i++) if (self.D[i][d[i]]) p[i] = (p[i] + 1) % 26;
      if (p[0] === 0 && self.D[0][d[0]]) p[4] = (p[4] + 1) % 26;
      var c = AZ.indexOf(t[j]);
      for (i = 3; i >= 0; i--) c = mod(self.W[i][mod(c + p[i], 26)] - p[i], 26);
      c = mod(self.R[mod(c + p[4], 26)] - p[4], 26);
      for (i = 0; i <= 3; i++) c = mod(self.W[i].indexOf(mod(c + p[i], 26)) - p[i], 26);
      out += AZ[c];
    }
    return out; },
  enc: function (s, k) { return this.run(CC.letters(s), k); }, dec: function (s, k) { return this.run(CC.letters(s), k); },
  sample: 'Neutralitaet bewahren'
});

/* ---------- KL-7 (ADONIS) ---------- */
CC.reg({ id: 'kl7', ch: 20, name: 'KL-7 (ADONIS)', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'pos', label: 'Start positions of the 8 rotors', type: 'text', def: 'AAAAAAAA' }],
  about: 'NATO\'s main cipher machine from the 1950s to the 1980s. Eight rotors with 36 contacts, the fourth fixed and the others stepping irregularly; there is no reflector, so a letter can come out as itself and deciphering runs the current the other way. Ten of the 36 wires loop back into the rotor stack ("re-entry"), sending the current round again until it lands on one of the 26 letters. The KL-7 was never broken by cryptanalysis, but the Walker spy ring sold its key lists to the Soviet Union for 17 years. Its wirings are still secret; these are examples' + EX + '.',
  R: (function () { var a = []; for (var i = 0; i < 8; i++) a.push(perm(7000 + i, 36)); return a; })(),
  N: (function () { var a = []; for (var i = 0; i < 8; i++) a.push(pins(7100 + i, 36)); return a; })(),
  ctx: function (k) { var s = String(k.pos || '').toUpperCase().replace(/[^A-Z]/g, ''); while (s.length < 8) s += 'A'; return s.slice(0, 8).split('').map(function (c) { return AZ.indexOf(c); }); },
  stepAll: function (p) { var mv = [0, 1, 2, 4, 5, 6, 7], self = this; var flags = mv.map(function (i, j) { return j === 0 || self.N[mv[j - 1]][p[mv[j - 1]]]; }); mv.forEach(function (i, j) { if (flags[j]) p[i] = (p[i] + 1) % 36; }); },
  one: function (c, p, back) { var R = this.R; do { if (!back) for (var i = 0; i < 8; i++) c = mod(R[i][mod(c + p[i], 36)] - p[i], 36); else for (i = 7; i >= 0; i--) c = mod(R[i].indexOf(mod(c + p[i], 36)) - p[i], 36); } while (c >= 26); return c; },
  run: function (t, k, back) { var p = this.ctx(k), out = ''; for (var j = 0; j < t.length; j++) { this.stepAll(p); out += AZ[this.one(AZ.indexOf(t[j]), p, back)]; } return out; },
  enc: function (s, k) { return this.run(CC.letters(s), k, false); }, dec: function (s, k) { return this.run(CC.letters(s), k, true); },
  sample: 'Allied command exercise begins'
});

/* ---------- Siemens T52 Geheimschreiber ---------- */
CC.T52 = { sizes: [47, 53, 59, 61, 64, 65, 67, 69, 71, 73], swaps: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] };
CC.reg({ id: 't52', ch: 20, name: 'Siemens T52 Geheimschreiber ("Sturgeon")', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'start', label: 'Start positions of the 10 wheels', type: 'text', def: '1 2 3 4 5 6 7 8 9 10' }, { id: 'seed', label: 'Cam pattern number', type: 'number', def: 1940 }],
  about: 'A teleprinter cipher, like Lorenz, used by the German air force and navy and on landlines through Sweden. Ten cam wheels of 47 to 73 cams step every character: five of them are added (XOR) to the five teleprinter bits, and the other five decide which pairs of bits swap places. Arne Beurling broke it with paper and pencil in two weeks in 1940, and Sweden read German traffic crossing its territory for years; Bletchley Park called it Sturgeon. The cam patterns here are examples' + EX + '.',
  run: function (codes, k, dec) { var T = CC.T52, seed = +k.seed || 1940, P = T.sizes.map(function (n, i) { return pins(seed * 11 + i, n); }), st = (String(k.start || '').match(/\d+/g) || []).map(Number), pos = T.sizes.map(function (n, i) { return mod(st[i] || 0, n); });
    return codes.map(function (c) { var b = c.split('').map(Number), key = pos.map(function (p, i) { return P[i][p]; }), sw = function () { for (var q = 0; q < 5; q++) if (key[5 + q]) { var x = T.swaps[q], t = b[x[0]]; b[x[0]] = b[x[1]]; b[x[1]] = t; } }, swr = function () { for (var q = 4; q >= 0; q--) if (key[5 + q]) { var x = T.swaps[q], t = b[x[0]]; b[x[0]] = b[x[1]]; b[x[1]] = t; } };
      if (!dec) { b = b.map(function (v, i) { return v ^ key[i]; }); sw(); } else { swr(); b = b.map(function (v, i) { return v ^ key[i]; }); }
      pos = pos.map(function (p, i) { return (p + 1) % T.sizes[i]; }); return b.join(''); }); },
  enc: function (s, k) { return this.run(CC.ita2Encode(String(s)), k, false).join(' '); },
  dec: function (s, k) { return CC.ita2Decode(this.run(String(s).replace(/[^01]/g, '').match(/[01]{5}/g) || [], k, true)); },
  sample: 'LUFTFLOTTE FUENF MELDET'
});

/* ---------- Fialka M-125 ---------- */
CC.FIALKA_A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ.,-/';
CC.reg({ id: 'fialka', ch: 20, name: 'Fialka M-125', kind: 'cipher', object: 'acakey',
  keys: [{ id: 'pos', label: 'Start positions of the 10 rotors', type: 'text', def: 'AAAAAAAAAA' }, { id: 'card', label: 'Punched key card number', type: 'number', def: 125 }],
  about: 'The Warsaw Pact\'s Enigma successor, in service from 1956 to the 1990s. Ten rotors of 30 contacts (for the Cyrillic alphabet), neighbouring rotors turning in opposite directions and stepped irregularly by blocking pins, a reflector, and a punched card that scrambles the letters before they reach the rotors - changed daily. Like Enigma, the same settings decipher. The studio\'s Fialka uses 30 Latin symbols (A-Z . , - /), as some export versions did; wirings, pins and card are examples' + EX + '.',
  R: (function () { var a = []; for (var i = 0; i < 10; i++) a.push(perm(12500 + i, 30)); return a; })(),
  B: (function () { var a = []; for (var i = 0; i < 10; i++) a.push(pins(12600 + i, 30)); return a; })(),
  U: (function () { var p = perm(12599, 30), r = []; for (var i = 0; i < 30; i += 2) { r[p[i]] = p[i + 1]; r[p[i + 1]] = p[i]; } return r; })(),
  run: function (t, k) { var A = CC.FIALKA_A, self = this, s = String(k.pos || '').toUpperCase().replace(/[^A-Z]/g, ''); while (s.length < 10) s += 'A'; var p = s.slice(0, 10).split('').map(function (c) { return A.indexOf(c); }), card = perm(+k.card || 125, 30), ci = inv(card), out = '';
    for (var j = 0; j < t.length; j++) {
      var mv = [true]; for (var i = 1; i < 10; i++) mv.push(mv[i - 1] && !self.B[i - 1][p[i - 1]]);
      for (i = 0; i < 10; i++) if (mv[i] || i % 3 === 0) p[i] = mod(p[i] + (i % 2 ? -1 : 1), 30);
      var c = card[A.indexOf(t[j])];
      for (i = 0; i < 10; i++) c = mod(self.R[i][mod(c + p[i], 30)] - p[i], 30);
      c = self.U[c];
      for (i = 9; i >= 0; i--) c = mod(self.R[i].indexOf(mod(c + p[i], 30)) - p[i], 30);
      out += A[ci[c]];
    }
    return out; },
  clean: function (s) { return String(s).toUpperCase().replace(/ /g, '/').replace(/[^A-Z.,\-\/]/g, ''); },
  enc: function (s, k) { return this.run(this.clean(s), k); }, dec: function (s, k) { return this.run(this.clean(String(s).replace(/\s/g, '')), k).replace(/\//g, ' '); },
  sample: 'Exercise Shield begins Monday'
});

/* ======================= codebreaking machines ======================= */
/* Turing-Welchman Bombe: for every rotor position, assume a plug partner for the busiest letter of the menu and follow the consequences round the menu. A contradiction rules the position out; what is left is a "stop". */
CC.bombeRun = function (crib, ct, rotors, limit) {
  need(crib.length === ct.length && crib.length >= 8, 'Give a crib of at least 8 letters under the matching ciphertext.');
  for (var i = 0; i < crib.length; i++) need(crib[i] !== ct[i], 'Enigma never turns a letter into itself, so the crib cannot sit here (position ' + (i + 1) + ').');
  var E = CC.enigma, w = rotors.map(function (n) { return E.rotors[n][0]; }), nt = rotors.map(function (n) { return E.rotors[n][1]; }), R = E.reflectors.B;
  var edges = []; for (i = 0; i < crib.length; i++) edges.push([AZ.indexOf(crib[i]), AZ.indexOf(ct[i]), i]);
  var deg = new Array(26).fill(0); edges.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; }); var T = deg.indexOf(Math.max.apply(null, deg));
  var fw = w.map(function (s) { return s.split('').map(function (c) { return AZ.indexOf(c); }); }), bw = fw.map(inv), Rf = R.split('').map(function (c) { return AZ.indexOf(c); });
  var stops = [], tested = 0, n = crib.length;
  for (var a = 0; a < 26; a++) for (var b = 0; b < 26; b++) for (var c = 0; c < 26; c++) {
    tested++; var p = [a, b, c], S = [];
    for (i = 0; i < n; i++) { var mid = nt[1].indexOf(AZ[p[1]]) >= 0, rt = nt[2].indexOf(AZ[p[2]]) >= 0; if (mid) { p[0] = (p[0] + 1) % 26; p[1] = (p[1] + 1) % 26; } else if (rt) p[1] = (p[1] + 1) % 26; p[2] = (p[2] + 1) % 26;
      var m = []; for (var x = 0; x < 26; x++) { var y = x; for (var r = 2; r >= 0; r--) y = mod(fw[r][mod(y + p[r], 26)] - p[r], 26); y = Rf[y]; for (r = 0; r <= 2; r++) y = mod(bw[r][mod(y + p[r], 26)] - p[r], 26); m.push(y); } S.push(m); }
    for (var g = 0; g < 26; g++) {
      var st = new Array(26).fill(-1), ok = true, q = [];
      var set = function (u, v) { if (st[u] === -1 && st[v] === -1) { st[u] = v; st[v] = u; q.push(u); if (u !== v) q.push(v); return true; } return st[u] === v && st[v] === u; };
      set(T, g);
      while (ok && q.length) { var L = q.shift(); for (var e = 0; e < n && ok; e++) { var E0 = edges[e]; if (E0[0] === L) ok = set(E0[1], S[E0[2]][st[L]]); else if (E0[1] === L) ok = set(E0[0], S[E0[2]][st[L]]); } }
      if (ok) { stops.push({ pos: AZ[a] + AZ[b] + AZ[c], plugs: st.map(function (v, u) { return u < v ? AZ[u] + AZ[v] : ''; }).filter(Boolean).join(' '), self: st.map(function (v, u) { return u === v ? AZ[u] : ''; }).join('') }); if (stops.length >= (limit || 40)) return { stops: stops, tested: tested, T: AZ[T] }; }
    }
  }
  return { stops: stops, tested: tested, T: AZ[T] };
};
CC.reg({ id: 'bombe', ch: 20, name: 'The Bombe (breaking Enigma with a crib)', kind: 'tool', object: 'acakey',
  keys: [{ id: 'rotors', label: 'Rotor order to test', type: 'text', def: 'II V III' }, { id: 'secret', label: 'Secret start position (used only to make the ciphertext)', type: 'text', def: 'QEV' }, { id: 'plugboard', label: 'Secret plugboard (used only to make the ciphertext)', type: 'text', def: 'AQ BT CL DN' }, { id: 'crib', label: 'How many opening letters are the crib', type: 'number', def: 14, min: 8, max: 30 }],
  about: 'Bletchley Park broke Enigma daily with a "crib": a guess at words in the message, such as WETTERVORHERSAGE (weather forecast). Alan Turing\'s 1940 Bombe, improved by Gordon Welchman, tried every rotor position and, for each, a guess at one plug partner, following the consequences round the loops of the crib. Any contradiction ruled the guess out; a position with a surviving guess was a "stop", tested by hand. The studio enciphers your message with the secret settings (ring settings AAA, reflector B), takes the first letters of your message as the crib, and runs a Bombe over all 17,576 positions of the rotor order you choose.',
  enc: function (s, k) { var t = CC.letters(s), n = Math.min(t.length, Math.max(8, +k.crib || 14)), rot = String(k.rotors || 'II V III').trim().split(/\s+/); need(t.length >= 8, 'Type a message of at least 8 letters (its start is the crib).');
    var m = new CC.Enigma({ rotors: rot, pos: k.secret || 'AAA', rings: 'AAA', reflector: 'B', plugboard: k.plugboard }), ct = t.split('').map(function (c) { return m.press(c).out; }).join('');
    var crib = t.slice(0, n), cti = ct.slice(0, n), bad = []; for (var i = 0; i < n; i++) if (crib[i] === cti[i]) bad.push(i);
    if (bad.length) return 'Ciphertext: ' + ct + '\nThe crib cannot be used: letter ' + (bad[0] + 1) + ' would have to encipher to itself, which Enigma never does. (Codebreakers used exactly this to slide cribs along a message.) Change the message or the secret start.';
    var t0 = Date.now(), r = CC.bombeRun(crib, cti, rot, 60), want = String(k.secret || 'AAA').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    var lines = r.stops.map(function (x) { return '  stop at ' + x.pos + '  plugs deduced: ' + (x.plugs || '(none)') + (x.self ? '  unplugged: ' + x.self.length + ' letters' : '') + (x.pos === want ? '   <== the true setting' : ''); });
    return 'Ciphertext: ' + ct + '\nCrib:       ' + crib + '\nunder:      ' + cti + '\n\nMenu centre letter: ' + r.T + '. Tested ' + r.tested + ' rotor positions x 26 plug guesses in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s.\n' + r.stops.length + ' stop(s):\n' + lines.join('\n') + (r.stops.some(function (x) { return x.pos === want; }) ? '\n\nThe true start position is among the stops, with its plugs. Short cribs give more false stops; codebreakers checked each on a replica Enigma.' : '\n\nThe true setting was not reached: the crib is too short, or a middle-rotor turnover fell inside it.'); },
  dec: function (s) { return String(s); },
  sample: 'WETTERVORHERSAGEBISKAYA'
});

/* Colossus: the "1+2 break" on Lorenz. Delta(Z1+Z2) agrees with delta(chi1+chi2) a little more often than half the time when the chi wheels are set right. */
CC.reg({ id: 'colossus', ch: 20, name: 'Colossus (setting Lorenz wheels)', kind: 'tool', object: 'acakey',
  keys: [{ id: 'start', label: 'Secret Lorenz start (12 numbers)', type: 'text', def: '17 9 22 5 13 30 2 41 11 50 8 20' }, { id: 'seed', label: 'Pin pattern number (known from earlier breaks)', type: 'number', def: 1942 }],
  about: 'Colossus, built by Tommy Flowers at Dollis Hill and working at Bletchley Park from February 1944, was the first programmable electronic computer. It read the Lorenz ciphertext from paper tape at 5,000 characters a second and, for every setting of two chi wheels (41 x 31 = 1,271 of them), counted how often the "delta" of the ciphertext\'s first two bits matched the delta of the two wheels. German teleprinter text, with its repeated letters and shift signs, made the right setting score a little above the rest (Bill Tutte\'s insight). The studio enciphers your text, repeated to about 8,000 characters, on its Lorenz and runs the same count. It knows the pin patterns, as Bletchley usually did from earlier breaks.',
  enc: function (s, k) {
    var base = String(s).toUpperCase().replace(/[^A-Z ]/g, ''); need(base.replace(/ /g, '').length >= 5, 'Type some German or English text (a few sentences give the best result).');
    var txt = base; while (txt.length < 8000) txt += '  ' + base; var codes = CC.ita2Encode(txt), Z = CC.byId.lorenz.run(codes, k).map(function (c) { return c.split('').map(Number); });
    var P = CC.lorenzPins(+k.seed || 1942), n = Z.length, best = [], dz = [];
    for (var i = 0; i + 1 < n; i++) dz.push(Z[i][0] ^ Z[i + 1][0] ^ Z[i][1] ^ Z[i + 1][1]);
    var t0 = Date.now();
    for (var a = 0; a < 41; a++) for (var b = 0; b < 31; b++) { var cnt = 0; for (i = 0; i + 1 < n; i++) { var x = P.chi[0][(a + i) % 41] ^ P.chi[0][(a + i + 1) % 41] ^ P.chi[1][(b + i) % 31] ^ P.chi[1][(b + i + 1) % 31]; if ((dz[i] ^ x) === 0) cnt++; } best.push([cnt, a, b]); }
    best.sort(function (u, v) { return v[0] - u[0]; }); var st = (String(k.start || '').match(/\d+/g) || []).map(Number), w1 = (st[0] || 0) % 41, w2 = (st[1] || 0) % 31, mean = best.reduce(function (s, x) { return s + x[0]; }, 0) / best.length, sd = Math.sqrt(best.reduce(function (s, x) { return s + (x[0] - mean) * (x[0] - mean); }, 0) / best.length);
    return 'Ciphertext: ' + n + ' characters. Tested 1,271 settings of chi wheels 1 and 2 in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s (Colossus took about 15 minutes).\nAverage count ' + mean.toFixed(0) + ' of ' + (n - 1) + '. Top five:\n' + best.slice(0, 5).map(function (x, j) { return '  ' + (j + 1) + '. chi1 = ' + String(x[1]).padStart(2) + ', chi2 = ' + String(x[2]).padStart(2) + '  count ' + x[0] + '  (' + ((x[0] - mean) / sd).toFixed(1) + ' standard deviations above average)' + (x[1] === w1 && x[2] === w2 ? '   <== the true setting' : ''); }).join('\n') +
      (best[0][1] === w1 && best[0][2] === w2 ? '\n\nThe true setting scores highest. Next, Colossus would set chi wheels 3, 4 and 5 the same way, and the psi and motor wheels were then found by hand.' : '\n\nThe true setting is not top: the text needs more of the repetition and spaces typical of real teleprinter messages, or more length.'); },
  dec: function (s) { return String(s); },
  sample: 'OKW BERLIN AN HEERESGRUPPE MITTE  LAGE UNVERAENDERT  NACHSCHUB ERWARTET  ENDE'
});

var gm = CC.groupMode;
CC.groupMode = function (d, k) { if (d.id === 'wheatstone') return 'The blanks between words are part of this cipher, so it is not put into groups.'; if (/^(bombe|colossus)$/.test(d.id)) return 'This result is read as a whole, so it is not put into groups.'; if (d.id === 't52') return 'bits'; if (d.id === 'fialka') return 'chars'; return gm(d, k); };
if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
