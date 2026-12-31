/* Codes & Ciphers Studio engine - by Larry Dalton
   Version 1.6, part 3: ML-KEM (FIPS 203, 2024), the post-quantum key-encapsulation standard built from CRYSTALS-Kyber. */
(function (G) {
'use strict';
var CC = G.CC;
var Q = 3329, need = function (ok, m) { if (!ok) throw new Error(m); };
CC.MLKEM = { 512: { k: 2, e1: 3, e2: 2, du: 10, dv: 4 }, 768: { k: 3, e1: 2, e2: 2, du: 10, dv: 4 }, 1024: { k: 4, e1: 2, e2: 2, du: 11, dv: 5 } };
var md = function (x) { x %= Q; return x < 0 ? x + Q : x; };
var br7 = function (i) { var r = 0; for (var b = 0; b < 7; b++) r |= ((i >> b) & 1) << (6 - b); return r; };
var pw = function (b, e) { var r = 1; for (var i = 0; i < e; i++) r = r * b % Q; return r; };
var ZETA = [], GAMMA = []; for (var i = 0; i < 128; i++) { ZETA.push(pw(17, br7(i))); GAMMA.push(pw(17, 2 * br7(i) + 1)); }
function ntt(f) { f = f.slice(); var k = 1; for (var len = 128; len >= 2; len >>= 1) for (var s = 0; s < 256; s += 2 * len) { var z = ZETA[k++]; for (var j = s; j < s + len; j++) { var t = z * f[j + len] % Q; f[j + len] = md(f[j] - t); f[j] = (f[j] + t) % Q; } } return f; }
function intt(f) { f = f.slice(); var k = 127; for (var len = 2; len <= 128; len <<= 1) for (var s = 0; s < 256; s += 2 * len) { var z = ZETA[k--]; for (var j = s; j < s + len; j++) { var t = f[j]; f[j] = (t + f[j + len]) % Q; f[j + len] = z * md(f[j + len] - t) % Q; } } return f.map(function (x) { return x * 3303 % Q; }); }
function mulNTT(a, b) { var h = new Array(256); for (var i = 0; i < 128; i++) { var a0 = a[2 * i], a1 = a[2 * i + 1], b0 = b[2 * i], b1 = b[2 * i + 1]; h[2 * i] = (a0 * b0 + (a1 * b1 % Q) * GAMMA[i]) % Q; h[2 * i + 1] = (a0 * b1 + a1 * b0) % Q; } return h; }
var add = function (a, b) { return a.map(function (x, i) { return (x + b[i]) % Q; }); }, sub = function (a, b) { return a.map(function (x, i) { return md(x - b[i]); }); };
function enc(f, d) { var o = [], acc = 0, n = 0; f.forEach(function (x) { for (var b = 0; b < d; b++) { acc |= ((x >> b) & 1) << n; n++; if (n === 8) { o.push(acc); acc = 0; n = 0; } } }); return o; }
function dec(B, d) { var f = [], bits = []; B.forEach(function (x) { for (var b = 0; b < 8; b++) bits.push((x >> b) & 1); }); for (var i = 0; i < 256; i++) { var v = 0; for (var b = 0; b < d; b++) v |= bits[i * d + b] << b; f.push(d === 12 ? v % Q : v); } return f; }
var comp = function (f, d) { var m = 1 << d; return f.map(function (x) { return Math.floor((x * m * 2 + Q) / (2 * Q)) % m; }); };
var decomp = function (f, d) { var m = 1 << d; return f.map(function (y) { return Math.floor((y * Q * 2 + m) / (2 * m)); }); };
function sampleNTT(seed) { var f = [], n = 840; while (true) { var B = CC.shake(128, seed, n), j = 0; f = []; for (var i = 0; i + 2 < B.length && j < 256; i += 3) { var d1 = B[i] + 256 * (B[i + 1] & 15), d2 = (B[i + 1] >> 4) + 16 * B[i + 2]; if (d1 < Q) { f.push(d1); j++; } if (d2 < Q && j < 256) { f.push(d2); j++; } } if (j === 256) return f; n += 504; } }
function cbd(B, eta) { var bits = []; B.forEach(function (x) { for (var b = 0; b < 8; b++) bits.push((x >> b) & 1); }); var f = []; for (var i = 0; i < 256; i++) { var a = 0, c = 0; for (var j = 0; j < eta; j++) { a += bits[2 * i * eta + j]; c += bits[2 * i * eta + eta + j]; } f.push(md(a - c)); } return f; }
var prf = function (s, n, eta) { return CC.shake(256, s.concat([n]), 64 * eta); };
var Gh = function (x) { var h = CC.sha3(512, x); return [h.slice(0, 32), h.slice(32)]; }, Hh = function (x) { return CC.sha3(256, x); };
function matA(rho, k) { var A = []; for (var i = 0; i < k; i++) { A.push([]); for (var j = 0; j < k; j++) A[i].push(sampleNTT(rho.concat([j, i]))); } return A; }
function pkeKeygen(d, P) { var k = P.k, g = Gh(d.concat([k])), rho = g[0], sig = g[1], A = matA(rho, k), N = 0, s = [], e = [], i, j;
  for (i = 0; i < k; i++) s.push(ntt(cbd(prf(sig, N++, P.e1), P.e1))); for (i = 0; i < k; i++) e.push(ntt(cbd(prf(sig, N++, P.e1), P.e1)));
  var t = []; for (i = 0; i < k; i++) { var acc = e[i]; for (j = 0; j < k; j++) acc = add(acc, mulNTT(A[i][j], s[j])); t.push(acc); }
  var ek = [], dk = []; t.forEach(function (p) { ek = ek.concat(enc(p, 12)); }); s.forEach(function (p) { dk = dk.concat(enc(p, 12)); }); return { ek: ek.concat(rho), dk: dk }; }
function pkeEncrypt(ek, m, r, P) { var k = P.k, t = [], i, j; for (i = 0; i < k; i++) t.push(dec(ek.slice(384 * i, 384 * i + 384), 12)); var rho = ek.slice(384 * k), A = matA(rho, k), N = 0, y = [], e1 = [];
  for (i = 0; i < k; i++) y.push(ntt(cbd(prf(r, N++, P.e1), P.e1))); for (i = 0; i < k; i++) e1.push(cbd(prf(r, N++, P.e2), P.e2)); var e2 = cbd(prf(r, N++, P.e2), P.e2);
  var u = []; for (i = 0; i < k; i++) { var acc = new Array(256).fill(0); for (j = 0; j < k; j++) acc = add(acc, mulNTT(A[j][i], y[j])); u.push(add(intt(acc), e1[i])); }
  var mu = decomp(dec(m, 1), 1), vacc = new Array(256).fill(0); for (j = 0; j < k; j++) vacc = add(vacc, mulNTT(t[j], y[j])); var v = add(add(intt(vacc), e2), mu);
  var c = []; u.forEach(function (p) { c = c.concat(enc(comp(p, P.du), P.du)); }); return c.concat(enc(comp(v, P.dv), P.dv)); }
function pkeDecrypt(dk, c, P) { var k = P.k, n1 = 32 * P.du, u = [], s = [], i; for (i = 0; i < k; i++) { u.push(ntt(decomp(dec(c.slice(n1 * i, n1 * i + n1), P.du), P.du))); s.push(dec(dk.slice(384 * i, 384 * i + 384), 12)); }
  var v = decomp(dec(c.slice(n1 * k), P.dv), P.dv), acc = new Array(256).fill(0); for (i = 0; i < k; i++) acc = add(acc, mulNTT(s[i], u[i])); return enc(comp(sub(v, intt(acc)), 1), 1); }
CC.mlkemKeygen = function (d, z, lvl) { var P = CC.MLKEM[lvl], K = pkeKeygen(d, P); return { ek: K.ek, dk: K.dk.concat(K.ek, Hh(K.ek), z) }; };
CC.mlkemEncaps = function (ek, m, lvl) { var P = CC.MLKEM[lvl], g = Gh(m.concat(Hh(ek))); return { K: g[0], c: pkeEncrypt(ek, m, g[1], P) }; };
CC.mlkemDecaps = function (dk, c, lvl) { var P = CC.MLKEM[lvl], k = P.k, dkp = dk.slice(0, 384 * k), ek = dk.slice(384 * k, 768 * k + 32), h = dk.slice(768 * k + 32, 768 * k + 64), z = dk.slice(768 * k + 64), m = pkeDecrypt(dkp, c, P), g = Gh(m.concat(h)), kbar = CC.shake(256, z.concat(c), 32), c2 = pkeEncrypt(ek, m, g[1], P); return c2.length === c.length && c2.every(function (x, i) { return x === c[i]; }) ? g[0] : kbar; };
var hx = function (b) { return CC.toHex(b).toLowerCase(); };
var randB = function (n) { var o = []; for (var i = 0; i < n; i++) o.push(CC.rand(256)); return o; };
CC.reg({ id: 'mlkem', ch: 12, name: 'ML-KEM (Kyber, post-quantum)', kind: 'tool', random: true,
  keys: [{ id: 'lvl', label: 'Parameter set', type: 'select', def: '768', options: [['512', 'ML-KEM-512 (like AES-128)'], ['768', 'ML-KEM-768 (like AES-192)'], ['1024', 'ML-KEM-1024 (like AES-256)']] }, { id: 'seed', label: 'Key seed d and z (128 hex digits; blank = random)', type: 'text', def: '' }, { id: 'm', label: 'Encapsulation randomness m (64 hex digits; blank = random)', type: 'text', def: '' }],
  about: 'A large enough quantum computer would break RSA, Diffie-Hellman and elliptic curves (Peter Shor showed how in 1994). ML-KEM, standardised by NIST in August 2024 (FIPS 203) from the Kyber design, is built instead on "learning with errors": a grid of numbers multiplied by a secret and blurred with small random errors, which nobody knows how to unblur, with or without a quantum computer. Bob uses Alice\'s public key to make a random shared secret and a ciphertext; only Alice\'s private key recovers the same secret. Signal, Chrome, Cloudflare and Apple\'s iMessage already use it alongside elliptic curves. The studio runs the whole of FIPS 203 itself (number-theoretic transforms, SHAKE sampling, compression), and was checked byte for byte against an independent implementation (kyber-py).',
  enc: function (s, k) { var lvl = String(k.lvl || 768); need(CC.MLKEM[lvl], 'Choose 512, 768 or 1024.'); var seed = String(k.seed || '').trim() ? CC.fromHex(k.seed) : randB(64); need(seed.length === 64, 'The key seed is 128 hexadecimal digits (d then z, 32 bytes each).'); var m = String(k.m || '').trim() ? CC.fromHex(k.m) : randB(32); need(m.length === 32, 'm is 64 hexadecimal digits (32 bytes).');
    var K = CC.mlkemKeygen(seed.slice(0, 32), seed.slice(32), lvl), E = CC.mlkemEncaps(K.ek, m, lvl), D = CC.mlkemDecaps(K.dk, E.c, lvl), same = hx(D) === hx(E.K);
    return 'ML-KEM-' + lvl + '\nAlice\'s public key: ' + K.ek.length + ' bytes, starting ' + hx(K.ek.slice(0, 24)) + '...\nAlice\'s private key: ' + K.dk.length + ' bytes\nBob\'s ciphertext: ' + E.c.length + ' bytes, starting ' + hx(E.c.slice(0, 24)) + '...\nBob\'s shared secret:   ' + hx(E.K) + '\nAlice\'s shared secret: ' + hx(D) + '\n' + (same ? 'The same: Alice and Bob now share a 256-bit key.' : 'MISMATCH'); },
  dec: function (s) { this.lastNote = /The same/.test(s) ? 'Both sides hold the same secret.' : ''; return String(s); },
  sample: 'Agree a key that a quantum computer cannot break'
});

if (typeof module !== 'undefined') module.exports = CC;
})(typeof window !== 'undefined' ? window : globalThis);
