// THE VAMP CREW: who's on shift, how they come in, what they do, and when they talk. The words live in crew-lines.js.
// One canvas over the page. Everybody lives along the bottom of the screen: close to the sides is close to you, the middle is further away.
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K || !window.VAMPY) return;
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // art/crew.png: 120x144 frames, one row each (tools/crew.py draws it and prints this table)
  var FW = 120, FH = 144, GROUND = 139, SEAT = 109, COLS = 47, ROW = { girl: 0, king: 1, rex: 2, fang: 3, silver: 4, spirit: 5, dino: 6, dreads: 7 };
  var AN = { idle: [0, 4, 210], blink: [4, 1, 130], talk: [5, 4, 115], look: [9, 2, 420], walk: [11, 6, 105], wave: [17, 4, 130], sit: [21, 4, 230], sitlook: [25, 2, 700], sittalk: [27, 2, 130], jump: [29, 2, 160], land: [31, 1, 140], nap: [32, 3, 620], actA: [35, 4, 190], actB: [39, 4, 210], hand: [43, 4, 130] };
  var AURA = { girl: "255,122,216", king: "255,181,46", rex: "199,155,255", fang: "255,138,61", silver: "255,210,61", spirit: "191,233,255", dino: "255,207,107", dreads: "138,162,255" };
  var WHO = Object.keys(ROW);
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // =====================================================================
  //  THE SCHEDULE. Miami time, same for everybody, different every day.
  //  Each row: usual start and end (hours, past 24 = next morning) and how many minutes it can drift.
  // =====================================================================
  var ROTA = { rex: [7.65, 20.4, 17], silver: [8.6, 17.5, 40], dino: [10.5, 19, 70], girl: [14.6, 23.5, 65], king: [19.7, 32.3, 15], fang: [20.5, 28.5, 40], dreads: [21.7, 34, 38], spirit: [24.3, 31.5, 45] };
  var BOSS = { day: "rex", night: "king" }, fake = null;
  function rng(seed) { var x = seed >>> 0 || 7; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function miami(off) { // { day: days since 1970, min: minutes since midnight }
    if (fake != null) return { day: 20800 + (off || 0), min: fake };
    var d = new Date(), p = {}; try { new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(d).forEach(function (q) { p[q.type] = Number(q.value); }); } catch (e) { p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }; }
    return { day: Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 864e5) + (off || 0), min: p.hour * 60 + p.minute };
  }
  var plans = {};
  function plan(day) {
    if (plans[day]) return plans[day]; var r = rng(day * 7919 + 13), out = []; r(); r();
    WHO.forEach(function (w) { var a = ROTA[w], s = a[0] * 60 + (r() - .5) * 2 * a[2], e = a[1] * 60 + (r() - .5) * 2 * a[2]; out.push({ who: w, a: Math.round(s / 5) * 5, b: Math.round(e / 5) * 5 }); });
    for (var i = 0; i < 2; i++) { // two people swing by when they're not working
      var w = WHO[Math.floor(r() * 8)], t = Math.round((r() * 1440) / 5) * 5, base = out.filter(function (q) { return q.who === w; })[0]; if (t > base.b + 40 - 1440 && t + 60 < base.a - 40) out.push({ who: w, a: t, b: t + 45 + Math.round(r() * 6) * 5, drop: true });
    }
    return plans[day] = out;
  }
  function present() { var n = miami(), on = {}; [[0, 0], [-1, 1440]].forEach(function (d) { plan(n.day + d[0]).forEach(function (b) { if (n.min + d[1] >= b.a && n.min + d[1] < b.b) on[b.who] = b.b - n.min - d[1]; }); }); return on; }
  function shift() { var m = miami().min; return m >= 480 && m < 1200 ? "day" : "night"; }
  function clock(min) { min = (min % 1440 + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return (h % 12 || 12) + (m ? ":" + ("0" + m).slice(-2) : "") + (h < 12 ? " AM" : " PM"); }
  function nextIn(w) { var n = miami(), best = null; [0, 1].forEach(function (d) { plan(n.day + d).forEach(function (b) { var s = b.a + d * 1440; if (b.who === w && s > n.min && (best == null || s < best)) best = s; }); }); return best; }

  // =====================================================================
  //  THE STAGE
  // =====================================================================
  var cv = el("canvas", "scene"), g = cv.getContext("2d"), W = 0, H = 0, DPR = 1, L = 0, sheet = null, cast = [], dust = [], raf = 0, last = 0, dirty = [];
  cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
  var layer = el("div", "crew"); document.body.appendChild(layer);
  var live = el("div", "sr"); live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); g.imageSmoothingEnabled = false; edge(); cast.forEach(function (a) { if (a.on === "floor") { a.x = Math.max(L + 30, Math.min(W - 30, a.x)); settle(a); } }); }
  function edge() { var s = document.getElementById("side"), r = s && s.getBoundingClientRect(); L = W > 768 && r && r.width > 20 ? Math.round(r.right) + 14 : 0; }
  function art() { return sheet || (sheet = window.VAMPY.sheet()); }
  function snap(s) { var q = DPR >= 1.5 ? .25 : .5; return Math.max(DPR >= 1.5 ? .75 : 1, Math.round(s / q) * q); }
  function depth(x) { return Math.max(0, 1 - Math.abs((x - L) / Math.max(1, W - L) * 2 - 1)); } // 0 at the sides, 1 in the middle
  function scaleAt(x) { var near = W < 700 ? 1.25 : W > 1500 && H > 850 ? 2.25 : 2, far = W < 700 ? .85 : 1, d = depth(x); return near + (far - near) * Math.pow(d, .8); }
  function floorAt(x) { return H + (W < 700 ? 6 : 10) - depth(x) * Math.min(64, H * .075); }
  function settle(a) { a.s = scaleAt(a.x); a.y = floorAt(a.x); }
  function barBottom() { var b = document.querySelector(".top"); return b ? Math.max(0, Math.round(b.getBoundingClientRect().bottom)) : 0; }

  function Actor(who) {
    var a = { who: who, x: 0, y: 0, s: 1, dir: 1, anim: "idle", t: Math.random() * 400, rot: 0, on: "floor", steps: [], born: Date.now(), busyTill: 0, say: null, talking: false, blink: 0, motes: 0, alpha: 1 };
    a.hit = el("button", "cw-hit"); a.hit.type = "button"; a.hit.setAttribute("aria-label", K.CAST[who].name + ". Tap to talk"); a.hit.addEventListener("click", function () { poked(a); }); layer.appendChild(a.hit);
    cast.push(a); wake(); return a;
  }
  function play(a, n) { if (a.anim !== n) { a.anim = n; a.t = 0; } }
  function gone(a) { a.dead = true; hush(a); a.hit.remove(); cast = cast.filter(function (q) { return q !== a; }); if (chat && (chat.a === a || chat.b === a)) chat = null; lastLeft = Date.now(); }
  function frameOf(a, now) {
    var an = AN[a.anim], i = Math.floor(a.t / an[2]) % an[1];
    if (CALM) i = 0; else if (a.anim === "idle") { if (now > a.blink) a.blink = now + rnd(2400, 5200); if (a.blink - now < 130) return 4; }
    if ((a.anim === "actA" || a.anim === "actB" || a.anim === "idle") && !CALM) { var b = beat(); if (b) i = Math.floor(b.phase * (a.anim === "idle" ? 2 : 2)) % an[1]; } // working in time with the song
    return an[0] + i;
  }
  function beat() { return window.VAMPBEAT ? window.VAMPBEAT() : null; }

  function drawActor(a, now) {
    var s = snap(a.s), w = FW * s, h = FH * s, x = Math.round(a.x), y = Math.round(a.y), img = art();
    if (!img.ok) return; var f = frameOf(a, now), m = Math.max(w, h) * 1.25 + 60; dirty.push([x - m / 2, y - h - 60, m, h + 90]);
    g.save(); g.globalAlpha = a.alpha;
    if (a.clip === "left") { g.beginPath(); g.rect(L, 0, W - L, H); g.clip(); }
    if (a.on === "floor" && !a.air && a.who !== "spirit") { g.fillStyle = "rgba(0,0,0,.34)"; var sw = Math.round(26 * s) * (ROTA && (a.who === "king" || a.who === "rex") ? 1.5 : 1); g.fillRect(x - sw, y - 2 * s, sw * 2, 3 * s); g.fillRect(x - sw * .7, y + s, sw * 1.4, 2 * s); }
    if (a.on === "swing") { // two ropes from the bar above, and the plank
      var top = a.hang; dirty.push([x - m, top - 4, m * 2, y - top + 30]); g.save(); g.translate(a.ax, top); g.rotate(a.rot); var len = a.len; g.fillStyle = "rgba(" + AURA[a.who] + ",.9)"; g.fillRect(-19 * s, 0, Math.max(1, s), len); g.fillRect(18 * s, 0, Math.max(1, s), len);
      g.scale(a.dir, 1); g.drawImage(img.img, f * FW, ROW[a.who] * FH, FW, FH, -(58 * s), len - SEAT * s, w, h); g.scale(a.dir, 1); g.fillStyle = "#6b2a3a"; g.fillRect(-23 * s, len - s, 46 * s, 4 * s); g.fillStyle = "#c98a5a"; g.fillRect(-23 * s, len - s, 46 * s, s); g.restore(); g.restore(); return;
    }
    g.translate(x, y); g.scale(a.dir, 1); if (a.rot) g.rotate(a.rot);
    var base = a.on === "ledge" ? SEAT : GROUND;
    g.drawImage(img.img, f * FW, ROW[a.who] * FH, FW, FH, -58 * s, -base * s, w, h);
    g.restore();
  }
  function head(a) { // where their mouth is on the screen
    var s = snap(a.s); if (a.on === "swing") return { x: a.ax - Math.sin(a.rot) * (a.len - 60 * s), y: a.hang + a.len - 92 * s, s: s };
    if (a.on === "ledge") return { x: a.x, y: a.y - 90 * s, s: s }; return { x: a.x, y: a.y - (a.who === "king" ? 128 : 118) * s, s: s };
  }
  function place(a) {
    var s = snap(a.s), h = head(a), hw = 50 * s, st = a.hit.style; st.transform = "translate(" + Math.round(h.x - hw / 2) + "px," + Math.round(h.y) + "px)"; st.width = hw + "px"; st.height = Math.max(20, Math.min(90 * s, H - h.y)) + "px";
    if (a.say) { var b = a.say, bw = b.offsetWidth, bh = b.offsetHeight, bx = Math.max(8, Math.min(W - bw - 8, h.x + (a.dir > 0 ? -bw * .25 : -bw * .75))), by = Math.max(barBottom() + 6, h.y - bh - 10);
      if (by + bh > h.y + 14 * s) bx = h.x + 34 * s + bw < W - 8 ? h.x + 34 * s : Math.max(8, h.x - 34 * s - bw); // no room above: go beside them
      b.style.transform = "translate(" + Math.round(bx) + "px," + Math.round(by) + "px)"; b.style.setProperty("--tail", Math.max(14, Math.min(bw - 14, h.x - bx)) + "px"); }
  }
  function puff(x, y, s, n, c) { if (CALM) return; for (var i = 0; i < n; i++) dust.push({ x: x + rnd(-18, 18) * s, y: y - rnd(0, 4) * s, vx: rnd(-46, 46) * s, vy: rnd(-40, -8) * s, a: 1, z: Math.max(1, Math.round(s * rnd(1, 2.4))), c: c || "216,206,230", d: 1.9 }); }
  function motes(a, dt) { // slow specks of their own light, a few more when music is on
    if (CALM) return; a.motes += dt * (song && song.on ? 7 : 2.4) * (a.who === "spirit" ? 2.2 : 1); while (a.motes > 1) { a.motes--; var h = head(a), s = snap(a.s); dust.push({ x: h.x + rnd(-30, 30) * s, y: h.y + rnd(10, 100) * s, vx: rnd(-4, 4), vy: rnd(-26, -10) * s, a: .9, z: Math.max(1, Math.round(s)), c: a.who === "spirit" && Math.random() < .5 ? "255,201,242" : AURA[a.who], d: .75, sway: a.who === "spirit" ? 14 : 0 }); }
  }
  function loop(now) {
    raf = 0; var dt = Math.min(50, now - last) / 1000; last = now; g.setTransform(1, 0, 0, 1, 0, 0);
    dirty.forEach(function (r) { g.clearRect(Math.floor(r[0] * DPR) - 2, Math.floor(r[1] * DPR) - 2, Math.ceil(r[2] * DPR) + 4, Math.ceil(r[3] * DPR) + 4); }); dirty = [];
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
    cast.slice().forEach(function (a) { a.t += dt * 1000; run(a, dt, now); });
    cast.slice().sort(function (p, q) { return p.s - q.s; }).forEach(function (a) { drawActor(a, now); place(a); if (!a.peek) motes(a, dt); });
    dust = dust.filter(function (p) { p.a -= dt * p.d; if (p.a <= 0) return false; p.x += (p.vx + (p.sway ? Math.sin(now / 180 + p.y / 9) * p.sway : 0)) * dt; p.y += p.vy * dt; g.fillStyle = "rgba(" + p.c + "," + Math.min(1, p.a).toFixed(2) + ")"; var z = p.z, px = Math.round(p.x), py = Math.round(p.y); g.fillRect(px, py, z, z); if (p.note) { g.fillRect(px + z, py - z * 3, Math.ceil(z / 2), z * 4); g.fillRect(px + z, py - z * 3, z, Math.ceil(z / 2)); } dirty.push([px, py - z * 3, z * 2, z * 4]); return true; });
    if (cast.length || dust.length || dirty.length) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  // ---------- steps: little scripts everybody follows ----------
  function run(a, dt, now) { var st = a.steps[0]; if (!st) { if (a.on === "swing") sway(a, now); return; } if (!st.began) { st.began = now; if (st.go) st.go(a); } if (st.tick ? st.tick(a, dt, now - st.began) : now - st.began >= (st.ms || 0)) { if (a.steps[0] === st) a.steps.shift(); if (st.end) st.end(a); } }
  function sway(a, now) { a.rot = CALM ? 0 : Math.sin(now / 760 + a.born) * .13 * Math.min(1, (Date.now() - a.born) / 2600); a.x = a.ax - Math.sin(a.rot) * a.len; a.y = a.hang + Math.cos(a.rot) * a.len + 30 * a.s; }
  function wait(ms, an, keep) { return { ms: ms, go: function (a) { if (an) play(a, an); }, keep: keep }; }
  function face(d) { return { ms: 0, go: function (a) { a.dir = d; } }; }
  function walk(to) { return { go: function (a) { a.dir = to > a.x ? 1 : -1; play(a, "walk"); a.on = "floor"; }, tick: function (a, dt) { var v = (a.who === "king" ? 40 : a.who === "spirit" ? 58 : a.who === "dreads" ? 62 : 50) * a.s, d = to - a.x; a.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); settle(a); return Math.abs(to - a.x) < 1; }, end: function (a) { play(a, "idle"); } }; }
  function lookAround() { return [wait(300, "idle"), { ms: 620, go: function (a) { a.dir = -a.dir; play(a, "look"); } }, { ms: 520, go: function (a) { a.dir = -a.dir; play(a, "look"); } }, wait(260, "idle")]; }
  function hop(x, y, s, ms, on, high) { // one real jump: crouch, arc, land with a bit of dust
    return [{ ms: 110, go: function (a) { play(a, "land"); } }, { go: function (a) { a.j = { x: a.x, y: a.y, s: a.s }; a.air = true; play(a, "jump"); if (x !== a.x) a.dir = x > a.x ? 1 : -1; }, tick: function (a, dt, t) { var k = Math.min(1, t / ms), q = a.j; a.x = q.x + (x - q.x) * k; a.y = q.y + (y - q.y) * k - Math.sin(k * Math.PI) * high; a.s = q.s + (s - q.s) * k; return k >= 1; }, end: function (a) { a.air = false; a.on = on || "floor"; } },
      { ms: 150, go: function (a) { play(a, on === "ledge" ? "sit" : "land"); puff(a.x, a.y, a.s, on === "ledge" ? 4 : 10); } }];
  }
  function leave(a) { // how they go: wave, then walk off or hop back down
    if (a.leaving) return; a.leaving = true; hush(a); a.steps = [];
    var end = { ms: 0, end: gone };
    if (a.peek) { a.steps = [duck(a), end]; return; }
    if (a.on === "swing") { a.steps = [{ ms: 60 }, { tick: function (q, dt) { q.len -= dt * 420; sway(q, performance.now()); return q.len < -30; } }, end]; return; }
    if (a.on === "ledge") { a.steps = [{ ms: 200, go: function (q) { play(q, "sitlook"); } }].concat(hop(a.x + 30 * a.dir, H + 200 * a.s, a.s, 620, "floor", 60), [end]); return; }
    var right = a.x > (L + W) / 2, off = right ? W + 70 * scaleAt(W) : L - 70 * scaleAt(L);
    a.steps = [wait(700, "wave")]; if (Math.abs(off - a.x) < 460 && Math.random() < .6 || CALM) a.steps.push({ ms: 0, go: function (q) { q.clip = right ? "" : "left"; } }, walk(off), end); else a.steps = a.steps.concat(hop(a.x, H + 160 * a.s, a.s, 520, "floor", 70), [end]);
  }
  function duck(a) { var y0; return { go: function (q) { y0 = q.y; }, tick: function (q, dt, t) { q.y = y0 + Math.min(1, t / 200) * 120 * q.s; if (q.side) q.x += (q.side > 0 ? 1 : -1) * 500 * dt; return t > 200; } }; }

  // ---------- four ways in. Nobody slides. ----------
  function spotX() { // somewhere along the floor that doesn't sit on the song you're using or on somebody else
    var best = null, c = [.09, .2, .34, .5, .66, .8, .91]; c.forEach(function (f) { var x = L + (W - L) * f, s = scaleAt(x), y = floorAt(x), box = { l: x - 32 * s, r: x + 32 * s, t: y - 135 * s, b: y }, cost = Math.random() * 1500;
      document.querySelectorAll(".wv-pad,.wv-side,.btn,.fp").forEach(function (e) { var r = e.getBoundingClientRect(); cost += Math.max(0, Math.min(r.right, box.r) - Math.max(r.left, box.l)) * Math.max(0, Math.min(r.bottom, box.b) - Math.max(r.top, box.t)); });
      cast.forEach(function (a) { cost += Math.max(0, 230 - Math.abs(a.x - x)) * 60; }); if (!best || cost < best.cost) best = { x: x, cost: cost }; }); return best.x;
  }
  var ENTER = {
    walk: function (a, x) { var right = x > (L + W) / 2; a.x = right ? W + 60 * scaleAt(W) : L - 60 * scaleAt(L); a.clip = right ? "" : "left"; settle(a); a.steps = [walk(x)].concat(lookAround()); },
    pop: function (a, x) { a.x = x; settle(a); var y = a.y, s = a.s; a.y = y + 150 * s; play(a, "idle"); // the head comes up first, checks both ways, then the rest of them jumps out
      a.steps = [{ tick: function (q, dt, t) { q.y = y + (150 - 96 * Math.min(1, t / 170)) * s; return t > 170; } }].concat(lookAround(), hop(x, y, s, 460, "floor", 54 * s), [wait(300, "idle")]); },
    drop: function (a, x) { a.x = x; settle(a); var y = a.y; a.y = barBottom() - 10; a.air = true; play(a, "jump"); var v = 0; a.steps = [{ tick: function (q, dt) { v += 2300 * dt; q.y = Math.min(y, q.y + v * dt); return q.y >= y; }, end: function (q) { q.air = false; puff(q.x, q.y, q.s, 16); } }, wait(260, "land")].concat(lookAround()); },
    ledge: function (a, x, seat) { a.x = seat.x; a.s = seat.s; a.y = H + 150 * a.s; a.seat = seat; a.steps = hop(seat.x, seat.y(), seat.s, 640, "ledge", 90).concat([wait(400, "sit"), wait(900, "sitlook"), wait(200, "sit")]); },
    swing: function (a, x) { a.on = "swing"; a.s = W < 700 ? 1 : 1.5; a.ax = x; a.hang = barBottom(); a.len = 0; var len = Math.min(H * .42, 250) + 20; play(a, "sit"); a.steps = [{ tick: function (q, dt, t) { var k = Math.min(1, t / 700); q.len = len * (1 - Math.pow(1 - k, 3)); sway(q, performance.now()); return k >= 1; } }]; }
  };
  function seatOn() { // the top line of a card you can see, away from anything that's playing
    var l = [].filter.call(document.querySelectorAll(".card,.mbox,.hud,.daily,.fpost,.studios li,.foot,.empty"), function (e) { var r = e.getBoundingClientRect(); return r.width > 260 && r.top > barBottom() + 150 && r.top < H - 70 && !e.querySelector(".wv"); });
    if (!l.length) return null; var e = pick(l), r = e.getBoundingClientRect(), f = pick([.72, .82, .9]); return { el: e, f: f, x: r.left + r.width * f, s: W < 700 ? 1 : 1.25, y: function () { return e.getBoundingClientRect().top; } };
  }
  setInterval(function () { cast.forEach(function (a) { if (a.on === "ledge" && !a.leaving && a.seat && !a.seat.el.isConnected) leave(a); }); }, 400);
  window.addEventListener("scroll", function () { cast.forEach(function (a) { if (a.on === "ledge" && a.seat && !a.leaving && !a.air) { a.y = a.seat.y(); if (a.y < barBottom() + 60 || a.y > H + 20) leave(a); } if (a.on === "swing") a.hang = barBottom(); }); }, { passive: true });

  // ---------- what they do once they're here ----------
  function rest(a) { return a.on === "floor" ? "idle" : "sit"; }
  function busy(a) { // pick something to actually do
    if (a.on !== "floor") { var r = Math.random(); a.steps.push(r < .2 && !a.leaving ? wait(rnd(5200, 7800), "nap") : wait(rnd(3200, 5600), "sit"), wait(1300, "sitlook")); a.doing = r < .2 ? "nap" : a.on === "swing" ? "swing" : "sit"; return; }
    var d = Math.random(); if (d < .22) { var x = spotX(); a.doing = "stroll"; if (Math.abs(x - a.x) > 90) { a.steps.push(walk(x)); a.steps = a.steps.concat(lookAround()); return; } }
    a.doing = d < .62 ? "actA" : "actB"; a.steps.push(wait(rnd(4200, 6800), a.doing), wait(600, "idle"));
  }
  setInterval(function () { cast.forEach(function (a) { if (!a.steps.length && !a.leaving && !a.peek && !a.talking && !(chat && (chat.a === a || chat.b === a))) { if (Date.now() > a.till) leave(a); else busy(a); } }); }, 300);

  // =====================================================================
  //  TALKING
  // =====================================================================
  var used = {}, song = null, state = {}, chat = null, lastLeft = 0, quietTo = 0, mode = store("vamp-crew") || "on", tales = {};
  try { used = JSON.parse(store("vamp-crew-said") || "{}") || {}; tales = JSON.parse(store("vamp-crew-tales") || "{}") || {}; } catch (e) {}
  function facts() { var f = {}, k; for (k in state) f[k] = state[k]; f[shift()] = 1; var h = miami().min / 60; if (h >= 23 || h < 5) f.late = 1; if (h >= 5 && h < 11) f.morning = 1; if (song && song.on) { if (song.bpm) f.bpm = 1; if (song.key) f.key = 1; if (song.type) f[song.type] = 1; } return f; }
  function fill(s, x) { var v = { title: song && song.title, name: song && song.name, bpm: song && song.bpm && song.bpm + " BPM", key: song && song.key, spot: x && x.spot, color: x && x.color }, ok = true, o = s.replace(/\{(\w+)\}/g, function (_, k) { if (!v[k]) ok = false; return v[k]; }); return ok ? o : null; }
  function fits(w, f) { return !w || w.split("+").every(function (q) { return f[q]; }); }
  function deck(l, id) { var fresh = l.filter(function (x) { return !used[id(x)]; }); if (!fresh.length) { l.forEach(function (x) { delete used[id(x)]; }); fresh = l; } var x = pick(fresh); used[id(x)] = 1; store("vamp-crew-said", JSON.stringify(used)); return x; }
  function lineFor(moment, x, who) { // the closest fit usually wins, and nobody repeats till their deck runs out
    var f = facts(), on = present(); f[moment] = 1; var l = K.LINES.filter(function (q) { return (who ? q[0] === who : on[q[0]] != null) && q[1].split("+").indexOf(moment) > -1 && fits(q[1], f) && fill(q[2], x); });
    var fresh = l.filter(function (q) { return !used[q[2]]; }); if (fresh.length) l = fresh; var top = Math.max.apply(null, l.map(function (q) { return q[1].split("+").length; }).concat([0])); if (Math.random() < .7) l = l.filter(function (q) { return q[1].split("+").length === top; });
    return l.length ? deck(l, function (q) { return q[2]; }) : null;
  }
  function hush(a) { clearInterval(a.typing); a.talking = false; if (a.say) { a.say.remove(); a.say = null; } if (a.after) { clearTimeout(a.after); a.after = 0; } }
  function speak(a, text, done) {
    hush(a); if (a.dead) return; var c = K.CAST[a.who], b = el("div", "cw-say"), nm = el("b", "", c.name), tx = el("p"), x = el("button", "cw-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Send them off"); b.dataset.who = a.who;
    x.addEventListener("click", function () { chat = null; cast.slice().forEach(leave); quietTo = Date.now() + 90000; }); b.appendChild(nm); b.appendChild(tx); b.appendChild(x); layer.appendChild(b); a.say = b; a.steps = a.steps.filter(function (s) { return s.began && s.tick; });
    function finish() { clearInterval(a.typing); a.talking = false; tx.textContent = text; if (!a.leaving && !a.steps.length) play(a, a.peek ? "idle" : rest(a)); a.after = setTimeout(function () { a.after = 0; if (done) done(); else hush(a); }, 1400 + text.length * 36); }
    if (text === "...") { tx.textContent = "..."; play(a, a.on === "floor" ? "look" : "sitlook"); a.after = setTimeout(function () { a.after = 0; if (done) done(); }, 1500); return; }
    live.textContent = c.name + ": " + text; if (CALM) { finish(); return; } a.talking = true; play(a, a.on === "floor" ? "talk" : "sittalk"); var n = 0; tx.textContent = ""; a.typing = setInterval(function () { tx.textContent = text.slice(0, ++n); if (n >= text.length) finish(); }, c.speed);
  }
  function whenReady(a, f) { (function q() { if (a.dead || a.leaving) return; if (a.steps.some(function (s) { return s.tick || s.keep; }) || a.air) { setTimeout(q, 120); return; } a.steps = []; f(); })(); }

  // ---------- two people talking: single chats, and stories that pick up where they left off ----------
  function chatFor(p, q, x) {
    var f = facts(), both = function (c) { return c.with.indexOf(p) > -1 && c.with.indexOf(q) > -1; };
    var s = (K.STORIES || []).filter(function (t) { return both(t) && (tales[t.id] || 0) < t.parts.length && Date.now() - (tales[t.id + "@"] || 0) > 480000; });
    if (s.length && Math.random() < .5) { var t = pick(s), n = tales[t.id] || 0; tales[t.id] = n + 1; tales[t.id + "@"] = Date.now(); store("vamp-crew-tales", JSON.stringify(tales)); return { with: t.with, talk: t.parts[n], story: t.id }; }
    var l = K.CHATS.filter(function (c) { return both(c) && fits(c.when, f) && c.talk.every(function (u) { return fill(u[1], x); }); }); if (!l.length) return null; var tight = l.filter(function (c) { return c.when && !used[c.talk[0][1]]; }); if (tight.length && Math.random() < .7) l = tight; return deck(l, function (c) { return c.talk[0][1]; });
  }
  function talk(a, b, x) {
    var c = chatFor(a.who, b.who, x); if (!c) return false; var me = chat = { a: a, b: b, c: c }, by = {}, i = 0; by[a.who] = a; by[b.who] = b; a.till = b.till = Date.now() + 60000;
    whenReady(a, function () { whenReady(b, function () {
      if (chat !== me) return; if (a.on === "floor" && b.on === "floor") { var gap = Math.max(120, 58 * (a.s + b.s)), l = a.x < b.x ? a : b, r = l === a ? b : a; if (r.x - l.x > gap * 1.5) l.steps = [walk(Math.max(L + 50, r.x - gap))]; }
      whenReady(a, function () { whenReady(b, function () { if (a.on !== "swing") a.dir = b.x > a.x ? 1 : -1; if (b.on !== "swing") b.dir = a.x > b.x ? 1 : -1;
        (function next() { if (chat !== me || a.dead || b.dead) { hush(a); hush(b); return; } if (i >= c.talk.length) { chat = null; a.after = setTimeout(function () { hush(a); hush(b); }, 700); a.till = Date.now() + rnd(5000, 9000); b.till = a.till + rnd(1500, 5000); return; }
          var t = c.talk[i++], s = by[t[0]], o = s === a ? b : a; hush(o); play(o, rest(o)); speak(s, fill(t[1], x), function () { setTimeout(next, c.talk[i] && c.talk[i][2] === "cut" ? 40 : rnd(260, 700)); }); })();
      }); });
    }); }); return true;
  }

  // =====================================================================
  //  THE DIRECTOR
  // =====================================================================
  var BIG = { sent: 1 }; // rare moments that matter: whoever is on screen steps out, no waiting, and they show on chill too
  var CHANCE = { play: .8, end: .6, light: .85, vamp: .85, replay: .9, color: .6, mode: .9, sent: 1, studios: .7, people: .55, missions: .65, back: 1, handover: 1 };
  var seen = Date.now(), nextPeek = Date.now() + 14000, nextOut = 0, lastMoment = 0;
  ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(function (e) { window.addEventListener(e, function () { seen = Date.now(); }, { passive: true, capture: true }); });
  function ok() { var a = document.activeElement, p = document.getElementById("colors"); return mode !== "off" && document.visibilityState === "visible" && !window.VAMPY.busy() && !document.querySelector("dialog[open]") && (!p || p.hidden) && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && Date.now() > quietTo; }
  function free() { var on = present(); return WHO.filter(function (w) { return on[w] != null && !cast.some(function (a) { return a.who === w; }); }); }
  function enter(who, way, till) {
    var twin = cast.filter(function (q) { return q.who === who; })[0]; if (twin) { if (!twin.peek && !twin.leaving) return twin; gone(twin); } // never two of the same person
    edge(); var a = Actor(who), seat = null, r = Math.random(); a.till = Date.now() + (till || rnd(16000, 26000));
    if (!way) way = r < .34 ? "walk" : r < .6 ? "pop" : r < .72 ? "drop" : r < .88 ? "ledge" : "swing"; if (who === "king" && (way === "swing" || way === "drop")) way = "walk";
    if (way === "ledge") { seat = seatOn(); if (!seat || cast.some(function (q) { return q !== a && q.on === "ledge"; })) way = "pop"; } if (way === "swing" && W < 700) way = "pop"; if (CALM && way !== "ledge") way = "still";
    if (way === "still") { a.x = spotX(); settle(a); } else ENTER[way](a, way === "swing" ? L + (W - L) * pick([.3, .7, .8]) : spotX(), seat); a.way = way; return a;
  }
  function visit(moment, x, who, way) { // somebody comes out because of something
    if (!ok()) return false; var l = lineFor(moment, x, who); if (!l || cast.some(function (a) { return a.who === l[0] && !a.peek; })) return false;
    cast.slice().forEach(function (a) { if (a.peek) gone(a); }); var a = enter(l[0], way); whenReady(a, function () { speak(a, fill(l[2], x) || "...", function () { hush(a); maybeSecond(a, x); }); }); return a;
  }
  function maybeSecond(a, x) { if (mode !== "on" || cast.length > 1 || Math.random() > .75) return; second(a, x); }
  function second(a, x) { // someone they work with walks in, does their own thing, then the two of them get talking
    var f = free(); if (!f.length || a.dead || a.leaving) return false; var b = enter(pick(f), a.on === "floor" ? pick(["walk", "walk", "pop"]) : null); a.till = b.till = Date.now() + 40000;
    setTimeout(function () { if (!a.dead && !b.dead && !a.leaving && !b.leaving && ok()) { if (!talk(a, b, x)) a.till = b.till = Date.now() + 5000; } }, rnd(5200, 8200)); return b;
  }
  function peek() { // easter eggs: half a face or just a hand. Catch them and they come out.
    var f = free(); if (!f.length || CALM) return false; edge(); var a = Actor(pick(f)), k = Math.random(), x = spotX(); a.peek = true; a.till = Infinity; a.x = x; settle(a); a.s = Math.max(a.s, W < 700 ? 1 : 1.5); a.air = true; a.hit.classList.add("egg"); a.hit.setAttribute("aria-label", "Somebody's hiding here. Tap to bring them out");
    if (k < .3) { a.hand = true; play(a, "hand"); a.y = H + 50 * a.s; a.steps = [{ tick: function (q, dt, t) { q.y = H + 50 * q.s * (1 - Math.min(1, t / 160)); return t > 160; } }, wait(2600)]; }
    else if (k < .55) { a.side = 1; a.dir = -1; a.y = H + 34 * a.s; a.x = W + 40 * a.s; play(a, "look"); var tx = W + 2 * a.s; a.steps = [{ tick: function (q, dt, t) { q.x = W + 40 * q.s + (tx - W - 40 * q.s) * Math.min(1, t / 190); return t > 190; } }, wait(1500, "look"), wait(1700, "blink")]; a.rot = .12; }
    else { var up = a.who === "king" ? 104 : 92; play(a, "idle"); a.y = H + 150 * a.s; a.steps = [{ tick: function (q, dt, t) { q.y = H + (150 - up * Math.min(1, t / 170)) * q.s; return t > 170; } }, wait(900, "idle"), { ms: 700, go: function (q) { q.dir = -q.dir; play(q, "look"); } }, { ms: 800, go: function (q) { q.dir = -q.dir; play(q, "look"); } }, wait(700, "idle")]; }
    a.steps.push({ ms: 0, end: function (q) { q.steps = [duck(q), { ms: 0, end: gone }]; } }); return a;
  }
  function poked(a) {
    if (a.leaving || chat && (chat.a === a || chat.b === a)) return;
    if (a.peek) { var w = a.who, x = Math.max(L + 60, Math.min(W - 60, a.x)); gone(a); var b = Actor(w); b.till = Date.now() + 18000; b.x = x; b.s = scaleAt(x); b.y = H + 60 * b.s; b.steps = hop(x, floorAt(x), scaleAt(x), 440, "floor", 60 * b.s).concat([wait(500, "wave")]); whenReady(b, function () { var l = lineFor("caught", null, w) || lineFor("poke", null, w); speak(b, l ? l[2] : "Hm?", function () { hush(b); maybeSecond(b); }); }); return; }
    if (a.talking || a.after) return; var l = lineFor(a.doing && Math.random() < .6 ? a.doing : "poke", null, a.who) || lineFor("poke", null, a.who); a.till = Math.max(a.till, Date.now() + 9000); a.steps = a.steps.filter(function (s) { return s.tick; }); whenReady(a, function () { speak(a, l ? l[2] : "Hm?", function () { hush(a); }); });
  }
  setInterval(function () { // once a second: is it time for somebody?
    if (!ok()) { if (window.VAMPY.busy() || document.querySelector("dialog[open]")) { seen = Date.now(); nextPeek = Math.max(nextPeek, seen + 9000); } // give it a beat after a tour or a box closes
      if (cast.length && mode !== "off" && (window.VAMPY.busy() || document.querySelector("dialog[open]"))) clear(); return; }
    var now = Date.now(), still = now - seen, on = cast.filter(function (a) { return !a.leaving; }), chill = mode === "chill";
    if (!on.length) {
      if (still > (chill ? 45000 : 13000) && now - lastLeft > (chill ? 60000 : 5000)) { var l = pick(song && song.on ? ["play", song.type || "idle", shift()] : ["idle", shift(), facts().late ? "late" : "idle", facts().morning ? "morning" : "idle"]); if (Math.random() < .45) { var f = free(); if (f.length) { var a = enter(pick(f)); if (!chill) setTimeout(function () { maybeSecond(a); }, 5200); } } else if (!visit(l)) visit("idle"); }
      else if (now > nextPeek) { nextPeek = now + rnd(chill ? 90000 : 22000, chill ? 160000 : 44000); peek(); }
    } else { nextPeek = Math.max(nextPeek, now + 9000); if (!chill && on.length === 1 && !on[0].peek && still > 16000 && !on[0].steps.length === false && now - on[0].born > 12000 && !on[0].asked) { on[0].asked = true; second(on[0]); } }
  }, 1000);
  function clear() { chat = null; cast.slice().forEach(function (a) { if (a.peek) gone(a); else leave(a); }); }
  function moment(type, d) {
    d = d || {}; if (type === "play" && d.song) { song = d.song; song.on = true; } if (type === "end" || type === "stop") { if (song) song.on = false; } if (type === "stop") return;
    if (type === "vote") { if (chat) { chat = null; cast.forEach(function (a) { hush(a); a.till = Date.now() + 1500; }); } return; }
    state = {}; state[type] = 1; setTimeout(function () { delete state[type]; }, 20000);
    if (BIG[type]) { setTimeout(function () { hold(type, d, Date.now() + 90000); }, 700); return; }
    if (mode === "chill" || cast.some(function (a) { return !a.peek; }) || Date.now() - lastMoment < 12000) return;
    if (Math.random() < (CHANCE[type] || .5)) { lastMoment = Date.now(); setTimeout(function () { visit(type, d); }, type === "play" ? 2400 : 500); }
  }
  function hold(type, d, until) { if (document.querySelector("dialog[open]")) { if (Date.now() < until) setTimeout(function () { hold(type, d, until); }, 500); return; } state[type] = 1; var w = cast.length ? 1100 : 0; if (w) clear(); setTimeout(function () { visit(type, d, null, pick(["pop", "walk"])); }, w); }
  window.addEventListener("vamp:moment", function (e) { moment(e.detail.type, e.detail); });
  window.addEventListener("hashchange", function () { var h = location.hash.slice(1), m = { studios: "studios", missions: "missions", artists: "people", producers: "people", members: "people" }[h]; cast.forEach(function (a) { if (a.on === "ledge") leave(a); }); if (m) moment(m); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cast.length) clear(); });
  window.addEventListener("resize", size); size(); art();
  var been = Number(store("vamp-last") || 0); store("vamp-last", String(Date.now()));
  window.addEventListener("vampnet:ready", function () { edge(); if (been && Date.now() - been > 3600000) setTimeout(function () { visit("back"); }, 5000); });

  // =====================================================================
  //  WHO'S ON: the panel at the bottom of the sidebar
  // =====================================================================
  var panel = null, sched = store("vamp-sched") === "1", onNow = "", shiftNow = shift();
  function faceOf(w) { var c = el("canvas"), x = c.getContext("2d"), s = art(); c.width = c.height = 58; c.setAttribute("aria-hidden", "true"); function d() { x.imageSmoothingEnabled = false; x.drawImage(s.img, AN.idle[0] * FW + 29, ROW[w] * FH + (w === "king" ? 4 : 17), 58, 58, 0, 0, 58, 58); } if (s.ok) d(); else s.wait.push(d); return c; }
  function hours(w, day) { return plan(day).filter(function (b) { return b.who === w; }).map(function (b) { return clock(b.a) + " to " + clock(b.b); }); }
  function fillPanel() {
    var on = present(), sh = shift(), n = miami(), boss = BOSS[sh], later = WHO.filter(function (w) { return on[w] == null; }).map(function (w) { return [w, nextIn(w)]; }).filter(function (q) { return q[1] != null; }).sort(function (p, q) { return p[1] - q[1]; }); panel.textContent = ""; panel.dataset.shift = sh;
    var hd = el("div", "tm-h"); hd.appendChild(el("span", "", "current shift")); hd.appendChild(el("b", "", sh)); hd.appendChild(el("small", "", K.CAST[boss].name + " runs it till " + (sh === "day" ? "8 PM" : "8 AM"))); panel.appendChild(hd);
    var row = el("div", "tm-f"); WHO.slice().sort(function (p, q) { return (on[q] != null) - (on[p] != null) || (q === boss) - (p === boss); }).forEach(function (w) { var b = el("button", on[w] != null ? "in" : ""); b.type = "button"; b.appendChild(faceOf(w)); var nx = nextIn(w), t = K.CAST[w].name + (on[w] != null ? ", here till " + clock(n.min + on[w]) : ", back at " + clock(nx)); b.title = t; b.setAttribute("aria-label", t + (on[w] != null ? ". Tap to call them over" : "")); if (w === boss) b.classList.add("boss");
      b.addEventListener("click", function () { if (on[w] == null) { note.textContent = K.CAST[w].name + " is off. Back at " + clock(nx) + "."; return; } var m = document.getElementById("side"); if (m && m.classList.contains("open")) document.getElementById("menu").click(); if (mode === "off" || cast.some(function (a) { return a.who === w; })) return; quietTo = 0; var a = enter(w, pick(["walk", "pop", "pop"])); whenReady(a, function () { var l = lineFor("called", null, w) || lineFor("poke", null, w); speak(a, l ? l[2] : "Yeah?", function () { hush(a); maybeSecond(a); }); }); }); row.appendChild(b); }); panel.appendChild(row);
    var note = el("p", "tm-n", later.length ? "Next in: " + K.CAST[later[0][0]].name + " at " + clock(later[0][1]) : "Everybody's here"); note.setAttribute("aria-live", "polite"); panel.appendChild(note);
    var tg = el("button", "fold", "schedule"); tg.type = "button"; tg.setAttribute("aria-expanded", sched ? "true" : "false"); tg.setAttribute("aria-controls", "tm-s"); var ul = el("ul", "tm-s"); ul.id = "tm-s"; ul.hidden = !sched;
    tg.addEventListener("click", function () { sched = !sched; store("vamp-sched", sched ? "1" : "0"); ul.hidden = !sched; tg.setAttribute("aria-expanded", sched ? "true" : "false"); if (sched) ul.scrollIntoView({ block: "nearest" }); });
    ["rex", "silver", "dino", "girl", "king", "fang", "dreads", "spirit"].forEach(function (w) { var li = el("li", on[w] != null ? "in" : ""), tr = el("i"), st = n.min < 480 ? -1 : 0; li.appendChild(faceOf(w)); var d = el("div"); d.appendChild(el("b", "", K.CAST[w].name)); d.appendChild(el("span", "", hours(w, n.day + (on[w] != null && !plan(n.day).some(function (b) { return b.who === w && n.min >= b.a && n.min < b.b; }) ? -1 : 0)).join(", then "))); d.appendChild(tr); li.appendChild(d);
      [[st, 0], [st + 1, 1440]].forEach(function (q) { plan(n.day + q[0]).forEach(function (b) { if (b.who !== w) return; var o = 480, a1 = Math.max(0, b.a + q[1] - o), b1 = Math.min(1440, b.b + q[1] - o); if (b1 <= a1) return; var bar = el("u"); bar.style.left = a1 / 14.4 + "%"; bar.style.width = (b1 - a1) / 14.4 + "%"; tr.appendChild(bar); }); }); var now = el("em"); now.style.left = ((n.min - 480 + 1440) % 1440) / 14.4 + "%"; tr.appendChild(now); ul.appendChild(li); });
    ul.appendChild(el("li", "tm-x", "Miami time. Hours move around every day.")); panel.appendChild(tg); panel.appendChild(ul);
  }
  function tickPanel() { var k = Object.keys(present()).join() + shift() + (sched ? miami().min : ""); if (panel && k !== onNow && !(panel.contains(document.activeElement) && document.activeElement !== document.body)) { onNow = k; fillPanel(); }
    var sh = shift(); if (sh !== shiftNow) { shiftNow = sh; if (mode === "on" && ok()) { clear(); setTimeout(function () { var a = enter(BOSS[sh], "walk", 40000), o = BOSS[sh === "day" ? "night" : "day"]; if (present()[o] != null) { var b = enter(o, "walk", 40000); setTimeout(function () { talk(a, b); }, 5200); } }, 1500); } } }
  setInterval(tickPanel, 15000);

  // ---------- crew switch: on, chill (rarely, no chats), off (nobody, and Vampy lies still) ----------
  function setMode(m) { mode = m; store("vamp-crew", m); if (m === "off") clear(); window.VAMPY.rest(m === "off"); }
  if (mode === "off") setTimeout(function () { window.VAMPY.rest(true); }, 1200);
  K.mode = function (m) { if (m) setMode(m); return mode; };
  K.panel = function () { if (!panel) { panel = el("section", "team"); panel.setAttribute("aria-label", "Who's on shift"); fillPanel(); onNow = ""; } return panel; };
  K.shift = shift; K.present = present;
  K.spark = function (x, y) { // bits of music TEMPO leaves behind it
    if (CALM) return; var c = window.VAMPT.get(), n = Math.random() < .3; dust.push({ x: x, y: y, vx: rnd(-8, 8), vy: rnd(6, 26), a: 1, z: n ? 3 : 2, c: window.VAMPT.rgb(Math.random() < .5 ? c.wl : c.wv).join(","), d: .9, sway: 10, note: n }); wake();
  };
  K.test = { visit: visit, enter: enter, peek: peek, talk: function (p, q) { var a = enter(p, "pop", 60000), b = enter(q, "walk", 60000); setTimeout(function () { talk(a, b); }, 4200); return [a, b]; }, cast: function () { return cast; }, here: function () { return cast.map(function (a) { return a.who; }); }, chatting: function () { return !!chat; }, speak: speak, clear: clear, leave: leave, plan: plan, clock: clock, time: function (min) { fake = min; onNow = ""; tickPanel(); } };
})();
