// TEMPO: the ball of light that floats around the site. A small storm planet made of music: staff lines for rings,
// notes and the six things VAMP is about in orbit, and every so often King Vamp's or Chief Rex's face rolls through the clouds.
// It has no button. It floats wherever you left it: pick it up and drop it anywhere, and it stays there. Tap it and it talks.
// Two secrets: drop it on somebody from the crew and it takes them. Tap it seven times fast and it gets what's coming (fx.js).
// What it says lives in leads-lines.js (TEMPO and SIDE) and PILLARS below.
(function () {
  "use strict";
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    NAME = "TEMPO",
    N = 104,
    C = 52,
    R = 19;
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  }
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x) e.textContent = x;
    return e;
  }
  // the pillars: tap it and it tells you one, then takes you there
  var PILLARS = [
    { id: "music", say: "Music. It starts with one song or one beat.", go: "feed", cta: "hear what's up" },
    { id: "create", say: "Creation. You made something today. Show the rough one.", act: "up", cta: "upload it" },
    {
      id: "video",
      say: "Video. People remember what they saw while they heard it. Post a frame of it.",
      act: "post",
      cta: "post it",
    },
    {
      id: "listen",
      say: "Listening. Tap the part of a song that gets you. The artist sees it.",
      go: "feed",
      cta: "go listen",
    },
    { id: "people", say: "People. Nobody up here did it alone.", go: "artists", cta: "meet somebody" },
    {
      id: "compete",
      say: "Championships. One beat, one deadline, real money.",
      go: "championships",
      cta: "see what's open",
    },
  ];
  // what it points at on its own, once each, when you've been still for a bit
  var TIPS = {
    feed: [
      { id: "play", hit: ".sv .fp", say: "Press play. I'll keep the time." },
      { id: "wave", hit: ".wv-pad", say: "Every square's a vote. Top for LIGHT, bottom for VAMP. You get 24 a song." },
      { id: "sides", hit: ".wv-seek", say: "This line skips through the song. The squares are for voting." },
    ],
    news: [
      { id: "next", hit: ".side .next", say: "There's money on this one." },
      { id: "shift", hit: ".team .tm-f", say: "That's who's here right now. Tap a face and they'll come over." },
    ],
    missions: [{ id: "mission", hit: ".mbox", say: "Read the rules, grab the beat, come back with something." }],
    artists: [{ id: "row", hit: ".ls a", say: "Open somebody's page. Their songs are in there." }],
    producers: [{ id: "row", hit: ".ls a", say: "Need a beat? Start with a person." }],
    any: [{ id: "mode", hit: "#mode", say: "Star or wing. Pick who's winning." }],
  };
  // little pixel pictures
  var GL = {
    music: ["..www", "..w.w", "..w.w", "www.w", "www.."],
    create: ["....ww", "...www", "..www.", ".www..", "ww....", "w....."],
    video: ["wwww..", "wwww.w", "wwwwww", "wwww.w", "wwww.."],
    listen: [".www.", "w...w", "w...w", "ww.ww", "ww.ww"],
    people: [".w..w.", "wwwwww", ".w..w.", "wwwwww", "wwwwww"],
    compete: ["..w..", "wwwww", ".www.", ".w.w.", "w...w"],
  };
  var FACE = {
    king: [
      "....w....w....w....",
      "...www..www..www...",
      "...wwwwwwwwwwwww...",
      "...wwwwwwwwwwwww...",
      "...................",
      ".wwwwwwww.wwwwwwww.",
      ".w..ww..www..ww..w.",
      ".w..ww..w.w..ww..w.",
      ".wwwwwwww.wwwwwwww.",
      "...................",
      "w.................w",
      ".ww.............ww.",
      "..wwww.......wwww..",
      "...w.wwwwwwwww.w...",
      "...w...w...w...w...",
    ],
    rex: [
      "...wwwwwwww........",
      "..wwwwwwwwwww......",
      ".w.w.w.w.w.www.....",
      "...................",
      ".wwwwwwwwwwwwww....",
      ".w....ww.w...ww....",
      ".ww...ww.ww..ww....",
      "..wwwww...wwww.....",
      "................ww.",
      "wwwwwwwwwwwwwwwwwww",
      "w.w.w.w.w.w.w.w.w.w",
      "..................w",
      ".w.w.w.w.w.w.w.w.w.",
      ".wwwwwwwwwwwwwwwww.",
    ],
  };
  var on = store("vamp-orb") !== "0",
    box = el("button", "orb"),
    cv = el("canvas"),
    g = cv.getContext("2d"),
    ring = el("div", "orb-ring"),
    say = el("div", "orb-say"),
    line = el("p"),
    go = el("button", "orb-go"),
    hide = el("button", "cw-x", "✕"),
    live = el("span", "sr");
  box.type = go.type = hide.type = "button";
  box.setAttribute("aria-label", NAME + ", a small planet. Tap to talk. Drag it, or use the arrow keys, to move it");
  hide.setAttribute("aria-label", "Close");
  cv.width = cv.height = N;
  cv.setAttribute("aria-hidden", "true");
  ring.setAttribute("aria-hidden", "true");
  live.setAttribute("aria-live", "polite");
  box.appendChild(cv);
  say.appendChild(el("b", "", NAME));
  say.appendChild(line);
  say.appendChild(go);
  say.appendChild(hide);
  say.hidden = ring.hidden = true;
  [ring, box, say, live].forEach(function (e) {
    document.body.appendChild(e);
  });

  // sphere lookup, worked out once
  var px = [],
    i,
    j;
  for (j = -R; j <= R; j++)
    for (i = -R; i <= R; i++) {
      var q = i * i + j * j;
      if (q <= R * R + 4) {
        var z = Math.sqrt(Math.max(0, R * R - q));
        px.push([C + i, C + j, Math.atan2(i, z || 0.01), Math.asin(Math.max(-1, Math.min(1, j / R))), z / R]);
      }
    }
  var img = g.createImageData(N, N),
    D = img.data,
    rot = 0,
    flash = [0, 0],
    bolt = 0,
    face = null,
    faceAt = 4,
    faceNo = 0,
    tt = 0,
    x = innerWidth + 120,
    y = innerHeight * 0.3,
    from = null,
    to = null,
    tm = 0,
    dur = 1,
    rest = 0,
    target = null,
    tipOpen = false,
    pil = Math.floor(Math.random() * 6),
    still = Date.now(),
    last = 0,
    acc = 0,
    trail = 0,
    sparks = [],
    pop = 0;
  for (i = 0; i < 26; i++)
    sparks.push([
      Math.random() * 6.28,
      22 + Math.random() * 27,
      0.25 + Math.random() * 0.9,
      Math.random() * 1.2 - 0.6,
      Math.random() < 0.5,
    ]);
  function put(a, b, c, al) {
    a |= 0;
    b |= 0;
    if (a < 0 || b < 0 || a >= N || b >= N) return;
    var k = (b * N + a) * 4;
    if (al < 1 && D[k + 3]) {
      D[k] += (c[0] - D[k]) * al;
      D[k + 1] += (c[1] - D[k + 1]) * al;
      D[k + 2] += (c[2] - D[k + 2]) * al;
      D[k + 3] = 255;
    } else {
      D[k] = c[0];
      D[k + 1] = c[1];
      D[k + 2] = c[2];
      D[k + 3] = 255 * al;
    }
  }
  function glyph(rows, a, b, c, al) {
    for (var v = 0; v < rows.length; v++)
      for (var u = 0; u < rows[v].length; u++) if (rows[v][u] === "w") put(a + u, b + v, c, al);
  }
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function draw(dt) {
    var th = VAMPT.get(),
      A = VAMPT.rgb(th.light),
      V = VAMPT.rgb(th.vamp),
      day = window.VAMPCREW && VAMPCREW.shift ? VAMPCREW.shift() === "day" : false,
      b = window.VAMPBEAT ? VAMPBEAT() : null,
      beat = b ? Math.max(0, 1 - (b.phase % 1) * 3) : 0,
      dark = [16, 7, 22],
      white = [255, 250, 244];
    var pal = day
      ? [mix(dark, V, 0.25), mix(V, A, 0.3), mix(V, A, 0.75), A, mix(A, white, 0.7)]
      : [mix(dark, V, 0.15), mix(dark, V, 0.6), V, mix(V, A, 0.55), mix(A, white, 0.5)];
    tt += dt * (1 + beat * 1.6 + flash[0] + flash[1]);
    rot += dt * (0.42 + beat * 0.8 + pop);
    D.fill(0);
    bolt -= dt;
    if (bolt < -2.6 - Math.random() * 5) bolt = 0.16;
    pop *= Math.exp(-dt * 2.5);
    faceAt -= dt;
    if (faceAt < 0 && !face) {
      faceNo++;
      var boss = day ? "rex" : "king",
        other = day ? "king" : "rex";
      face = { m: FACE[faceNo % 3 ? boss : other], x: -1.9 };
    }
    if (face) {
      face.x += dt * (Math.abs(face.x) < 0.5 ? 0.28 : 0.75);
      if (face.x > 1.9) {
        face = null;
        faceAt = 7 + Math.random() * 8;
      }
    }
    var tilt = 0.32,
      k,
      p;
    function orbit(front) {
      // five staff lines around it, notes riding on them
      for (var s = 0; s < 5; s++) {
        var rx = 31 + s * 2.6,
          ry = 7 + s * 1.5,
          c = s % 2 ? A : V;
        for (var a = 0; a < 210; a++) {
          var an = (a / 210) * 6.283;
          if (Math.sin(an) > 0 !== front) continue;
          var ex = Math.cos(an) * rx,
            ey = Math.sin(an) * ry + Math.sin(an * 3 + tt * 2 + s) * (0.6 + beat * 1.6);
          if ((a + Math.floor(tt * 14)) % 9 === 0) continue;
          put(
            C + ex * Math.cos(tilt) - ey * Math.sin(tilt),
            C + ex * Math.sin(tilt) + ey * Math.cos(tilt),
            c,
            front ? 0.85 : 0.4,
          );
        }
      }
      for (var n = 0; n < 6; n++) {
        var t = tt * 0.55 + n * 1.047;
        if (Math.sin(t) > 0 !== front) continue;
        var u = Math.cos(t) * (34 + (n % 3) * 2.5),
          w = Math.sin(t) * (9 + (n % 3) * 1.5),
          gx = C + u * Math.cos(tilt) - w * Math.sin(tilt),
          gy = C + u * Math.sin(tilt) + w * Math.cos(tilt);
        var id = PILLARS[n].id,
          G = n % 2 ? GL[id] : GL[id];
        for (k = 0; k < 4; k++)
          glyph(G, gx - 3 + [1, -1, 0, 0][k], gy - 3 + [0, 0, 1, -1][k], [10, 5, 14], front ? 1 : 0.6);
        glyph(G, gx - 3, gy - 3, front ? white : mix(A, dark, 0.35), 1);
      }
    }
    orbit(false);
    for (k = 0; k < px.length; k++) {
      // the storm
      p = px[k];
      var lon = p[2] + rot,
        lat = p[3] + 0.22 * p[2],
        sw = Math.sin(lon * 2 + lat * 3 + tt * 0.5),
        v =
          Math.sin(lat * 7.5 + 1.7 * sw + tt * 0.35) +
          0.55 * Math.sin(lon * 5 - tt * 1.1 + lat * 9 + sw * 2) +
          (p[4] - 0.55) * 1.5 -
          (p[2] > 0.5 ? 0.5 : 0) +
          beat * 0.8 +
          flash[0] * 1.6;
      if (face) {
        var fx = Math.round(((p[2] - face.x) / 1.75) * 19 + 9.5),
          fy = Math.round((p[3] / 1.75) * 15 + 7.5),
          row = face.m[fy];
        if (row && row[fx] === "w") v += 2.6;
        else if (row && fx >= 0 && fx < 19) v -= 0.9;
      }
      var q = Math.max(0, Math.min(4, Math.floor((v + 1.6) * 1.25 + ((p[0] + p[1]) % 2 ? 0.35 : 0)))),
        c = pal[q];
      if (flash[1] > 0.05) c = mix(c, V, flash[1] * 0.6);
      put(p[0], p[1], c, 1);
    }
    for (k = 0; k < 100; k++) {
      var an = (k / 100) * 6.283;
      put(C + Math.cos(an) * (R + 1.2), C + Math.sin(an) * (R + 1.2), k % 2 ? A : mix(A, white, 0.5), 0.8);
      if (k % 2) put(C + Math.cos(an) * (R + 3 + beat * 2), C + Math.sin(an) * (R + 3 + beat * 2), day ? A : V, 0.5);
    }
    if (bolt > 0) {
      var bx = C - 8 + Math.sin(tt * 40) * 6,
        by = C - R + 4;
      for (k = 0; k < 24; k++) {
        put(bx, by, white, 1);
        put(bx + 1, by, A, 1);
        by++;
        bx += [1, -1, 0, 2, -2, 1][(k * 7 + ((tt * 9) | 0)) % 6];
      }
    }
    orbit(true);
    sparks.forEach(function (s) {
      s[0] += dt * s[2] * (1 + beat * 2);
      var r2 = s[1] + pop * 6,
        e = Math.sin(s[0]) * r2 * 0.9;
      put(
        C + Math.cos(s[0]) * r2,
        C + e * Math.cos(s[3]) + Math.cos(s[0]) * s[3] * 8,
        s[4] ? A : V,
        0.5 + 0.5 * Math.abs(Math.sin(s[0] * 5)),
      );
    });
    flash[0] *= Math.exp(-dt * 2.4);
    flash[1] *= Math.exp(-dt * 2.4);
    g.putImageData(img, 0, 0);
  }

  // ---------- drifting ----------
  function Z() {
    return innerWidth < 700 ? 1 : 1.75;
  }
  function free(px2, py2) {
    var s = N * Z() * 0.7,
      bad = 0;
    document
      .querySelectorAll(".wv-pad,.btn,.fp,.cw-say,.vampy,.fake-in,.wv-go,h1,.lead,.path,h2,h3,.ls .nm,.hero,.hud,.md p")
      .forEach(function (e) {
        var r = e.getBoundingClientRect();
        bad +=
          Math.max(0, Math.min(r.right, px2 + s / 2) - Math.max(r.left, px2 - s / 2)) *
          Math.max(0, Math.min(r.bottom, py2 + s / 2) - Math.max(r.top, py2 - s / 2));
      });
    return bad;
  }
  // ---------- where it lives: wherever you dropped it last ----------
  var out = true,
    force = false,
    passes = 0,
    sc = 0,
    mode = "in", // in, coming, out, going, pass, grab, hit, gone
    grab = null,
    spot = null, // [across, down], 0 to 1, so it lands in the same place on any screen
    drag = null,
    squeeze = 1;
  try {
    spot = JSON.parse(store("vamp-orb-at") || "null");
  } catch (e) {}
  function home() {
    var w = innerWidth,
      h = innerHeight,
      m = w < 700 ? 34 : 48,
      p = spot || (w < 700 ? [1, 0.7] : [0.965, 0.72]);
    return [Math.max(m, Math.min(w - m, p[0] * w)), Math.max(m + 56, Math.min(h - m, p[1] * h))];
  }
  x = home()[0];
  y = home()[1];
  function settle(a, b) {
    spot = [Math.round((a / innerWidth) * 1000) / 1000, Math.round((b / innerHeight) * 1000) / 1000];
    store("vamp-orb-at", JSON.stringify(spot));
  }
  function roost() {
    return innerWidth < 700 ? [innerWidth * 0.62, innerHeight * 0.4] : [innerWidth * 0.74, innerHeight * 0.42];
  }
  function goTo(p, d, bend) {
    from = [x, y, (x + p[0]) / 2 + (bend || 0), Math.min(y, p[1]) - 60 - Math.random() * 60];
    to = p;
    tm = 0;
    dur = CALM ? 0.01 : d;
  }
  function letOut(talk) {
    if (!on || mode !== "in") return false;
    var h = home();
    x = h[0];
    y = h[1];
    out = false;
    mode = "coming";
    pop = 4;
    goTo(roost(), 1.5, -120);
    after = function () {
      mode = "out";
      if (talk) hello();
    };
    return true;
  }
  function putBack() {
    if (mode === "in" || mode === "gone" || mode === "hit") return;
    shutUp();
    grab = null;
    mode = "going";
    var h = home();
    goTo(h, 1.1, 60);
    after = function () {
      mode = "in";
      out = true;
    };
    if (CALM) {
      mode = "in";
      out = true;
      to = null;
    }
  }
  // it gets bigger and spins up when you reach for it
  var near = false;
  ["pointerenter", "focus"].forEach(function (v) {
    box.addEventListener(v, function () {
      near = true;
      pop = Math.max(pop, 2.2);
    });
  });
  ["pointerleave", "blur"].forEach(function (v) {
    box.addEventListener(v, function () {
      near = false;
    });
  });
  var after = null;
  // pick it up, carry it, let go. Let go over somebody and it helps itself
  box.addEventListener("pointerdown", function (e) {
    if (e.button || force || (mode !== "in" && mode !== "pass" && mode !== "out")) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, on: false, l: [] };
    try {
      box.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  box.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
      drag.on = true;
      drag.dx = x - drag.x0;
      drag.dy = y - drag.y0;
      if (mode === "pass" && window.VAMPS && VAMPS.caughtOrb) VAMPS.caughtOrb();
      to = null;
      after = null;
      mode = "in";
      close();
      pop = 5;
      box.classList.add("held");
    }
    x = e.clientX + drag.dx;
    y = e.clientY + drag.dy;
    drag.l.push([e.clientX, e.clientY, performance.now()]);
    if (drag.l.length > 6) drag.l.shift();
  });
  function drop(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag;
    drag = null;
    box.classList.remove("held");
    if (!d.on) return;
    dropped = performance.now();
    var l = d.l,
      a = l[0],
      b = l[l.length - 1],
      dt = Math.max(16, b[2] - a[2]),
      vx = ((b[0] - a[0]) / dt) * 1000,
      vy = ((b[1] - a[1]) / dt) * 1000,
      who = window.VAMPCREW && VAMPCREW.under ? VAMPCREW.under(x, y) : null;
    if (who && VAMPCREW.abduct) {
      settle(x, y);
      setTimeout(function () {
        VAMPCREW.abduct(who);
      }, 60);
      return;
    }
    // let go while you're moving and it glides a little
    var glide = CALM || Math.hypot(vx, vy) < 260 ? 0 : 0.22;
    settle(x + Math.max(-260, Math.min(260, vx * glide)), y + Math.max(-260, Math.min(260, vy * glide)));
    pop = 3;
    if (!store("vamp-orb-moved")) {
      store("vamp-orb-moved", "1");
      tell("Okay. I live here now.", "", null);
    }
  }
  var dropped = 0;
  box.addEventListener("pointerup", drop);
  box.addEventListener("pointercancel", drop);
  box.addEventListener("keydown", function (e) {
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!k || mode !== "in") return;
    e.preventDefault();
    var h = home();
    settle(h[0] + k[0] * 40, h[1] + k[1] * 40);
  });
  function pass(now) {
    // now and then it goes for a lap by itself and comes home
    if (
      !on ||
      mode !== "in" ||
      force ||
      tipOpen ||
      document.hidden ||
      CALM ||
      (!now &&
        ((window.VAMPY && VAMPY.busy()) ||
          document.querySelector("dialog[open]") ||
          (window.VAMPCREW && VAMPCREW.locked && VAMPCREW.locked())))
    )
      return false;
    var h = home(),
      W = innerWidth,
      H = innerHeight;
    x = h[0];
    y = h[1];
    out = false;
    mode = "pass";
    passes++;
    var left = innerWidth < 700 ? -70 : -140;
    from = [x, y, W * 0.55, H * 0.02];
    to = [left, H * (0.25 + Math.random() * 0.35)];
    tm = 0;
    dur = W < 700 ? 8 : 11;
    after = function () {
      x = W + (W < 700 ? 70 : 140);
      y = H * 0.3;
      from = [x, y, W * 0.95, H * 0.35];
      to = home();
      tm = 0;
      dur = 2.6;
      mode = "going";
      after = function () {
        mode = "in";
        out = true;
      };
    };
    return true;
  }
  function off() {
    if (mode === "out" || (mode === "pass" && !to)) {
      if (mode === "pass") putBack();
    }
  }
  (function again() {
    setTimeout(
      function () {
        pass();
        again();
      },
      (passes ? 200000 : 50000) + Math.random() * (passes ? 120000 : 15000),
    );
  })();
  // the crew borrows it to take somebody. cb gets { at(): where it is, tap: called when you hit it, done(line) }
  function borrow(ax, ay, cb) {
    if (!on || CALM || force || tipOpen || grab || mode === "coming" || mode === "going" || mode === "pass")
      return false;
    var was = mode;
    if (mode === "in") {
      var h = home();
      x = h[0];
      y = h[1];
      out = false;
    }
    mode = "grab";
    goTo([ax, ay], 1.7, 80);
    var g2 = (grab = {
      at: function () {
        return [x, y];
      },
      tap: null,
      done: function (line) {
        grab = null;
        mode = "out";
        if (line) tell(line, "", null);
        setTimeout(
          function () {
            if (was === "in" && mode === "out") putBack();
            else if (mode === "out") goTo(roost(), 2);
          },
          line ? 4200 : 700,
        );
      },
    });
    after = function () {
      if (grab === g2) {
        flash[0] = 1.4;
        pop = 5;
        cb(g2);
      }
    };
    return true;
  }
  // ---------- the hit: three jets find it, it blows up, it's gone for about a minute, then it puts itself back together ----------
  var lost = 0; // when it comes back, 0 if it's here
  function pixels() {
    // the planet as it looks this second, one entry per pixel
    var l = [];
    px.forEach(function (p) {
      var k = (p[1] * N + p[0]) * 4;
      if (D[k + 3]) l.push([p[0] - C, p[1] - C, [D[k], D[k + 1], D[k + 2]]]);
    });
    return l;
  }
  function shake(n) {
    var m = document.getElementById("main"),
      t0 = performance.now();
    if (!m) return;
    (function tick(now) {
      var k = 1 - (now - t0) / (260 + n * 45);
      if (k <= 0) {
        m.style.translate = "";
        return;
      }
      m.style.translate =
        Math.round((Math.random() * 2 - 1) * n * k) + "px " + Math.round((Math.random() * 2 - 1) * n * k) + "px";
      requestAnimationFrame(tick);
    })(t0);
  }
  function attack() {
    if (!on || CALM || !window.VAMPFX || VAMPFX.busy() || force || grab || lost || (mode !== "in" && mode !== "out"))
      return false;
    close();
    if (mode === "in") {
      var h = home();
      x = h[0];
      y = h[1];
      out = false;
    }
    mode = "hit";
    store("vamp-orb-hit", String(Date.now()));
    window.dispatchEvent(new CustomEvent("vamp:tempo", { detail: "incoming" }));
    var small = innerWidth < 700;
    goTo([innerWidth * (small ? 0.5 : 0.57), innerHeight * (small ? 0.4 : 0.42)], 1.5, -90);
    after = function () {
      say.classList.add("mute");
      tell(
        ["Do you hear that?", "Hold on. Is that for me?", "Nobody move. I owe some people some gravity."][
          Math.floor(Math.random() * 3)
        ],
        "",
        null,
      );
      setTimeout(close, 2300);
      VAMPFX.strike({
        at: function () {
          return [x, y + Math.sin(tt * 1.3) * 5];
        },
        r: R * Z() * 1.45,
        px: Z() * 1.45,
        pixels: pixels,
        shake: shake,
        hit: function () {
          flash[0] = 1.3;
          pop = 4;
        },
        // right before it goes it caves in on itself
        cave: function (k) {
          squeeze = 1 - k * 0.72;
        },
        boom: function () {
          squeeze = 1;
          mode = "gone";
          lost = Date.now() + 50000 + Math.random() * 25000;
          window.dispatchEvent(new CustomEvent("vamp:tempo", { detail: "boom" }));
        },
        dust: function (at) {
          if (window.VAMPS && VAMPS.dust) VAMPS.dust(at);
        },
        end: function () {
          sc = 0;
          setTimeout(comeBack, Math.max(1000, lost - Date.now()));
        },
      });
    };
    return true;
  }
  function comeBack() {
    if (!lost) return;
    if (document.hidden || (window.VAMPY && VAMPY.busy()) || document.querySelector("dialog[open]")) {
      setTimeout(comeBack, 4000);
      return;
    }
    VAMPFX.gather({
      at: home,
      r: R * Z() * 0.6,
      done: function () {
        lost = 0;
        mode = "in";
        out = true;
        pop = 7;
        flash[0] = 1.5;
        setTimeout(function () {
          if (mode !== "in" || drag) return;
          tell(
            (window.VAMPS && VAMPS.tempoBack && VAMPS.tempoBack()) ||
              "I'm fine. I do that. It's mostly for the exercise.",
            "",
            null,
          );
        }, 500);
      },
    });
  }
  // almost never by itself: one visit in twelve, and not again for three days. The rest is up to whoever keeps poking it
  if (Math.random() < 1 / 12 && Date.now() - (+store("vamp-orb-hit") || 0) > 3 * 864e5)
    setTimeout(
      function wait() {
        if (
          document.hidden ||
          tipOpen ||
          drag ||
          (window.VAMPY && VAMPY.busy()) ||
          document.querySelector("dialog[open],.cw-say") ||
          (window.VAMPCREW && VAMPCREW.locked && VAMPCREW.locked()) ||
          /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") ||
          !attack()
        )
          setTimeout(wait, 5000);
      },
      180000 + Math.random() * 300000,
    );
  function fly(a, b, quick) {
    from = [x, y, x + (a - x) * 0.5 + (Math.random() - 0.5) * 220, y + (b - y) * 0.5 - 60 - Math.random() * 120];
    to = [a, b];
    tm = 0;
    dur = Math.max(quick ? 0.9 : 2.6, Math.hypot(a - x, b - y) / (quick ? 620 : 190));
  }
  function move(dt) {
    if (to) {
      tm = Math.min(1, tm + dt / dur);
      var e = tm < 0.5 ? 2 * tm * tm : 1 - Math.pow(-2 * tm + 2, 2) / 2,
        u = 1 - e;
      x = u * u * from[0] + 2 * u * e * from[2] + e * e * to[0];
      y = u * u * from[1] + 2 * u * e * from[3] + e * e * to[1];
      trail += dt;
      if (trail > 0.07 && window.VAMPCREW && VAMPCREW.spark) {
        trail = 0;
        VAMPCREW.spark(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 26);
      }
      if (tm >= 1) {
        to = null;
        if (target) arrive();
        else if (after) {
          var f0 = after;
          after = null;
          f0();
        }
      }
    }

    if (mode === "in" && !force && !to && !target) {
      // at rest where you left it, or in your hand
      var h0 = home();
      if (!drag || !drag.on) {
        var e0 = Math.min(1, dt * 7);
        x += (h0[0] - x) * (CALM ? 1 : e0);
        y += (h0[1] - y) * (CALM ? 1 : e0);
      }
    }
    var want =
      mode === "in"
        ? drag && drag.on
          ? 0.95
          : tipOpen
            ? 0.85
            : near
              ? 0.78
              : 0.54
        : mode === "going"
          ? 0.6
          : mode === "hit"
            ? 1.45
            : mode === "grab"
              ? 1.25
              : near && mode === "out"
                ? 1.3
                : 1;
    want *= squeeze;
    sc += (want - sc) * Math.min(1, dt * (near || squeeze < 1 ? 9 : 4));
    var z2 = Z(),
      bob = CALM ? 0 : Math.sin(tt * 1.3) * 5;
    box.style.transform =
      "translate(" +
      Math.round(x - (N * z2) / 2) +
      "px," +
      Math.round(y - (N * z2) / 2 + bob) +
      "px) scale(" +
      sc.toFixed(3) +
      ")";
  }
  function frame(now) {
    if (!on) return;
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (document.hidden) return;
    var away = (window.VAMPY && VAMPY.busy()) || document.querySelector("dialog[open]");
    box.classList.toggle("away", !force && ((!!away && mode !== "hit") || mode === "gone"));
    if (away && !force && mode !== "hit") {
      if (tipOpen) close();
      return;
    }
    if (mode !== "gone") move(CALM ? 1 : dt);
    acc += dt;
    if (acc > (mode === "in" && !force && !near && !drag ? 0.09 : innerWidth < 700 ? 0.06 : 0.045)) {
      draw(CALM ? 0 : acc);
      acc = 0;
    }
    if (tipOpen) seat();
  }

  // ---------- pointing things out ----------
  function seat() {
    var w = say.offsetWidth,
      h = say.offsetHeight,
      z2 = Z(),
      a = x + 40 * z2 + w < innerWidth - 8 ? x + 36 * z2 : Math.max(8, x - 36 * z2 - w),
      b = Math.max(8, Math.min(innerHeight - h - 8, y - h / 2));
    a = Math.max(8, Math.min(innerWidth - w - 8, a));
    if (innerWidth < 700) {
      a = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
      b = y + 46 + h < innerHeight ? y + 46 : y - 46 - h;
    }
    say.style.transform = "translate(" + Math.round(a) + "px," + Math.round(b) + "px)";
    if (target && target.isConnected) {
      var r = target.getBoundingClientRect(),
        s = ring.style;
      s.left = r.left - 6 + "px";
      s.top = r.top - 6 + "px";
      s.width = r.width + 12 + "px";
      s.height = r.height + 12 + "px";
    }
  }
  var act = null,
    shut = 0;
  var more = el("div", "cw-a");
  say.insertBefore(more, go);
  function tell(text, cta, f, list) {
    box.classList.remove("away");
    more.textContent = "";
    (list || []).forEach(function (q) {
      var b = el("button", "", q[0]);
      b.type = "button";
      b.addEventListener("click", function () {
        var n = q[1]();
        if (n) tell(n.say, n.cta, n.act, n.pick);
        else close();
      });
      more.appendChild(b);
    });
    line.textContent = text;
    live.textContent = NAME + ": " + text;
    go.hidden = !cta;
    go.textContent = cta || "";
    act = f;
    say.hidden = false;
    tipOpen = true;
    seat();
    clearTimeout(shut);
    shut = setTimeout(close, (list ? 26000 : 6500) + text.length * 30);
  }
  function close() {
    clearTimeout(shut);
    say.hidden = ring.hidden = true;
    tipOpen = false;
    target = null;
  }
  function shutUp() {
    if (tipOpen) close();
  }
  function hello() {
    var c = window.VAMPS && VAMPS.tempo ? VAMPS.tempo() : null;
    if (c) {
      tell(c.say, c.cta, c.act, c.pick || (c.bare ? null : asks()));
      return;
    }
    var p = PILLARS[pil++ % PILLARS.length];
    tell(
      p.say,
      p.cta,
      function () {
        if (p.go) location.hash = "#" + p.go;
        else document.getElementById(p.act).click();
      },
      asks(),
    );
  }
  function asks() {
    if (CALM) return null;
    // for anybody who can't drag
    return [
      [
        "Go sit somewhere else",
        function () {
          var c = [
              [0.965, 0.72],
              [0.6, 0.3],
              [0.3, 0.8],
              [0.8, 0.2],
            ],
            h = home(),
            i = 0;
          c.forEach(function (q, k) {
            if (Math.hypot(q[0] * innerWidth - h[0], q[1] * innerHeight - h[1]) < 60) i = k + 1;
          });
          spot = c[i % c.length];
          store("vamp-orb-at", JSON.stringify(spot));
          return { say: "Here? Fine. You can also just pick me up." };
        },
      ],
    ];
  }
  function arrive() {
    if (!target || !target.isConnected) {
      close();
      return;
    }
    ring.hidden = false;
    pop = 2;
    tell(target.orbSay, "", null);
  }
  function guide(e, text) {
    if (!on || !e) return false;
    close();
    target = e;
    e.orbSay = text;
    var r = e.getBoundingClientRect(),
      z2 = Z(),
      a =
        r.right + 60 * z2 < innerWidth
          ? r.right + 44 * z2
          : r.left - 60 * z2 > 0
            ? r.left - 44 * z2
            : Math.min(innerWidth - 40 * z2, r.right - 20),
      b = Math.max(70, Math.min(innerHeight - 60, r.top + Math.min(r.height / 2, 90)));
    if (innerWidth < 700) {
      a = innerWidth - 50;
      b = Math.min(innerHeight - 190, r.bottom + 44);
      var v = document.querySelector(".vampy"),
        vr = v && v.getBoundingClientRect();
      if (vr && a > vr.left - 40 && b < vr.bottom + 40) a = 54;
    }
    fly(a, b, true);
    return true;
  }
  function told() {
    try {
      return JSON.parse(store("vamp-orb-told") || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function tip() {
    if (
      !on ||
      target ||
      tipOpen ||
      document.hidden ||
      Date.now() - still < 9000 ||
      (window.VAMPY && VAMPY.busy()) ||
      document.querySelector("dialog[open],.cw-say") ||
      /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")
    )
      return;
    var h = (location.hash.slice(1) || "news").replace("championships", "missions"),
      l = (TIPS[h] || []).concat(TIPS.any),
      t = told(),
      k = l.filter(function (q) {
        var e = document.querySelector(q.hit),
          r = e && e.getBoundingClientRect();
        return (
          !t[h + q.id] &&
          !t["any" + q.id] &&
          r &&
          r.width &&
          r.top > 40 &&
          r.top < innerHeight - 60 &&
          r.left >= 0 &&
          r.right <= innerWidth + 2
        );
      })[0];
    if (!k) return;
    t[(TIPS.any.indexOf(k) > -1 ? "any" : h) + k.id] = 1;
    store("vamp-orb-told", JSON.stringify(t));
    still = Date.now() + 30000;
    guide(document.querySelector(k.hit), k.say);
  }
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (e) {
    window.addEventListener(
      e,
      function (ev) {
        still = Math.max(still, Date.now());
        if (target && !say.contains(ev.target) && !box.contains(ev.target)) close();
      },
      { passive: true },
    );
  });
  var taps = [];
  box.addEventListener("click", function () {
    if (performance.now() - dropped < 350) return; // that was the end of a drag
    pop = 6;
    flash[0] = 1.4;
    if (force) return;
    var n0 = Date.now();
    taps = taps.filter(function (t) {
      return n0 - t < 3500;
    });
    taps.push(n0);
    if (taps.length >= 7 && mode === "in") {
      taps = [];
      if (attack()) return;
    }
    if (grab) {
      if (grab.tap) grab.tap();
      return;
    }
    if (target) {
      close();
      return;
    }
    if (mode === "pass") {
      to = null;
      after = null;
      mode = "in"; // caught. It stays where you caught it
      settle(x, y);
      if (window.VAMPS && VAMPS.caughtOrb) VAMPS.caughtOrb();
    }
    hello();
  });
  go.addEventListener("click", function () {
    var f = act;
    close();
    if (f) f();
  });
  hide.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && tipOpen) close();
  });
  window.addEventListener("vamp:moment", function (e) {
    var t = e.detail.type;
    if (t === "light" || t === "mode") flash[0] = 1.4;
    if (t === "vamp") flash[1] = 1.4;
    if (t === "vote") pop = Math.max(pop, 0.8);
    if (t === "sent") {
      pop = 6;
      flash[0] = 1.5;
    }
  });
  window.addEventListener("resize", function () {
    if (!to) {
      x = Math.min(x, innerWidth - 40);
      y = Math.min(y, innerHeight - 40);
    }
  });
  function set(v) {
    if (v === on) return;
    on = v;
    store("vamp-orb", v ? "1" : "0");
    box.hidden = !v;
    if (v) {
      last = performance.now();
      requestAnimationFrame(frame);
    } else close();
  }
  box.hidden = !on;
  if (on) {
    requestAnimationFrame(function (n) {
      last = n;
      frame(n);
    });
  }
  window.VAMPORB = {
    pass: pass,
    home: home,
    attack: attack,
    out: letOut,
    back: putBack,
    grab: borrow,
    mode: function () {
      return mode;
    },
    cameo: function (v) {
      if (!on || v === force) return;
      force = v;
      after = null;
      to = null;
      if (v) {
        out = false;
        mode = "out";
        sc = 1;
        x = innerWidth * (innerWidth < 700 ? 0.3 : 0.34);
        y = innerHeight * 0.42;
      } else {
        mode = "in";
        out = true;
      }
      box.classList.toggle("away", !v);
    },
    say: tell,
    name: NAME,
    on: function (v) {
      if (v !== undefined) set(v);
      return on;
    },
    guide: guide,
    tip: tip,
    at: function () {
      return [x, y, target, tipOpen];
    },
    face: function (w) {
      face = { m: FACE[w], x: -0.45 };
    },
    go: function (a, b) {
      fly(a, b, true);
    },
  };
})();
