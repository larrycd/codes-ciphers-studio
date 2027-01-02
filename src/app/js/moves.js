/* Codes & Ciphers Studio - version 1.7: movement for the ciphers that had none - by Larry Dalton
   Every cipher listed in CC.MOVES gets a step player. The steps are worked out by running the studio's own cipher,
   so what moves on screen is exactly what the cipher does: letter by letter, block by block, or letter to new place. */
(function () {
'use strict';
var CC = window.CC, OBJ = CC.OBJ, AZ = CC.AZ;
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
var M = CC.MOVES = {};
CC.MOVING.steps = 1;
var LIMIT = 160;   /* characters animated: longer messages are cut to keep the player quick */
var GOLD = '#ffd75e', GRN = '#4fb38a', DIM = '#6f7c79';

/* ---------- small drawing helpers ---------- */
var H = CC.mv = {};
H.esc = esc;
H.cell = function (c, cls, title) { return '<span class="mvc' + (cls ? ' ' + cls : '') + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + (c === ' ' ? '&nbsp;' : c === '\n' ? '&#8629;' : esc(c)) + '</span>'; };
/* a text strip: chars coloured by state: done / now / later */
H.strip = function (label, chars, from, to, doneTo, mark) {
  var h = '<div class="mvrow"><span class="mvl">' + esc(label) + '</span><span class="mvs">';
  chars.forEach(function (c, i) { h += H.cell(c, i >= from && i < to ? (mark || 'now') : i < doneTo ? 'done' : 'later'); });
  return h + '</span></div>';
};
H.box = function (inner, title) { return '<div class="mvbox">' + (title ? '<div class="mvt">' + esc(title) + '</div>' : '') + inner + '</div>'; };
H.kv = function (rows) { return '<table class="mvkv">' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
H.hex = function (a) { return Array.from(a).map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(' '); };
H.bits = function (v, n) { var s = (v >>> 0).toString(2); while (s.length < n) s = '0' + s; return s; };
H.short = function (s, n) { s = String(s); n = n || 40; return s.length > n ? s.slice(0, n / 2) + '&hellip;' + s.slice(-n / 2) : s; };
/* light table cells whose text is one of the given values (gold) or another (green) */
H.lightCells = function (root, gold, green) {
  var g = (gold || []).map(function (x) { return String(x).toUpperCase(); }), r = (green || []).map(function (x) { return String(x).toUpperCase(); });
  root.querySelectorAll('td').forEach(function (td) {
    var t = td.textContent.trim().toUpperCase(), first = t.split(/\s+/)[0];
    var isG = t && (g.indexOf(t) >= 0 || g.indexOf(first) >= 0), isR = t && (r.indexOf(t) >= 0 || r.indexOf(first) >= 0);
    td.classList.toggle('mvg', isG); td.classList.toggle('mvr', !isG && isR);
  });
};
H.lamp = function (pressed, lit) {
  var rows = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'], h = '';
  [['lamps', lit, 'mvr'], ['keys', pressed, 'mvg']].forEach(function (b) {
    h += '<div class="mvlamp"><div class="mvt">' + b[0] + '</div>' + rows.map(function (r) { return '<div>' + r.split('').map(function (c) { return '<span class="' + ((b[1] || '').indexOf(c) >= 0 ? b[2] : '') + '">' + c + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
  });
  return '<div class="mvlamps">' + h + '</div>';
};
function seeded(fn) { var o = CC.rand, a = 20250101; CC.rand = function (n) { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); }; try { return fn(); } finally { CC.rand = o; } }
H.seeded = seeded;

/* ---------- 1. letter-by-letter trace: run the cipher on longer and longer beginnings of the message ----------
   A step is kept wherever the beginning's result is the start of the whole result: that is where the cipher has
   finished with those letters. So a Playfair step is a pair, a Bifid step a period, a rotor machine a single key. */
function norm(s) { return String(s).replace(/\s+$/, ''); }
H.trace = function (d, dir, input, keys, words) {
  var fn = d[dir], chars = Array.from(String(input)).slice(0, LIMIT), full, steps = [], last = 0, lastOut = '';
  full = seeded(function () { return fn.call(d, chars.join(''), keys); });
  if (full && full.then) throw new Error('async');
  full = String(full);
  var t0 = Date.now();
  for (var i = 1; i <= chars.length; i++) {
    if (words && i < chars.length && /\S/.test(chars[i])) continue;
    if (Date.now() - t0 > 6000) break;
    var o; try { o = norm(seeded(function () { return fn.call(d, chars.slice(0, i).join(''), keys); })); } catch (e) { continue; }
    if (o.length >= lastOut.length && full.indexOf(o) === 0 && (o !== lastOut || i === chars.length)) { steps.push({ a: last, b: i, oa: lastOut.length, ob: o.length }); last = i; lastOut = o; }
  }
  if (last < chars.length || lastOut.length < full.length) steps.push({ a: last, b: chars.length, oa: lastOut.length, ob: full.length });
  steps = steps.filter(function (s) { return s.b > s.a || s.ob > s.oa; });
  return { chars: chars, out: Array.from(full), full: full, steps: steps, cut: Array.from(String(input)).length > LIMIT };
};
function traceFrames(api, cfg) {
  var d = api.def, dir = cfg.dir || api.dir(), keys = api.keys(), T = H.trace(d, dir, api.input(), keys, cfg.words), frames = [];
  var outU = T.full, tbl = ''; if (!d.baseObject) try { tbl = d.show ? d.show(keys, api.input()) : ''; } catch (e) { tbl = ''; }
  T.steps.forEach(function (s, n) {
    var inTxt = T.chars.slice(s.a, s.b).join(''), outTxt = T.out.slice(s.oa, s.ob).join(''), oc = Array.from(outU);
    var h = H.strip(dir === 'enc' ? 'message' : 'cipher', T.chars, s.a, s.b, s.a) + '<div class="mvarrow">&darr;</div>' + H.strip(dir === 'enc' ? 'result' : 'message', oc, s.oa, s.ob, s.oa, 'new');
    if (cfg.lamp) h += H.lamp(inTxt.toUpperCase(), outTxt.toUpperCase());
    if (cfg.extra) h += cfg.extra(inTxt, outTxt, n, keys, T, s) || '';
    if (tbl && !cfg.noTable) h += '<div class="mvtbl">' + tbl + '</div>';
    frames.push({ html: h, gold: letters(inTxt), green: letters(outTxt), after: cfg.after ? (function (a, b) { return function (st) { cfg.after(a, b, st); }; })(inTxt, outTxt) : null, note: esc(inTxt.replace(/\n/g, ' ').trim() || '(space)') + ' &rarr; ' + esc(outTxt.replace(/\n/g, ' ').trim() || '(nothing yet)') + (cfg.say ? ' ' + cfg.say(inTxt, outTxt, n, keys) : '') });
  });
  if (T.cut) frames.forEach(function (f) { f.html = '<div class="hint">Animating the first ' + LIMIT + ' characters.</div>' + f.html; });
  return frames;
}
function letters(s) { var o = []; Array.from(String(s)).forEach(function (c) { if (/\S/.test(c) && o.indexOf(c) < 0) o.push(c); }); return o; }

/* ---------- 2. transposition: find where each letter goes by enciphering marked test messages ---------- */
H.perm = function (d, keys, input) {
  var L = Array.from(CC.letters(input)).slice(0, 300), n = L.length, run = function (f) { return CC.letters(String(d.enc(Array.from({ length: n }, function (_, i) { return AZ[f(i)]; }).join(''), keys))); };
  var t1 = run(function (i) { return i % 26; }), t2 = run(function (i) { return Math.floor(i / 26) % 26; }), t3 = run(function (i) { return (i + 5) % 26; });
  var real = CC.letters(String(d.enc(L.join(''), keys))), src = [];
  for (var j = 0; j < t1.length; j++) { if (t1[j] === t3[j] && t1[j] === 'X') { src.push(-1); continue; } src.push(AZ.indexOf(t1[j]) + 26 * AZ.indexOf(t2[j])); }
  var ok = src.every(function (p, j) { return p < 0 ? real[j] === 'X' : L[p] === real[j]; });
  return { L: L, out: Array.from(real), src: src, ok: ok };
};
function permFrames(api, cfg) {
  var d = api.def, keys = api.keys(), P = H.perm(d, keys, api.input()), frames = [], tbl = '';
  if (!P.ok) return traceFrames(api, cfg);
  if (!d.baseObject) try { tbl = d.show ? d.show(keys, api.input()) : ''; } catch (e) { }
  var per = cfg.per || 1;
  for (var j = 0; j < P.out.length; j += per) {
    var js = []; for (var q = j; q < Math.min(P.out.length, j + per); q++) js.push(q);
    var srcs = js.map(function (q) { return P.src[q]; });
    var inH = '<div class="mvrow"><span class="mvl">message</span><span class="mvs">' + P.L.map(function (c, i) { var used = P.src.slice(0, j).indexOf(i) >= 0; return H.cell(c, srcs.indexOf(i) >= 0 ? 'now' : used ? 'gone' : 'later', 'letter ' + (i + 1)); }).join('') + '</span></div>';
    var outH = '<div class="mvrow"><span class="mvl">result</span><span class="mvs">' + P.out.map(function (c, i) { return i < j ? H.cell(c, 'done') : js.indexOf(i) >= 0 ? H.cell(c, 'new') : H.cell('\u00b7', 'later'); }).join('') + '</span></div>';
    frames.push({ html: inH + '<div class="mvarrow">&darr;</div>' + outH + (cfg.extra ? cfg.extra(P, j, keys) : '') + (tbl ? '<div class="mvtbl">' + tbl + '</div>' : ''),
      note: js.map(function (q) { return P.src[q] < 0 ? 'place ' + (q + 1) + ': padding X' : 'letter ' + (P.src[q] + 1) + ' (' + P.L[P.src[q]] + ') goes to place ' + (q + 1); }).join('; ') });
  }
  return frames;
}

/* ---------- the working object: the cipher's own picture (if it had one) plus the step player ---------- */
OBJ.steps = function (host, api) {
  var d = api.def, cfg = M[d.id] || {}, base = null, baseHost = null;
  if (d.baseObject && OBJ[d.baseObject]) { baseHost = CC.ui.mk(host, ''); try { base = OBJ[d.baseObject](baseHost, api) || {}; } catch (e) { base = {}; } }
  var stage = CC.ui.mk(host, ''); stage.className = 'mvstage';
  var frames = null, busy = false, err = '', liveStop = null;
  if (cfg.live) { liveStop = cfg.live(stage, api); return { refresh: function () { if (base && base.refresh) base.refresh(); }, ran: function (a, b) { if (base && base.ran) base.ran(a, b); }, stop: function () { if (base && base.stop) base.stop(); if (liveStop) liveStop(); } }; }
  function intro() { stage.innerHTML = '<div class="hint" style="text-align:center">' + (err ? '<span class="err">' + esc(err) + '</span>' : esc(cfg.intro || 'Press Play to watch the cipher work through your message, one step at a time.')) + '</div>'; }
  var want = '', armed = false, gen = 0;
  function build() {
    if (frames || busy || !armed) return; err = ''; busy = true; var my = ++gen;
    stage.innerHTML = '<div class="hint" style="text-align:center">Working it out&hellip;</div>';
    Promise.resolve(CC.ready).then(function () { return (cfg.frames || (cfg.perm ? permFrames : traceFrames))(api, cfg); })
      .then(function (f) { if (my !== gen) return; frames = f || []; busy = false; if (!frames.length) { err = err || 'Nothing to show: type a message first.'; intro(); pl.line.innerHTML = ''; return; } pl.go(0); var pb = pl.bar.querySelector('[data-a=play]'); if (want === 'play' && !/Pause/.test(pb.textContent)) pb.click(); },
            function (e) { if (my !== gen) return; busy = false; frames = []; err = e.message; intro(); pl.line.innerHTML = ''; });
  }
  var pl = CC.ui.player(host, {
    busy: function () { return busy; },
    count: function () { build(); return frames ? frames.length : 0; },
    show: function (i) {
      if (i < 0 || !frames || !frames[i]) { intro(); if (baseHost) H.lightCells(baseHost, [], []); return ''; }
      var f = frames[i]; stage.innerHTML = f.html;
      if (f.gold || f.green) H.lightCells(stage.querySelector('.mvtbl') || baseHost || stage, f.gold, f.green);
      if (f.after) f.after(stage);
      return f.note || '';
    }
  });
  host.insertBefore(pl.bar, stage); host.insertBefore(pl.line, stage);
  pl.bar.addEventListener('click', function (e) { var a = e.target.dataset && e.target.dataset.a; if (a) { want = a; if (a !== 'reset') armed = true; } }, true);
  intro();
  return {
    refresh: function () { if (base && base.refresh) base.refresh(); frames = null; busy = false; armed = false; gen++; err = ''; pl.reset(); },
    ran: function (dir, r) { if (base && base.ran) base.ran(dir, r); frames = null; busy = false; armed = false; gen++; err = ''; pl.reset(); },
    stop: function () { pl.stop(); if (base && base.stop) base.stop(); }
  };
};

/* switch a cipher over to the step player, keeping its own picture */
CC.moves = function (id, cfg) {
  var d = CC.byId[id]; if (!d) return;
  M[id] = cfg || {};
  if (d.object !== 'steps') { d.baseObject = d.object; d.object = 'steps'; }
};
})();
/* self-test: every stepped cipher makes steps on its own example (and letter-by-letter ones end on the cipher's result) */
(function () {
var CC = window.CC;
CC.moveCheck = async function () {
  var bad = [], n = 0;
  for (var id in CC.MOVES) { var d = CC.byId[id], cfg = CC.MOVES[id], k = {}; if (cfg.live) { n++; continue; }
    d.keys.forEach(function (x) { k[x.id] = x.def; });
    if (id === 'rsa') { var kp = CC.rsaGenerate(256); k.n = kp.n.toString(); k.d = kp.d.toString(); }
    if (id === 'otp') k.key = CC.randLetters(40);
    var api = { def: d, keys: function () { return k; }, input: function () { return d.sample || ''; }, output: function () { return ''; }, dir: function () { return 'enc'; } };
    try { var f = await (cfg.frames || (cfg.perm ? null : null) || function () { return null; })(api, cfg);
      if (!cfg.frames) { if (cfg.perm) { var P = CC.mv.perm(d, k, api.input()); if (!P.ok || !P.out.length) throw new Error('permutation'); f = P.out; } else { var T = CC.mv.trace(d, 'enc', api.input(), k, cfg.words); if (!T.steps.length || T.steps[T.steps.length - 1].ob !== T.out.length) throw new Error('steps do not end on the result'); f = T.steps; } }
      if (!f || !f.length) throw new Error('no steps'); n++;
    } catch (e) { bad.push(id + ' (' + e.message + ')'); } }
  return { n: n, bad: bad };
};
})();
