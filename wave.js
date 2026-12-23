// THE VAMP NETWORK waveform voting.
// A song is cut into 24 sections. Tap the top half of a section for LIGHT, the bottom half for VAMP.
// Spam it, hold it, or drag across. This is a vibe meter, not how competition winners are picked.
(function () {
  "use strict";
  var N = 24, G = 4, HOLD = 95; // sections, bars per section, ms between votes while holding
  var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {}, PK = "vamp-peaks-"; // votes by song: { L:[24], V:[24], pl:[24], pv:[24] }
  function zeros() { var a = []; for (var i = 0; i < N; i++) a.push(0); return a; }
  function votes(id) { return store[id] || (store[id] = { L: zeros(), V: zeros(), pl: zeros(), pv: zeros(), dirty: false }); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  // ---------- shape of the song ----------
  function fromString(s) { return /^[0-9a-z]{96}$/.test(s || "") ? s.split("").map(function (c) { return parseInt(c, 36) / 35; }) : null; }
  function toPeaks(buf) { // loudest-average per slice, squashed to one character each
    var d = buf.getChannelData(0), n = N * G, step = Math.floor(d.length / n), out = [], max = .0001;
    for (var i = 0; i < n; i++) { var s = 0, c = 0; for (var j = i * step; j < (i + 1) * step; j += 24) { s += d[j] * d[j]; c++; } var v = Math.sqrt(s / Math.max(1, c)); out.push(v); if (v > max) max = v; }
    var lo = Math.min.apply(null, out.slice().sort(function (a, b) { return a - b; }).slice(5)); // loud masters look flat, so stretch quiet to loud
    return out.map(function (v) { var q = Math.max(0, (v - lo) / Math.max(.0001, max - lo)); return Math.round((.16 + .84 * Math.pow(q, .85)) * 35).toString(36); }).join("");
  }
  function decode(ab) {
    var A = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!A) return Promise.reject(new Error("no audio"));
    var ctx = new A(1, 2, 22050);
    return new Promise(function (ok, no) { var p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }).then(toPeaks);
  }
  function placeholder(seed) { // stands in until the real shape is known
    var x = 7, out = [], i; for (i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0;
    for (i = 0; i < N * G; i++) { x = (x * 1664525 + 1013904223) >>> 0; out.push(.28 + .3 * Math.abs(Math.sin(i * .13 + x % 7)) + .42 * (x / 4294967296)); }
    return out.map(function (v) { return Math.min(1, v); });
  }
  function peaksFor(id, extra) { var s = extra && extra.peaks; if (!s) try { s = localStorage.getItem(PK + id); } catch (e) {} return fromString(s); }

  // ---------- one waveform ----------
  var live = [], raf = 0, last = 0;
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function loop(t) {
    raf = 0; var dt = Math.min(50, t - last) / 1000, more = false; last = t;
    live = live.filter(function (w) { return w.cv.isConnected || !w.seen; });
    live.forEach(function (w) { if (w.on && w.step(dt)) more = true; });
    if (more) raf = requestAnimationFrame(loop);
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a == null ? 1 : a) + ")"; }
  var W3 = [255, 255, 255];

  // o: { id, title, extra, now():{on,t,d}, play(frac) }
  function make(o) {
    var v = votes(o.id), real = peaksFor(o.id, o.extra), pk = real || placeholder(o.id + o.title);
    var cv = document.createElement("canvas"), box = document.createElement("div"), pad = document.createElement("div"), bar = document.createElement("div");
    var say = document.createElement("span"), tug = document.createElement("i"), nl = document.createElement("b"), nv = document.createElement("b"), here = document.createElement("button"), sr = document.createElement("span");
    box.className = "wv"; pad.className = "wv-pad"; bar.className = "wv-bar"; tug.className = "wv-tug"; nl.className = "wv-l"; nv.className = "wv-v"; say.className = "wv-say"; sr.className = "sr";
    here.type = "button"; here.className = "wv-here"; here.textContent = "▶ from here";
    sr.setAttribute("aria-live", "polite"); cv.setAttribute("aria-hidden", "true");
    pad.tabIndex = 0; pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Vote on " + o.title + " by section. Left and right arrows pick a section, up votes LIGHT, down votes VAMP.");
    pad.appendChild(cv); box.appendChild(pad); box.appendChild(tug); bar.appendChild(nl); bar.appendChild(say); bar.appendChild(here); bar.appendChild(nv); box.appendChild(bar); box.appendChild(sr);

    var c = cv.getContext("2d"), w = 0, H = 0, hov = zeros(), heat = zeros(), hl = zeros(), hv = zeros(), sparks = [];
    var sec = -1, side = 0, pick = 0, down = false, timer = 0, combo = 0, comboT = 0, me = { cv: cv, on: true, seen: false };
    function size() {
      var r = pad.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
      w = r.width; H = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); me.seen = true; draw();
    }
    function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
    function text() {
      var L = sum(v.L), V = sum(v.V), t = L + V;
      nl.textContent = "LIGHT " + L.toLocaleString(); nv.textContent = V.toLocaleString() + " VAMP";
      tug.style.setProperty("--p", (t ? L / t * 100 : 50) + "%");
      var i = sec >= 0 ? sec : document.activeElement === pad ? pick : -1, n = o.now(), len = n.d || Number(o.len) || 0;
      if (i < 0) say.textContent = t ? "" : "tap top or bottom to vote";
      else say.textContent = (len ? clock(i * len / N) + " " : "part " + (i + 1) + " ") + "· " + v.L[i] + " / " + v.V[i] + (combo > 2 ? "  x" + combo : "");
    }
    function vote(i, up) {
      if (i < 0) return;
      (up ? v.L : v.V)[i]++; (up ? v.pl : v.pv)[i]++; v.dirty = true; later();
      (up ? hl : hv)[i] = 1; heat[i] = 1;
      var now = performance.now(); combo = now - comboT < 700 ? combo + 1 : 1; comboT = now;
      if (!REDUCE) for (var k = 0; k < 5 + Math.min(6, combo / 5); k++) sparks.push({ x: (i + .15 + Math.random() * .7) * w / N, y: H / 2, vx: (Math.random() - .5) * 90, vy: (up ? -1 : 1) * (90 + Math.random() * 170), a: 1, up: up, s: 2 + Math.random() * 3 });
      if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
      if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {}
      text(); kick();
    }
    function draw() {
      if (!w) return;
      var th = window.VAMPT.get(), A = window.VAMPT.rgb(th.light), B = window.VAMPT.rgb(th.vamp), bg = window.VAMPT.rgb(th.bg), mid = H / 2, sw = w / N, now = o.now();
      var mx = Math.max(1, Math.max.apply(null, v.L), Math.max.apply(null, v.V));
      c.clearRect(0, 0, w, H);
      var order = hov.map(function (_, i) { return i; }).sort(function (a, b) { return hov[a] - hov[b]; });
      order.forEach(function (i) {
        var h1 = hov[i], g = heat[i], wide = sw * (1 + .7 * h1), x0 = (i + .5) * sw - wide / 2;
        if (x0 < 0) x0 = 0; if (x0 + wide > w) x0 = w - wide;
        var played = now.d ? now.t / now.d * N : -1;
        // the section's own rectangle
        c.fillStyle = css(bg); if (h1 > .02) c.fillRect(x0, 0, wide, H);
        c.fillStyle = css(A, .05 + .1 * g + (side > 0 ? .16 * h1 : 0)); c.fillRect(x0 + 1, 0, wide - 2, mid - 1);
        c.fillStyle = css(B, .08 + .14 * g + (side < 0 ? .22 * h1 : 0)); c.fillRect(x0 + 1, mid + 1, wide - 2, mid - 1);
        var bw = (wide - 3) / G;
        for (var k = 0; k < G; k++) {
          var p = pk[i * G + k], ups = Math.sqrt(v.L[i] / mx), dns = Math.sqrt(v.V[i] / mx);
          var hu = (mid - 5) * Math.min(1, p * (.42 + .4 * ups + .16 * h1) + .14 * hl[i]), hd = (mid - 5) * Math.min(1, p * (.42 + .4 * dns + .16 * h1) + .14 * hv[i]);
          var done = played >= i + k / G, dim = done ? .15 : .42;
          // rest colour, then a brighter glow while it cools, then white under the mouse
          var cu = lerp(lerp(lerp(A, bg, Math.max(0, dim - .4 * ups)), lerp(A, W3, .35), g), W3, h1), cd = lerp(lerp(lerp(B, bg, Math.max(0, dim - .4 * dns)), lerp(B, W3, .3), g), W3, h1);
          var x = x0 + 1.5 + k * bw;
          if (g > .03) { c.fillStyle = css(lerp(A, W3, .2), .2 * g); c.fillRect(x - 2, mid - 1 - hu - 4, bw + 3, hu + 4); c.fillStyle = css(lerp(B, W3, .15), .24 * g); c.fillRect(x - 2, mid + 1, bw + 3, hd + 4); }
          c.fillStyle = css(cu); c.fillRect(x, mid - 1 - hu, Math.max(1, bw - 1.2), hu);
          c.fillStyle = css(cd); c.fillRect(x, mid + 1, Math.max(1, bw - 1.2), hd);
        }
      });
      if (now.d && now.t) { c.fillStyle = "#fff"; c.fillRect(now.t / now.d * w - 1, 0, 2, H); }
      sparks.forEach(function (s) { c.fillStyle = css(lerp(s.up ? A : B, W3, .35 * s.a), s.a); c.fillRect(s.x, s.y, s.s, s.s); });
      if (sec >= 0) {
        c.font = '700 11px "JB", monospace'; c.textBaseline = "top"; var tw = c.measureText("LIGHT").width, tx = Math.min(w - tw - 6, Math.max(6, (sec + .5) * sw - tw / 2));
        var word = side > 0 ? "LIGHT" : "VAMP", ty = side > 0 ? 5 : H - 17;
        c.fillStyle = css(bg, .85); c.fillRect(tx - 5, ty - 4, tw + 10, 19); c.fillStyle = side > 0 ? css(lerp(A, W3, .3)) : css(lerp(B, W3, .45)); c.fillText(word, tx, ty);
      }
    }
    me.step = function (dt) {
      var busy = false, near = function (i) { return sec < 0 ? 0 : i === sec ? 1 : Math.abs(i - sec) === 1 ? .28 : 0; };
      for (var i = 0; i < N; i++) {
        var to = near(i), d = to - hov[i];
        hov[i] = REDUCE ? to : hov[i] + d * (1 - Math.exp(-dt * (d > 0 ? 22 : 5)));   // in fast, out soft
        if (to) heat[i] = Math.max(heat[i], to); else heat[i] *= REDUCE ? 0 : Math.exp(-dt * 1.1); // colour lingers after the white
        hl[i] *= Math.exp(-dt * 7); hv[i] *= Math.exp(-dt * 7);
        if (Math.abs(d) > .004 || (!to && heat[i] > .01) || hl[i] > .01 || hv[i] > .01) busy = true;
      }
      sparks = sparks.filter(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= .97; s.a -= dt * 1.7; return s.a > 0; });
      if (combo && performance.now() - comboT > 900) { combo = 0; text(); }
      draw();
      return busy || sparks.length > 0 || combo > 0 || (o.now().on);
    };
    function at(e) { var r = pad.getBoundingClientRect(); return { i: Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / r.width * N))), up: e.clientY - r.top < r.height / 2 }; }
    function aim(p) { if (p.i !== sec || (p.up ? 1 : -1) !== side) { sec = pick = p.i; side = p.up ? 1 : -1; text(); kick(); return true; } }
    function release() { down = false; clearInterval(timer); timer = 0; }
    pad.addEventListener("pointermove", function (e) { var p = at(e), moved = aim(p); if (down && moved) vote(p.i, p.up); });
    pad.addEventListener("pointerdown", function (e) {
      if (e.button) return; var p = at(e); aim(p); down = true; vote(p.i, p.up);
      try { pad.setPointerCapture(e.pointerId); } catch (x) {}
      clearInterval(timer); timer = setInterval(function () { if (down && cv.isConnected) vote(sec, side > 0); else release(); }, HOLD);
    });
    function leave() { release(); sec = -1; side = 0; text(); kick(); }
    pad.addEventListener("pointerup", function (e) { release(); if (e.pointerType !== "mouse") leave(); });
    pad.addEventListener("pointercancel", leave); pad.addEventListener("pointerleave", leave);
    pad.addEventListener("contextmenu", function (e) { if (down) e.preventDefault(); });
    pad.addEventListener("blur", leave);
    pad.addEventListener("focus", function () { text(); });
    pad.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft" || k === "ArrowRight") { pick = Math.max(0, Math.min(N - 1, pick + (k === "ArrowLeft" ? -1 : 1))); sec = pick; side = side || 1; }
      else if (k === "ArrowUp" || k === "ArrowDown") { sec = pick; side = k === "ArrowUp" ? 1 : -1; vote(pick, side > 0); }
      else return;
      e.preventDefault(); text(); kick();
      sr.textContent = "Section " + (pick + 1) + " of " + N + ". Light " + v.L[pick] + ", Vamp " + v.V[pick];
    });
    here.addEventListener("click", function () { o.play(pick / N); });
    if (window.ResizeObserver) new ResizeObserver(size).observe(pad); else setTimeout(size, 50);
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { me.on = x[0].isIntersecting; if (me.on) kick(); }).observe(pad);
    me.redraw = function () { text(); draw(); };
    me.id = o.id;
    me.setPeaks = function (s) { var p = fromString(s); if (p) { pk = p; real = p; draw(); } };
    me.hasReal = function () { return !!real; };
    live.push(me); text();
    box.wave = me;
    return box;
  }

  // ---------- saving: votes are sent in small bundles ----------
  var cfg = null, tm = 0;
  function later() { if (!tm) tm = setTimeout(flush, 1500); }
  function flush() {
    clearTimeout(tm); tm = 0; if (!cfg) return;
    Object.keys(store).forEach(function (id) {
      var s = store[id]; if (!s.dirty) return;
      var body = { p_upload: id, p_light: s.pl, p_vamp: s.pv }; s.pl = zeros(); s.pv = zeros(); s.dirty = false;
      fetch(cfg.api + "rpc/wave_tap", { method: "POST", keepalive: true, headers: { apikey: cfg.key, "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(function () {});
    });
  }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("vampcolor", function () { live.forEach(function (w) { w.redraw(); }); });
  function pull() { // everyone's votes; ours that haven't been sent yet stay on top
    if (!cfg) return Promise.resolve();
    return fetch(cfg.api + "waves?select=upload_id,light,vamp&limit=500", { headers: { apikey: cfg.key } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (rows) {
      rows.forEach(function (r) { var s = votes(r.upload_id); for (var i = 0; i < N; i++) { s.L[i] = Math.max(s.L[i], (r.light[i] || 0) + s.pl[i]); s.V[i] = Math.max(s.V[i], (r.vamp[i] || 0) + s.pv[i]); } });
      live.forEach(function (w) { w.redraw(); });
    }).catch(function () {});
  }
  // the first time a song without a saved shape is played, work out its real one
  function learn(id, src) {
    var ws = live.filter(function (w) { return w.id === id && !w.hasReal(); }); if (!ws.length || !src) return;
    fetch(src).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(decode).then(function (s) {
      try { localStorage.setItem(PK + id, s); } catch (e) {}
      live.forEach(function (w) { if (w.id === id) w.setPeaks(s); });
    }).catch(function () {});
  }
  window.VAMPW = { make: make, pull: pull, kick: kick, learn: learn, peaksOf: function (file) { return file.arrayBuffer().then(decode); }, init: function (api, key) { cfg = { api: api, key: key }; } };
})();
