// THE VAMP NETWORK waveform voting.
// A song is cut into 96 exact spots (24 blocks of 4 bars). Tap above the line for LIGHT, below it for VAMP.
// The tap also jumps the song to that spot. The vote flies to the middle as an aura ball, then bursts into its side.
// Spam it, hold it, or drag across. This is a vibe meter, not how competition winners are picked.
(function () {
  "use strict";
  var N = 96, B = 4, HOLD = 95; // spots, bars per block, ms between votes while holding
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

  // o: { id, title, extra, now():{on,t,d}, play(frac) }
  function make(o) {
    var v = votes(o.id), real = peaksFor(o.id, o.extra), pk = real || placeholder(o.id + o.title);
    var cv = document.createElement("canvas"), box = document.createElement("div"), pad = document.createElement("div"), bar = document.createElement("div");
    var say = document.createElement("span"), tug = document.createElement("i"), nl = document.createElement("b"), nv = document.createElement("b"), sr = document.createElement("span");
    box.className = "wv"; pad.className = "wv-pad"; bar.className = "wv-bar"; tug.className = "wv-tug"; nl.className = "wv-l"; nv.className = "wv-v"; say.className = "wv-say"; sr.className = "sr";
    sr.setAttribute("aria-live", "polite"); cv.setAttribute("aria-hidden", "true");
    pad.tabIndex = 0; pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Vote on " + o.title + ". Left and right arrows pick a spot in the song, up votes LIGHT, down votes VAMP, Enter plays from there.");
    function edge(up) { // a real button on each side: votes on the part that's playing right now
      var b = document.createElement("button"), i = document.createElement("img"), t = document.createElement("span"); b.type = "button"; b.className = "wv-side " + (up ? "l" : "v"); i.alt = ""; i.width = i.height = 26; i.src = "art/" + (up ? "starmini" : "wingmini") + ".png?v=20261230"; t.textContent = "+1";
      b.setAttribute("aria-label", (up ? "Vote light" : "Vote vamp") + " on the part that's playing"); b.appendChild(i); b.appendChild(t);
      b.addEventListener("click", function () { var n = o.now(), k = n.d && n.t ? Math.min(N - 1, Math.floor(n.t / n.d * N)) : pick; pick = k; vote(k, up); if (!n.on) o.play((k + .02) / N); sr.textContent = (up ? "Light" : "Vamp") + " at " + where(k); }); return b;
    }
    var row = document.createElement("div"); row.className = "wv-row"; row.appendChild(edge(true)); pad.appendChild(cv); row.appendChild(pad); row.appendChild(edge(false)); box.appendChild(row); box.appendChild(tug); [nl, say, nv].forEach(function (e) { bar.appendChild(e); }); box.appendChild(bar); box.appendChild(sr);

    var c = cv.getContext("2d"), w = 0, H = 0, hov = zeros(), heat = zeros(), hl = zeros(), hv = zeros(), balls = [], bits = [], flood = [0, 0], ring = [];
    var back = {}, sec = -1, side = 0, py = 0, pick = 0, down = false, timer = 0, hold = 0, jumped = -1, combo = 0, comboT = 0, me = { cv: cv, on: true, seen: false };
    function size() {
      var r = pad.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return;
      w = r.width; H = r.height; cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); me.seen = true; draw();
    }
    function clock(s) { s = Math.max(0, s); return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
    function where(i) { var len = o.now().d || Number(o.len) || 0; return len ? clock(i * len / N) : Math.round(i / N * 100) + "%"; }
    function text() {
      var L = sum(v.L), V = sum(v.V), t = L + V, i = sec >= 0 ? sec : document.activeElement === pad ? pick : -1;
      nl.textContent = "LIGHT " + L.toLocaleString(); nv.textContent = V.toLocaleString() + " VAMP"; tug.style.setProperty("--p", (t ? L / t * 100 : 50) + "%");
      if (i < 0 && combo > 1 && o.now().on) i = live_();
      say.textContent = i < 0 ? (t ? t.toLocaleString() + " community votes" : "tap top or bottom to vote") : where(i) + " · " + v.L[i] + " / " + v.V[i] + (combo > 2 ? "  x" + combo : "");
    }
    // one tap = one vote on that exact spot
    function vote(i, up, y) {
      if (i < 0) return;
      (up ? v.L : v.V)[i]++; (up ? v.pl : v.pv)[i]++; v.dirty = true; later();
      var now = performance.now(); combo = now - comboT < 700 ? combo + 1 : 1; comboT = now;
      tellCrew(i, up); if (!/^beat-/.test(o.id)) window.dispatchEvent(new CustomEvent("vamp:vote", { detail: { id: o.id, i: i, up: up } }));
      if (REDUCE) (up ? hl : hv)[i] = 1;
      else if (balls.length < 12) balls.push({ i: i, up: up, x: (i + .5) * w / N, y: y == null ? (up ? H * .2 : H * .8) : y, y0: y == null ? (up ? H * .2 : H * .8) : y, t: 0 });
      else burst(i, up);
      if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {}
      text(); kick();
    }
    var lastTold = 0;
    function tellCrew(i, up) { // never one per vote: only when a streak or a favourite spot is really happening
      var d = null, mine = (up ? v.L : v.V)[i];
      if (combo === 14) d = { type: up ? "light" : "vamp", spot: where(i) };
      back[i] = (back[i] || 0) + (combo === 1 ? 1 : 0); if (back[i] === 3) { back[i] = 0; d = { type: "replay", spot: where(i) }; }
      if (!d && performance.now() - lastTold > 1500) { lastTold = performance.now(); d = { type: "vote" }; }
      if (d) window.dispatchEvent(new CustomEvent("vamp:moment", { detail: d }));
    }
    function burst(i, up) { // the ball hits the middle line and scatters into its side
      var x = (i + .5) * w / N, d = up ? -1 : 1, n = 9 + Math.min(9, combo);
      flood[up ? 0 : 1] = 1; ring.push({ x: x, t: 0, up: up }); if (ring.length > 6) ring.shift();
      for (var k = -7; k <= 7; k++) if (i + k >= 0 && i + k < N) { var a = up ? hl : hv; a[i + k] = Math.max(a[i + k], Math.pow(1 - Math.abs(k) / 8, 1.6)); }
      heat[i] = 1;
      for (k = 0; k < n; k++) { var an = (Math.random() - .5) * 2.5, sp = 130 + Math.random() * 230; bits.push({ x: x, y: H / 2, vx: Math.sin(an) * sp, vy: d * Math.cos(an) * sp, a: 1, up: up, s: 9 + Math.random() * 15 }); }
      if (bits.length > 150) bits.splice(0, bits.length - 150);
    }
    function stamp(g, x, y, r, a) { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(g, x - r, y - r, r * 2, r * 2); }
    function draw() {
      if (!w) return;
      var th = window.VAMPT.get(), A = window.VAMPT.rgb(th.wl), V = window.VAMPT.rgb(th.wv), bg = window.VAMPT.rgb(th.bg), mid = H / 2, sw = w / N, now = o.now(), played = now.d ? now.t / now.d * N : -1;
      DAY = !!th.day; W3 = DAY ? [21, 12, 20] : [255, 255, 255];
      var ga = glow(A), gv = glow(V), mx = Math.max(1, Math.max.apply(null, v.L), Math.max.apply(null, v.V)), i;
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, H);
      for (i = 0; i < N / B; i++) { // blocks behind the bars; the one under the mouse is a touch brighter
        var on = sec >= 0 && Math.floor(sec / B) === i;
        c.fillStyle = css(A, .05 + .13 * flood[0] + (on && side > 0 ? .12 : 0)); c.fillRect(i * sw * B + 1, 0, sw * B - 2, mid - 1);
        c.fillStyle = css(V, .08 + .2 * flood[1] + (on && side < 0 ? .16 : 0)); c.fillRect(i * sw * B + 1, mid + 1, sw * B - 2, mid - 1);
      }
      for (i = 0; i < N; i++) {
        var p = pk[i], h1 = hov[i], g = heat[i], ups = Math.sqrt(v.L[i] / mx), dns = Math.sqrt(v.V[i] / mx), lu = hl[i], ld = hv[i], dim = (played >= i ? .34 : .68) - .62 * g; // dark until you come near, then the light follows you
        var su = side >= 0 ? 1 : .45, sd = side <= 0 ? 1 : .45; // the side you are on lights up more
        var hu = (mid - 5) * Math.min(1, p * (.42 + .4 * ups + .14 * h1) + .34 * lu), hd = (mid - 5) * Math.min(1, p * (.42 + .4 * dns + .14 * h1) + .34 * ld);
        var x = i * sw + (i % B === 0 ? 1.5 : .5), bw = Math.max(1, sw - (i % B === 0 || i % B === B - 1 ? 1.6 : 1)), up1 = sec === i && side > 0 ? 1 : 0, dn1 = sec === i && side < 0 ? 1 : 0, fat = h1 * 2.4; x -= fat / 2; bw += fat; // the bar under you swells
        // rest colour, then brighter while it cools, white only on the exact spot you're on and on fresh votes
        c.fillStyle = css(lerp(lerp(lerp(A, bg, Math.max(0, dim - .22 * ups - .4 * flood[0])), lerp(A, W3, DAY ? .12 : .3), Math.max(g * .7 * su, flood[0] * .55)), W3, Math.max(h1 * (up1 ? 1 : .35), lu))); c.fillRect(x, mid - 1 - hu, bw, hu);
        c.fillStyle = css(lerp(lerp(lerp(V, bg, Math.max(0, dim - .22 * dns - .4 * flood[1])), lerp(V, W3, DAY ? .12 : .26), Math.max(g * .7 * sd, flood[1] * .55)), W3, Math.max(h1 * (dn1 ? 1 : .35), ld))); c.fillRect(x, mid + 1, bw, hd);
      }
      c.globalCompositeOperation = DAY ? "source-over" : "lighter";
      for (i = 0; i < N; i++) { // bloom off freshly voted bars
        if (hl[i] > .04) stamp(ga, (i + .5) * sw, mid * .55, 14 + 46 * hl[i], hl[i] * .5);
        if (hv[i] > .04) stamp(gv, (i + .5) * sw, mid * 1.45, 14 + 46 * hv[i], hv[i] * .62);
      }
      ring.forEach(function (q) { // flash on the line, then a beam up or down through the exact spot
        var f = 1 - q.t, g2 = q.up ? ga : gv; stamp(g2, q.x, mid, 30 + 120 * q.t, f); stamp(g2, q.x, mid, 16 + 20 * q.t, f);
        c.globalAlpha = f * .9; c.fillStyle = css(lerp(q.up ? A : V, W3, .5)); c.fillRect(q.x - 1.5 - 3 * f, q.up ? 0 : mid, 3 + 6 * f, mid);
      });
      bits.forEach(function (q) { stamp(q.up ? ga : gv, q.x, q.y, q.s, q.a); });
      balls.forEach(function (q) { var g2 = q.up ? ga : gv, r = 15 + 13 * q.t; stamp(g2, q.x, q.y, r * 2.4, .55); stamp(g2, q.x, q.y, r, 1); stamp(g2, q.x, q.y + (q.y0 - q.y) * .3, r * .8, .5); });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      if (now.d && (now.t || now.on)) { c.fillStyle = css(W3); c.fillRect(now.t / now.d * w - 1, 0, 2, H); }
      if (sec >= 0) { // small white square on the exact spot, with its time
        var cx = (sec + .5) * sw, sq = Math.max(12, Math.round(sw + 6)), cy = Math.max(sq, Math.min(H - sq, Math.round(py / 4) * 4)); cy = side > 0 ? Math.min(cy, mid - sq / 2 - 2) : Math.max(cy, mid + sq / 2 + 2);
        c.fillStyle = css(W3, .28); c.fillRect(cx - .5, side > 0 ? 0 : mid, 1, mid);
        c.fillStyle = "#0A0A0C"; c.fillRect(cx - sq / 2 - 1.5, cy - sq / 2 - 1.5, sq + 3, sq + 3); c.fillStyle = "#fff"; c.fillRect(cx - sq / 2, cy - sq / 2, sq, sq);
        c.font = '700 11px "JB", monospace'; c.textBaseline = "top"; var word = (side > 0 ? "LIGHT " : "VAMP ") + where(sec), tw = c.measureText(word).width, tx = Math.min(w - tw - 6, Math.max(6, cx - tw / 2)), ty = side > 0 ? 5 : H - 17;
        c.fillStyle = css(bg, .88); c.fillRect(tx - 5, ty - 4, tw + 10, 19); c.fillStyle = side > 0 ? css(lerp(A, W3, .3)) : css(lerp(V, W3, .5)); c.fillText(word, tx, ty);
      }
    }
    me.step = function (dt) {
      var busy = false, i;
      for (i = 0; i < N; i++) {
        var to = sec < 0 ? 0 : i === sec ? 1 : Math.abs(i - sec) === 1 ? .3 : 0, d = to - hov[i];
        hov[i] = REDUCE ? to : hov[i] + d * (1 - Math.exp(-dt * (d > 0 ? 30 : 6)));    // in fast, out soft
        var near = sec < 0 ? 0 : Math.pow(Math.max(0, 1 - Math.abs(i - sec) / 15), 1.5);
        if (near) { if (near > heat[i]) { heat[i] = REDUCE ? near : heat[i] + (near - heat[i]) * (1 - Math.exp(-dt * 16)); busy = busy || near - heat[i] > .01; } else heat[i] = Math.max(near, heat[i] * Math.exp(-dt * 1.6)); } else heat[i] *= REDUCE ? 0 : Math.exp(-dt * 1.1); // colour lingers after the white
        hl[i] *= Math.exp(-dt * 2.6); hv[i] *= Math.exp(-dt * 2.6);
        if (Math.abs(d) > .004 || (heat[i] > near + .01) || hl[i] > .01 || hv[i] > .01) busy = true;
      }
      flood[0] *= Math.exp(-dt * 1.9); flood[1] *= Math.exp(-dt * 1.9);
      balls = balls.filter(function (q) { q.t += dt / .17; if (q.t >= 1) { burst(q.i, q.up); return false; } q.y = q.y0 + (H / 2 - q.y0) * q.t * q.t; return true; });
      ring = ring.filter(function (q) { q.t += dt / .42; return q.t < 1; });
      bits = bits.filter(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-dt * 2.4); q.vy *= Math.exp(-dt * 2.4); q.a -= dt * 1.25; q.s *= Math.exp(-dt * .5); return q.a > 0; });
      if (combo && performance.now() - comboT > 900) { combo = 0; text(); }
      draw();
      return busy || balls.length + bits.length + ring.length > 0 || flood[0] + flood[1] > .02 || combo > 0 || o.now().on;
    };
    function at(e) { var r = pad.getBoundingClientRect(), y = e.clientY - r.top; return { i: Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / r.width * N))), up: y < r.height / 2, y: Math.max(0, Math.min(r.height, y)) }; }
    function aim(p) { var moved = p.i !== sec || (p.up ? 1 : -1) !== side; py = p.y; sec = pick = p.i; side = p.up ? 1 : -1; if (moved) text(); kick(); return moved; }
    function jump(i) { if (i === jumped && o.now().on) return; jumped = i; o.play((i + .02) / N); } // spamming one spot doesn't restart it
    // First tap takes the song to that spot. Keep tapping the same side and every vote lands on the part that's playing right now.
    var spamT = 0, spamI = -1, dragged = false;
    function live_() { var n = o.now(); return n.on && n.d ? Math.min(N - 1, Math.floor(n.t / n.d * N)) : -1; }
    function spam() { var k = live_(), hot = k >= 0 && performance.now() - spamT < 1400 && Math.abs(sec - spamI) <= 2; spamT = performance.now(); spamI = sec; return hot ? k : -1; }
    function press() { down = true; vote(sec, side > 0, py); clearInterval(timer); timer = setInterval(function () { if (down && cv.isConnected && sec >= 0) { var k = live_(); vote(k >= 0 && !dragged ? k : sec, side > 0, py); } else release(); }, HOLD); }
    function release() { down = false; dragged = false; clearInterval(timer); clearTimeout(hold); timer = hold = 0; }
    pad.addEventListener("pointermove", function (e) { var p = at(e), moved = aim(p); if (down && moved) { if (Math.abs(p.i - spamI) > 1) dragged = true; if (dragged) vote(p.i, p.up, p.y); } });
    pad.addEventListener("pointerdown", function (e) {
      if (e.button) return; aim(at(e));
      if (e.pointerType === "mouse") { try { pad.setPointerCapture(e.pointerId); } catch (x) {} var k = spam(); if (k >= 0) { vote(k, side > 0, py); down = true; clearInterval(timer); timer = setInterval(function () { var q = live_(); if (down && cv.isConnected && q >= 0) vote(q, side > 0, py); else release(); }, HOLD); } else { jump(sec); press(); } }
      else { clearTimeout(hold); hold = setTimeout(function () { hold = 0; press(); }, 160); } // a finger might just be scrolling past
    });
    function leave() { release(); sec = -1; side = 0; text(); kick(); }
    pad.addEventListener("pointerup", function (e) {
      if (e.pointerType === "mouse") { release(); return; }
      var i = sec, k = hold ? spam() : -1; if (hold) vote(k >= 0 ? k : sec, side > 0, py); if (i >= 0 && k < 0) jump(i); release(); setTimeout(leave, 260);
    });
    pad.addEventListener("pointercancel", leave); pad.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") leave(); });
    pad.addEventListener("contextmenu", function (e) { if (down) e.preventDefault(); });
    pad.addEventListener("blur", leave);
    pad.addEventListener("focus", function () { text(); });
    pad.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowLeft" || k === "ArrowRight") { pick = Math.max(0, Math.min(N - 1, pick + (k === "ArrowLeft" ? -1 : 1))); sec = pick; side = side || 1; py = side > 0 ? H * .25 : H * .75; }
      else if (k === "ArrowUp" || k === "ArrowDown") { sec = pick; side = k === "ArrowUp" ? 1 : -1; py = side > 0 ? H * .25 : H * .75; vote(pick, side > 0, py); }
      else if (k === "Enter") { jumped = -1; jump(pick); }
      else return;
      e.preventDefault(); text(); kick();
      sr.textContent = where(pick) + ". Light " + v.L[pick] + ", Vamp " + v.V[pick];
    });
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
