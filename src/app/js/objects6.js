/* Codes & Ciphers Studio - working objects, part 6 (version 1.4) - by Larry Dalton
   Section 17: the bar cipher drawn, real barcodes a phone can scan (Code 39, Code 128, EAN-13), the QR code built step by
   step, and the symbol alphabet with its designer. */
(function () {
'use strict';
var CC = window.CC, AZ = CC.AZ, OBJ = CC.OBJ;
['bars', 'qr', 'sigils', 'dancing', 'goldbug', 'auspost', 'typex'].forEach(function (m) { CC.MOVING[m] = 1; });
var esc = CC.esc || function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
var hint = function (t) { return '<div class="hint" style="text-align:center">' + t + '</div>'; };
var GOLD = '#e8c766', INK = '#e8dcb8';

/* ---------- saving pictures ---------- */
CC.ui.saveSVG = function (svg, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = name + '.svg'; a.click(); };
CC.ui.savePNG = function (svg, name, w, h, scale) {
  scale = scale || 3; var img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  img.onload = function () { var c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale); var g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; a.click(); }); };
  img.src = url;
};
/* a full-screen white view, so a phone can scan straight off the screen */
CC.ui.bigView = function (svg, caption) {
  var d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;cursor:pointer';
  d.innerHTML = '<div style="width:min(92vw,92vh*1.6);max-height:80vh;display:flex;justify-content:center">' + svg.replace('<svg ', '<svg style="width:100%;height:auto;max-height:80vh" ') + '</div><div style="color:#333;font:15px Segoe UI,sans-serif">' + esc(caption || '') + ' &middot; click anywhere or press Esc to close</div>';
  function close() { d.remove(); document.removeEventListener('keydown', key); }
  function key(e) { if (e.key === 'Escape') close(); }
  d.onclick = close; document.addEventListener('keydown', key); document.body.appendChild(d);
};

/* ======================= the bar cipher ======================= */
CC.barBlockSVG = function (shape, x, y, u, h, col) {
  var o = '', px = x; for (var i = 0; i < 9; i++) { var w = +shape[i] * u; if (i % 2 === 0) o += '<rect x="' + px.toFixed(2) + '" y="' + y + '" width="' + w.toFixed(2) + '" height="' + h + '" fill="' + col + '"/>'; px += w; }
  return o;
};
CC.barSheet = function (glyphs, opt) {
  opt = opt || {}; var u = opt.u || 3, bw = 15 * u, h = opt.h || 54, strip = opt.strip, gap = strip ? u : 2.4 * u, labels = opt.labels !== false;
  var col = opt.dark ? '#111' : GOLD, txt = opt.dark ? '#333' : '#97a3a0', per = opt.per || (strip ? 22 : 14), rows = Math.ceil(glyphs.length / per) || 1;
  var W = Math.min(glyphs.length, per) * (bw + gap) + 20, H = rows * (h + (labels ? 28 : 12)) + 14, s = '';
  glyphs.forEach(function (g, i) {
    var r = Math.floor(i / per), c = i % per, x = 10 + c * (bw + gap), y = 10 + r * (h + (labels ? 28 : 12));
    s += CC.barBlockSVG(g.shape, x, y, u, h, g.role === 'guard' ? (opt.dark ? '#555' : '#97a3a0') : g.role === 'check' ? (opt.dark ? '#111' : '#ffd75e') : col);
    if (labels) s += '<text x="' + (x + bw / 2) + '" y="' + (y + h + 19) + '" text-anchor="middle" font-family="Consolas,monospace" font-size="' + (g.role === 'guard' ? 10 : 15) + '" fill="' + (g.role === 'check' ? (opt.dark ? '#a00' : '#ffd75e') : txt) + '">' + esc(g.role === 'guard' ? g.ch : g.ch === ' ' ? '\u2423' : g.ch) + '</text>';
  });
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"' + (opt.bg ? ' style="background:' + opt.bg + '"' : '') + '>' + (opt.bg ? '<rect width="100%" height="100%" fill="' + opt.bg + '"/>' : '') + s + '</svg>', w: W, h: H };
};
OBJ.bars = function (host, api) {
  var box = CC.ui.mk(host, ''), chart = CC.ui.mk(host, '');
  var ctl = CC.ui.mk(host, '<div class="ctl noprint"><label class="hint"><input type="checkbox" id="barlab" checked> letters beneath</label><button class="b" data-s="svg">Save as picture (SVG)</button><button class="b" data-s="png">Save as picture (PNG)</button><button class="b" data-s="chart">Save the chart (PNG)</button></div>');
  function glyphs() { try { return CC.barGlyphs(api.input(), api.keys()); } catch (e) { return []; } }
  function draw() {
    var k = api.keys(), g = glyphs(), lab = ctl.querySelector('#barlab').checked, S = CC.barSheet(g, { strip: k.strip === 'yes', labels: lab });
    box.innerHTML = g.length ? '<div style="overflow:auto">' + S.svg + '</div>' + hint(k.strip === 'yes' ? 'Grey blocks: start and stop. Bright block: the check character, worked out from all the others.' : 'Five bars to a character; under a keyword the shapes are dealt out again.') : hint('Type a message: letters, digits, spaces and common punctuation have bars.');
    var T = CC.barTable(k), all = T.order.split('').map(function (c) { return { ch: c, shape: T.enc[c], role: 'data' }; });
    chart.innerHTML = '<details><summary class="hint" style="cursor:pointer">Show the whole chart' + (k.key ? ' for this keyword' : '') + ' (83 characters)</summary><div style="overflow:auto;margin-top:6px">' + CC.barSheet(all.slice().sort(function (a, b) { return CC.BAR_CHARS.indexOf(a.ch) - CC.BAR_CHARS.indexOf(b.ch); }), { per: 13, u: 2.4, h: 40 }).svg + '</div></details>';
  }
  ctl.onclick = function (e) {
    var w = e.target.dataset.s; if (!w) { if (e.target.id === 'barlab') draw(); return; }
    var k = api.keys(), lab = ctl.querySelector('#barlab').checked;
    if (w === 'chart') { var T = CC.barTable(k), all = CC.BAR_CHARS.split('').map(function (c) { return { ch: c, shape: T.enc[c], role: 'data' }; }), C = CC.barSheet(all, { per: 10, dark: true, bg: '#fff', u: 3, h: 50 }); CC.ui.savePNG(C.svg, 'bar-cipher-chart', C.w, C.h); return; }
    var S = CC.barSheet(glyphs(), { strip: k.strip === 'yes', labels: lab, dark: true, bg: '#fff' });
    if (w === 'svg') CC.ui.saveSVG(S.svg, 'bar-cipher'); else CC.ui.savePNG(S.svg, 'bar-cipher', S.w, S.h);
  };
  return { refresh: draw };
};

/* ======================= real barcodes: Code 39, Code 128, EAN-13 ======================= */
CC.barcodeOf = function (id, input, k) {
  if (id === 'code39') { var body = CC.c39Text(input, k); return { mods: CC.c39Modules(body), text: '*' + body + '*', caption: 'Code 39' }; }
  if (id === 'code128') { var v = CC.c128Values(input); return { mods: CC.c128Modules(v), text: String(input), caption: 'Code 128' }; }
  var d = CC.eanDigits(input); return { mods: CC.eanModules(d), text: d, ean: true, caption: 'EAN-13' };
};
CC.barcodeSVG = function (B, opt) {
  opt = opt || {}; var u = opt.u || 2, q = 10, h = 70, W = (B.mods.length + 2 * q) * u, H = h + 30, s = '', bg = opt.bg || '#fff', fg = '#000';
  for (var i = 0; i < B.mods.length; i++) if (B.mods[i] === '1') {
    var guard = B.ean && (i < 3 || (i >= 45 && i < 50) || i >= 92), x = (q + i) * u;
    s += '<rect x="' + x + '" y="8" width="' + u + '" height="' + (h + (guard ? 10 : 0)) + '" fill="' + fg + '"/>';
  }
  if (B.ean) {
    var d = B.text, t = function (ch, mx) { return '<text x="' + ((q + mx) * u) + '" y="' + (h + 24) + '" text-anchor="middle" font-family="Consolas,monospace" font-size="' + (7 * u) + '" fill="#000">' + ch + '</text>'; };
    s += t(d[0], -5); for (var j = 0; j < 6; j++) s += t(d[1 + j], 3 + 7 * j + 3.5); for (j = 0; j < 6; j++) s += t(d[7 + j], 50 + 7 * j + 3.5);
  } else s += '<text x="' + (W / 2) + '" y="' + (h + 24) + '" text-anchor="middle" font-family="Consolas,monospace" font-size="' + Math.min(13, 1.4 * W / Math.max(10, B.text.length)) + '" fill="#000">' + esc(B.text) + '</text>';
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><rect width="100%" height="100%" fill="' + bg + '"/>' + s + '</svg>', w: W, h: H };
};
OBJ.barcode = function (host, api) {
  var box = CC.ui.mk(host, ''), info = CC.ui.mk(host, ''), id = api.def.id;
  var ctl = CC.ui.mk(host, '<div class="ctl noprint"><button class="b p" data-s="big">Show it large for a phone to scan</button><button class="b" data-s="png">Save as picture (PNG)</button><button class="b" data-s="svg">Save as picture (SVG)</button></div>');
  var cur = null;
  function draw() {
    try { cur = CC.barcodeOf(id, api.input(), api.keys()); }
    catch (e) { cur = null; box.innerHTML = hint('<span class="err">' + esc(e.message) + '</span>'); info.innerHTML = ''; return; }
    var S = CC.barcodeSVG(cur, { u: 2 });
    box.innerHTML = '<div style="overflow:auto;text-align:center;background:#fff;border-radius:8px;padding:8px">' + S.svg.replace('<svg ', '<svg style="max-width:100%;height:auto" ') + '</div>';
    var runs = CC.runs(cur.mods);
    info.innerHTML = hint(cur.mods.length + ' modules wide, ' + runs.length + ' bars and gaps. ' + (id === 'ean13' ? 'First digit ' + cur.text[0] + ': the left six use the odd/even pattern ' + CC.EAN_FIRST[+cur.text[0]] + ' (L = odd, G = even). ' : '') + 'A quiet margin each side is part of the code: leave it when you print.');
  }
  ctl.onclick = function (e) {
    var w = e.target.dataset.s; if (!w || !cur) return; var S = CC.barcodeSVG(cur, { u: 3 });
    if (w === 'big') CC.ui.bigView(S.svg, cur.caption + ': point a phone barcode scanner at it'); else if (w === 'png') CC.ui.savePNG(S.svg, id, S.w, S.h, 2); else CC.ui.saveSVG(S.svg, id);
  };
  return { refresh: draw };
};

/* ======================= QR code, built step by step ======================= */
var QR_COL = { finder: '#e8c766', sep: '#2a2f22', timing: '#6fa8dc', align: '#4fb38a', format: '#b48ae0', version: '#e07a9a', dark: '#e07a5a' };
CC.qrSVG = function (grid, roles, opt) {
  opt = opt || {}; var n = grid.length, q = opt.final ? 4 : 1, sc = opt.sc || 8, W = (n + 2 * q) * sc, s = '';
  s += '<rect width="100%" height="100%" fill="' + (opt.final ? '#fff' : '#0b0f0f') + '"/>';
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
    var c = grid[y][x], r = roles ? roles[y][x] : '', X = (x + q) * sc, Y = (y + q) * sc, fill;
    if (opt.final) { if (!c) continue; fill = '#000'; }
    else if (c === null) fill = '#1a2022';
    else if (r && QR_COL[r]) fill = c ? QR_COL[r] : ({ sep: '#2a2f22', format: '#4a3a5e', version: '#5e3a48' }[r] || '#3b3f33');
    else if (opt.hiByte >= 0 && r === 'data' + opt.hiByte) fill = c ? '#ffd75e' : '#7a6a2a';
    else fill = c ? '#edf0ee' : '#2b3335';
    s += '<rect x="' + X + '" y="' + Y + '" width="' + (sc + 0.3) + '" height="' + (sc + 0.3) + '" fill="' + fill + '"/>';
  }
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + W + '" width="' + W + '" height="' + W + '" shape-rendering="crispEdges">' + s + '</svg>', w: W };
};
OBJ.qr = function (host, api) {
  var box = CC.ui.mk(host, ''), B = null, err = '';
  function build() { try { B = CC.qrBuild(api.input(), api.keys()); err = ''; } catch (e) { B = null; err = e.message; } }
  function draw(i) {
    if (!B) { box.innerHTML = hint('<span class="err">' + esc(err || 'Type a message to put in the QR code.') + '</span>'); return; }
    var fin = i < 0 || i >= B.stages.length - 1, st = B.stages[Math.max(0, i)], n = B.plan.size, sc = Math.max(5, Math.min(12, Math.floor(420 / (n + 8))));
    var S = fin ? CC.qrSVG(B.final, null, { final: true, sc: sc }) : CC.qrSVG(st.m, st.role, { sc: sc });
    var leg = fin ? '' : '<div class="hint" style="text-align:center;margin-top:4px">' + [['finder', 'finder'], ['timing', 'timing'], ['align', 'alignment'], ['format', 'format'], ['version', 'version']].filter(function (x) { return x[0] !== 'version' || B.plan.v >= 7; }).map(function (x) { return '<span style="display:inline-block;width:10px;height:10px;background:' + QR_COL[x[0]] + ';margin:0 3px 0 8px"></span>' + x[1]; }).join('') + '<span style="display:inline-block;width:10px;height:10px;background:#edf0ee;margin:0 3px 0 8px"></span>data</div>';
    box.innerHTML = '<div style="display:flex;justify-content:center">' + S.svg.replace('<svg ', '<svg style="max-width:100%;height:auto;border-radius:6px" ') + '</div>' + leg +
      hint('Version ' + B.plan.v + ': ' + n + ' x ' + n + ' modules, level ' + B.plan.ec + ', mask ' + B.mask + ', ' + B.plan.bytes.length + ' bytes of message. ' + (fin ? 'Finished: point your phone\'s camera at it.' : ''));
  }
  var pl = CC.ui.player(host, {
    count: function () { return B ? B.stages.length : 0; },
    show: function (i) { draw(i); if (i < 0 || !B) return ''; var st = B.stages[i]; return '<b>' + esc(st.name) + '.</b> ' + esc(st.what); },
    extra: '<button class="b p" data-q="big">Show it large for a phone to scan</button><button class="b" data-q="png">Save (PNG)</button><button class="b" data-q="svg">Save (SVG)</button>'
  });
  pl.bar.addEventListener('click', function (e) {
    var w = e.target.dataset.q; if (!w || !B) return; var S = CC.qrSVG(B.final, null, { final: true, sc: 10 });
    if (w === 'big') CC.ui.bigView(S.svg, 'QR code: point your phone\'s camera at it'); else if (w === 'png') CC.ui.savePNG(S.svg, 'qr-code', S.w, S.w, 1); else CC.ui.saveSVG(S.svg, 'qr-code');
  });
  pl.line.style.textAlign = 'left'; pl.line.style.fontFamily = 'inherit'; pl.line.style.color = '#cdd5d2';
  return { refresh: function () { build(); pl.reset(); }, stop: pl.stop };
};

/* ======================= Australia Post 4-state ======================= */
CC.apSVG = function (bars, opt) {
  opt = opt || {}; var pitch = 6, bw = 3, W = bars.length * pitch + 30, H = 70, fg = opt.dark ? '#000' : GOLD, s = opt.dark ? '<rect width="100%" height="100%" fill="#fff"/>' : '';
  var parts = [[0, 2, ''], [2, 4, 'format'], [6, 16, 'DPID'], [22, bars.length - 38, 'customer'], [bars.length - 16, 2, ''], [bars.length - 14, 12, 'Reed-Solomon'], [bars.length - 2, 2, 'stop']];
  for (var i = 0; i < bars.length; i++) { var v = +bars[i], top = v === 0 || v === 1 ? 10 : 22, bot = v === 0 || v === 2 ? 50 : 38; s += '<rect x="' + (15 + i * pitch) + '" y="' + top + '" width="' + bw + '" height="' + (bot - top) + '" fill="' + fg + '"/>'; }
  if (!opt.dark) parts.forEach(function (p) { if (p[1] <= 0 || !p[2]) return; var x1 = 15 + p[0] * pitch, x2 = 15 + (p[0] + p[1]) * pitch - 3; s += '<path d="M' + x1 + ' 56 V59 H' + x2 + ' V56" stroke="#97a3a0" fill="none"/><text x="' + ((x1 + x2) / 2) + '" y="68" text-anchor="middle" font-size="8" fill="#97a3a0">' + p[2] + '</text>'; });
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' + s + '</svg>', w: W, h: H };
};
OBJ.auspost = function (host, api) {
  var box = CC.ui.mk(host, ''), cur = '';
  var ctl = CC.ui.mk(host, '<div class="ctl noprint"><button class="b" data-s="png">Save as picture (PNG)</button><button class="b" data-s="svg">Save as picture (SVG)</button></div>');
  function draw() {
    try { cur = CC.apBars(api.input(), api.keys()); } catch (e) { cur = ''; box.innerHTML = hint('<span class="err">' + esc(e.message) + '</span>'); return; }
    var S = CC.apSVG(cur);
    box.innerHTML = '<div style="overflow:auto;text-align:center">' + S.svg.replace('<svg ', '<svg style="max-width:100%;height:auto;min-width:' + Math.min(S.w * 1.6, 900) + 'px" ') + '</div>' + hint('Four states: full (0), ascender (1), descender (2), tracker (3). ' + cur.length + ' bars: ' + cur.replace(/(.{2})(.{4})(.{16})/, '$1 $2 $3 '));
  }
  ctl.onclick = function (e) { var w = e.target.dataset.s; if (!w || !cur) return; var S = CC.apSVG(cur, { dark: true }); if (w === 'png') CC.ui.savePNG(S.svg, 'auspost-barcode', S.w, S.h, 3); else CC.ui.saveSVG(S.svg, 'auspost-barcode'); };
  return { refresh: draw };
};

/* ======================= ciphers from fiction ======================= */
CC.dancerSVG = function (c, flag, size, col) {
  var i = AZ.indexOf(c); if (i < 0) return '';
  var L = [[-13, -11], [-15, 0], [-11, 11], [-5, -15], [-6, 8]], R = [[13, -11], [15, 0], [11, 11], [5, -15], [6, 8]], la = L[i % 5], ra = R[Math.floor(i / 5) % 5], leg = i >= 25;
  var hand = [20 + ra[0], 19 + ra[1]], s = '<circle cx="20" cy="8" r="4.6" fill="currentColor" stroke="none"/><path d="M20 13V33"/>';
  s += '<path d="M20 19l' + la[0] + ' ' + la[1] + '"/><path d="M20 19l' + ra[0] + ' ' + ra[1] + '"/>';
  s += leg ? '<path d="M20 33l-9 9l-1 9M20 33l10 8l6 -4"/>' : '<path d="M20 33l-8 18M20 33l8 18"/>';
  if (flag) s += '<path d="M' + hand[0] + ' ' + hand[1] + 'v-12" /><path d="M' + hand[0] + ' ' + (hand[1] - 12) + 'l9 3.5l-9 3.5z" fill="currentColor"/>';
  return '<svg viewBox="-2 -14 44 70" width="' + (size || 36) + '" height="' + Math.round((size || 36) * 70 / 44) + '" style="color:' + (col || INK) + '"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + s + '</g></svg>';
};
CC.dancersRow = function (text, size, col) { var w = String(text).toUpperCase().replace(/[^A-Z ]/g, '').trim().split(/ +/).filter(Boolean), o = ''; w.forEach(function (word) { word.split('').forEach(function (c, j) { o += CC.dancerSVG(c, j === word.length - 1 && w.length > 0, size, col); }); }); return o; };
OBJ.dancing = function (host, api) {
  var box = CC.ui.mk(host, ''), key = CC.ui.mk(host, '');
  key.innerHTML = '<details><summary class="hint" style="cursor:pointer">Show the key (letters the story uses are bright)</summary><div style="display:flex;flex-wrap:wrap;gap:4px 8px;justify-content:center;margin-top:6px">' + AZ.split('').map(function (c) { var st = CC.DANCE_STORY.indexOf(c) >= 0; return '<div style="text-align:center">' + CC.dancerSVG(c, false, 30, st ? '#ffd75e' : '#97a3a0') + '<div class="hint">' + c + '</div></div>'; }).join('') + '</div></details>';
  var ctl = CC.ui.mk(host, '<div class="ctl noprint"><button class="b" id="dmsave">Save as picture (PNG)</button></div>');
  function row() { return CC.dancersRow(api.input(), 40); }
  ctl.onclick = function () { var t = String(api.input()).toUpperCase().replace(/[^A-Z]/g, ''), n = t.length, W = n * 40 + 30, h = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="100"><rect width="100%" height="100%" fill="#fff"/>' + CC.dancersRow(api.input(), 40, '#111').replace(/<svg /g, function () { return '<svg '; }).split('<svg ').filter(Boolean).map(function (x, i) { return '<svg x="' + (15 + i * 40) + '" y="18" ' + x; }).join('') + '</svg>'; CC.ui.savePNG(h, 'dancing-men', W, 100, 2); };
  return { refresh: function () { box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:2px;justify-content:center">' + row() + '</div>' + hint('A figure holding a flag ends a word.'); }, ran: function (dir) { if (dir === 'enc') api.setOutput(api.def.enc(api.input()), 'The dancing men are drawn above.'); } };
};
OBJ.goldbug = function (host, api) {
  var box = CC.ui.mk(host, '');
  return { refresh: function () {
    var order = 'etaoinshrdlcumwfgypbvkjxqz'.split('');
    box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center">' + 'abcdefghijklmnopqrstuvwxyz'.split('').map(function (c) { var st = CC.GOLDBUG_STORY.indexOf(c) >= 0; return '<div style="text-align:center;min-width:30px;padding:3px 4px;border:1px solid ' + (st ? '#5f5418' : '#2c3638') + ';border-radius:6px"><div class="hint">' + c + '</div><div style="font:20px Consolas,monospace;color:' + (st ? '#ffd75e' : '#97a3a0') + '">' + esc(CC.GOLDBUG[c]) + '</div></div>'; }).join('') + '</div>' + hint('Bright: Legrand\'s key from the story. Grey: marks added by the studio for the letters Poe\'s message does not use.');
  } };
};

/* ======================= Typex ======================= */
OBJ.typex = function (host, api) {
  var box = CC.ui.mk(host, ''), tr = [], err = '';
  function build() { tr = []; err = ''; try { CC.typexRun(api.input(), api.keys(), tr); } catch (e) { err = e.message; } }
  function draw(i) {
    if (err) { box.innerHTML = hint('<span class="err">' + esc(err) + '</span>'); return; }
    var k = api.keys(), T; try { T = CC.typexParse(k); } catch (e) { return; }
    var st = i >= 0 ? tr[i] : null, pos = st ? st.pos : String(k.pos).toUpperCase(), W = 640, h = '<svg viewBox="0 0 ' + W + ' 210" width="' + W + '" style="max-width:100%">';
    var lab = ['slow', 'middle', 'fast', 'stator', 'stator'], xs = [70, 170, 270, 390, 490];
    h += '<rect x="10" y="40" width="40" height="110" rx="6" fill="#20262a"/><text x="30" y="100" text-anchor="middle" font-size="11" fill="#97a3a0" transform="rotate(-90 30 100)">reflector</text>';
    h += '<rect x="580" y="40" width="50" height="110" rx="6" fill="#20262a"/><text x="605" y="92" text-anchor="middle" font-size="11" fill="#97a3a0">keys</text><text x="605" y="108" text-anchor="middle" font-size="11" fill="#97a3a0">and</text><text x="605" y="124" text-anchor="middle" font-size="11" fill="#97a3a0">printer</text>';
    for (var r = 0; r < 5; r++) {
      var x = xs[r], moved = st && i > 0 && tr[i - 1].pos[r] !== st.pos[r];
      h += '<rect x="' + (x - 34) + '" y="40" width="68" height="110" rx="8" fill="' + (r > 2 ? '#1c2a24' : '#2a2616') + '" stroke="' + (moved ? '#ffd75e' : '#3a4446') + '" stroke-width="' + (moved ? 2.5 : 1) + '"/>';
      h += '<text x="' + x + '" y="30" text-anchor="middle" font-size="11" fill="#97a3a0">' + lab[r] + '</text><text x="' + x + '" y="72" text-anchor="middle" font-size="14" fill="#edf0ee">rotor ' + T.names[r] + (T.rev[r] === '1' ? ' \u21c4' : '') + '</text>';
      h += '<rect x="' + (x - 16) + '" y="84" width="32" height="32" rx="5" fill="#0b0f0f"/><text x="' + x + '" y="107" text-anchor="middle" font-family="Consolas" font-size="20" fill="#ffd75e">' + pos[r] + '</text>';
      if (st) h += '<text x="' + x + '" y="140" text-anchor="middle" font-family="Consolas" font-size="12" fill="#4fb38a">' + st.path[4 - r] + ' &rarr; ' + st.path[5 - r] + '</text>';
    }
    if (st) h += '<text x="320" y="190" text-anchor="middle" font-family="Consolas" font-size="15" fill="#edf0ee">' + st.inp + ' &rarr; ' + st.path.slice(1, 6).join(' ') + ' | reflector ' + st.path[6] + ' | ' + st.path.slice(7).join(' ') + ' &rarr; <tspan fill="#ffd75e" font-weight="bold">' + st.out + '</tspan></text>';
    box.innerHTML = h + '</svg>' + hint('Each key press first steps the fast rotor; a notch moves the middle rotor (and the middle rotor at a notch moves itself and the slow one). Then the current runs right to left through all five, off the reflector and back.');
  }
  var pl = CC.ui.player(host, { count: function () { return tr.length; }, show: function (i) { draw(i); if (i < 0) return ''; return 'letter ' + (i + 1) + ': ' + tr[i].inp + ' becomes ' + tr[i].out + ' (windows ' + tr[i].pos + ')'; } });
  return { refresh: function () { build(); pl.reset(); }, stop: pl.stop };
};

/* ======================= symbol alphabet ======================= */
function star(cx, cy, R, r, n, rot) { var p = []; for (var i = 0; i < 2 * n; i++) { var a = (rot || 0) + Math.PI * i / n, rr = i % 2 ? r : R; p.push((cx + rr * Math.sin(a)).toFixed(1) + ' ' + (cy - rr * Math.cos(a)).toFixed(1)); } return 'M' + p.join(' L') + ' Z'; }
function rays(cx, cy, r1, r2, n, rot) { var o = ''; for (var i = 0; i < n; i++) { var a = (rot || 0) + 2 * Math.PI * i / n; o += 'M' + (cx + r1 * Math.sin(a)).toFixed(1) + ' ' + (cy - r1 * Math.cos(a)).toFixed(1) + ' L' + (cx + r2 * Math.sin(a)).toFixed(1) + ' ' + (cy - r2 * Math.cos(a)).toFixed(1) + ' '; } return o; }
var C = function (x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (fill ? ' fill="currentColor" stroke="none"' : '') + '/>'; };
var P = function (d, fill) { return '<path d="' + d + '"' + (fill ? ' fill="currentColor" stroke="none"' : '') + '/>'; };
CC.SIGIL_ART = {
  anchor: C(20, 8, 3) + P('M20 11 V34 M12 16 H28 M8 25 Q10 35 20 35 Q30 35 32 25 M6 27 L8 24 L11 27 M34 27 L32 24 L29 27'),
  bird: P('M4 22 Q12 11 20 21 Q28 11 36 22') + P('M20 21 L20 24'),
  comet: C(27, 12, 5) + P('M23.5 15.5 L6 33 M22 12 L9 22 M27 17 L18 33'),
  drop: P('M20 5 C20 5 9 19 9 26 A11 11 0 0 0 31 26 C31 19 20 5 20 5 Z') + P('M15 26 A5 5 0 0 0 19 31'),
  eye: P('M3 20 Q20 5 37 20 Q20 35 3 20 Z') + C(20, 20, 5.5) + C(20, 20, 2, 1),
  flame: P('M20 4 C27 12 31 17 31 25 A11 11 0 0 1 9 25 C9 19 13 16 15 11 C17 16 18 18 20 20 C22 15 22 9 20 4 Z'),
  galaxy: P('M20 20 a2 2 0 0 1 4 0 a4 4 0 0 1 -8 0 a6 6 0 0 1 12 0 a8 8 0 0 1 -16 0 a10 10 0 0 1 20 0 a12 12 0 0 1 -24 0') + C(20, 20, 1.3, 1),
  heart: P('M20 34 C6 24 4 16 8 10 C12 5 18 7 20 12 C22 7 28 5 32 10 C36 16 34 24 20 34 Z'),
  ice: P(rays(20, 20, 0, 15, 6) + rays(20, 20, 0, 0, 1)) + P('M20 9 L16 6 M20 9 L24 6 M20 31 L16 34 M20 31 L24 34 M10.5 14.5 L6 14 M10.5 14.5 L9 10 M29.5 25.5 L34 26 M29.5 25.5 L31 30 M29.5 14.5 L34 14 M29.5 14.5 L31 10 M10.5 25.5 L6 26 M10.5 25.5 L9 30'),
  jewel: P('M7 15 L13 7 H27 L33 15 L20 34 Z M7 15 H33 M13 7 L16 15 L20 34 M27 7 L24 15 L20 34'),
  key: C(11, 20, 6) + C(11, 20, 2) + P('M17 20 H35 M29 20 V26 M33 20 V25'),
  leaf: P('M6 34 C6 16 18 6 34 6 C34 22 24 34 6 34 Z M6 34 L27 13 M15 25 L15 19 M20 20 L20 14 M15 25 L21 25 M20 20 L26 20'),
  mountain: P('M3 33 L15 11 L21 21 L27 14 L37 33 Z M10.5 19 L13 21 L15 18.5 L17.5 21 L18.5 19'),
  nova: P(star(20, 20, 17, 4, 8)),
  orbit: C(20, 20, 7) + '<ellipse cx="20" cy="20" rx="17" ry="5.5" transform="rotate(-22 20 20)"/>',
  pine: P('M20 4 L29 16 H24 L32 27 H8 L16 16 H11 Z M20 27 V36'),
  quartermoon: P('M24 5 A15 15 0 1 0 24 35 A11.5 11.5 0 1 1 24 5 Z'),
  rain: P('M10 22 A6 6 0 0 1 11 10 A8 8 0 0 1 27 9 A6.5 6.5 0 0 1 30 22 Z M13 27 L11 33 M20 27 L18 33 M27 27 L25 33'),
  sun: C(20, 20, 6.5) + P(rays(20, 20, 10, 16, 12)),
  tulip: P('M20 22 C12 22 10 14 11 7 L16 12 L20 5 L24 12 L29 7 C30 14 28 22 20 22 Z M20 22 V36 M20 31 C15 31 12 28 11 25 M20 31 C25 31 28 28 29 25'),
  arrow: P('M20 4 V35 M11 13 L20 4 L29 13 M14 36 L20 30 L26 36 M14 31 L20 25 L26 31'),
  valley: P('M3 11 L14 31 L20 23 L26 31 L37 11') + C(20, 10, 3.5),
  wave: P('M3 16 Q8.5 9 14 16 T25 16 T36 16 M3 25 Q8.5 18 14 25 T25 25 T36 25'),
  xstar: P('M9 9 L31 31 M31 9 L9 31') + P(star(20, 20, 6, 2, 4), 1) + C(9, 9, 2.2, 1) + C(31, 9, 2.2, 1) + C(9, 31, 2.2, 1) + C(31, 31, 2.2, 1),
  yinyang: C(20, 20, 15) + P('M20 5 A7.5 7.5 0 0 1 20 20 A7.5 7.5 0 0 0 20 35') + C(20, 12.5, 2, 1) + C(20, 27.5, 2),
  zigzag: P('M4 13 L11 27 L18 13 L25 27 L32 13 L36 21'),
  star4: P(star(20, 20, 16, 4, 4)),
  star5: P(star(20, 21, 16, 6.5, 5)),
  star6: P('M20 4 L33.9 28 H6.1 Z M20 36 L6.1 12 H33.9 Z'),
  fullmoon: C(20, 20, 13) + C(15, 16, 2.5) + C(24, 24, 3.5) + C(25, 13, 1.5),
  halfmoon: C(20, 20, 13) + P('M20 7 A13 13 0 0 1 20 33 Z', 1),
  ring: C(20, 20, 14) + C(20, 20, 8) + C(20, 20, 2, 1),
  triangle: P('M20 5 L35 32 H5 Z') + C(20, 23, 3),
  hourglass: P('M10 5 H30 M10 35 H30 M12 5 C12 15 20 17 20 20 C20 23 12 25 12 35 M28 5 C28 15 20 17 20 20 C20 23 28 25 28 35') + P('M16 32 L20 26 L24 32 Z', 1),
  infinity: P('M20 20 C14 10 4 12 4 20 C4 28 14 30 20 20 C26 10 36 12 36 20 C36 28 26 30 20 20 Z'),
  cross: P('M20 4 V36 M8 15 H32') + C(20, 15, 3.5),
  dots: C(20, 7, 2.5, 1) + C(20, 15.5, 2.5, 1) + C(20, 24.5, 2.5, 1) + C(20, 33, 2.5, 1),
  feather: P('M30 4 C14 8 9 20 10 33 C22 31 31 20 30 4 Z M6 36 L24 12 M15 24 L10 22 M19 19 L15 16 M18 26 L13 27'),
  shell: P('M20 34 L6 16 Q20 2 34 16 Z M20 34 L13 9 M20 34 L20 6 M20 34 L27 9 M20 34 L9 12 M20 34 L31 12'),
  crown: P('M6 30 L4 11 L13 19 L20 7 L27 19 L36 11 L34 30 Z M6 34 H34') + C(20, 23, 2),
  bell: P('M20 5 C12 5 11 13 11 20 C11 26 7 29 7 31 H33 C33 29 29 26 29 20 C29 13 28 5 20 5 Z') + C(20, 34, 2.5) + C(20, 4, 1.5, 1),
  lantern: P('M14 9 H26 L29 13 V29 L26 33 H14 L11 29 V13 Z M16 5 H24 M20 5 V9 M20 33 V36') + P('M20 16 C23 20 23 24 20 26 C17 24 17 20 20 16 Z', 1)
};
CC.sigilSVG = function (name, size, col, sw) { var a = CC.SIGIL_ART[name]; if (!a) return ''; return '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '" style="color:' + (col || GOLD) + '"><g fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + a + '</g></svg>'; };
CC.sigilCard = function (text, set, opt) {
  opt = opt || {}; var col = opt.dark ? '#2b2116' : GOLD, txt = opt.dark ? '#5a4a33' : '#97a3a0', bg = opt.dark ? '#f6efe2' : '#161b1c', words = String(text).split(' ').filter(Boolean), sz = 54, gap = 14, lines = [], line = [], maxw = 12;
  words.forEach(function (w) { if (line.length && line.join(' ').length + 1 + w.length > maxw) { lines.push(line.join(' ')); line = []; } line.push(w); }); if (line.length) lines.push(line.join(' '));
  var cols = Math.max.apply(null, lines.map(function (l) { return l.length; }).concat([1])), W = cols * (sz + gap) + 60, rowH = sz + (opt.labels ? 32 : 14), H = lines.length * rowH + 60, s = '';
  lines.forEach(function (l, r) {
    var x0 = (W - l.length * (sz + gap) + gap) / 2, y = 30 + r * rowH;
    l.split('').forEach(function (c, i) { var x = x0 + i * (sz + gap); if (c === ' ') return; var n = set[AZ.indexOf(c)];
      s += '<g transform="translate(' + x + ' ' + y + ') scale(' + (sz / 40) + ')" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" color="' + col + '">' + CC.SIGIL_ART[n] + '</g>';
      if (opt.labels) s += '<text x="' + (x + sz / 2) + '" y="' + (y + sz + 22) + '" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="' + txt + '">' + c + '</text>'; });
  });
  var frame = '<rect x="8" y="8" width="' + (W - 16) + '" height="' + (H - 16) + '" rx="10" fill="none" stroke="' + col + '" stroke-opacity=".45"/>';
  return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><rect width="100%" height="100%" rx="14" fill="' + bg + '"/>' + frame + s + '</svg>', w: W, h: H };
};
OBJ.sigils = function (host, api) {
  var card = CC.ui.mk(host, ''), keyv = CC.ui.mk(host, ''), designer = CC.ui.mk(host, ''), pick = 0;
  var ctl = CC.ui.mk(host, '<div class="ctl noprint"><label class="hint"><input type="checkbox" id="siglab"> letters beneath</label><button class="b" data-s="png">Save the card (PNG)</button><button class="b" data-s="svg">Save the card (SVG)</button><button class="b" data-s="key">Save the alphabet (PNG)</button></div>');
  function setOf() { try { return CC.sigilSet(api.keys()); } catch (e) { return null; } }
  function text() { return String(api.input()).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim(); }
  function mine() { var a = String(api.keys().mine || '').toLowerCase().split(/[\s,]+/).filter(Boolean); while (a.length < 26) a.push(CC.SIGIL_SKY[a.length]); return a.slice(0, 26); }
  function draw() {
    var k = api.keys(), set = setOf(), lab = ctl.querySelector('#siglab').checked;
    if (!set) { try { CC.sigilSet(k); } catch (e) { card.innerHTML = hint('<span class="err">' + esc(e.message) + '</span>'); } }
    else { var t = text(); card.innerHTML = t ? '<div style="display:flex;justify-content:center;overflow:auto">' + CC.sigilCard(t, set, { labels: lab }).svg.replace('<svg ', '<svg style="max-width:100%;height:auto" ') + '</div>' : hint('Type a name or a short message.');
      keyv.innerHTML = '<details><summary class="hint" style="cursor:pointer">Show the whole alphabet</summary><div style="display:flex;flex-wrap:wrap;gap:6px 10px;justify-content:center;margin-top:6px">' + AZ.split('').map(function (c, i) { return '<div style="text-align:center;width:44px">' + CC.sigilSVG(set[i], 36) + '<div class="hint">' + c + '</div></div>'; }).join('') + '</div></details>'; }
    if (k.set !== 'mine') { designer.innerHTML = hint('Choose "My own" under Symbols to design your own alphabet.'); return; }
    var m = mine(), used = {}; m.forEach(function (n, i) { (used[n] = used[n] || []).push(AZ[i]); });
    designer.innerHTML = '<h3 style="text-align:center">Designer: click a letter, then click its symbol</h3><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center">' +
      AZ.split('').map(function (c, i) { var clash = used[m[i]].length > 1; return '<button class="b" data-l="' + i + '" title="' + c + ': ' + m[i] + '" style="padding:3px 4px;width:44px;' + (i === pick ? 'border-color:#ffd75e;background:#2b2a14' : '') + (clash ? ';outline:2px solid #e0605a' : '') + '"><div style="font-weight:700">' + c + '</div>' + CC.sigilSVG(m[i], 30) + '</button>'; }).join('') +
      '</div><div class="hint" style="text-align:center;margin:8px 0 4px">Symbols for <b style="color:#ffd75e">' + AZ[pick] + '</b> (a red outline means two letters share a symbol)</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center">' +
      CC.SIGIL_ALL.map(function (n) { var u = used[n]; return '<button class="b" data-n="' + n + '" title="' + n + (u ? ' (used by ' + u.join(', ') + ')' : '') + '" style="padding:3px;' + (m[pick] === n ? 'border-color:#ffd75e' : u ? 'opacity:.55' : '') + '">' + CC.sigilSVG(n, 30, u && m[pick] !== n ? '#97a3a0' : GOLD) + '</button>'; }).join('') +
      '</div><div class="ctl"><button class="b" data-r="sky">Start from sky and nature</button><button class="b" data-r="shuffle">Shuffle</button></div>';
  }
  designer.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; var m = mine();
    if (b.dataset.l !== undefined) { pick = +b.dataset.l; draw(); return; }
    if (b.dataset.n) { m[pick] = b.dataset.n; pick = (pick + 1) % 26; api.set('mine', m.join(' ')); return; }
    if (b.dataset.r === 'sky') { api.set('mine', CC.SIGIL_SKY.join(' ')); return; }
    if (b.dataset.r === 'shuffle') { var a = CC.SIGIL_ALL.slice(); for (var i = a.length - 1; i > 0; i--) { var j = CC.rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } api.set('mine', a.slice(0, 26).join(' ')); }
  };
  ctl.onclick = function (e) {
    var w = e.target.dataset.s; if (!w) { if (e.target.id === 'siglab') draw(); return; } var set = setOf(); if (!set) return;
    if (w === 'key') { var S = CC.sigilCard('ABCDEFGHI JKLMNOPQR STUVWXYZ', set, { labels: true, dark: true }); CC.ui.savePNG(S.svg, 'symbol-alphabet', S.w, S.h, 2); return; }
    var c = CC.sigilCard(text() || 'A', set, { labels: ctl.querySelector('#siglab').checked, dark: true });
    if (w === 'png') CC.ui.savePNG(c.svg, 'symbol-card', c.w, c.h, 3); else CC.ui.saveSVG(c.svg, 'symbol-card');
  };
  return { refresh: draw, ran: function (dir) { if (dir === 'enc') api.setOutput(text(), 'The symbols are drawn above as a card. Use "Save the card" to keep it.'); } };
};

/* ======================= version 1.5: key material for the ACA ciphers ======================= */
OBJ.acakey = function (host, api) {
  var box = CC.ui.mk(host, '');
  return { refresh: function () { var d = api.def, h = ''; try { h = d.show ? d.show(api.keys(), api.input()) : ''; } catch (e) { h = '<span class="err">' + esc(e.message) + '</span>'; } box.innerHTML = h ? '<div style="overflow:auto">' + h + '</div>' + hint('The key material for this cipher, from the key boxes below.') : hint('This cipher has no table to show: its key is the setting below.'); } };
};

/* ======================= version 1.5: the King James Bible ciphers ======================= */
OBJ.kjv = function (host, api) {
  var box = CC.ui.mk(host, ''), id = api.def.id;
  function verse(vi, wi, mark) { var x = CC.kjvIdx.V[vi], n = -1; var t = x.t.split(/(\s+)/).map(function (w) { if (/^\s+$/.test(w)) return w; if (w.replace(/[^A-Za-z]/g, '')) n++; if (n === wi && wi >= 0) { var m = w.match(/^([^A-Za-z]*)([A-Za-z])(.*)$/); return mark === '@' && m ? esc(m[1]) + '<b style="color:#ffd75e;font-size:16px">' + esc(m[2]) + '</b>' + esc(m[3]) : '<b style="color:#ffd75e">' + esc(w) + '</b>'; } return esc(w); }).join('');
    return '<div style="margin:3px 0"><span style="color:#e8c766;font:13px Consolas,monospace;display:inline-block;min-width:96px">' + esc(CC.kjvRef(vi)) + '</span> ' + t + '</div>'; }
  function draw(text) {
    if (!CC.KJV) { box.innerHTML = hint('Loading the King James text...'); CC.ready && CC.ready.then(function () { draw(text); }); return; }
    try { CC.kjvReady(); } catch (e) { box.innerHTML = hint(esc(e.message)); return; }
    var h = '';
    try {
      if (id === 'kjvkey') { var vi = CC.kjvFind(api.keys().passage), I = CC.kjvIdx; h = '<div class="hint">The key runs on from here:</div>'; for (var i = 0; i < 3 && vi + i < I.V.length; i++) h += verse(vi + i, -1); }
      else if (id === 'kjvplan') { var lines = String(text || '').split('\n').slice(0, 12); lines.forEach(function (ln) { var m = ln.match(/([1-3]?\s?[A-Za-z]+(?:\s+of\s+Solomon)?)\s+(\d+):(\d+)\s*$/); if (m) h += verse(CC.kjvFind(m[1] + ' ' + m[2] + ':' + m[3]), 0, '@'); }); if (!h) h = hint('Press Hide: each day\'s verse will be shown here, its first letter carrying the message.'); }
      else { var T = CC.kjvParse(text || '').filter(function (t) { return t.vi !== undefined; }).slice(0, 12); T.forEach(function (t) { h += verse(t.vi, t.wi, t.mark); }); if (!T.length) h = hint('Press Encipher: the verses behind the first references will be shown here, with the word or letter used.'); }
    } catch (e) { h = hint('<span class="err">' + esc(e.message) + '</span>'); }
    box.innerHTML = '<div style="max-height:320px;overflow:auto;font:14px/1.5 Georgia,serif;color:#cdd5d2">' + h + '</div>';
  }
  return { refresh: function () { draw(/[#@]\s*\d|\d+:\d+/.test(api.input()) ? api.input() : api.output()); }, ran: function (dir, r) { draw(dir === 'enc' ? r : api.input()); } };
};

})();
