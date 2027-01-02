/* Codes & Ciphers Studio - working objects, part 7 (version 1.6) - by Larry Dalton
   Touch-tone keypad, number glyphs, authenticator countdown, a small elliptic curve, musical notes,
   Rosicrucian symbols, the sound-file hider and the microdot. */
(function () {
'use strict';
var CC = window.CC, OBJ = CC.OBJ;
var esc = CC.esc || function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
var hint = function (t) { return '<div class="hint" style="text-align:center">' + t + '</div>'; };
var GOLD = '#e8c766', INK = '#e8dcb8';
var actx = null; function ac() { if (!actx) { var A = window.AudioContext || window.webkitAudioContext; actx = A ? new A() : null; } return actx; }
function tone(freqs, t0, dur, vol) { var a = ac(); if (!a) return; freqs.forEach(function (f) { var o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol || 0.15, a.currentTime + t0 + 0.01); g.gain.setValueAtTime(vol || 0.15, a.currentTime + t0 + dur - 0.02); g.gain.linearRampToValueAtTime(0, a.currentTime + t0 + dur); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02); }); }

/* ---------- DTMF keypad ---------- */
/* the keys a message dials: letters by the phone keypad (or left out), digits, * and #; a space is a pause.
   A message that is already tone pairs (697+1209 ...) is dialled as those keys. */
CC.dtmfKeys = function (text, letters) {
  var t = String(text || ''), pairs = t.match(/\d{3,4}\s*\+\s*\d{3,4}/g);
  if (pairs && pairs.length) return pairs.map(function (p) { var f = p.split('+').map(Number), r = CC.DTMF_ROWS.indexOf(f[0]), c = CC.DTMF_COLS.indexOf(f[1]); return r >= 0 && c >= 0 ? CC.DTMF_KEYS[r][c] : ''; }).filter(Boolean);
  var o = []; t.toUpperCase().split('').forEach(function (c) { if (/[A-Z]/.test(c)) { if (letters === 'drop') return; o.push(String(CC.PHONE_LETTERS[c])); } else if (/[0-9*#]/.test(c)) o.push(c); else if (/\s/.test(c) && o.length && o[o.length - 1] !== ' ') o.push(' '); });
  return o;
};
/* sound one key now and light it on the keypad */
CC.dtmfPress = function (c, root) { var f = CC.dtmfOf(c); if (!f) return; var a = ac(); if (a && a.state === 'suspended') a.resume(); tone(f, 0.02, 0.2);
  var b = (root || document).querySelector('[data-k="' + c + '"]'); if (b) { b.classList.add('p'); setTimeout(function () { b.classList.remove('p'); }, 220); } };
OBJ.dtmf = function (host, api) {
  var box = CC.ui.mk(host, '');
  function draw() {
    var h = '<div style="display:grid;grid-template-columns:repeat(5,64px);gap:6px;justify-content:center"><div></div>' + CC.DTMF_COLS.map(function (f) { return '<div class="hint" style="text-align:center">' + f + ' Hz</div>'; }).join('');
    CC.DTMF_KEYS.forEach(function (row, r) { h += '<div class="hint" style="align-self:center;text-align:right">' + CC.DTMF_ROWS[r] + ' Hz</div>'; row.split('').forEach(function (c) { h += '<button class="b" data-k="' + c + '" style="height:46px;font-size:20px">' + c + '</button>'; }); });
    box.innerHTML = h + '</div><div style="text-align:center;margin-top:8px"><button class="b p" data-play="1">&#9654; Dial the message</button></div>' + hint('Each key sounds two tones at once: one for its row, one for its column. Press keys to hear them.');
  }
  var timers = [];
  function stopDial() { timers.forEach(clearTimeout); timers = []; box.querySelectorAll('[data-k]').forEach(function (b) { b.classList.remove('p'); }); }
  box.onclick = function (e) {
    var k = e.target.dataset.k; if (k) { CC.dtmfPress(k, box); return; }
    if (e.target.dataset.play) { stopDial(); var a = ac(); if (a && a.state === 'suspended') a.resume();
      var seq = CC.dtmfKeys(api.input(), api.keys().letters), t = 150;
      seq.forEach(function (c) { if (c === ' ') { t += 450; return; } timers.push(setTimeout(function () { CC.dtmfPress(c, box); }, t)); t += 280; });
      timers.push(setTimeout(stopDial, t + 200)); }
  };
  return { refresh: function () { stopDial(); draw(); }, stop: stopDial };
};

/* ---------- numerals drawn ---------- */
function mayaGlyph(d, x, y) { var s = ''; if (d === 0) return '<ellipse cx="' + (x + 30) + '" cy="' + (y + 14) + '" rx="22" ry="10" fill="none" stroke="' + GOLD + '" stroke-width="2"/><path d="M' + (x + 14) + ' ' + (y + 14) + ' q16 -8 32 0 M' + (x + 18) + ' ' + (y + 18) + ' q12 -5 24 0" stroke="' + GOLD + '" fill="none"/>';
  var bars = Math.floor(d / 5), dots = d % 5, yy = y + 30; for (var b = 0; b < bars; b++) { s += '<rect x="' + (x + 4) + '" y="' + yy + '" width="52" height="7" rx="3" fill="' + GOLD + '"/>'; yy -= 11; }
  for (var i = 0; i < dots; i++) s += '<circle cx="' + (x + 30 - (dots - 1) * 6 + i * 12) + '" cy="' + (yy + 2) + '" r="4" fill="' + GOLD + '"/>'; return s; }
function babGlyph(d, x, y) { var s = '', tens = Math.floor(d / 10), ones = d % 10, cx = x; for (var t = 0; t < tens; t++) { s += '<path d="M' + (cx + 12) + ' ' + (y + 6) + ' L' + cx + ' ' + (y + 16) + ' L' + (cx + 12) + ' ' + (y + 26) + '" stroke="' + GOLD + '" stroke-width="3" fill="none"/>'; cx += 11; }
  for (var o = 0; o < ones; o++) { var r = o < 3 ? 0 : o < 6 ? 1 : 2, c = o % 3; s += '<path d="M' + (cx + c * 9) + ' ' + (y + r * 11) + ' h8 l-4 5 v6" stroke="' + GOLD + '" stroke-width="2.5" fill="' + GOLD + '"/>'; }
  return { s: s, w: cx - x + (ones ? 30 : 4) }; }
OBJ.numerals = function (host, api) {
  var box = CC.ui.mk(host, '');
  function draw() {
    var k = api.keys(), nums = (String(api.input()).match(/\d+/g) || []).slice(0, 6).map(Number), h = '';
    if (k.sys === 'mayan') nums.forEach(function (n) { if (n >= Math.pow(20, 5)) return; var g = CC.numTo(n, 'mayan').split('.').map(Number), H = g.length * 48 + 30; h += '<div style="display:inline-block;margin:6px 14px;text-align:center"><svg width="60" height="' + H + '">' + g.map(function (d, i) { return mayaGlyph(d, 0, i * 48 + 4); }).join('') + '</svg><div class="hint">' + n + '<br>' + g.join(' . ') + '</div></div>'; });
    else if (k.sys === 'babylonian') nums.forEach(function (n) { if (n >= Math.pow(60, 5)) return; var g = CC.numTo(n, 'babylonian').split(',').map(Number), x = 0, s = ''; g.forEach(function (d) { var r = babGlyph(d, x, 4); s += r.s; x += r.w + 14; }); h += '<div style="display:inline-block;margin:6px 14px;text-align:center"><svg width="' + Math.max(40, x) + '" height="40">' + s + '</svg><div class="hint">' + n + ' = ' + g.join(', ') + ' (base 60)</div></div>'; });
    else nums.forEach(function (n) { try { h += '<div style="display:inline-block;margin:6px 14px;text-align:center;font-size:' + (k.sys === 'egyptian' ? 30 : 26) + 'px;color:' + GOLD + '">' + esc(CC.numTo(n, k.sys)) + '<div class="hint">' + n + '</div></div>'; } catch (e) { } });
    box.innerHTML = (h || hint('Type some numbers in the message box to see them drawn.')) + (k.sys === 'mayan' ? hint('Maya places stack upwards from the bottom: the bottom glyph counts ones, the next twenties, then 400s. Dot = 1, bar = 5, shell = 0.') : k.sys === 'babylonian' ? hint('Upright wedge = 1, corner wedge = 10; each group is one place of 60.') : '');
  }
  return { refresh: draw };
};

/* ---------- TOTP countdown ---------- */
OBJ.totp = function (host, api) {
  var box = CC.ui.mk(host, ''), timer = null, busy = false;
  function tick() {
    if (!document.body.contains(box)) { clearInterval(timer); return; }
    var k = api.keys(), now = Math.floor(Date.now() / 1000), left = 30 - now % 30, sec = CC.unbase32(api.input());
    if (!sec.length) { box.innerHTML = hint('Type a Base32 secret (as an authenticator app shows it) to see its live code.'); return; }
    if (busy) return; busy = true;
    CC.totp(sec, now, +k.digits || 6, k.alg || 'SHA-1').then(function (code) { busy = false; var frac = left / 30, a = 2 * Math.PI * frac, x = 50 + 40 * Math.sin(a), y = 50 - 40 * Math.cos(a);
      box.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;gap:24px"><svg width="100" height="100"><circle cx="50" cy="50" r="40" fill="none" stroke="#444" stroke-width="8"/><path d="M50 10 A40 40 0 ' + (frac > 0.5 ? 1 : 0) + ' 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + (left <= 5 ? '#e06c5a' : GOLD) + '" stroke-width="8"/><text x="50" y="57" text-anchor="middle" fill="' + INK + '" font-size="20">' + left + 's</text></svg><div style="font:38px Consolas,monospace;color:' + GOLD + ';letter-spacing:4px">' + esc(code) + '</div></div>' + hint('Live code for now (Australian time ' + new Date().toLocaleTimeString('en-AU') + '). It changes every 30 seconds, exactly as an authenticator app would show for the same secret.'); }).catch(function (e) { busy = false; box.innerHTML = '<span class="err">' + esc(e.message) + '</span>'; });
  }
  return { refresh: function () { clearInterval(timer); tick(); timer = setInterval(tick, 1000); }, stop: function () { clearInterval(timer); } };
};

/* ---------- a small elliptic curve you can see ---------- */
OBJ.ecdh = function (host, api) {
  var box = CC.ui.mk(host, ''), p = 97, A = 2, B = 3, G = [3, 6], n = 1, timer = null;
  var pts = []; for (var x = 0; x < p; x++) for (var y = 0; y < p; y++) if ((y * y - (x * x * x + A * x + B)) % p === 0) pts.push([x, y]);
  var md = function (v) { return ((v % p) + p) % p; }, iv = function (v) { var r = 1, b = md(v), e = p - 2; while (e) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; };
  function add(P, Q) { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && md(P[1] + Q[1]) === 0) return null; var l = P[0] === Q[0] ? md((3 * P[0] * P[0] + A) * iv(2 * P[1])) : md((Q[1] - P[1]) * iv(Q[0] - P[0])), x3 = md(l * l - P[0] - Q[0]); return [x3, md(l * (P[0] - x3) - P[1])]; }
  function draw() { var S = 3.4, h = '<svg viewBox="0 0 360 360" width="360" style="max-width:100%;background:#1b1b1b">', path = [], P = null;
    for (var i = 1; i <= n; i++) { P = add(P, G); if (P) path.push(P); }
    pts.forEach(function (q) { h += '<circle cx="' + (12 + q[0] * S) + '" cy="' + (348 - q[1] * S) + '" r="2" fill="#666"/>'; });
    for (i = 1; i < path.length; i++) h += '<line x1="' + (12 + path[i - 1][0] * S) + '" y1="' + (348 - path[i - 1][1] * S) + '" x2="' + (12 + path[i][0] * S) + '" y2="' + (348 - path[i][1] * S) + '" stroke="#5a7" stroke-width="0.8" opacity="0.6"/>';
    path.forEach(function (q, j) { h += '<circle cx="' + (12 + q[0] * S) + '" cy="' + (348 - q[1] * S) + '" r="' + (j === path.length - 1 ? 6 : 3.5) + '" fill="' + (j === path.length - 1 ? GOLD : '#5a7') + '"/>'; });
    box.innerHTML = '<div style="text-align:center">' + h + '</svg><br><button class="b" data-d="-1">&#9664;</button> <b style="color:' + GOLD + '">' + n + '\u00b7G = ' + (P ? '(' + P[0] + ', ' + P[1] + ')' : 'the point at infinity') + '</b> <button class="b" data-d="1">&#9654;</button> <button class="b p" data-d="run">&#9654; Play</button></div>' + hint('A toy curve, y\u00b2 = x\u00b3 + 2x + 3 over the numbers 0-96 (' + pts.length + ' points). G = (3, 6). Each step adds G once more: the points jump about with no pattern, which is why finding n from n\u00b7G is hard. Real ECDH (the output above) uses a curve over a 256-bit prime.'); }
  box.onclick = function (e) { var d = e.target.dataset.d; if (!d) return; if (d === 'run') { clearInterval(timer); timer = setInterval(function () { if (!document.body.contains(box)) return clearInterval(timer); n = n % 120 + 1; draw(); }, 500); return; } clearInterval(timer); n = Math.max(1, n + +d); draw(); };
  return { refresh: draw, stop: function () { clearInterval(timer); } };
};

/* ---------- musical notes on a staff ---------- */
OBJ.music = function (host, api) {
  var box = CC.ui.mk(host, '');
  function notes() { return String(api.output() || '').split(/\s+/).filter(function (n) { return /^[A-G]/.test(n); }); }
  function draw() { var N = notes(), W = Math.max(300, 70 + N.length * 46), h = '<svg viewBox="0 0 ' + W + ' 130" width="' + W + '" style="max-width:100%">';
    for (var l = 0; l < 5; l++) h += '<line x1="10" x2="' + (W - 10) + '" y1="' + (40 + l * 12) + '" y2="' + (40 + l * 12) + '" stroke="' + INK + '"/>';
    h += '<text x="14" y="84" font-size="58" fill="' + INK + '">\ud834\udd1e</text>';
    var stepOf = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3, B: 4 };
    N.forEach(function (n, i) { var st = stepOf[n[0]], y = 88 - st * 6, x = 80 + i * 46; if (st <= -2) h += '<line x1="' + (x - 11) + '" x2="' + (x + 11) + '" y1="100" y2="100" stroke="' + INK + '"/>';
      h += '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="5" fill="' + GOLD + '" transform="rotate(-20 ' + x + ' ' + y + ')"/><line x1="' + (x + 6) + '" x2="' + (x + 6) + '" y1="' + y + '" y2="' + (y - 34) + '" stroke="' + GOLD + '" stroke-width="1.5"/>';
      if (/[\u266d\u266e\u266f]/.test(n)) h += '<text x="' + (x - 22) + '" y="' + (y + 6) + '" font-size="18" fill="' + GOLD + '">' + n.slice(1) + '</text>';
      h += '<text x="' + x + '" y="124" text-anchor="middle" font-size="13" fill="' + INK + '">' + esc(n) + '</text>'; });
    box.innerHTML = '<div style="overflow:auto;text-align:center">' + h + '</svg></div><div style="text-align:center"><button class="b p" data-p="1">&#9654; Play the tune</button></div>' + hint(N.length ? 'Encipher a name, then play it.' : 'Encipher a name (try BACH or DSCH) to see and hear its notes.'); }
  box.onclick = function (e) { if (!e.target.dataset.p) return; notes().forEach(function (n, i) { tone([CC.musicFreq(n)], i * 0.5, 0.45, 0.2); }); };
  return { refresh: draw, ran: draw };
};

/* ---------- Rosicrucian symbols ---------- */
OBJ.rosi = function (host, api) {
  var box = CC.ui.mk(host, '');
  function glyph(cell, dots, x) { var r = Math.floor(cell / 3), c = cell % 3, s = '', L = x + 4, R = x + 36, T = 6, B = 38, st = 'stroke="' + GOLD + '" stroke-width="3" fill="none"';
    if (r > 0) s += '<line x1="' + L + '" y1="' + T + '" x2="' + R + '" y2="' + T + '" ' + st + '/>'; if (r < 2) s += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" ' + st + '/>';
    if (c > 0) s += '<line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" ' + st + '/>'; if (c < 2) s += '<line x1="' + R + '" y1="' + T + '" x2="' + R + '" y2="' + B + '" ' + st + '/>';
    for (var i = 0; i < dots; i++) s += '<circle cx="' + (x + 20 - (dots - 1) * 6 + i * 12) + '" cy="22" r="3" fill="' + GOLD + '"/>'; return s; }
  function draw() { var toks = String(api.output() || '').match(/[1-9]\.[1-3]|\//g) || [], x = 0, svg = '';
    toks.slice(0, 80).forEach(function (t) { if (t === '/') { x += 20; return; } svg += glyph(+t[0] - 1, +t[2], x); x += 44; });
    var key = '<svg width="150" height="150">'; for (var i = 0; i < 9; i++) { var r = Math.floor(i / 3), c = i % 3; key += '<text x="' + (25 + c * 50) + '" y="' + (30 + r * 50) + '" text-anchor="middle" fill="' + INK + '" font-size="15">' + CC.ROSI[i] + '</text>'; } key += '<path d="M50 5 V145 M100 5 V145 M5 50 H145 M5 100 H145" stroke="' + GOLD + '" stroke-width="2"/></svg>';
    box.innerHTML = '<div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap;justify-content:center">' + key + (svg ? '<div style="overflow:auto;max-width:100%"><svg width="' + x + '" height="44">' + svg + '</svg></div>' : '') + '</div>' + hint('The key grid. A letter is the outline of its cell, with dots for its place in the cell.'); }
  return { refresh: draw, ran: draw };
};

/* ---------- sound file: play, save, load ---------- */
OBJ.wav = function (host, api) {
  var box = CC.ui.mk(host, '<div style="text-align:center"><button class="b p" data-a="play">&#9654; Play the sound</button> <button class="b" data-a="save">Save .wav</button> <label class="b">Read a .wav file <input type="file" accept=".wav,audio/wav" style="display:none"></label></div><div class="step" style="text-align:center"></div>'), line = box.querySelector('.step');
  function bytes() { var t = String(api.output() || '').replace(/[^A-Za-z0-9+\/=]/g, ''); if (t.length < 100) return null; var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  box.onclick = function (e) { var a = e.target.dataset.a; if (!a) return; var u = bytes(); if (!u) { line.textContent = 'Press Encipher first to make the sound file.'; return; } var url = URL.createObjectURL(new Blob([u], { type: 'audio/wav' }));
    if (a === 'play') { new Audio(url).play(); line.textContent = 'A short chime: ' + u.length + ' bytes. The message is in the lowest bit of the samples.'; } else { var l = document.createElement('a'); l.href = url; l.download = 'hidden-message.wav'; l.click(); } };
  box.querySelector('input').onchange = function (e) { var f = e.target.files[0]; if (!f) return; f.arrayBuffer().then(function (b) { try { line.innerHTML = 'Hidden message in ' + esc(f.name) + ': <b style="color:' + GOLD + '">' + esc(CC.wavReveal(new Uint8Array(b))) + '</b>'; } catch (er) { line.innerHTML = '<span class="err">' + esc(er.message) + '</span>'; } }); };
  return { refresh: function () { } };
};

/* ---------- microdot ---------- */
OBJ.microdot = function (host, api) {
  var box = CC.ui.mk(host, '');
  function draw() { var txt = String(api.input() || '').slice(0, 400), c = document.createElement('canvas'), W = 600, lines = [], words = txt.split(/\s+/), cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).length > 40) { lines.push(cur); cur = w; } else cur = (cur ? cur + ' ' : '') + w; }); if (cur) lines.push(cur);
    c.width = W; c.height = W; var g = c.getContext('2d'); g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = '26px Georgia'; g.textAlign = 'center';
    lines.slice(0, 14).forEach(function (l, i) { g.fillText(l, W / 2, W / 2 - (Math.min(lines.length, 14) - 1) * 17 + i * 34 + 8); });
    var url = c.toDataURL();
    box.innerHTML = '<div style="background:#f4ecd8;color:#333;padding:16px 22px;max-width:520px;margin:auto;font:16px Georgia;border-radius:4px">Dear Aunt Mary, the weather in Lisbon is very fine and the hotel is comfortable. I shall write again soon<img src="' + url + '" style="width:5px;height:5px;vertical-align:baseline;border-radius:50%"> With love, Hans</div><div style="text-align:center;margin-top:8px"><img class="md" src="' + url + '" style="width:5px;height:5px;transition:all .8s;border-radius:50%;border:1px solid #888"><br><button class="b p" data-m="1">&#128269; Magnify the full stop</button></div>' + hint('The full stop after "soon" is the microdot.');
  }
  box.onclick = function (e) { if (!e.target.dataset.m) return; var im = box.querySelector('.md'), big = im.style.width !== '320px'; im.style.width = im.style.height = big ? '320px' : '5px'; e.target.innerHTML = big ? 'Shrink it again' : '&#128269; Magnify the full stop'; };
  return { refresh: draw };
};
})();
