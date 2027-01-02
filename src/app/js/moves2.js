/* Codes & Ciphers Studio - version 1.7: which ciphers move, and how - by Larry Dalton */
(function () {
'use strict';
var CC = window.CC, H = CC.mv, esc = H.esc, AZ = CC.AZ;
var mv = CC.moves;
var keysOf = function (d) { var o = {}; d.keys.forEach(function (k) { o[k.id] = k.def; }); return o; };

/* ===== letter by letter (the cipher's own key table lights up where it has one) ===== */
['ascii', 'pigpen', 'symbols', 'homophonic', 'otp', 'onetimecode', 'nomenclator', 'bookword', 'bookletter', 'nullcipher',
 'condi', 'keyphrase', 'numberedkey', 'grandpre', 'monomedinome', 'tridigital', 'syllabary', 'bazeries', 'cmbifid', 'digrafid',
 'morbit', 'pollux', 'compressocrat', 'seriatedplayfair', 'phillips', 'phillipsrc', 'portax', 'slidefair', 'trisquare',
 'quagmire1', 'quagmire2', 'quagmire4', 'progressive', 'interrupted', 'ragbaby', 'gromark', 'periodicgromark', 'nicodemus',
 'kjvword', 'kjvletter', 'kjvkey', 'dtmf', 'braillecode', 'graycode', 'numerals', 'culper', 'carroll', 'rosicrucian',
 'avemaria', 'jangada', 'acrostic'].forEach(function (id) { mv(id, {}); });
CC.MOVES.bazeries.say = function () { return '(each group is reversed, then every letter swapped in the keyed square)'; };
['cmbifid', 'digrafid', 'seriatedplayfair', 'portax', 'nicodemus'].forEach(function (id) { CC.MOVES[id].say = function () { return '(a whole period is worked at once: its letters are mixed together)'; }; });
['kjvword', 'bookword', 'onetimecode', 'nomenclator', 'culper', 'avemaria'].forEach(function (id) { CC.MOVES[id].words = true; });
CC.MOVES.dtmf.after = function (inTxt) { var host = document.querySelector('#objhost'); CC.dtmfKeys(inTxt, (document.querySelector('#k_letters') || {}).value).forEach(function (c) { if (c !== ' ') CC.dtmfPress(c, host); }); };
CC.MOVES.dtmf.intro = 'Press Play to dial the message key by key: each key sounds its two tones and lights up.';
CC.MOVES.otp.intro = 'Make a pad first (the button in the picture above), then press Play to watch each letter meet its pad letter.';

/* ===== rotor and strip machines: a key is pressed and a lamp lights ===== */
['enigmax', 'enigmauhr', 'kryha', 'wheatstone', 'm138', 'hagelin', 'nema', 'kl7', 't52', 'fialka'].forEach(function (id) { mv(id, { lamp: true, dir: 'enc', say: function () { return '(the machine steps on before the next key)'; } }); });

/* ===== transpositions: every letter is followed to its new place ===== */
['cadenus', 'redefence', 'swagman', 'nihilisttrans', 'seqtrans', 'saknussemm'].forEach(function (id) { mv(id, { perm: true }); });

/* ===== hashes: watch the fingerprint change as the message grows one letter at a time ===== */
function hashFrames(api) {
  var d = api.def, k = api.keys(), chars = Array.from(String(api.input())).slice(0, 24), frames = [], prev = null;
  var diffBits = function (a, b) { var n = 0; for (var i = 0; i < a.length; i++) { var x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { n += x & 1; x >>= 1; } } return n; };
  var i = 0;
  function next() {
    if (i >= chars.length) return Promise.resolve(frames);
    var pre = chars.slice(0, ++i).join('');
    return Promise.resolve(d.enc(pre, k)).then(function (h) {
      h = String(h); var show = h.slice(0, 64), changed = prev ? diffBits(prev.slice(0, show.length), show) : 0;
      var hh = show.split('').map(function (c, j) { return prev && prev[j] !== c ? '<b>' + c + '</b>' : c; }).join('');
      frames.push({ html: H.strip('message', chars, i - 1, i, i - 1) + H.box('<div class="mvbits" style="word-break:break-all">' + hh + (h.length > 64 ? '&hellip;' : '') + '</div>' + (prev ? '<div class="hint">' + changed + ' of ' + show.length * 4 + ' bits changed (gold digits are different)</div>' : ''), 'fingerprint of "' + pre + '"'),
        note: 'adding "' + esc(chars[i - 1]) + '"' + (prev ? ': about half the fingerprint changes, ' + changed + ' bits' : '') });
      prev = show; return next();
    });
  }
  return next();
}
['hash', 'sha3', 'hmac'].forEach(function (id) { mv(id, { frames: hashFrames, intro: 'Press Play: the message is fingerprinted one letter longer each step, and a single letter changes about half of the fingerprint.' }); });

/* ===== block ciphers: padding, then each 8-byte block, round by round for the first ===== */
function padBytes(s) { var b = CC.utf8(s), p = 8 - b.length % 8; for (var i = 0; i < p; i++) b.push(p); return b; }
function blockFrames(api, rounds) {
  var d = api.def, k = api.keys(), out = String(d.enc(api.input(), k)), ct = CC.fromHex(out), pt = padBytes(api.input()), frames = [];
  frames.push({ html: H.box('<div class="mvbits">' + pt.map(function (b, i) { return (i % 8 === 0 && i ? ' | ' : ' ') + (i >= pt.length - pt[pt.length - 1] ? '<i>' + ('0' + b.toString(16)).slice(-2) + '</i>' : ('0' + b.toString(16)).slice(-2)); }).join('') + '</div><div class="hint">The message as bytes, cut into ' + pt.length / 8 + ' blocks of 8. The green bytes are padding: each says how many were added.</div>', 'message bytes'), note: 'the message becomes ' + pt.length / 8 + ' blocks of 8 bytes' });
  var R = rounds ? rounds(pt.slice(0, 8), k) : null;
  if (R && H.hex(R[R.length - 1].v) === H.hex(ct.slice(0, 8))) R.forEach(function (r, j) { frames.push({ html: H.box(H.kv([['block 1 in', H.hex(pt.slice(0, 8))], [esc(r.label), '<span class="mvbits"><b>' + H.hex(r.v) + '</b></span>']]) + (r.more ? '<div class="hint">' + r.more + '</div>' : ''), 'block 1, ' + esc(r.label)), note: 'block 1: ' + esc(r.label) }); });
  for (var b = 0; b < pt.length; b += 8) frames.push({ html: H.box(H.kv([['block ' + (b / 8 + 1) + ' in', H.hex(pt.slice(b, b + 8))], ['out', '<span class="mvbits"><i>' + H.hex(ct.slice(b, b + 8)) + '</i></span>']]) + '<div class="mvbits" style="margin-top:6px;word-break:break-all">' + ct.map(function (x, i) { var h = ('0' + x.toString(16)).slice(-2).toUpperCase(); return i >= b && i < b + 8 ? '<i>' + h + '</i>' : i < b ? h : '<span style="color:#3a4442">' + h + '</span>'; }).join('') + '</div>', 'block ' + (b / 8 + 1) + ' of ' + pt.length / 8), note: 'block ' + (b / 8 + 1) + ' enciphered on its own (ECB)' });
  return frames;
}
/* Blowfish rounds, worked here in the open with the studio's own key tables */
function bfRounds(b, k) {
  var st = CC.bfKey(CC.fromHex(k.key)), L = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0, R = ((b[4] << 24) | (b[5] << 16) | (b[6] << 8) | b[7]) >>> 0, S = st.S, o = [];
  var F = function (x) { return ((((S[0][x >>> 24] + S[1][(x >>> 16) & 255]) >>> 0) ^ S[2][(x >>> 8) & 255]) + S[3][x & 255]) >>> 0; };
  var by = function (l, r) { return [l >>> 24, (l >>> 16) & 255, (l >>> 8) & 255, l & 255, r >>> 24, (r >>> 16) & 255, (r >>> 8) & 255, r & 255]; };
  for (var i = 0; i < 16; i++) { L = (L ^ st.P[i]) >>> 0; R = (R ^ F(L)) >>> 0; var t = L; L = R; R = t; o.push({ label: 'after round ' + (i + 1), v: by(L, R), more: 'Left half mixed with subkey P' + (i + 1) + ', put through the four S-boxes, added into the right half, and the halves swapped.' }); }
  var t2 = L; L = R; R = t2; R = (R ^ st.P[16]) >>> 0; L = (L ^ st.P[17]) >>> 0; o.push({ label: 'final whitening (P17, P18)', v: by(L, R), more: 'The last swap is undone and the two final subkeys are mixed in.' }); return o;
}
mv('blowfish', { frames: function (api) { return blockFrames(api, bfRounds); } });
/* IDEA rounds */
function ideaRounds(b, k) {
  var Z = CC.ideaKeys(CC.hexKey(k.key, [16], 'The IDEA key')), mul = function (a, c) { if (!a) a = 65536; if (!c) c = 65536; var r = Number((BigInt(a) * BigInt(c)) % 65537n); return r === 65536 ? 0 : r; }, o = [];
  var x1 = (b[0] << 8) | b[1], x2 = (b[2] << 8) | b[3], x3 = (b[4] << 8) | b[5], x4 = (b[6] << 8) | b[7], by = function (a, c, e, f) { return [a >> 8, a & 255, c >> 8, c & 255, e >> 8, e & 255, f >> 8, f & 255]; };
  for (var r = 0; r < 8; r++) { var q = Z.slice(6 * r, 6 * r + 6); x1 = mul(x1, q[0]); x2 = (x2 + q[1]) & 65535; x3 = (x3 + q[2]) & 65535; x4 = mul(x4, q[3]); var t0 = mul(x1 ^ x3, q[4]), t1 = mul((t0 + (x2 ^ x4)) & 65535, q[5]); t0 = (t0 + t1) & 65535; x1 ^= t1; x4 ^= t0; t0 ^= x2; x2 = x3 ^ t1; x3 = t0; o.push({ label: 'after round ' + (r + 1), v: by(x1, x2, x3, x4), more: 'Four 16-bit words mixed by multiplying (mod 65,537), adding (mod 65,536) and XOR with six subkeys.' }); }
  var y1 = mul(x1, Z[48]), y2 = (x3 + Z[49]) & 65535, y3 = (x2 + Z[50]) & 65535, y4 = mul(x4, Z[51]); o.push({ label: 'output half-round', v: by(y1, y2, y3, y4), more: 'Four last subkeys, and the middle words swapped back.' }); return o;
}
mv('idea', { frames: function (api) { return blockFrames(api, ideaRounds); } });
mv('tripledes', { frames: function (api) { return blockFrames(api, function (b, k) { var a = CC.hexKey(k.key, [24, 16], 'The Triple DES key'), K1 = CC.desSubkeys(a.slice(0, 8)), K2 = CC.desSubkeys(a.slice(8, 16)), K3 = a.length === 24 ? CC.desSubkeys(a.slice(16, 24)) : K1; var s1 = CC.desBlock(b, K1, 1), s2 = CC.desBlock(s1, K2, -1), s3 = CC.desBlock(s2, K3, 1); return [{ label: 'encipher with key 1', v: s1 }, { label: 'decipher with key 2', v: s2, more: 'Deciphering with the wrong key scrambles it further.' }, { label: 'encipher with key 3', v: s3 }]; }); } });

/* ===== AES-GCM: salt, nonce, counter blocks; the keystream is worked out from the real result ===== */
mv('aes', { intro: 'Press Play: the message is enciphered now and taken apart step by step.', frames: function (api) {
  var d = api.def, k = api.keys(), msg = String(api.input());
  return Promise.resolve(d.enc(msg, k)).then(function (o) {
    var b = CC.unb64(o), salt = b.slice(0, 16), iv = b.slice(16, 28), ct = b.slice(28, b.length - 16), tag = b.slice(b.length - 16), pt = CC.utf8(msg), f = [];
    f.push({ html: H.box(H.kv([['salt', H.hex(salt)], ['nonce', H.hex(iv)]]) + '<div class="hint">Two fresh random values: enciphering again gives a different result.</div>', 'random salt and nonce'), note: 'new random salt and nonce' });
    f.push({ html: H.box('<div class="hint">The password "' + esc(H.short(k.pass, 30)) + '" and the salt are stretched by PBKDF2 (200,000 rounds of HMAC) into a 256-bit AES key. The key itself never leaves the browser\'s Web Crypto.</div>', 'key from password'), note: 'password stretched into a 256-bit key' });
    for (var i = 0; i < pt.length; i += 16) { var p = pt.slice(i, i + 16), c = ct.slice(i, i + 16), ks = p.map(function (x, j) { return x ^ c[j]; });
      f.push({ html: H.box(H.kv([['counter block', H.hex(iv) + ' + ' + (i / 16 + 2)], ['message', H.hex(p)], ['AES keystream', '<span class="mvbits"><b>' + H.hex(ks) + '</b></span>'], ['XOR = cipher', '<span class="mvbits"><i>' + H.hex(c) + '</i></span>']]) + '<div class="hint">AES enciphers the nonce plus a counter (14 rounds); the result is XORed with 16 bytes of the message.</div>', 'block ' + (i / 16 + 1)), note: 'block ' + (i / 16 + 1) + ': message XOR AES(counter)' }); }
    f.push({ html: H.box(H.kv([['tag', '<span class="mvbits"><i>' + H.hex(tag) + '</i></span>']]) + '<div class="hint">A 16-byte tag made from the ciphertext: change one bit and Decipher refuses it.</div>', 'authentication tag'), note: 'tamper-proof tag added' });
    f.push({ html: H.box('<div class="mvbits" style="word-break:break-all">' + esc(o) + '</div><div class="hint">salt + nonce + ciphertext + tag, in Base64</div>', 'result'), note: 'all packed together in Base64' });
    return f;
  });
} });

/* ===== RSA: square and multiply, one bit of e at a time ===== */
mv('rsa', { intro: 'Make a key pair (button above), then press Play to watch m^e mod n worked out one bit of e at a time.', frames: function (api) {
  var k = api.keys(), n = BigInt(String(k.n).trim() || '0'), e = BigInt(String(k.e).trim() || '65537'); if (n < 3n) throw new Error('Make or paste a key pair first.');
  var m = CC.rsaText(api.input()); if (m >= n) throw new Error('Message too long for this key.');
  var bits = e.toString(2), r = 1n, f = [{ html: H.box(H.kv([['message as a number m', H.short(m.toString(), 60)], ['e in binary', bits]]), 'the message becomes a number'), note: 'the message bytes read as one big number m' }];
  bits.split('').forEach(function (bt, i) { r = r * r % n; var how = 'square'; if (bt === '1') { r = r * m % n; how = 'square, then multiply by m'; }
    f.push({ html: H.box('<div class="mvbits">' + bits.split('').map(function (c, j) { return j === i ? '<b>' + c + '</b>' : c; }).join('') + '</div>' + H.kv([['step', how], ['value mod n', H.short(r.toString(), 60)]]), 'bit ' + (i + 1) + ' of ' + bits.length), note: 'bit ' + bt + ': ' + how }); });
  f.push({ html: H.box('<div class="mvbits" style="word-break:break-all">' + r.toString() + '</div>', 'ciphertext c = m^e mod n'), note: 'done in ' + bits.length + ' steps instead of ' + H.short(e.toString(), 20) + ' multiplications' });
  return f;
} });

/* ===== PBKDF2 and bcrypt: the slow part, counted ===== */
mv('pbkdf2', { frames: function (api) { var k = api.keys(), n = +k.iter || 1, marks = [1, 2, 3, 10, 100, 1000, n].filter(function (x, i, a) { return x <= n && a.indexOf(x) === i; }).sort(function (a, b) { return a - b; }), d = api.def;
  return Promise.all(marks.map(function (m) { return d.enc(api.input(), Object.assign({}, k, { iter: m })); })).then(function (vals) { return vals.map(function (v, i) { return { html: H.box('<div class="mvbar g" style="width:' + Math.max(2, Math.round(100 * Math.log(marks[i] + 1) / Math.log(n + 1))) + '%"></div>' + H.kv([['rounds of HMAC', marks[i].toLocaleString('en-AU')], ['key so far', '<span class="mvbits">' + v + '</span>']]), 'round ' + marks[i].toLocaleString('en-AU') + ' of ' + n.toLocaleString('en-AU')), note: 'after ' + marks[i].toLocaleString('en-AU') + ' rounds: each round is XORed into the result' }; }); }); } });
mv('bcrypt', { frames: function (api) { var k = api.keys(), m = String(k.salt).match(/^\$2[aby]?\$(\d\d)\$/), cost = m ? +m[1] : 5, n = Math.pow(2, cost), f = [], out = String(api.def.enc(api.input(), k));
  f.push({ html: H.box(H.kv([['cost', cost + ' (2^' + cost + ' = ' + n + ' rounds)'], ['salt', esc(String(k.salt).slice(7, 29))]]), 'settings'), note: 'cost ' + cost + ': every +1 doubles the work' });
  f.push({ html: H.box('<div class="hint">Blowfish\'s tables start as the digits of pi and are mixed with the salt and password.</div>', 'expensive key setup'), note: 'Blowfish tables mixed with password and salt' });
  [1, 2, 4, n / 4, n / 2, n].filter(function (x, i, a) { return x >= 1 && a.indexOf(x) === i; }).forEach(function (r) { f.push({ html: H.box('<div class="mvbar g" style="width:' + Math.round(100 * r / n) + '%"></div><div class="hint">' + r + ' of ' + n + ' rounds: the tables are re-mixed with the password, then with the salt.</div>', 'rounds'), note: 'round ' + r + ' of ' + n }); });
  f.push({ html: H.box('<div class="hint">"OrpheanBeholderScryDoubt" is enciphered 64 times with the finished tables.</div><div class="mvbits" style="word-break:break-all"><i>' + esc(out) + '</i></div>', 'result'), note: 'the 24-byte result, with the settings in front' }); return f; } });

/* ===== TOTP: a live clock ===== */
mv('totp', { live: function (box, api) {
  var timer = null, lastT = -1, code = '';
  function tick() { var k = api.keys(), now = k.time ? Date.parse(k.time) || Date.now() : Date.now(), T = Math.floor(now / 30000), left = 30 - Math.floor(now / 1000) % 30;
    if (T !== lastT) { lastT = T; Promise.resolve(api.def.enc(api.input(), k)).then(function (c) { code = String(c); draw(); }, function (e) { code = e.message; draw(); }); }
    function draw() { var a = 2 * Math.PI * left / 30, x = 60 + 50 * Math.sin(a), y = 60 - 50 * Math.cos(a);
      box.innerHTML = '<div style="display:flex;gap:18px;align-items:center;justify-content:center"><svg viewBox="0 0 120 120" width="120"><circle cx="60" cy="60" r="50" fill="none" stroke="#2c3638" stroke-width="8"/><path d="M60 10 A50 50 0 ' + (left > 15 ? 1 : 0) + ' 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + (left <= 5 ? '#e06c5a' : '#4fb38a') + '" stroke-width="8"/><text x="60" y="66" text-anchor="middle" fill="#edf0ee" font-size="22" font-family="Georgia">' + left + 's</text></svg>' +
        '<div><div style="font:32px Consolas,monospace;color:#ffd75e;letter-spacing:4px">' + esc(code) + '</div><div class="hint">time step T = ' + T + ' (seconds since 1970 &divide; 30)' + (k.time ? ' - fixed time from the key box' : ' - changes every 30 seconds') + '</div></div></div>'; }
    draw(); }
  tick(); timer = setInterval(tick, 1000); return function () { clearInterval(timer); };
} });

/* ===== Shamir: the idea drawn with small numbers ===== */
mv('shamir', { frames: function (api) {
  var k = api.keys(), n = Math.min(+k.n || 5, 8), t = Math.min(+k.k || 3, n), s = (CC.utf8(api.input())[0] || 65) % 50 + 10, c = [s], f = [];
  for (var i = 1; i < t; i++) c.push(((i * 37 + s) % 9) - 4 || 2);
  var P = function (x) { return c.reduce(function (a, v, j) { return a + v * Math.pow(x, j); }, 0); }, xs = [], ys = [];
  for (i = 0; i <= n; i++) { xs.push(i); ys.push(P(i)); }
  var lo = Math.min.apply(null, ys.concat([0])), hi = Math.max.apply(null, ys), W = 360, Hh = 200, px = function (x) { return 30 + x * (W - 50) / n; }, py = function (y) { return Hh - 20 - (y - lo) * (Hh - 40) / (hi - lo || 1); };
  function svg(shown, rec) { var h = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="' + W + '"><line x1="30" y1="' + py(0) + '" x2="' + (W - 10) + '" y2="' + py(0) + '" stroke="#2c3638"/><line x1="30" y1="10" x2="30" y2="' + (Hh - 10) + '" stroke="#2c3638"/>';
    if (rec) { var d = ''; for (var q = 0; q <= 60; q++) { var x = q * n / 60; d += (q ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(P(x)).toFixed(1); } h += '<path d="' + d + '" fill="none" stroke="#c9a227" stroke-width="2"/><circle cx="' + px(0) + '" cy="' + py(s) + '" r="7" fill="#ffd75e"/><text x="' + (px(0) + 10) + '" y="' + (py(s) - 8) + '" fill="#ffd75e" font-size="13">secret ' + s + '</text>'; }
    for (var j = 1; j <= shown; j++) h += '<circle cx="' + px(j) + '" cy="' + py(ys[j]) + '" r="6" fill="' + (rec && j <= t ? '#4fb38a' : '#7d8a87') + '"/><text x="' + px(j) + '" y="' + (py(ys[j]) - 10) + '" fill="#cdd5d2" font-size="11" text-anchor="middle">(' + j + ',' + ys[j] + ')</text>';
    return h + '</svg>'; }
  var poly = 'f(x) = ' + c.map(function (v, j) { return (j ? (v < 0 ? ' - ' : ' + ') + Math.abs(v) : v) + (j ? 'x' + (j > 1 ? '<sup>' + j + '</sup>' : '') : ''); }).join('');
  f.push({ html: '<div class="hint">The idea, drawn with small whole numbers (the studio\'s real shares use the same method with numbers modulo a very large prime).</div>' + H.box(poly + '<div class="hint">The secret is the value at x = 0; the other ' + (t - 1) + ' numbers are random. A curve of this kind needs ' + t + ' points to pin it down.</div>', 'a random curve through the secret'), note: 'a random curve of degree ' + (t - 1) + ' through the secret' });
  for (i = 1; i <= n; i++) f.push({ html: svg(i, false), note: 'share ' + i + ' is the point (' + i + ', ' + ys[i] + ')' });
  f.push({ html: svg(n, true), note: 'any ' + t + ' shares fix the curve, and where it crosses x = 0 is the secret; ' + (t - 1) + ' shares tell nothing' });
  return f;
} });

/* ===== ECDH: double and add on a small curve ===== */
mv('ecdh', { frames: function (api) {
  var p = 97, A = 2, B = 3, pts = [], inv = function (x) { x = ((x % p) + p) % p; for (var i = 1; i < p; i++) if (x * i % p === 1) return i; return 0; };
  for (var x = 0; x < p; x++) for (var y = 0; y < p; y++) if ((y * y - (x * x * x + A * x + B)) % p === 0) pts.push([x, y]);
  var add = function (P, Q) { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && (P[1] + Q[1]) % p === 0) return null; var l = P[0] === Q[0] ? (3 * P[0] * P[0] + A) * inv(2 * P[1]) : (Q[1] - P[1]) * inv(Q[0] - P[0]); l = ((l % p) + p) % p; var x3 = ((l * l - P[0] - Q[0]) % p + p) % p; return [x3, ((l * (P[0] - x3) - P[1]) % p + p) % p]; };
  var G = [3, 6], seed = CC.utf8(api.input()).reduce(function (a, b) { return a + b; }, 0), a = seed % 17 + 5, b = (seed * 7) % 19 + 4, f = [];
  var S = 240, sc = function (v) { return 10 + v * (S - 20) / p; };
  function svg(mark, label) { return '<svg viewBox="0 0 ' + S + ' ' + S + '" width="' + S + '" style="background:#0b0f0f">' + pts.map(function (q) { return '<circle cx="' + sc(q[0]).toFixed(1) + '" cy="' + (S - sc(q[1])).toFixed(1) + '" r="2" fill="#3b4a47"/>'; }).join('') + mark.map(function (m) { return m[0] ? '<circle cx="' + sc(m[0][0]).toFixed(1) + '" cy="' + (S - sc(m[0][1])).toFixed(1) + '" r="6" fill="' + m[1] + '"/>' : ''; }).join('') + '</svg><div class="hint" style="text-align:center">' + label + '</div>'; }
  f.push({ html: '<div class="hint">The idea on a small curve, y&sup2; = x&sup3; + 2x + 3 with arithmetic modulo 97 (each dot is a point). The real result uses the P-256 curve, where the numbers have 77 digits.</div>' + svg([[G, '#ffd75e']], 'the agreed starting point G = (3, 6)'), note: 'everyone knows the curve and the point G' });
  var P = null; for (var i = 1; i <= a; i++) { P = add(P, G); f.push({ html: svg([[G, '#7d8a87'], [P, '#ffd75e']], 'Alice: ' + i + '&middot;G = ' + (P ? '(' + P + ')' : 'infinity')), note: 'Alice adds G again: ' + i + '·G' }); }
  var Ap = P, Q = null; for (i = 1; i <= b; i++) Q = add(Q, G);
  f.push({ html: svg([[Ap, '#ffd75e'], [Q, '#4fb38a']], 'Alice sends ' + a + '&middot;G = (' + Ap + '), Bob sends ' + b + '&middot;G = (' + Q + ')'), note: 'they swap points in public; their numbers ' + a + ' and ' + b + ' stay secret' });
  var s1 = null, s2 = null; for (i = 0; i < a; i++) s1 = add(s1, Q); for (i = 0; i < b; i++) s2 = add(s2, Ap);
  f.push({ html: svg([[s1, '#e06c5a']], 'Alice works out ' + a + '&middot;(Bob\'s point) = (' + s1 + '); Bob works out ' + b + '&middot;(Alice\'s point) = (' + s2 + ')'), note: 'both reach the same secret point' + (String(s1) === String(s2) ? '' : ' (check failed)') });
  return f;
} });

/* ===== zero-knowledge proof and ML-KEM: the real exchange, message by message ===== */
function lines(api) { return String(api.def.enc(api.input(), api.keys())).split('\n').filter(Boolean); }
function exchange(who, text, dirR) { return '<div style="display:flex;align-items:center;gap:10px;justify-content:center;font:13px Consolas,monospace"><b style="color:#ffd75e">' + who[0] + '</b><span style="flex:1;max-width:420px;text-align:center;border-bottom:2px solid #c9a227;position:relative;padding:2px 6px;word-break:break-all">' + text + '<span style="position:absolute;' + (dirR ? 'right:-6px' : 'left:-6px') + ';bottom:-8px;color:#c9a227">' + (dirR ? '&#9654;' : '&#9664;') + '</span></span><b style="color:#4fb38a">' + who[1] + '</b></div>'; }
mv('zkp', { frames: function (api) { var L = lines(api), f = [{ html: H.box(esc(L[0])), note: 'the public numbers' }];
  L.slice(1).forEach(function (ln) { var m = ln.match(/round (\d+): t = (\d+), challenge c = (\d+), reply s = (\d+)\s+check g\^s = (\d+), t·y\^c = (\d+)/); if (!m) { f.push({ html: H.box(esc(ln)), note: esc(ln) }); return; }
    var W = ['Peggy', 'Victor'];
    f.push({ html: exchange(W, 'commitment t = ' + m[2], 1), note: 'round ' + m[1] + ': Peggy picks a random r and sends t = g^r' });
    f.push({ html: exchange(W, 'commitment t = ' + m[2], 1) + exchange(W, 'challenge c = ' + m[3], 0), note: 'Victor sends a random challenge' });
    f.push({ html: exchange(W, 'commitment t = ' + m[2], 1) + exchange(W, 'challenge c = ' + m[3], 0) + exchange(W, 'reply s = ' + m[4], 1) + H.box('g^s = ' + m[5] + ' and t&middot;y^c = ' + m[6] + (m[5] === m[6] ? ' <span style="color:#4fb38a">match</span>' : ' <span class="err">no match</span>')), note: 'Peggy replies s = r + c·x; Victor checks, and learns nothing about x' }); });
  return f; } });
mv('mlkem', { frames: function (api) { var L = lines(api), W = ['Alice', 'Bob'], f = [];
  var steps = [[/public key/i, 1, 'Alice makes a key pair and sends the public key'], [/private key/i, -1, 'her private key stays with her'], [/ciphertext/i, 0, 'Bob wraps a fresh random secret and sends the ciphertext back'], [/Bob's shared/i, -1, 'Bob keeps the secret he wrapped'], [/Alice's shared/i, -1, 'Alice unwraps it with her private key'], [/./, -1, '']];
  var acc = '';
  L.forEach(function (ln, i) { var st = steps.filter(function (s) { return s[0].test(ln); })[0] || steps[5]; acc += st[1] >= 0 && i ? exchange(W, esc(H.short(ln.replace(/^[^:]+:\s*/, ''), 60)), st[1] === 1) : H.box(esc(H.short(ln, 110))); f.push({ html: acc, note: st[2] || esc(H.short(ln, 60)) }); });
  return f; } });

/* ===== knapsack: each byte's bits choose which public numbers to add ===== */
mv('knapsack', { frames: function (api) { var K = CC.mhKeys(api.keys()), by = CC.utf8(api.input()).slice(0, 40), ch = Array.from(String(api.input())), f = [];
  by.forEach(function (v, i) { var bits = H.bits(v, 8), sum = 0n, picks = []; for (var j = 0; j < 8; j++) if (bits[j] === '1') { sum += K.b[j]; picks.push(K.b[j].toString()); }
    f.push({ html: H.strip('message', ch, i, i + 1, i) + H.box('<table class="mvkv"><tr><td>bits</td>' + bits.split('').map(function (b) { return '<td style="text-align:center">' + (b === '1' ? '<b style="color:#ffd75e">1</b>' : '0') + '</td>'; }).join('') + '</tr><tr><td>public</td>' + K.b.map(function (x, j) { return '<td style="text-align:center;' + (bits[j] === '1' ? 'color:#ffd75e' : 'color:#4d5957') + '">' + x + '</td>'; }).join('') + '</tr></table><div class="mvbits">' + picks.join(' + ') + ' = <i>' + sum + '</i></div>', 'byte ' + (i + 1) + ' = ' + v), note: 'add the public numbers under the 1 bits: ' + sum }); });
  return f; } });

/* ===== Hamming (7,4): three parity bits, each checking its own positions ===== */
mv('hamming', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())).split(' '), by = CC.utf8(api.input()), f = [], bits = by.map(function (b) { return H.bits(b, 8); }).join('');
  var cover = { 1: [1, 3, 5, 7], 2: [2, 3, 6, 7], 4: [4, 5, 6, 7] };
  out.slice(0, 24).forEach(function (w, i) { var data = bits.substr(i * 4, 4), rows = '';
    [1, 2, 4].forEach(function (p) { rows += '<tr><td>parity ' + p + '</td>' + [1, 2, 3, 4, 5, 6, 7].map(function (q) { return '<td style="text-align:center;' + (cover[p].indexOf(q) >= 0 ? (q === p ? 'background:#173d2e;color:#7fe0b4' : 'background:#2a2614;color:#ffd75e') : 'color:#3a4442') + '">' + w[q - 1] + '</td>'; }).join('') + '</tr>'; });
    f.push({ html: H.box('<div class="mvbits">data bits: <b>' + data + '</b> (from byte ' + (Math.floor(i / 2) + 1) + ', ' + (i % 2 ? 'second' : 'first') + ' half)</div><table class="mvkv"><tr><td>position</td>' + [1, 2, 3, 4, 5, 6, 7].map(function (q) { return '<td style="text-align:center">' + q + '</td>'; }).join('') + '</tr>' + rows + '</table><div class="hint">Data goes in positions 3, 5, 6, 7. Each parity bit (green) makes its row of four have an even number of 1s.</div>', 'codeword ' + (i + 1) + ': ' + w), note: data + ' &rarr; ' + w }); });
  return f; } });

/* ===== Manchester: each bit becomes a change of level ===== */
mv('manchester', { frames: function (api) { var pairs = String(api.def.enc(api.input(), api.keys())).split(' ').slice(0, 48), f = [], by = CC.utf8(api.input());
  pairs.forEach(function (p, i) { var W = Math.max(360, (i + 1) * 24 + 20), d = 'M10 ' + (pairs[0][0] === '1' ? 20 : 60), x = 10;
    for (var j = 0; j <= i; j++) for (var h = 0; h < 2; h++) { var y = pairs[j][h] === '1' ? 20 : 60; d += ' L' + x + ' ' + y + ' L' + (x + 12) + ' ' + y; x += 12; }
    var bit = H.bits(by[Math.floor(i / 8)] || 0, 8)[i % 8];
    f.push({ html: '<svg viewBox="0 0 ' + W + ' 90" width="' + Math.min(W, 700) + '"><path d="' + d + '" fill="none" stroke="#4fb38a" stroke-width="2"/><line x1="' + (x - 24) + '" y1="10" x2="' + (x - 24) + '" y2="70" stroke="#c9a227" stroke-dasharray="3 3"/><text x="' + (x - 12) + '" y="85" fill="#ffd75e" font-size="13" text-anchor="middle">' + bit + '</text></svg>', note: 'bit ' + bit + ' sent as ' + (p === '01' ? 'low then high (a rise)' : 'high then low (a fall)') + ': the change in the middle keeps the clock' }); });
  return f; } });

/* ===== Base32 / Base58 / Ascii85 ===== */
mv('baseN', { frames: function (api) { var k = api.keys(), by = CC.utf8(api.input()).slice(0, 30), out = String(api.def.enc(api.input(), k)), f = [];
  if (k.base === '32') { var bits = by.map(function (b) { return H.bits(b, 8); }).join(''); while (bits.length % 5) bits += '0'; var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    for (var i = 0; i < bits.length; i += 5) { var v = parseInt(bits.substr(i, 5), 2); f.push({ html: H.box('<div class="mvbits" style="word-break:break-all">' + bits.split('').map(function (c, j) { return j >= i && j < i + 5 ? '<b>' + c + '</b>' : (j % 8 === 0 && j ? ' ' : '') + c; }).join('') + '</div><div>' + bits.substr(i, 5) + ' = ' + v + ' &rarr; <b style="color:#7fe0b4">' + A[v] + '</b></div>', 'five bits at a time'), note: 'bits ' + bits.substr(i, 5) + ' = ' + v + ' = ' + A[v] }); } }
  else if (k.base === '85') { for (i = 0; i < by.length; i += 4) { var g = by.slice(i, i + 4); while (g.length < 4) g.push(0); var n = ((g[0] << 24) | (g[1] << 16) | (g[2] << 8) | g[3]) >>> 0, dg = []; for (var j = 0; j < 5; j++) { dg.unshift(n % 85); n = Math.floor(n / 85); }
      f.push({ html: H.box(H.kv([['4 bytes', H.hex(by.slice(i, i + 4))], ['as one number', (((g[0] << 24) | (g[1] << 16) | (g[2] << 8) | g[3]) >>> 0).toLocaleString('en-AU')], ['in base 85', dg.join(', ')], ['characters', '<b style="color:#7fe0b4">' + esc(dg.map(function (x) { return String.fromCharCode(33 + x); }).join('')) + '</b>']]), 'four bytes become five characters'), note: 'four bytes as a number, written in base 85' }); } }
  else { var N = 0n; by.forEach(function (b) { N = N * 256n + BigInt(b); }); var A58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', acc = '';
    f.push({ html: H.box('<div class="mvbits" style="word-break:break-all">' + N.toString() + '</div>', 'the whole message as one number'), note: 'the bytes read as one big number' });
    for (var q = 0; N > 0n && q < 40; q++) { var r = N % 58n; N = N / 58n; acc = A58[Number(r)] + acc; f.push({ html: H.box(H.kv([['divide by 58, remainder', r.toString() + ' &rarr; ' + A58[Number(r)]], ['left', H.short(N.toString(), 50)], ['so far', '<b style="color:#7fe0b4">' + acc + '</b>']]), 'dividing by 58'), note: 'remainder ' + r + ' = ' + A58[Number(r)] + ' (no 0, O, I or l, which look alike)' }); } }
  if (f.length) f.push({ html: H.box('<div class="mvbits" style="word-break:break-all"><i>' + esc(out) + '</i></div>', 'result'), note: 'finished' });
  return f; } });

/* ===== check digits: the finished number is checked digit by digit ===== */
function checkFrames(digits, weight, modn, title, explain) { var sum = 0, f = [];
  digits.forEach(function (dg, i) { var w = weight(i, digits.length), v = dg * w, shown = v; if (title === 'Luhn' && v > 9) shown = v - 9; sum += shown;
    f.push({ html: '<div class="mvs" style="justify-content:center;font-size:22px">' + digits.map(function (x, j) { return H.cell(String(x), j === i ? 'now' : j < i ? 'done' : 'later'); }).join('') + '</div>' + H.box(H.kv([['digit ' + (i + 1), dg + ' &times; ' + w + ' = ' + v + (shown !== v ? ', digits added: ' + shown : '')], ['running total', '<b style="color:#ffd75e">' + sum + '</b>']]), title), note: dg + ' × ' + w + (shown !== v ? ' = ' + v + ' → ' + shown : ' = ' + v) + ', total ' + sum }); });
  f.push({ html: H.box('<div style="font-size:18px">' + sum + ' &divide; ' + modn + ' leaves <b style="color:' + (sum % modn ? '#e06c5a' : '#7fe0b4') + '">' + sum % modn + '</b></div><div class="hint">' + explain + '</div>', 'the check'), note: sum % modn ? 'remainder ' + sum % modn + ': not valid' : 'remainder 0: the number is valid' });
  return f; }
mv('luhn', { frames: function (api) { var d = String(api.def.enc(api.input(), api.keys())).replace(/\D/g, '').split('').map(Number), n = d.length; return checkFrames(d, function (i) { return (n - 1 - i) % 2 ? 2 : 1; }, 10, 'Luhn', 'From the right, every second digit is doubled (a two-digit result has its digits added). A valid number totals a multiple of 10, so any single wrong digit, and most swaps, are caught.'); } });
mv('isbn', { frames: function (api) { var d = String(api.def.enc(api.input(), api.keys())).replace(/[^\dX]/gi, '').split('').map(function (c) { return /x/i.test(c) ? 10 : +c; }); return d.length === 13 ? checkFrames(d, function (i) { return i % 2 ? 3 : 1; }, 10, 'ISBN-13', 'Weights 1, 3, 1, 3 ...: the total of a valid ISBN-13 is a multiple of 10.') : checkFrames(d, function (i) { return 10 - i; }, 11, 'ISBN-10', 'Weights 10 down to 1: the total of a valid ISBN-10 is a multiple of 11 (X stands for 10).'); } });
mv('ausnumbers', { frames: function (api) { var k = api.keys(), d = String(api.def.enc(api.input(), k)).replace(/\D/g, '').split('').map(Number);
  if (k.kind === 'abn') { var W = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19], dd = d.slice(); dd[0] -= 1; var f = checkFrames(dd, function (i) { return W[i]; }, 89, 'ABN', 'The ATO rule: take 1 from the first digit, weight the digits 10, 1, 3, 5 ... 19, and a valid ABN totals a multiple of 89.'); f.unshift({ html: H.box('first digit ' + d[0] + ' becomes ' + dd[0], 'ABN: subtract 1 from the first digit'), note: 'the ABN rule starts by taking 1 from the first digit' }); return f; }
  var TW = [1, 4, 3, 7, 5, 8, 6, 9, 10]; return checkFrames(d, function (i) { return TW[i]; }, 11, 'TFN', 'The ATO rule for 9-digit TFNs: weights 1, 4, 3, 7, 5, 8, 6, 9, 10, and a valid TFN totals a multiple of 11.'); } });

/* ===== Soundex, rule by rule ===== */
mv('soundex', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())).split(/\s+/), names = String(api.input()).split(/[^A-Za-z]+/).filter(Boolean), f = [];
  var code = function (c) { return 'BFPV'.indexOf(c) >= 0 ? '1' : 'CGJKQSXZ'.indexOf(c) >= 0 ? '2' : 'DT'.indexOf(c) >= 0 ? '3' : c === 'L' ? '4' : 'MN'.indexOf(c) >= 0 ? '5' : c === 'R' ? '6' : c === 'H' || c === 'W' ? '' : '0'; };
  names.slice(0, 8).forEach(function (nm, q) { var u = nm.toUpperCase(), digits = u.split('').map(code);
    f.push({ html: H.box('<div class="mvs" style="font-size:20px">' + u.split('').map(function (c, i) { return H.cell(c, i ? 'later' : 'now'); }).join('') + '</div>', nm), note: 'keep the first letter, ' + u[0] });
    f.push({ html: H.box('<table class="mvkv"><tr>' + u.split('').map(function (c) { return '<td style="text-align:center">' + c + '</td>'; }).join('') + '</tr><tr>' + digits.map(function (x, i) { return '<td style="text-align:center;color:' + (i ? '#ffd75e' : '#4d5957') + '">' + (x === '' ? '&middot;' : x) + '</td>'; }).join('') + '</tr></table><div class="hint">B F P V = 1, C G J K Q S X Z = 2, D T = 3, L = 4, M N = 5, R = 6; vowels 0; H and W are skipped.</div>', nm), note: 'every letter turned into its sound group' });
    f.push({ html: H.box('<div style="font:28px Consolas,monospace;color:#7fe0b4">' + esc(out[q] || '') + '</div><div class="hint">Repeated groups next to each other count once, vowels are dropped, and the code is cut or padded with 0 to a letter and three digits.</div>', nm), note: nm + ' = ' + esc(out[q] || '') }); });
  return f; } });

/* ===== barcodes: each character's bars ===== */
function barsSVG(mods, hi) { var w = mods.length * 3 + 20, h = '<svg viewBox="0 0 ' + w + ' 70" width="' + Math.min(w, 760) + '"><rect width="' + w + '" height="70" fill="#f4f1e6"/>';
  for (var i = 0; i < mods.length; i++) if (mods[i] === '1') h += '<rect x="' + (10 + i * 3) + '" y="8" width="3" height="54" fill="' + (hi && i >= hi[0] && i < hi[1] ? '#b8860b' : '#111') + '"/>';
  if (hi) h += '<rect x="' + (10 + hi[0] * 3) + '" y="2" width="' + (hi[1] - hi[0]) * 3 + '" height="66" fill="none" stroke="#e06c5a" stroke-width="2"/>';
  return h + '</svg>'; }
mv('code39', { frames: function (api) { var body = String(api.def.enc(api.input(), api.keys())).replace(/^\*|\*$/g, ''), mods = CC.c39Modules(body), f = [], at = CC.C39_EDGE.length;
  f.push({ html: barsSVG(mods, [0, CC.C39_EDGE.length]), note: 'start character *' });
  body.split('').slice(0, 40).forEach(function (c) { var m = CC.C39[CC.C39_CHARS.indexOf(c)] || ''; f.push({ html: barsSVG(mods, [at + 1, at + 1 + m.length]) + '<div class="hint" style="text-align:center">' + esc(c === ' ' ? 'space' : c) + ': ' + m + ' (1 = bar, 0 = gap; every character has 3 wide and 6 narrow elements)</div>', note: esc(c === ' ' ? 'space' : c) + ' = ' + m }); at += 1 + m.length; });
  f.push({ html: barsSVG(mods, [at, mods.length]), note: 'stop character *' }); return f; } });
mv('code128', { frames: function (api) { var vals = String(api.def.enc(api.input(), api.keys())).split(/\s+/).map(Number), mods = CC.c128Modules(vals), f = [], at = 0;
  vals.slice(0, 60).forEach(function (v, i) { var m = CC.C128[v]; f.push({ html: barsSVG(mods, [at, at + m.length]) + '<div class="hint" style="text-align:center">value ' + v + (i === 0 ? ' (start code)' : i === vals.length - 1 ? ' (check value: total of value &times; position, mod 103)' : v >= 99 && v <= 101 ? ' (switch code set)' : '') + '</div>', note: 'value ' + v + ' = ' + m }); at += m.length; });
  f.push({ html: barsSVG(mods, [at, mods.length]), note: 'stop pattern' }); return f; } });
mv('ean13', { frames: function (api) { var dg = String(api.def.enc(api.input(), api.keys())).replace(/\D/g, ''), mods = CC.eanModules(dg), f = [], par = CC.EAN_FIRST[+dg[0]];
  f.push({ html: barsSVG(mods, [0, 3]) + '<div class="hint" style="text-align:center">The first digit, ' + dg[0] + ', has no bars: it chooses the pattern of the next six (' + par + ').</div>', note: 'guard bars; first digit ' + dg[0] + ' sets the left-hand pattern' });
  for (var i = 1; i < 13; i++) { var st = i <= 6 ? 3 + (i - 1) * 7 : 3 + 42 + 5 + (i - 7) * 7; f.push({ html: barsSVG(mods, [st, st + 7]) + '<div class="hint" style="text-align:center">digit ' + dg[i] + (i <= 6 ? ' in set ' + par[i - 1] : ' in set R') + (i === 12 ? ' (the check digit)' : '') + '</div>', note: 'digit ' + dg[i] + (i === 6 ? ', then the centre guard' : '') }); }
  return f; } });

/* ===== hidden in text ===== */
mv('zerowidth', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())), chars = Array.from(String(api.input())), f = [], bits = Array.from(out).filter(function (c) { return c === CC.ZW[0] || c === CC.ZW[1]; }).map(function (c) { return c === CC.ZW[1] ? '1' : '0'; }).join('');
  var cover = Array.from(out).filter(function (c) { return CC.ZW.indexOf(c) < 0 && c !== '\u2060'; }).join(''), cut = cover.indexOf(' '), by = CC.utf8(api.input());
  by.slice(0, 40).forEach(function (b, i) { f.push({ html: H.box('<div style="font:15px Georgia;word-break:break-all">' + esc(cover.slice(0, cut)) + '<span class="mvbits">' + bits.slice(0, (i + 1) * 8).split('').map(function (x, j) { return j >= i * 8 ? '<b>' + x + '</b>' : '<span style="color:#4d5957">' + x + '</span>'; }).join('') + '</span>' + esc(cover.slice(cut)) + '</div><div class="hint">Shown here as 0 and 1; in the real text they are invisible characters (zero-width space and zero-width non-joiner).</div>', 'byte ' + (i + 1) + ' hidden'), note: 'byte ' + b + ' (' + H.bits(b, 8) + ') tucked after the first word' }); });
  return f; } });
mv('whitespace', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())).split('\n'), f = [];
  out.forEach(function (ln, i) { var m = ln.match(/[ \t]*$/)[0], text = ln.slice(0, ln.length - m.length), bits = (m.length === 9 ? m.slice(1) : m).replace(/ /g, '0').replace(/\t/g, '1'), ch = bits.length === 8 ? String.fromCharCode(parseInt(bits, 2)) : '';
    if (!m) return; f.push({ html: H.box('<div style="font:14px Consolas,monospace">' + esc(text) + '<span style="color:#ffd75e">' + m.replace(/ /g, '&middot;').replace(/\t/g, '&rarr;') + '</span></div>' + (ch ? '<div class="hint">&middot; = space = 0, &rarr; = tab = 1: ' + bits + ' = "' + esc(ch) + '"</div>' : ''), 'line ' + (i + 1)), note: ch ? 'invisible spaces and tabs at the end of the line spell "' + esc(ch) + '"' : 'line ' + (i + 1) }); });
  return f; } });
mv('bacon', { frames: function (api) { var k = api.keys(), out = String(api.def.enc(api.input(), k)), L = CC.letters(api.input()), f = [], full = k.alpha === '26';
  if (k.mode === 'ab') return L.split('').map(function (c, i) { return { html: H.strip('message', L.split(''), i, i + 1, i) + H.box('<div class="mvbits" style="font-size:20px"><i>' + CC.baconCode(c, full) + '</i></div>', c), note: c + ' = ' + CC.baconCode(c, full) }; });
  var pos = []; Array.from(out).forEach(function (c, i) { if (/[A-Za-z]/.test(c)) pos.push(i); });
  L.split('').slice(0, 30).forEach(function (c, q) { var code = CC.baconCode(c, full), use = pos.slice(q * 5, q * 5 + 5);
    f.push({ html: H.strip('message', L.split(''), q, q + 1, q) + H.box('<div style="font:16px Georgia;line-height:1.6">' + Array.from(out).map(function (ch, i) { var j = use.indexOf(i); return j >= 0 ? '<span style="background:#5a4a12;color:#ffd75e;padding:0 1px">' + esc(ch) + '<sub style="font-size:9px">' + code[j] + '</sub></span>' : esc(ch); }).join('') + '</div><div class="hint">' + c + ' = ' + code + ': small letters are a, capitals are b.</div>', 'letter ' + (q + 1)), note: c + ' = ' + code + ', hidden in the case of five cover letters' }); });
  return f; } });

/* ===== hidden in pictures and sound ===== */
mv('imagestego', { frames: function () { var msg = 'Hi', by = CC.utf8(msg), px = [], f = [];
  for (var i = 0; i < 64; i++) px.push(120 + Math.round(40 * Math.sin(i / 5)), 90 + (i * 3) % 40, 160 - (i * 2) % 50, 255);
  var st = CC.stegoEmbed(px.slice(), by, 1), chan = []; for (i = 0; i < px.length; i++) if (i % 4 !== 3) chan.push([px[i], st[i]]);
  [0, 8, 16, 24, 64, 72].forEach(function (s) { var rows = chan.slice(s, s + 8);
    f.push({ html: '<div class="hint">A worked example on a tiny strip of pixels, hiding "Hi" (the studio first writes "CCS1" and the length, then the message).</div>' + H.box('<table class="mvkv"><tr><td>before</td>' + rows.map(function (r) { return '<td>' + H.bits(r[0], 8).slice(0, 7) + '<span style="color:#6f7c79">' + (r[0] & 1) + '</span></td>'; }).join('') + '</tr><tr><td>after</td>' + rows.map(function (r) { return '<td>' + H.bits(r[1], 8).slice(0, 7) + '<b style="color:' + ((r[0] & 1) !== (r[1] & 1) ? '#ffd75e' : '#7fe0b4') + '">' + (r[1] & 1) + '</b></td>'; }).join('') + '</tr><tr><td>colour</td>' + rows.map(function (r) { return '<td><span style="display:inline-block;width:30px;height:14px;background:rgb(' + r[1] + ',' + r[1] + ',' + r[1] + ')"></span> ' + r[0] + '&rarr;' + r[1] + '</td>'; }).join('') + '</tr></table>', 'colour values ' + (s + 1) + '-' + (s + 8) + (s < 64 ? ' (the studio\'s header)' : ' (the message)')), note: (s < 64 ? 'header bits' : 'message bits') + ': only the last bit of each colour value changes, at most 1 in 256, invisible to the eye' }); });
  return f; } });
mv('audiostego', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())), b = CC.unb64(out).slice(44), f = [], msg = CC.utf8(api.input());
  for (var q = 0; q < Math.min(msg.length + 4, 14); q++) { var s = b.slice(q * 8, q * 8 + 8), d = 'M0 ' + (100 - s[0] / 2.56 * 0.8).toFixed(1);
    var w0 = Math.max(0, q * 8 - 24), wave = b.slice(w0, q * 8 + 32); d = wave.map(function (v, i) { return (i ? 'L' : 'M') + (i * 8) + ' ' + (90 - (v - 128) * 0.6).toFixed(1); }).join(' ');
    var bits = s.map(function (v) { return v & 1; }).join(''), what = q < 4 ? 'length, part ' + (q + 1) : 'byte "' + esc(String.fromCharCode(msg[q - 4])) + '"';
    f.push({ html: '<svg viewBox="0 0 448 180" width="448"><path d="' + d + '" fill="none" stroke="#4fb38a" stroke-width="2"/><rect x="' + ((q * 8 - w0) * 8 - 4) + '" y="10" width="64" height="160" fill="#ffd75e" opacity=".12"/></svg>' + H.box('<div class="mvbits">samples ' + s.join(' ') + '<br>last bits <b>' + bits + '</b> = ' + what + '</div>', 'samples ' + (q * 8 + 1) + '-' + (q * 8 + 8)), note: 'the last bit of each sound sample carries one bit: ' + what }); }
  return f; } });
mv('microdot', { frames: function (api) { var t = String(api.input()), f = [];
  [0.04, 0.08, 0.15, 0.3, 0.5, 0.75, 1].forEach(function (z, i) { f.push({ html: '<div style="height:160px;display:flex;align-items:center;justify-content:center;overflow:hidden"><div style="width:' + Math.round(14 + 400 * z) + 'px;height:' + Math.round(14 + 120 * z) + 'px;border-radius:' + (z < 0.2 ? '50%' : '6px') + ';background:#f4f1e6;color:#111;font:' + (24 * z).toFixed(1) + 'px Georgia;display:flex;align-items:center;justify-content:center;text-align:center;padding:' + Math.round(6 * z) + 'px;overflow:hidden">' + esc(t) + '</div></div>', note: i === 0 ? 'a full stop on a letter...' : i === 6 ? 'under the microscope: the whole page' : 'magnified ' + Math.round(z * 250) + ' times' }); });
  return f; } });
mv('musical', { frames: function (api) { var notes = String(api.def.enc(api.input(), api.keys())).split(/\s+/).filter(Boolean), L = Array.from(CC.letters(api.input())), f = [], Y = { C: 70, D: 65, E: 60, F: 55, G: 50, A: 45, B: 40 };
  notes.slice(0, 24).forEach(function (n, i) { var h = '<svg viewBox="0 0 ' + (60 + notes.length * 34) + ' 100" width="' + Math.min(700, 60 + notes.length * 34) + '">'; for (var l = 0; l < 5; l++) h += '<line x1="10" x2="' + (50 + notes.length * 34) + '" y1="' + (30 + l * 10) + '" y2="' + (30 + l * 10) + '" stroke="#6f7c79"/>';
    notes.forEach(function (m, j) { var y = Y[m[0]] || 50, x = 40 + j * 34; if (j > i) return; h += '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="4.5" fill="' + (j === i ? '#ffd75e' : '#cdd5d2') + '"/>' + (/\u266d/.test(m) ? '<text x="' + (x - 15) + '" y="' + (y + 4) + '" fill="#cdd5d2" font-size="13">&#9837;</text>' : '') + (/\u266e/.test(m) ? '<text x="' + (x - 15) + '" y="' + (y + 4) + '" fill="#cdd5d2" font-size="13">&#9838;</text>' : '') + '<text x="' + x + '" y="95" fill="#8fa39d" font-size="11" text-anchor="middle">' + esc(m) + '</text>'; });
    f.push({ html: h + '</svg>', note: (L[i] ? esc(L[i]) + ' &rarr; ' : '') + esc(n), after: function () { try { var fr = CC.musicFreq(n); if (fr && window.AudioContext && CC.mvSound) { var a = CC.mvAudio || (CC.mvAudio = new AudioContext()), o = a.createOscillator(), g = a.createGain(); o.frequency.value = fr; g.gain.value = 0.08; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.35); } } catch (e) { } } }); });
  return f; } });

/* ===== Bombe and Colossus: the search, with the real results ===== */
mv('bombe', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())), stops = [], re = /stop at ([A-Z]{3})([^\n]*)/g, m, f = [];
  while ((m = re.exec(out))) stops.push([m[1], m[2]]);
  var idx = function (s) { return (AZ.indexOf(s[0]) * 26 + AZ.indexOf(s[1])) * 26 + AZ.indexOf(s[2]); }, pos = function (n) { return AZ[Math.floor(n / 676) % 26] + AZ[Math.floor(n / 26) % 26] + AZ[n % 26]; }, found = [];
  var marks = []; for (var n = 0; n <= 17575; n += 1250) marks.push(n); stops.forEach(function (s) { marks.push(idx(s[0])); }); marks.push(17575); marks = marks.filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
  marks.forEach(function (n) { var p = pos(n), st = stops.filter(function (s) { return s[0] === p; })[0]; if (st) found.push(st);
    f.push({ html: '<div style="display:flex;gap:10px;justify-content:center">' + p.split('').map(function (c) { return '<div style="width:54px;height:54px;border-radius:50%;background:radial-gradient(#3a3a2a,#15170f);border:3px solid #c9a227;display:flex;align-items:center;justify-content:center;font:24px Georgia;color:' + (st ? '#ffd75e' : '#edf0ee') + '">' + c + '</div>'; }).join('') + '</div><div class="mvbar" style="width:' + Math.round(100 * (n + 1) / 17576) + '%;margin:8px 0"></div>' + H.box(found.length ? found.map(function (s) { return '<div class="mvbits">stop at <b>' + s[0] + '</b>' + esc(s[1]) + '</div>'; }).join('') : '<span class="hint">no stops yet</span>', 'stops (' + (n + 1).toLocaleString('en-AU') + ' of 17,576 positions tried)'), note: st ? 'STOP at ' + p + ': the crib fits, so the plugs it implies are tested by hand' : 'the drums turn on through position ' + p }); });
  return f; } });
mv('colossus', { frames: function (api) { var out = String(api.def.enc(api.input(), api.keys())), top = [], re = /chi1 =\s*(\d+), chi2 =\s*(\d+)\s+count (\d+)[^\n]*/g, m, f = [], avg = (out.match(/Average count (\d+)/) || [])[1];
  while ((m = re.exec(out))) top.push({ a: +m[1], b: +m[2], c: +m[3], t: m[0] });
  var order = top.slice().sort(function (x, y) { return x.a * 31 + x.b - (y.a * 31 + y.b); }), shown = [], lo = avg ? +avg : 0, hi = top.length ? top[0].c : 1;
  order.forEach(function (t, i) { shown.push(t); shown.sort(function (x, y) { return y.c - x.c; });
    f.push({ html: '<div class="hint">The ciphertext tape runs round once for each setting of the first two chi wheels (41 &times; 31 = 1,271 runs), counting where the delta of the tape and the wheels agree. Here: the five best settings, as the search reaches them.</div>' + H.box('<div class="mvbits">chi1 = <b>' + t.a + '</b>, chi2 = <b>' + t.b + '</b></div>' + shown.map(function (s) { return '<div style="display:flex;gap:8px;align-items:center;font:13px Consolas,monospace"><span style="min-width:150px">chi1 ' + s.a + ', chi2 ' + s.b + '</span><div class="mvbar' + (s === top[0] ? ' g' : '') + '" style="width:' + Math.max(4, Math.round(300 * (s.c - lo) / (hi - lo || 1))) + 'px"></div><span>' + s.c + '</span></div>'; }).join('') + (avg ? '<div class="hint">average count ' + avg + '</div>' : ''), 'setting ' + (t.a * 31 + t.b + 1) + ' of 1,271'), note: 'count ' + t.c + (t === top[0] ? ': the highest, the true setting' : '') }); });
  return f; } });
})();
