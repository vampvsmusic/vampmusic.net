// THE VAMP NETWORK waveform voting.
// A song is cut into 24 parts of 4 bars. Tap a part to hear it. The LIGHT button on top and the VAMP button underneath vote on it, once per part.
// Grey is what you haven't heard yet. Color is only ever on parts YOU voted on. How tall a bar is shows what everybody voted.
// This is a vibe meter, not how competition winners are picked.
(function () {
  "use strict";
  var N = 96, B = 4, PARTS = N / B; // bars, bars in a part, parts in a song
  var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {}, PK = "vamp-peaks-"; // votes by song: { L:[96], V:[96], pl:[96], pv:[96] }
  function zeros() { var a = []; for (var i = 0; i < N; i++) a.push(0); return a; }
  function votes(id) { return store[id] || (store[id] = { L: zeros(), V: zeros(), pl: zeros(), pv: zeros(), dirty: false }); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  // ---------- shape of the song ----------
  function fromString(s) { return /^[0-9a-z]{96}$/.test(s || "") ? s.split("").map(function (c) { return parseInt(c, 36) / 35; }) : null; }
  function toPeaks(buf) { // loudest-average per slice, squashed to one character each
    var d = buf.getChannelData(0), n = N, step = Math.floor(d.length / n), out = [], max = .0001;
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
    for (i = 0; i < N; i++) { x = (x * 1664525 + 1013904223) >>> 0; out.push(.28 + .3 * Math.abs(Math.sin(i * .13 + x % 7)) + .42 * (x / 4294967296)); }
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
  var W3 = [255, 255, 255], DAY = false; // W3 is "brightest": white at night, near black in light mode

  // soft round glow, drawn once per colour and stamped with "lighter" so overlaps get brighter
  var glows = {};
  function glow(c) {
    var k = c.join(); if (glows[k]) return glows[k];
    var g = document.createElement("canvas"), x = g.getContext("2d"), f = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.width = g.height = 128;
    f = x.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, DAY ? css(c, 1) : "rgba(255,255,255,1)"); f.addColorStop(.16, css(lerp(c, W3, DAY ? .1 : .55), .95)); f.addColorStop(.42, css(c, .42)); f.addColorStop(1, css(c, 0));
    x.fillStyle = f; x.fillRect(0, 0, 128, 128); return glows[k] = g;
  }
  window.addEventListener("vampcolor", function () { glows = {}; });

  // one vote per part, kept on this device until accounts are on (then the server checks it too)
  var MK = "vamp-mine", mine = {}; try { mine = JSON.parse(localStorage.getItem(MK) || "{}"); } catch (e) {}
  function myVotes(id) { var m = mine[id]; if (!m || m.length !== PARTS) { m = mine[id] = []; for (var i = 0; i < PARTS; i++) m.push(0); } return m; }
  function keepMine() { try { localStorage.setItem(MK, JSON.stringify(mine)); } catch (e) {} }

  // o: { id, title, extra, now():{on,t,d}, play(frac) }
  function make(o) {
    var v = votes(o.id), my = myVotes(o.id), real = peaksFor(o.id, o.extra), pk = real || placeholder(o.id + o.title);
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
    var cv = el("canvas"), box = el("div", "wv"), pad = el("div", "wv-pad"), bar = el("div", "wv-bar"), say = el("span", "wv-say"), tug = el("i", "wv-tug"), nl = el("b", "wv-l"), nv = el("b", "wv-v"), sr = el("span", "sr");
    sr.setAttribute("aria-live", "polite"); cv.setAttribute("aria-hidden", "true");
    pad.tabIndex = 0; pad.setAttribute("role", "slider"); pad.setAttribute("aria-label", "Parts of " + o.title + ". Left and right pick a part, Enter plays it, L votes LIGHT, V votes VAMP."); pad.setAttribute("aria-valuemin", 1); pad.setAttribute("aria-valuemax", PARTS);
    var c = cv.getContext("2d"), w = 0, H = 0, hov = [], lit = [], flash = [], balls = [], bits = [], ring = [], s;
    for (s = 0; s < PARTS; s++) { hov.push(0); lit.push(my[s] ? 1 : 0); flash.push(0); }
    var over = -1, pick = -1, back = {}, row = 0, rowUp = null, lastPart = -1, me = { cv: cv, on: true, seen: false };
    function clock(x) { x = Math.max(0, x); return Math.floor(x / 60) + ":" + ("0" + Math.floor(x % 60)).slice(-2); }
    function where(p) { var len = o.now().d || Number(o.len) || 0; return len ? clock(p * len / PARTS) : "part " + (p + 1); }
    function playing() { var n = o.now(); return n.on && n.d ? Math.min(PARTS - 1, Math.floor(n.t / n.d * PARTS)) : -1; }
    function cur() { var p = playing(); return p >= 0 ? p : pick >= 0 ? pick : 0; } // the part the two buttons vote on
    function tot(a, p) { var x = 0; for (var i = p * B; i < p * B + B; i++) x += a[i]; return x; }
    // the two big buttons, LIGHT on top, VAMP underneath
    function side(up) {
      var b = el("button", "wv-go " + (up ? "l" : "v")), i = el("img"), t = el("b", "", up ? "LIGHT" : "VAMP"), at = el("span"), n = el("em"); b.type = "button"; i.alt = ""; i.width = i.height = 26; i.src = "art/" + (up ? "starmini" : "wingmini") + ".png?v=20261232";
      [i, t, at, n].forEach(function (e) { b.appendChild(e); }); b.addEventListener("click", function () { cast(cur(), up); }); b.set = function (p) { var m = my[p]; at.textContent = m ? (m > 0) === up ? "you picked this at " + where(p) : "" : where(p); n.textContent = tot(up ? v.L : v.V, p).toLocaleString(); b.classList.toggle("on", !!m && (m > 0) === up); b.classList.toggle("off", !!m && (m > 0) !== up); b.setAttribute("aria-pressed", String(!!m && (m > 0) === up)); }; return b;
    }
    var bl = side(true), bv = side(false);
    [bl, pad, bv, tug].forEach(function (e) { box.appendChild(e); }); pad.appendChild(cv); [nl, say, nv].forEach(function (e) { bar.appendChild(e); }); box.appendChild(bar); box.appendChild(sr);
    function size() {
      var r = pad.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
      w = r.width; H = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); me.seen = true; draw();
    }
    function text() {
      var L = sum(v.L), V = sum(v.V), t = L + V, p = cur(), done = my.filter(Boolean).length;
      nl.textContent = "LIGHT " + L.toLocaleString(); nv.textContent = V.toLocaleString() + " VAMP"; tug.style.setProperty("--p", (t ? L / t * 100 : 50) + "%"); bl.set(p); bv.set(p);
      say.textContent = over >= 0 ? where(over) + (my[over] ? my[over] > 0 ? " · you said LIGHT" : " · you said VAMP" : " · tap to hear it") : done ? done + " of " + PARTS + " parts voted" : t ? t.toLocaleString() + " community votes" : "one vote for every part";
      pad.setAttribute("aria-valuenow", p + 1); pad.setAttribute("aria-valuetext", where(p) + (my[p] ? my[p] > 0 ? ", you voted LIGHT" : ", you voted VAMP" : ", not voted yet"));
    }
    // One vote on each part. You can change your mind until it's sent, a few seconds later.
    function cast(p, up) {
      var spot = p * B + 2, was = my[p], i; if (was) {
        if ((was > 0) === up) { sr.textContent = "You already voted " + (up ? "LIGHT" : "VAMP") + " on this part."; nudge(up ? bl : bv); return; }
        for (i = p * B; i < p * B + B && !(was > 0 ? v.pl : v.pv)[i]; i++); if (i === p * B + B) { sr.textContent = "That part's locked in."; nudge(was > 0 ? bl : bv); say.textContent = "that part's locked in, try another one"; return; }
        (was > 0 ? v.pl : v.pv)[i]--; (was > 0 ? v.L : v.V)[i]--;
      }
      my[p] = up ? 1 : -1; keepMine(); (up ? v.L : v.V)[spot]++; (up ? v.pl : v.pv)[spot]++; v.dirty = true; later(); lit[p] = 0;
      row = rowUp === up ? row + 1 : 1; rowUp = up; tellCrew(p, up); if (!/^beat-/.test(o.id) && !was) window.dispatchEvent(new CustomEvent("vamp:vote", { detail: { id: o.id, i: p, up: up, all: my.every(Boolean) } }));
      if (REDUCE || !w) lit[p] = 1; else balls.push({ p: p, up: up, x: (p + .5) * w / PARTS, y: up ? 0 : H, y0: up ? 0 : H, t: 0 });
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
      sr.textContent = (up ? "LIGHT" : "VAMP") + " on " + where(p); text(); kick();
    }
    function nudge(b) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); }
    var lastTold = 0;
    function tell(d) { window.dispatchEvent(new CustomEvent("vamp:moment", { detail: d })); }
    function tellCrew(p, up) { if (row === 6) { row = 0; tell({ type: up ? "light" : "vamp", spot: where(p) }); } else if (performance.now() - lastTold > 1500) { lastTold = performance.now(); tell({ type: "vote" }); } }
    function burst(p, up) { // the ball lands in the middle and that part, only that part, lights up
      var x = (p + .5) * w / PARTS, d = up ? -1 : 1, k; flash[p] = 1; ring.push({ x: x, t: 0, up: up }); if (ring.length > 6) ring.shift();
      for (k = 0; k < 14; k++) { var an = (Math.random() - .5) * 1.3, sp = 110 + Math.random() * 200; bits.push({ x: x, y: H / 2, vx: Math.sin(an) * sp, vy: d * Math.cos(an) * sp, a: 1, up: up, s: 7 + Math.random() * 11 }); }
    }
    function stamp(g, x, y, r, a) { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(g, x - r, y - r, r * 2, r * 2); }
    function draw() {
      if (!w) return;
      var th = window.VAMPT.get(), A = window.VAMPT.rgb(th.wl), V = window.VAMPT.rgb(th.wv), bg = window.VAMPT.rgb(th.bg), mid = H / 2, sw = w / N, pw = w / PARTS, now = o.now(), played = now.d ? now.t / now.d * N : -1, act = cur(), going = now.on || pick >= 0;
      DAY = !!th.day; W3 = DAY ? [21, 12, 20] : [255, 255, 255];
      var REST = DAY ? [150, 142, 148] : [104, 98, 108], HEARD = DAY ? [84, 74, 82] : [196, 190, 200], ga = glow(A), gv = glow(V), mx = Math.max(1, Math.max.apply(null, v.L), Math.max.apply(null, v.V)), p, i;
      if (DAY) { A = lerp(A, [120, 50, 0], .35); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, H);
      for (p = 0; p < PARTS; p++) { // a quiet tray for each part. Only parts you voted on get color
        var m = my[p], x0 = p * pw; c.fillStyle = css(W3, .035 + (p === act && going ? .05 : 0)); c.fillRect(x0 + 1, 0, pw - 2, H);
        if (m && lit[p]) { c.fillStyle = css(m > 0 ? A : V, (.16 + .3 * flash[p]) * lit[p]); c.fillRect(x0 + 1, m > 0 ? 0 : mid, pw - 2, mid); }
        if (p === act && going) { c.fillStyle = css(W3, .75); c.fillRect(x0 + 2, 0, pw - 4, 2); c.fillRect(x0 + 2, H - 2, pw - 4, 2); }
      }
      for (p = 0; p < PARTS; p++) { // bars of the part under you swell and go white, the ones beside it lean in a little
        var hp = hov[p], big = 1 + .42 * hp, cx = (p + .5) * pw, wide = 1 + (hp > .5 ? .34 : .16) * hp; m = my[p];
        for (i = p * B; i < p * B + B; i++) {
          var q = pk[i], base = played >= i ? HEARD : REST, up = q * (.46 + .34 * Math.sqrt(v.L[i] / mx)), dn = q * (.46 + .34 * Math.sqrt(v.V[i] / mx));
          var hu = Math.min(mid - 3, (mid - 4) * up * big + 5 * hp), hd = Math.min(mid - 3, (mid - 4) * dn * big + 5 * hp), bw = Math.max(1.5, sw - 1.4) * wide, x = cx + ((i - p * B - 1.5) * sw) * wide - bw / 2;
          var cu = m > 0 ? lerp(base, lerp(A, W3, DAY ? 0 : .12), lit[p]) : base, cd = m < 0 ? lerp(base, lerp(V, W3, DAY ? 0 : .16), lit[p]) : base; if (m) { if (m > 0) cd = lerp(cd, bg, .35 * lit[p]); else cu = lerp(cu, bg, .35 * lit[p]); }
          c.fillStyle = css(lerp(cu, W3, Math.min(1, hp * (m ? .55 : 1) + flash[p] * .6 * (m > 0)))); c.fillRect(x, mid - 1 - hu, bw, hu);
          c.fillStyle = css(lerp(cd, W3, Math.min(1, hp * (m ? .55 : 1) + flash[p] * .6 * (m < 0)))); c.fillRect(x, mid + 1, bw, hd);
        }
      }
      c.globalCompositeOperation = DAY ? "source-over" : "lighter";
      for (p = 0; p < PARTS; p++) if (my[p] && lit[p] > .05) stamp(my[p] > 0 ? ga : gv, (p + .5) * pw, my[p] > 0 ? mid * .55 : mid * 1.45, pw * (.9 + .8 * flash[p]), (.16 + .5 * flash[p]) * lit[p]);
      ring.forEach(function (r) { var f = 1 - r.t; stamp(r.up ? ga : gv, r.x, mid, 20 + 70 * r.t, f); });
      bits.forEach(function (b) { stamp(b.up ? ga : gv, b.x, b.y, b.s, b.a); });
      balls.forEach(function (b) { var g = b.up ? ga : gv; stamp(g, b.x, b.y, 34, .55); stamp(g, b.x, b.y, 16, 1); });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      if (now.d && (now.t || now.on)) { c.fillStyle = css(W3); c.fillRect(now.t / now.d * w - 1, 0, 2, H); }
    }
    me.step = function (dt) {
      var busy = false, p; for (p = 0; p < PARTS; p++) {
        var to = over < 0 ? 0 : p === over ? 1 : Math.abs(p - over) === 1 ? .3 : 0, d = to - hov[p]; hov[p] = REDUCE ? to : hov[p] + d * (1 - Math.exp(-dt * (d > 0 ? 26 : 9))); if (Math.abs(d) > .004) busy = true;
        if (my[p] && lit[p] < 1 && !balls.some(function (b) { return b.p === p; })) { lit[p] = Math.min(1, lit[p] + dt * 5); busy = true; } flash[p] *= Math.exp(-dt * 2.8); if (flash[p] > .01) busy = true;
      }
      balls = balls.filter(function (b) { b.t += dt / .2; if (b.t >= 1) { burst(b.p, b.up); return false; } b.y = b.y0 + (H / 2 - b.y0) * b.t * b.t; return true; });
      ring = ring.filter(function (r) { r.t += dt / .4; return r.t < 1; });
      bits = bits.filter(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.exp(-dt * 2.8); b.vy *= Math.exp(-dt * 2.8); b.a -= dt * 1.5; return b.a > 0; });
      p = cur(); if (p !== lastPart) { lastPart = p; text(); } draw(); return busy || balls.length + bits.length + ring.length > 0 || o.now().on;
    };
    function at(e) { var r = pad.getBoundingClientRect(); return Math.max(0, Math.min(PARTS - 1, Math.floor((e.clientX - r.left) / r.width * PARTS))); }
    function go(p, frac) { pick = p; o.play(frac == null ? (p + .01) / PARTS : frac); back[p] = (back[p] || 0) + 1; if (back[p] === 3) { back[p] = 0; tell({ type: "replay", spot: where(p) }); } text(); kick(); }
    pad.addEventListener("pointermove", function (e) { var p = at(e); if (p !== over) { over = p; text(); kick(); } });
    pad.addEventListener("click", function (e) { go(at(e)); }); // a tap only ever plays. Voting is the two buttons
    function leave() { over = -1; text(); kick(); } pad.addEventListener("pointerleave", leave); pad.addEventListener("pointercancel", leave); pad.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") setTimeout(leave, 350); }); pad.addEventListener("blur", leave);
    pad.addEventListener("keydown", function (e) {
      var k = e.key, p = over >= 0 ? over : cur(); if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === "ArrowLeft" || k === "ArrowRight") { p = Math.max(0, Math.min(PARTS - 1, p + (k === "ArrowLeft" ? -1 : 1))); over = p; if (!o.now().on) pick = p; } else if (k === "Home" || k === "End") { over = p = k === "Home" ? 0 : PARTS - 1; if (!o.now().on) pick = p; } else if (k === "Enter" || k === " ") go(p); else if (k === "l" || k === "L") cast(p, true); else if (k === "v" || k === "V") cast(p, false); else return;
      e.preventDefault(); e.stopPropagation(); text(); pad.setAttribute("aria-valuenow", p + 1); pad.setAttribute("aria-valuetext", where(p) + (my[p] ? my[p] > 0 ? ", you voted LIGHT" : ", you voted VAMP" : ", not voted yet")); kick();
    });
    if (window.ResizeObserver) new ResizeObserver(size).observe(pad); else setTimeout(size, 50);
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { me.on = x[0].isIntersecting; if (me.on) kick(); }).observe(pad);
    me.redraw = function () { text(); draw(); }; me.id = o.id; me.vote = cast; me.mine = my;
    me.setPeaks = function (s) { var p = fromString(s); if (p) { pk = p; real = p; draw(); } };
    me.hasReal = function () { return !!real; };
    live.push(me); text(); box.wave = me; return box;
  }

  // ---------- saving: votes are sent in small bundles ----------
  var cfg = null, tm = 0;
  function later() { if (!tm) tm = setTimeout(flush, 5000); }
  function flush() {
    clearTimeout(tm); tm = 0; if (!cfg) return;
    Object.keys(store).forEach(function (id) {
      var s = store[id]; if (!s.dirty) return;
      var body = { p_upload: id, p_light: s.pl, p_vamp: s.pv }; s.pl = zeros(); s.pv = zeros(); s.dirty = false;
      fetch(cfg.api + "rpc/wave_tap", { method: "POST", keepalive: true, headers: { apikey: cfg.key, "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok && r.status !== 404) throw r.status; }).catch(function () { // keep them and try again later
        for (var i = 0; i < N; i++) { s.pl[i] += body.p_light[i]; s.pv[i] += body.p_vamp[i]; } s.dirty = true; clearTimeout(tm); tm = setTimeout(flush, 20000); });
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
