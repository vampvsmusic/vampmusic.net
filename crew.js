// THE VAMP CREW: who's on shift, how they come in, what they do, and when they talk. The words live in crew-lines.js.
// One canvas over the page. Everybody lives along the bottom of the screen: close to the sides is close to you, the middle is further away.
(function () {
  "use strict";
  var K = window.VAMPCREW;
  if (!K || !window.VAMPY) return;
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // art/crew.png: 120x144 frames, one row each (tools/crew.py draws it and prints this table)
  var FW = 120,
    FH = 144,
    GROUND = 139,
    SEAT = 109,
    COLS = 47,
    ROW = { girl: 0, king: 1, rex: 2, fang: 3, silver: 4, spirit: 5, dino: 6, dreads: 7 };
  var AN = {
    idle: [0, 4, 210],
    blink: [4, 1, 130],
    talk: [5, 4, 115],
    look: [9, 2, 420],
    walk: [11, 6, 105],
    wave: [17, 4, 130],
    sit: [21, 4, 230],
    sitlook: [25, 2, 700],
    sittalk: [27, 2, 130],
    jump: [29, 2, 160],
    land: [31, 1, 140],
    nap: [32, 3, 620],
    actA: [35, 4, 190],
    actB: [39, 4, 210],
    hand: [43, 4, 130],
  };
  var AURA = {
    girl: "255,122,216",
    king: "255,181,46",
    rex: "199,155,255",
    fang: "255,138,61",
    silver: "255,210,61",
    spirit: "191,233,255",
    dino: "255,207,107",
    dreads: "138,162,255",
  };
  var WHO = Object.keys(ROW);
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
  function pick(a) {
    return a[Math.floor(Math.random() * a.length)];
  }
  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }

  // =====================================================================
  //  THE SCHEDULE. Miami time, same for everybody, different every day.
  //  Each row: usual start and end (hours, past 24 = next morning) and how many minutes it can drift.
  // =====================================================================
  var ROTA = {
    rex: [7.65, 20.4, 17],
    silver: [8.6, 17.5, 40],
    dino: [10.5, 19, 70],
    girl: [14.6, 23.5, 65],
    king: [19.7, 32.3, 15],
    fang: [20.5, 28.5, 40],
    dreads: [21.7, 34, 38],
    spirit: [24.3, 31.5, 45],
  };
  var BOSS = { day: "rex", night: "king" },
    fake = null;
  function rng(seed) {
    var x = seed >>> 0 || 7;
    return function () {
      x ^= x << 13;
      x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      return x / 4294967296;
    };
  }
  function miami(off) {
    // { day: days since 1970, min: minutes since midnight }
    if (fake != null) return { day: 20800 + (off || 0), min: fake };
    var d = new Date(),
      p = {};
    try {
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      })
        .formatToParts(d)
        .forEach(function (q) {
          p[q.type] = Number(q.value);
        });
    } catch (e) {
      p = {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        day: d.getDate(),
        hour: d.getHours(),
        minute: d.getMinutes(),
      };
    }
    return { day: Math.floor(Date.UTC(p.year, p.month - 1, p.day) / 864e5) + (off || 0), min: p.hour * 60 + p.minute };
  }
  var plans = {};
  function plan(day) {
    if (plans[day]) return plans[day];
    var r = rng(day * 7919 + 13),
      out = [];
    r();
    r();
    WHO.forEach(function (w) {
      var a = ROTA[w],
        s = a[0] * 60 + (r() - 0.5) * 2 * a[2],
        e = a[1] * 60 + (r() - 0.5) * 2 * a[2];
      out.push({ who: w, a: Math.round(s / 5) * 5, b: Math.round(e / 5) * 5 });
    });
    for (var i = 0; i < 2; i++) {
      // two people swing by when they're not working
      var w = WHO[Math.floor(r() * 8)],
        t = Math.round((r() * 1440) / 5) * 5,
        base = out.filter(function (q) {
          return q.who === w;
        })[0];
      if (t > base.b + 40 - 1440 && t + 60 < base.a - 40)
        out.push({ who: w, a: t, b: t + 45 + Math.round(r() * 6) * 5, drop: true });
    }
    return (plans[day] = out);
  }
  function present() {
    var n = miami(),
      on = {};
    [
      [0, 0],
      [-1, 1440],
    ].forEach(function (d) {
      plan(n.day + d[0]).forEach(function (b) {
        if (n.min + d[1] >= b.a && n.min + d[1] < b.b) on[b.who] = b.b - n.min - d[1];
      });
    });
    return on;
  }
  function shift() {
    var m = miami().min;
    return m >= 480 && m < 1200 ? "day" : "night";
  }
  function clock(min) {
    min = ((min % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60),
      m = min % 60;
    return (h % 12 || 12) + (m ? ":" + ("0" + m).slice(-2) : "") + (h < 12 ? " AM" : " PM");
  }
  function nextIn(w) {
    var n = miami(),
      best = null;
    [0, 1].forEach(function (d) {
      plan(n.day + d).forEach(function (b) {
        var s = b.a + d * 1440;
        if (b.who === w && s > n.min && (best == null || s < best)) best = s;
      });
    });
    return best;
  }

  // =====================================================================
  //  THE STAGE
  // =====================================================================
  var cv = el("canvas", "scene"),
    g = cv.getContext("2d"),
    W = 0,
    H = 0,
    DPR = 1,
    L = 0,
    sheet = null,
    cast = [],
    dust = [],
    raf = 0,
    last = 0,
    dirty = [];
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  var layer = el("div", "crew");
  document.body.appendChild(layer);
  var live = el("div", "sr");
  live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  function size() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    g.imageSmoothingEnabled = false;
    edge();
    cast.forEach(function (a) {
      if (a.on === "floor") {
        a.x = Math.max(L + 30, Math.min(W - 30, a.x));
        settle(a);
      }
    });
  }
  function edge() {
    var s = document.getElementById("side"),
      r = s && s.getBoundingClientRect();
    L = W > 768 && r && r.width > 20 ? Math.round(r.right) + 14 : 0;
  }
  function art() {
    return sheet || (sheet = window.VAMPY.sheet());
  }
  function snap(s) {
    var q = DPR >= 1.5 ? 0.25 : 0.5;
    return Math.max(DPR >= 1.5 ? 0.75 : 1, Math.round(s / q) * q);
  }
  // THREE LANES. You pick one when you walk in and you stay that size the whole visit.
  // Close to you = bigger, and you only see them from the waist up. Across the street = smaller, and you see a bit more of them.
  function lanes() {
    return W < 700
      ? [
          [1.25, 58],
          [1, 46],
          [0.75, 30],
        ]
      : W > 1500 && H > 850
        ? [
            [2, 60],
            [1.5, 48],
            [1, 30],
          ]
        : [
            [1.75, 62],
            [1.25, 48],
            [1, 32],
          ];
  } // [size, how much of them is below the screen]
  function lane(a, n) {
    a.lane =
      n == null
        ? (function () {
            var c = [0, 1, 1, 2, 2],
              used = cast
                .filter(function (q) {
                  return q !== a;
                })
                .map(function (q) {
                  return q.lane;
                }),
              f = c.filter(function (k) {
                return used.indexOf(k) < 0;
              });
            return pick(f.length ? f : c);
          })()
        : n;
    a.s = lanes()[a.lane][0];
    return a;
  }
  function floorOf(a) {
    return H + lanes()[a.lane][1] * a.s;
  }
  function settle(a) {
    if (a.lane == null) lane(a);
    a.s = lanes()[a.lane][0];
    a.y = floorOf(a);
  }
  function barBottom() {
    var b = document.querySelector(".top");
    return b ? Math.max(0, Math.round(b.getBoundingClientRect().bottom)) : 0;
  }

  function Actor(who) {
    var a = {
      who: who,
      x: 0,
      y: 0,
      s: 1,
      dir: 1,
      anim: "idle",
      t: Math.random() * 400,
      rot: 0,
      on: "floor",
      steps: [],
      born: Date.now(),
      busyTill: 0,
      say: null,
      talking: false,
      blink: 0,
      motes: 0,
      alpha: 1,
    };
    a.plate = window.VAMPB ? VAMPB.plate(who) : null;
    if (a.plate) {
      layer.appendChild(a.plate);
      a.see = 0;
    }
    a.hit = el("button", "cw-hit");
    a.hit.type = "button";
    a.hit.setAttribute("aria-label", K.CAST[who].name + ". Tap to talk");
    a.hit.addEventListener("click", function () {
      a.into = Date.now();
      poked(a);
    });
    ["pointerenter", "focus"].forEach(function (e) {
      a.hit.addEventListener(e, function () {
        a.over = true;
        wake();
      });
    });
    ["pointerleave", "blur"].forEach(function (e) {
      a.hit.addEventListener(e, function () {
        a.over = false;
      });
    });
    layer.appendChild(a.hit);
    cast.push(a);
    wake();
    return a;
  }
  function play(a, n) {
    if (a.anim !== n) {
      a.anim = n;
      a.t = 0;
    }
  }
  function gone(a) {
    a.dead = true;
    a.told = false;
    hush(a);
    a.hit.remove();
    if (a.plate) a.plate.remove();
    cast = cast.filter(function (q) {
      return q !== a;
    });
    if (chat && (chat.a === a || chat.b === a)) chat = null;
    lastLeft = Date.now();
  }
  function frameOf(a, now) {
    var an = AN[a.anim],
      i = Math.floor(a.t / an[2]) % an[1];
    if (CALM) i = 0;
    else if (a.anim === "idle") {
      if (now > a.blink) a.blink = now + rnd(2400, 5200);
      if (a.blink - now < 130) return 4;
    }
    if ((a.anim === "actA" || a.anim === "actB" || a.anim === "idle") && !CALM) {
      var b = beat();
      if (b) i = Math.floor(b.phase * (a.anim === "idle" ? 2 : 2)) % an[1];
    } // working in time with the song
    return an[0] + i;
  }
  function beat() {
    return window.VAMPBEAT ? window.VAMPBEAT() : null;
  }

  function drawActor(a, now) {
    var s = snap(a.s),
      w = FW * s,
      h = FH * s,
      x = Math.round(a.x),
      y = Math.round(a.y),
      img = art();
    if (!img.ok) return;
    var f = frameOf(a, now),
      m = Math.max(w, h) * 1.25 + 60;
    dirty.push([x - m / 2, y - h - 60, m, h + 90]);
    g.save();
    g.globalAlpha = a.alpha;
    if (a.clip === "left") {
      g.beginPath();
      g.rect(L, 0, W - L, H);
      g.clip();
    }
    if (a.on === "floor" && !a.air && a.who !== "spirit" && y < H) {
      g.fillStyle = "rgba(0,0,0,.34)";
      var sw = Math.round(26 * s) * (ROTA && (a.who === "king" || a.who === "rex") ? 1.5 : 1);
      g.fillRect(x - sw, y - 2 * s, sw * 2, 3 * s);
      g.fillRect(x - sw * 0.7, y + s, sw * 1.4, 2 * s);
    }
    if (a.on === "swing") {
      // two ropes from the bar above, and the plank. Nothing shows above the bar, so it comes out from behind it
      g.beginPath();
      g.rect(0, a.hang, W, H);
      g.clip();
      var top = a.hang;
      dirty.push([x - m, top - 4, m * 2, y - top + 30]);
      g.save();
      g.translate(a.ax, top);
      g.rotate(a.rot);
      var len = a.len;
      g.fillStyle = "rgba(" + AURA[a.who] + ",.9)";
      g.fillRect(-19 * s, 0, Math.max(1, s), len);
      g.fillRect(18 * s, 0, Math.max(1, s), len);
      g.scale(a.dir, 1);
      g.drawImage(img.img, f * FW, ROW[a.who] * FH, FW, FH, -(58 * s), len - SEAT * s, w, h);
      g.scale(a.dir, 1);
      g.fillStyle = "#6b2a3a";
      g.fillRect(-23 * s, len - s, 46 * s, 4 * s);
      g.fillStyle = "#c98a5a";
      g.fillRect(-23 * s, len - s, 46 * s, s);
      g.restore();
      g.restore();
      return;
    }
    if (a.spin || a.held) {
      var kk = a.k == null ? 1 : a.k;
      g.translate(x, y - 62 * s * (a.spin ? kk : 1));
      g.rotate(a.rot || 0);
      g.scale(a.dir * kk, kk);
      g.drawImage(img.img, f * FW, ROW[a.who] * FH, FW, FH, -58 * s, -78 * s, w, h);
      g.restore();
      return;
    }
    g.translate(x, y);
    g.scale(a.dir, 1);
    if (a.rot) g.rotate(a.rot);
    var base = a.on === "ledge" ? SEAT : GROUND;
    g.drawImage(img.img, f * FW, ROW[a.who] * FH, FW, FH, -58 * s, -base * s, w, h);
    g.restore();
  }
  // ---------- feelings: anime symbols, vamp versions. art/fx.png is 32x32, two frames each (tools/fx.py) ----------
  var FX = [
      "heart",
      "vein",
      "sweat",
      "spark",
      "q",
      "ex",
      "dots",
      "note",
      "moon",
      "steam",
      "gloom",
      "fire",
      "crown",
      "gem",
    ],
    fxi = new Image(),
    fxok = false;
  fxi.onload = function () {
    fxok = true;
  };
  fxi.src = "art/fx.png?v=20261237";
  function feel(a, f, ms) {
    if (FX.indexOf(f) < 0) return;
    a.fx = { i: FX.indexOf(f), n: f, t: 0, ms: ms || 2400 };
    wake();
  }
  function drawFx(a, dt) {
    var f = a.fx;
    if (!f || !fxok) return;
    f.t += dt * 1000;
    if (f.t > f.ms) {
      a.fx = null;
      return;
    }
    var h = head(a),
      s = Math.max(1, snap(a.s)),
      z = s * (f.t < 90 ? 0.6 : f.t < 170 ? 1.25 : 1),
      over = f.n === "steam" || f.n === "gloom" || f.n === "crown",
      x = h.x + (over ? 0 : 26 * s * a.dir),
      y = h.y + (over ? -6 : 2) * s;
    if (f.n === "vein") {
      x = h.x + 14 * s * a.dir;
      y = h.y + 10 * s;
    }
    if (f.n === "sweat") y = h.y + 14 * s;
    if (CALM) z = s;
    if (f.n === "heart" || f.n === "note" || f.n === "moon") y -= (f.t / f.ms) * 14 * s;
    if (f.n === "vein" && !CALM) x += Math.round(Math.sin(f.t / 28)) * s;
    var w = 32 * z,
      k = CALM ? 0 : Math.floor(f.t / 190) % 2;
    g.globalAlpha = f.t > f.ms - 200 ? 0.5 : 1;
    g.drawImage(fxi, f.i * 32, k * 32, 32, 32, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    g.globalAlpha = 1;
    dirty.push([x - w, y - w, w * 2, w * 2]);
  }
  var MOOD = {
    play: ["note", "spark"],
    beat: ["note", "fire"],
    song: ["note", "heart"],
    light: ["spark", "heart"],
    vamp: ["fire", "heart"],
    replay: ["ex", "note"],
    color: ["spark"],
    mode: ["sweat", "ex"],
    sent: ["fire", "spark"],
    studios: ["spark"],
    people: ["q"],
    missions: ["crown", "fire"],
    back: ["heart", "ex"],
    late: ["moon"],
    night: ["moon"],
    morning: ["spark"],
    nap: ["moon"],
    poke: ["vein", "q", "sweat"],
    caught: ["ex", "sweat"],
    called: ["ex", "q"],
    actA: ["note"],
    toolong: ["vein", "gloom"],
    bought: ["gem", "spark"],
    win: ["crown"],
  };
  function moodOf(text, when) {
    // the line first, then the moment
    if (text === "...") return "dots";
    if (/\?$/.test(text) && Math.random() < 0.6) return "q";
    if (/crown|king\b|rule/i.test(text) && Math.random() < 0.5) return "crown";
    if (/sleep|tired|nap|3 AM|bed/i.test(text)) return "moon";
    if (/sorry|scared|forgot|nervous|my fault/i.test(text)) return "sweat";
    if (/don't|stop|never|who touched/i.test(text) && Math.random() < 0.35)
      return Math.random() < 0.5 ? "vein" : "steam";
    if (/love|proud|miss you|good one/i.test(text)) return "heart";
    var l = when && MOOD[when.split("+")[0]];
    return l ? pick(l) : null;
  }
  function head(a) {
    // where their mouth is on the screen
    var s = snap(a.s);
    if (a.on === "swing") return { x: a.ax - Math.sin(a.rot) * (a.len - 60 * s), y: a.hang + a.len - 92 * s, s: s };
    if (a.on === "ledge") return { x: a.x, y: a.y - 90 * s, s: s };
    return { x: a.x, y: a.y - (a.who === "king" ? 128 : 118) * s, s: s };
  }
  function place(a) {
    var s = snap(a.s),
      h = head(a),
      hw = 50 * s,
      st = a.hit.style;
    st.transform = "translate(" + Math.round(h.x - hw / 2) + "px," + Math.round(h.y) + "px)";
    st.width = hw + "px";
    st.height = Math.max(20, Math.min(90 * s, H - h.y)) + "px";
    if (
      a.plate &&
      !a.met &&
      !a.peek &&
      !a.air &&
      !a.steps.some(function (q) {
        return q.tick;
      }) &&
      a.on
    ) {
      a.met = true;
      if (
        !cast.some(function (q) {
          return q.shown;
        })
      )
        a.see = Date.now() + 200;
    }
    if (a.plate) {
      var on =
        !a.say &&
        !a.peek &&
        !a.spin &&
        !a.held &&
        !a.leaving &&
        !a.air &&
        (a.over ||
          a.plate.matches(":hover,:focus-within") ||
          (a.see && Date.now() > a.see && Date.now() < a.see + 3200));
      if (on !== a.shown) {
        a.shown = on;
        a.plate.classList.toggle("on", on);
        if (on) VAMPB.fresh(a.plate, a.who);
      }
      if (on) {
        var pw = a.plate.offsetWidth,
          ph = a.plate.offsetHeight;
        a.plate.style.transform =
          "translate(" +
          Math.round(Math.max(8, Math.min(W - pw - 8, h.x - pw / 2))) +
          "px," +
          Math.round(Math.max(barBottom() + 6, h.y - ph - 8)) +
          "px)";
      }
    }
    if (a.say) {
      var b = a.say,
        th_ = b.classList.contains("th"),
        pal = a.duo && chat && (chat.a === a ? chat.b : chat.a),
        lo = 8,
        hi = W - 8;
      if (pal && !pal.dead) {
        // two of them talking: each one keeps to their own half, so you can always tell who said what
        var mid = (h.x + head(pal).x) / 2;
        if (a.duo < 0) hi = Math.max(lo + 140, mid - 5);
        else lo = Math.min(hi - 140, mid + 5);
        b.style.maxWidth = Math.min(232, hi - lo) + "px";
      } else if (th_) b.style.maxWidth = "";
      if (!b.sd) b.sd = a.duo || (h.x > W / 2 ? -1 : 1); // which way it opens. Picked once, so it doesn't jump when they turn around
      var bw = b.offsetWidth,
        bh = b.offsetHeight,
        bx = Math.max(lo, Math.min(hi - bw, h.x + (b.sd < 0 ? 30 - bw : -30))),
        by = Math.max(barBottom() + 6, h.y - bh - 7), // right on top of their head, the point touching it
        an = b.ans;
      if (a.held) {
        bx = Math.max(8, Math.min(W - bw - 8, h.x + (h.x > W / 2 ? -40 * s - bw : 40 * s)));
        by = h.y + 26 * s;
      } else if (by + bh > h.y + 14 * s) bx = h.x + 34 * s + bw < W - 8 ? h.x + 34 * s : Math.max(8, h.x - 34 * s - bw); // no room above: go beside them
      if (an) {
        // what you can say back stands next to them. No room there (a phone, or a lot of choices): it goes over their words.
        // Either way it never comes between them and what they said
        var room = Math.max(h.x, W - h.x) - 44 * s - 14;
        an.style.width = Math.min(304, W - 16) + "px";
        var aw = an.offsetWidth,
          ah = an.offsetHeight,
          ax = b.sd < 0 ? h.x - 44 * s - aw : h.x + 44 * s,
          ay = Math.min(H - 10, h.y + Math.max(ah, 100 * s)) - ah;
        if (room < aw || ay < h.y - 2) {
          ax = Math.max(8, Math.min(W - 8 - aw, b.sd < 0 ? bx + bw - aw : bx));
          ay = Math.max(barBottom() + 6, by - ah - 8);
          by = Math.max(by, ay + ah + 8);
        } else ax = Math.max(8, Math.min(W - 8 - aw, ax));
        an.style.transform = "translate(" + Math.round(ax - bx) + "px," + Math.round(ay - by) + "px)";
      }
      b.style.transform = "translate(" + Math.round(bx) + "px," + Math.round(by) + "px)";
      if (th_) {
        // the point of the bubble goes to their mouth
        var lm = b.lm;
        if (lm)
          lm.style.setProperty(
            "--tail",
            Math.round(Math.max(9, Math.min(lm.offsetWidth - 21, h.x - bx - lm.offsetLeft - 6))) + "px",
          );
      } else b.style.setProperty("--tail", Math.max(14, Math.min(bw - 14, h.x - bx)) + "px");
    }
  }
  function puff(x, y, s, n, c) {
    if (CALM) return;
    y = Math.min(y, H - 2);
    for (var i = 0; i < n; i++)
      dust.push({
        x: x + rnd(-18, 18) * s,
        y: y - rnd(0, 4) * s,
        vx: rnd(-46, 46) * s,
        vy: rnd(-40, -8) * s,
        a: 1,
        z: Math.max(1, Math.round(s * rnd(1, 2.4))),
        c: c || "216,206,230",
        d: 1.9,
      });
  }
  function motes(a, dt) {
    // slow specks of their own light, a few more when music is on
    if (CALM) return;
    a.motes += dt * (song && song.on ? 7 : 2.4) * (a.who === "spirit" ? 2.2 : 1);
    while (a.motes > 1) {
      a.motes--;
      var h = head(a),
        s = snap(a.s);
      dust.push({
        x: h.x + rnd(-30, 30) * s,
        y: h.y + rnd(10, 100) * s,
        vx: rnd(-4, 4),
        vy: rnd(-26, -10) * s,
        a: 0.9,
        z: Math.max(1, Math.round(s)),
        c: a.who === "spirit" && Math.random() < 0.5 ? "255,201,242" : AURA[a.who],
        d: 0.75,
        sway: a.who === "spirit" ? 14 : 0,
      });
    }
  }
  function loop(now) {
    raf = 0;
    var dt = Math.min(50, now - last) / 1000;
    last = now;
    g.setTransform(1, 0, 0, 1, 0, 0);
    dirty.forEach(function (r) {
      g.clearRect(
        Math.floor(r[0] * DPR) - 2,
        Math.floor(r[1] * DPR) - 2,
        Math.ceil(r[2] * DPR) + 4,
        Math.ceil(r[3] * DPR) + 4,
      );
    });
    dirty = [];
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.imageSmoothingEnabled = false;
    cast.slice().forEach(function (a) {
      a.t += dt * 1000;
      run(a, dt, now);
    });
    drawBeam(now);
    cast
      .slice()
      .sort(function (p, q) {
        return p.s - q.s;
      })
      .forEach(function (a) {
        drawActor(a, now);
        drawFx(a, dt);
        place(a);
        if (!a.peek) motes(a, dt);
      });
    drawBeam(now, true);
    dust = dust.filter(function (p) {
      p.a -= dt * p.d;
      if (p.a <= 0) return false;
      p.x += (p.vx + (p.sway ? Math.sin(now / 180 + p.y / 9) * p.sway : 0)) * dt;
      p.y += p.vy * dt;
      g.fillStyle = "rgba(" + p.c + "," + Math.min(1, p.a).toFixed(2) + ")";
      var z = p.z,
        px = Math.round(p.x),
        py = Math.round(p.y);
      g.fillRect(px, py, z, z);
      if (p.note) {
        g.fillRect(px + z, py - z * 3, Math.ceil(z / 2), z * 4);
        g.fillRect(px + z, py - z * 3, z, Math.ceil(z / 2));
      }
      dirty.push([px, py - z * 3, z * 2, z * 4]);
      return true;
    });
    if (cast.length || dust.length || dirty.length) raf = requestAnimationFrame(loop);
  }
  function wake() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }

  // ---------- steps: little scripts everybody follows ----------
  function run(a, dt, now) {
    var st = a.steps[0];
    if (!st) {
      if (a.on === "swing") sway(a, now);
      return;
    }
    if (!st.began) {
      st.began = now;
      if (st.go) st.go(a);
    }
    if (st.tick ? st.tick(a, dt, now - st.began) : now - st.began >= (st.ms || 0)) {
      if (a.steps[0] === st) a.steps.shift();
      if (st.end) st.end(a);
    }
  }
  function sway(a, now) {
    a.rot = CALM
      ? 0
      : Math.sin(now / 820) *
        (0.07 + 0.1 * Math.exp(-(Date.now() - a.born) / 5200)) *
        Math.min(1, Math.max(0, a.len) / 160);
    a.x = a.ax - Math.sin(a.rot) * a.len;
    a.y = a.hang + Math.cos(a.rot) * a.len + 30 * a.s;
  }
  function wait(ms, an, keep) {
    return {
      ms: ms,
      go: function (a) {
        if (an) play(a, an);
      },
      keep: keep,
    };
  }
  function face(d) {
    return {
      ms: 0,
      go: function (a) {
        a.dir = d;
      },
    };
  }
  function walk(to) {
    return {
      go: function (a) {
        a.dir = to > a.x ? 1 : -1;
        play(a, "walk");
        a.on = "floor";
      },
      tick: function (a, dt) {
        var v = (a.who === "king" ? 40 : a.who === "spirit" ? 58 : a.who === "dreads" ? 62 : 50) * a.s,
          d = to - a.x;
        a.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
        return Math.abs(to - a.x) < 1;
      },
      end: function (a) {
        play(a, "idle");
      },
    };
  }
  function lookAround() {
    return [
      wait(300, "idle"),
      {
        ms: 620,
        go: function (a) {
          a.dir = -a.dir;
          play(a, "look");
        },
      },
      {
        ms: 520,
        go: function (a) {
          a.dir = -a.dir;
          play(a, "look");
        },
      },
      wait(260, "idle"),
    ];
  }
  function hop(x, y, s, ms, on, high) {
    // one real jump: crouch, arc, land with a bit of dust
    return [
      {
        ms: 110,
        go: function (a) {
          play(a, "land");
        },
      },
      {
        go: function (a) {
          a.j = { x: a.x, y: a.y, s: a.s };
          a.air = true;
          play(a, "jump");
          if (x !== a.x) a.dir = x > a.x ? 1 : -1;
        },
        tick: function (a, dt, t) {
          var k = Math.min(1, t / ms),
            q = a.j;
          a.x = q.x + (x - q.x) * k;
          a.y = q.y + (y - q.y) * k - Math.sin(k * Math.PI) * high;
          a.s = q.s + (s - q.s) * k;
          return k >= 1;
        },
        end: function (a) {
          a.air = false;
          a.on = on || "floor";
        },
      },
      {
        ms: 150,
        go: function (a) {
          play(a, on === "ledge" ? "sit" : "land");
          puff(a.x, a.y, a.s, on === "ledge" ? 4 : 10);
        },
      },
    ];
  }
  function leave(a) {
    // how they go: wave, then walk off or hop back down
    if (a.leaving) return;
    a.leaving = true;
    hush(a);
    a.steps = [];
    var end = { ms: 0, end: gone };
    if (a.peek) {
      a.steps = [duck(a), end];
      return;
    }
    if (a.on === "swing") {
      a.steps = [
        { ms: 60 },
        {
          tick: function (q, dt, t) {
            q.len -= dt * Math.min(520, 60 + t * 0.6);
            sway(q, performance.now());
            return q.len < -30;
          },
        },
        end,
      ];
      return;
    }
    if (a.on === "ledge") {
      a.steps = [
        {
          ms: 200,
          go: function (q) {
            play(q, "sitlook");
          },
        },
      ].concat(hop(a.x + 30 * a.dir, H + 200 * a.s, a.s, 620, "floor", 60), [end]);
      return;
    }
    var right = a.x > (L + W) / 2,
      off = right ? W + 70 * a.s : L - 70 * a.s;
    a.steps = [wait(700, "wave")];
    if ((Math.abs(off - a.x) < 460 && Math.random() < 0.6) || CALM)
      a.steps.push(
        {
          ms: 0,
          go: function (q) {
            q.clip = right ? "" : "left";
          },
        },
        walk(off),
        end,
      );
    else a.steps = a.steps.concat(hop(a.x, H + 160 * a.s, a.s, 520, "floor", 70), [end]);
  }
  function duck(a) {
    var y0;
    return {
      go: function (q) {
        y0 = q.y;
      },
      tick: function (q, dt, t) {
        q.y = y0 + Math.min(1, t / 200) * 120 * q.s;
        if (q.side) q.x += (q.side > 0 ? 1 : -1) * 500 * dt;
        return t > 200;
      },
    };
  }

  // ---------- four ways in. Nobody slides. ----------
  function spotX(s) {
    // somewhere along the floor that doesn't sit on the song you're using or on somebody else
    var best = null,
      c = [0.09, 0.2, 0.34, 0.5, 0.66, 0.8, 0.91];
    c.forEach(function (f) {
      var x = L + (W - L) * f,
        z = s || 1.25,
        box = { l: x - 32 * z, r: x + 32 * z, t: H - 92 * z, b: H },
        cost = Math.random() * 1500;
      document.querySelectorAll(".wv-pad,.wv-go,.btn,.fp,.dock,.room-in").forEach(function (e) {
        var r = e.getBoundingClientRect();
        cost +=
          (e.className === "dock" ? 30 : 1) *
          Math.max(0, Math.min(r.right, box.r) - Math.max(r.left, box.l)) *
          Math.max(0, Math.min(r.bottom, box.b) - Math.max(r.top, box.t));
      });
      cast.forEach(function (a) {
        cost += Math.max(0, 230 - Math.abs(a.x - x)) * 60;
      });
      if (mouse && mouse[1] > H - 170 * z) cost += Math.max(0, 150 - Math.abs(mouse[0] - x)) * 90; // never right under the mouse
      if (!best || cost < best.cost) best = { x: x, cost: cost };
    });
    return best.x;
  }
  var ENTER = {
    walk: function (a, x) {
      var right = x > (L + W) / 2;
      settle(a);
      a.x = right ? W + 60 * a.s : L - 60 * a.s;
      a.clip = right ? "" : "left";
      settle(a);
      a.steps = [walk(x)].concat(lookAround());
    },
    pop: function (a, x) {
      a.x = x;
      settle(a);
      var y = a.y,
        s = a.s;
      a.y = y + 96 * s;
      play(a, "idle"); // the head comes up first, checks both ways, then the rest of them hops up
      a.steps = [
        {
          tick: function (q, dt, t) {
            q.y = y + (96 - 50 * Math.min(1, t / 170)) * s;
            return t > 170;
          },
        },
      ].concat(lookAround(), hop(x, y, s, 420, "floor", 34 * s), [wait(300, "idle")]);
    },
    drop: function (a, x) {
      a.x = x;
      settle(a);
      var y = a.y;
      a.y = barBottom() - 10;
      a.air = true;
      play(a, "jump");
      var v = 0;
      a.steps = [
        {
          tick: function (q, dt) {
            v += 2300 * dt;
            q.y = Math.min(y, q.y + v * dt);
            return q.y >= y;
          },
          end: function (q) {
            q.air = false;
            puff(q.x, q.y, q.s, 16);
          },
        },
        wait(260, "land"),
      ].concat(lookAround());
    },
    ledge: function (a, x, seat) {
      a.lane = 1;
      a.x = seat.x;
      a.s = seat.s;
      a.y = H + 150 * a.s;
      a.seat = seat;
      a.steps = hop(seat.x, seat.y(), seat.s, 640, "ledge", 90).concat([
        wait(400, "sit"),
        wait(900, "sitlook"),
        wait(200, "sit"),
      ]);
    },
    swing: function (a, x) {
      a.on = "swing";
      a.lane = 1;
      a.s = W < 700 ? 1 : 1.25;
      a.ax = x;
      a.hang = barBottom();
      a.len = -20;
      var len = Math.min(H * 0.42, 250) + 20;
      play(a, "sit"); // lowered on the ropes, a little too far, then it settles
      a.steps = [
        {
          tick: function (q, dt, t) {
            var k = Math.min(1, t / 2300),
              e = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 5.2) : 1;
            q.len = -20 + (len + 20) * e;
            sway(q, performance.now());
            return k >= 1;
          },
        },
        wait(500, "sitlook"),
        wait(300, "sit"),
      ];
    },
  };
  function seatOn() {
    // the top line of a card you can see, away from anything that's playing
    var l = [].filter.call(
      document.querySelectorAll(".card,.mbox,.hud,.daily,.fpost,.studios li,.foot,.empty"),
      function (e) {
        var r = e.getBoundingClientRect();
        return r.width > 260 && r.top > barBottom() + 150 && r.top < H - 70 && !e.querySelector(".wv");
      },
    );
    if (!l.length) return null;
    var e = pick(l),
      r = e.getBoundingClientRect(),
      f = pick([0.72, 0.82, 0.9]);
    return {
      el: e,
      f: f,
      x: r.left + r.width * f,
      s: 1,
      y: function () {
        return e.getBoundingClientRect().top;
      },
    };
  }
  setInterval(function () {
    cast.forEach(function (a) {
      if (a.on === "ledge" && !a.leaving && a.seat && !a.seat.el.isConnected) leave(a);
    });
  }, 400);
  window.addEventListener(
    "scroll",
    function () {
      cast.forEach(function (a) {
        if (a.on === "ledge" && a.seat && !a.leaving && !a.air) {
          a.y = a.seat.y();
          if (a.y < barBottom() + 60 || a.y > H + 20) leave(a);
        }
        if (a.on === "swing") a.hang = barBottom();
      });
    },
    { passive: true },
  );

  // ---------- what they do once they're here ----------
  function rest(a) {
    return a.on === "floor" ? "idle" : "sit";
  }
  function busy(a) {
    // pick something to actually do
    if (a.on !== "floor") {
      var r = Math.random();
      a.steps.push(
        r < 0.2 && !a.leaving ? wait(rnd(5200, 7800), "nap") : wait(rnd(3200, 5600), "sit"),
        wait(1300, "sitlook"),
      );
      a.doing = r < 0.2 ? "nap" : a.on === "swing" ? "swing" : "sit";
      return;
    }
    var d = Math.random();
    if (d < 0.22) {
      var x = spotX();
      a.doing = "stroll";
      if (Math.abs(x - a.x) > 90) {
        a.steps.push(walk(x));
        a.steps = a.steps.concat(lookAround());
        return;
      }
    }
    a.doing = d < 0.62 ? "actA" : "actB";
    a.steps.push(wait(rnd(4200, 6800), a.doing), wait(600, "idle"));
  }
  setInterval(function () {
    cast.forEach(function (a) {
      if (!a.steps.length && !a.leaving && !a.peek && !a.talking && !(chat && (chat.a === a || chat.b === a))) {
        if (a.told || (a.say && a.after)) return;
        if (Date.now() > a.till) {
          if (a.fed && !a.gotten && eventReady() && scoop(a)) {
            a.gotten = true;
            return;
          }
          if (present()[a.who] == null && !a.gotten && eventReady() && Math.random() < 0.5) {
            a.gotten = true;
            if (scoop(a)) return;
          }
          leave(a);
        } else busy(a);
      }
    });
  }, 300);

  // =====================================================================
  //  TALKING
  // =====================================================================
  var used = {},
    song = null,
    state = {},
    chat = null,
    lastLeft = 0,
    quietTo = 0,
    mode = store("vamp-crew") || "on",
    tales = {};
  try {
    used = JSON.parse(store("vamp-crew-said") || "{}") || {};
    tales = JSON.parse(store("vamp-crew-tales") || "{}") || {};
  } catch (e) {}
  function facts() {
    var f = {},
      k;
    for (k in state) f[k] = state[k];
    f[shift()] = 1;
    var h = miami().min / 60;
    if (h >= 23 || h < 5) f.late = 1;
    if (h >= 5 && h < 11) f.morning = 1;
    var j = window.VAMPS && VAMPS.job && VAMPS.job();
    if (j) f[j.n < 2 ? "intern" : j.n >= j.top - 2 ? "boss" : "staff"] = 1;
    if (song && song.on) {
      if (song.bpm) f.bpm = 1;
      if (song.key) f.key = 1;
      if (song.type) f[song.type] = 1;
    }
    return f;
  }
  function fill(s, x) {
    var v = {
        title: song && song.title,
        name: song && song.name,
        bpm: song && song.bpm && song.bpm + " BPM",
        key: song && song.key,
        spot: x && x.spot,
        color: x && x.color,
      },
      ok = true,
      o = s.replace(/\{(\w+)\}/g, function (_, k) {
        if (!v[k]) ok = false;
        return v[k];
      });
    return ok ? o : null;
  }
  function fits(w, f) {
    return (
      !w ||
      w.split("+").every(function (q) {
        return f[q];
      })
    );
  }
  function deck(l, id) {
    var fresh = l.filter(function (x) {
      return !used[id(x)];
    });
    if (!fresh.length) {
      l.forEach(function (x) {
        delete used[id(x)];
      });
      fresh = l;
    }
    var x = pick(fresh);
    used[id(x)] = 1;
    store("vamp-crew-said", JSON.stringify(used));
    return x;
  }
  function lineFor(moment, x, who) {
    // the closest fit usually wins, and nobody repeats till their deck runs out
    var f = facts(),
      on = present();
    f[moment] = 1;
    var l = K.LINES.filter(function (q) {
      return (
        (who ? q[0] === who : on[q[0]] != null) &&
        q[1].split("+").indexOf(moment) > -1 &&
        fits(q[1], f) &&
        fill(q[2], x)
      );
    });
    var fresh = l.filter(function (q) {
      return !used[q[2]];
    });
    if (fresh.length) l = fresh;
    var top = Math.max.apply(
      null,
      l
        .map(function (q) {
          return q[1].split("+").length;
        })
        .concat([0]),
    );
    if (Math.random() < 0.7)
      l = l.filter(function (q) {
        return q[1].split("+").length === top;
      });
    return l.length
      ? deck(l, function (q) {
          return q[2];
        })
      : null;
  }
  function hush(a) {
    clearInterval(a.typing);
    a.talking = false;
    if (a.say) {
      a.say.remove();
      a.say = null;
    }
    if (a.after) {
      clearTimeout(a.after);
      a.after = 0;
    }
  }
  function speak(a, text, done, opt) {
    opt = opt || {};
    text = edited(text);
    var fxn = opt.mood || (Math.random() < 0.75 || text === "..." ? moodOf(text, opt.when) : null);
    hush(a);
    if (a.dead) return;
    var c = K.CAST[a.who],
      b = el("div", "cw-say th"),
      nm = el("button", "cw-nm", c.name + " "),
      log = el("div", "cw-log"),
      m = el("div", "cw-m"),
      tx = el("p"),
      x = el("button", "cw-x", "✕"),
      th = threadOf(a);
    x.type = "button";
    x.setAttribute("aria-label", "Send them off");
    b.dataset.who = a.who;
    nm.type = "button";
    nm.setAttribute("aria-label", c.name + ", " + (c.role || "staff") + ". Open their page");
    nm.addEventListener("click", function (e) {
      e.stopPropagation();
      if (window.VAMPB) VAMPB.open(a.who);
    });
    if (opt.pick) b.classList.add("asks");
    if (fxn) feel(a, fxn, text === "..." ? 1500 : 2600);
    x.addEventListener("click", function () {
      if (!end && window.VAMPB) VAMPB.ev("cut", { who: a.who });
      a.told = false;
      chat = null;
      cast.slice().forEach(leave);
      quietTo = Date.now() + 90000;
    });
    // one small box on their head: their name on the edge of it, the line inside. What was said before doesn't pile up
    var hd = el("div", "cw-h"),
      task = window.VAMPS && VAMPS.task && VAMPS.task(a.who);
    hd.appendChild(nm);
    hd.appendChild(x);
    if (task) {
      // what they've got going on with you. Tap it and you're there
      var tb = el("button", "cw-t " + task.kind);
      tb.title = task.text;
      tb.setAttribute("aria-label", task.text);
      tb.type = "button";
      tb.addEventListener("click", function (e) {
        e.stopPropagation();
        if (task.id) VAMPS.goTask(task.id);
        else {
          var fv = VAMPS.offer([a.who], true);
          if (!fv) return;
          a.told = false;
          chat = null;
          hush(a);
          a.into = Date.now();
          ask(fv, null, a);
        }
      });
      hd.appendChild(tb);
    }
    b.appendChild(hd);
    if (a.duo) b.classList.add("duo", a.duo < 0 ? "lf" : "rt");
    m.appendChild(tx);
    log.appendChild(m);
    b.lm = m;
    b.appendChild(log);
    layer.appendChild(b);
    a.say = b;
    if (text !== "...") th.push({ t: text });
    a.steps = a.steps.filter(function (s) {
      return s.began && s.tick;
    });
    var end = false,
      arrow = null;
    function next() {
      if (!end) {
        finish();
        return;
      }
      if (!a.after) return;
      clearTimeout(a.after);
      a.after = 0;
      if (re) {
        // you get to say something back
        var r = re;
        re = null;
        if (arrow) arrow.remove();
        b.classList.remove("can", "done");
        converse(a, b, r, done);
        return;
      }
      if (done) done();
      else hush(a);
    }
    var re = opt.re || null;
    if (!opt.pick && text !== "...") {
      arrow = el("button", "cw-n");
      arrow.type = "button";
      arrow.setAttribute("aria-label", opt.more ? "Next line" : opt.re ? "Answer" : "Okay");
      arrow.appendChild(el("i"));
      arrow.addEventListener("click", function (e) {
        e.stopPropagation();
        next();
      });
      m.appendChild(arrow);
      b.classList.add("can");
      b.addEventListener("click", function (e) {
        if (e.target.closest(".cw-h")) return;
        next();
      });
    }
    a.next = next;
    // the page only dims once you're in it. Somebody asking you something out of nowhere doesn't take the page away
    if (Date.now() - (a.into || 0) < 60000 && (opt.pick || opt.solo)) scene(true);
    if (window.VAMPB) {
      var rel = VAMPB.line(a.who);
      if (rel) hd.insertBefore(rel, x.nextSibling);
    }
    function finish() {
      if (end) return;
      end = true;
      clearInterval(a.typing);
      a.talking = false;
      tx.textContent = text;
      if (opt.meet && K.meet(a.who)) {
        // that was their name. The tag stops saying ???
        nm.firstChild.textContent = c.name + " ";
        nm.classList.add("new");
        nm.setAttribute("aria-label", c.name + ", " + c.role + ". Open their page");
        a.hit.setAttribute("aria-label", c.name + ". Tap to talk");
        if (window.VAMPS && VAMPS.toast) VAMPS.toast("heart", "You met " + c.name, c.role);
      }
      if (arrow) b.classList.add("done");
      if (!a.leaving && !a.steps.length) play(a, a.peek ? "idle" : rest(a));
      if (opt.pick) {
        answers(a, b, opt.pick, done);
        return;
      }
      if (opt.re && opt.solo && opt.now) {
        // they stopped for you: the answers come up by themselves
        a.after = setTimeout(next, CALM ? 0 : 220);
        return;
      }
      a.after = setTimeout(
        function () {
          a.after = 0;
          if (done) done();
          else hush(a);
        },
        opt.solo ? 9000 + text.length * 70 : 1300 + text.length * 34,
      );
    }
    if (text === "...") {
      tx.textContent = "";
      m.classList.add("dots");
      m.appendChild(el("i"));
      m.appendChild(el("i"));
      m.appendChild(el("i"));
      play(a, a.on === "floor" ? "look" : "sitlook");
      a.after = setTimeout(function () {
        a.after = 0;
        if (done) done();
      }, opt.beat || 620);
      return;
    }
    live.textContent = c.name + ": " + text;
    if (CALM) {
      finish();
      return;
    }
    a.talking = true;
    play(a, a.on === "floor" ? "talk" : "sittalk");
    var n = 0;
    tx.textContent = "";
    a.typing = setInterval(
      function () {
        tx.textContent = text.slice(0, ++n);
        if (n >= text.length) finish();
      },
      Math.max(9, c.speed * 0.42),
    );
  }
  function tellAll(a, list, moods, done, re) {
    // a few lines in a row. The arrow, or tapping them, goes to the next one
    var i = 0;
    a.told = true;
    (function step() {
      if (a.dead) return;
      if (i >= list.length) {
        a.told = false;
        hush(a);
        a.till = Date.now() + 9000;
        if (done) done();
        return;
      }
      a.till = Date.now() + 60000;
      var last = i === list.length - 1;
      speak(a, list[i++], step, {
        solo: true,
        more: !last,
        mood: moods && moods[i - 1],
        re: last ? re : null,
        now: last && !!re,
      });
    })();
  }
  // ---------- the thread ----------
  function threadOf(a) {
    if (!a.th || Date.now() - (a.thAt || 0) > 45000) a.th = [];
    a.thAt = Date.now();
    return a.th;
  }
  function mine(a, text) {
    // your side of it, in blue
    a.into = Date.now();
    threadOf(a).push({ t: text, me: true });
    live.textContent = "You: " + text;
  }
  // the page dims and the bars come in while you're talking, like a scene
  var cine = el("div", "cine"),
    cineOff = 0;
  cine.setAttribute("aria-hidden", "true");
  document.body.appendChild(cine);
  function scene(v) {
    if (v) {
      clearTimeout(cineOff);
      cineOff = 0;
      // the bars are for the story and the king's lessons. Everyday talk only dims the page a little
      cine.classList.toggle("big", !!(chat && chat.tree && /^side-[mt]\d+$/.test(chat.tree.id)));
      cine.classList.add("on");
    } else if (!cineOff)
      cineOff = setTimeout(function () {
        cineOff = 0;
        cine.classList.remove("on");
      }, 700);
  }
  setInterval(function () {
    if (
      cine.classList.contains("on") &&
      !cast.some(function (a) {
        return a.say && a.say.classList.contains("th") && Date.now() - (a.into || 0) < 120000;
      })
    )
      scene(false);
  }, 500);
  function typing(a, f) {
    // three dots, then whatever they were going to say
    if (a.dead) return;
    if (CALM) {
      f();
      return;
    }
    speak(a, "...", f, { solo: true });
  }
  function shuffled(l) {
    return l
      .map(function (x) {
        return [Math.random(), x];
      })
      .sort(function (p, q) {
        return p[0] - q[0];
      })
      .map(function (x) {
        return x[1];
      });
  }
  // [what you say, trust, what they say back], three at a time (story-lines.js)
  function converse(a, b, set, done) {
    a.told = true;
    b.classList.add("asks");
    scene(true);
    answers(a, b, set, function (o) {
      typing(a, function () {
        var n = window.VAMPB ? VAMPB.reply(a.who, o[0], o[1]) : 0;
        speak(
          a,
          o[2],
          function () {
            a.told = false;
            if (done) done();
            else hush(a);
          },
          { solo: true, mood: o[1] > 2 ? "heart" : o[1] < 0 ? "vein" : null, sealed: n },
        );
      });
    });
  }
  // ---------- handing somebody something (job-lines.js, GIFTS) ----------
  function canGive(w) {
    var V = window.VAMPS;
    return !!(V && V.giveTo && V.S && V.S.me && K.LIKES && K.LIKES[w] && !V.gave(w) && V.S.gems >= 5);
  }
  function tray(a, done) {
    if (a.dead) return;
    var ask_ = {
      king: "You may present it.",
      rex: "For me? What'd you bring?",
      silver: "Oh. What is it?",
      dino: "A present? What present?",
      girl: "What have you got?",
      fang: "If it's advice, no. What is it?",
      dreads: "Is it hot? Is it in a cup?",
      spirit: "How kind. What have you brought?",
    }[a.who];
    a.told = true;
    speak(
      a,
      ask_,
      function (o) {
        if (!o || !o[3]) {
          a.told = false;
          hush(a);
          a.till = Date.now() + 9000;
          if (done) done();
          return;
        }
        var r = VAMPS.giveTo(a.who, o[3]);
        if (!r) {
          a.told = false;
          hush(a);
          return;
        }
        typing(a, function () {
          if (window.VAMPB)
            VAMPB.add(
              a.who,
              r.n,
              r.how === "love" ? "heart" : r.how === "hate" ? "vein" : "spark",
              r.how === "love" ? "pleased" : null,
            );
          if (!CALM && r.how === "love") play(a, "actA");
          speak(
            a,
            r.say,
            function () {
              a.told = false;
              hush(a);
              a.till = Date.now() + 9000;
              if (done) done();
            },
            { solo: true, mood: r.how === "love" ? "heart" : r.how === "hate" ? "vein" : "spark" },
          );
        });
      },
      {
        mood: "q",
        solo: true,
        tray: true,
        pick: K.GIFTS.map(function (q) {
          return ["Here. I got you " + q.name + ".", 0, "", q.id, q];
        }).concat([["Never mind", 0, "", ""]]),
      },
    );
  }
  K.watch = function (tree) {
    // the writing page: play this talk right now
    cast.slice().forEach(function (q) {
      leave(q);
    });
    chat = null;
    var a = enter(tree.who, "pop", 60000);
    a.into = Date.now();
    ask(tree, null, a);
    return a;
  };
  K.offer = function (who) {
    // from their page: they come over and see what you've got
    if (!canGive(who) || struck()) return false;
    var a = K.seeing(who);
    cast.slice().forEach(function (q) {
      if (q !== a) leave(q);
    });
    chat = null;
    if (!a || a.leaving) a = enter(who, "pop", 60000);
    a.into = Date.now();
    whenReady(a, function () {
      tray(a);
    });
    return true;
  };
  function backFor(w) {
    var l = (K.BACK || {})[w];
    return l && window.VAMPB
      ? deck(l, function (r) {
          return r[0][0];
        })
      : null;
  }
  function talkFor(w) {
    var p = window.VAMPB ? VAMPB.pts(w) : 0,
      l = (K.TALKS || []).filter(function (t) {
        return t.who === w && (t.min || 0) <= p;
      });
    return l.length
      ? deck(l, function (t) {
          return t.say[0];
        })
      : null;
  }
  function two(list) {
    // two things you can say back: the best one there is, and one that isn't. In no particular order
    if (list.length < 3 || list[0][4]) return list;
    var v = function (o) {
        return +(typeof o[1] === "number" ? o[1] : o[3]) || 0;
      },
      l = shuffled(list).sort(function (p, q) {
        return v(q) - v(p);
      });
    return shuffled([l[0], pick(l.slice(1))]);
  }
  function answers(a, b, list, done) {
    if (b.querySelector(".cw-a")) return;
    list = two(list);
    var row = el("div", "cw-a");
    list.forEach(function (o) {
      var q = el("button", "", o[4] ? "" : edited(o[0]));
      q.type = "button";
      if (o[4]) {
        // something you can hand them: the picture, what it is, what it costs, and how it went last time
        var kn = VAMPS.knows(a.who, o[3]);
        row.classList.add("gtray");
        q.appendChild(VAMPB.gift(o[3]));
        q.appendChild(el("span", "", o[4].name.replace(/^an? /, "")));
        q.appendChild(
          el("small", "", kn ? { love: "loves it", like: "likes it", hate: "nope" }[kn] : o[4].cost + " gems"),
        );
        q.setAttribute("aria-label", "Give " + o[4].name + ", " + o[4].cost + " gems");
        q.disabled = VAMPS.S.gems < o[4].cost;
      }
      q.addEventListener("click", function (e) {
        e.stopPropagation();
        mine(a, edited(o[0]));
        hush(a);
        done(o);
      });
      row.appendChild(q);
    });
    b.appendChild(row);
    b.ans = row;
    a.till = Date.now() + 90000;
    a.after = setTimeout(function () {
      a.after = 0;
      if (chat && chat.tree) chat = null;
      hush(a);
      leave(a);
    }, 75000);
  }
  // ---------- question trees: somebody asks, you pick, it goes somewhere ----------
  var asked = {},
    lastAsk = 0;
  try {
    asked = JSON.parse(store("vamp-asked") || "{}") || {};
  } catch (e) {}
  function treeFor(moment, who) {
    var f = facts(),
      on = present(),
      me = window.VAMPS && VAMPS.facts ? VAMPS.facts() : {},
      k;
    for (k in me) f[k] = me[k];
    f[moment] = 1;
    return (K.TREES || []).filter(function (t) {
      return (
        (!who || t.who === who) &&
        !!t.meet === !K.met(t.who) &&
        (who || on[t.who] != null) &&
        t.when.split("+").every(function (q) {
          return q.charAt(0) === "!" ? !f[q.slice(1)] : f[q];
        }) &&
        Date.now() - (asked[t.id] || 0) > (t.again || 2) * 3600000 &&
        (!t.min || (window.VAMPB && VAMPB.pts(t.who) >= t.min))
      );
    });
  }
  function ask(t, way, a) {
    if (!t || struck()) return false;
    asked[t.id] = lastAsk = Date.now();
    store("vamp-asked", JSON.stringify(asked));
    a = a || enter(t.who, way || pick(["walk", "pop"]), 60000);
    if (!a) return false;
    if (t.meet) a.tried = true;
    var me = (chat = { a: a, b: null, tree: t });
    function node(id) {
      var n = t.nodes[id];
      if (!n || a.dead) {
        if (chat === me) chat = null;
        return;
      }
      a.till = Date.now() + 120000;
      speak(
        a,
        n.say,
        function (o) {
          if (chat !== me) return;
          if (!o) {
            if (n.then) {
              setTimeout(function () {
                node(n.then);
              }, 350);
              return;
            }
            chat = null;
            hush(a);
            a.till = Date.now() + 3500;
            return;
          }
          if (window.VAMPS && VAMPS.told) VAMPS.told(t.id, id, o[0]);
          if (window.VAMPB) VAMPB.answer(t, id, o);
          if (o[2]) act(o[2]);
          if (o[1])
            typing(a, function () {
              if (chat === me) node(o[1]);
            });
          else {
            chat = null;
            a.till = Date.now() + 2500;
          }
        },
        { mood: n.mood, pick: n.pick, solo: true, more: !!n.then, meet: n.meet, beat: t.flow ? 1500 : 0 },
      );
    }
    whenReady(a, function () {
      node("start");
    });
    return a;
  }
  function act(d) {
    if (d.charAt(0) === "#") {
      location.hash = d;
      return;
    }
    if (window.VAMPS && VAMPS.act) VAMPS.act(d);
  }
  // Javi's edits from the dialogue page sit on top of the words in crew-lines.js
  function edited(s) {
    return K.EDITS && K.EDITS[s] != null ? K.EDITS[s] : s;
  }
  function whenReady(a, f) {
    (function q() {
      if (a.dead || a.leaving) return;
      if (
        a.steps.some(function (s) {
          return s.tick || s.keep;
        }) ||
        a.air
      ) {
        setTimeout(q, 120);
        return;
      }
      a.steps = [];
      f();
    })();
  }

  // ---------- two people talking: single chats, and stories that pick up where they left off ----------
  function chatFor(p, q, x) {
    var f = facts(),
      both = function (c) {
        return c.with.indexOf(p) > -1 && c.with.indexOf(q) > -1;
      };
    var s = (K.STORIES || []).filter(function (t) {
      return both(t) && (tales[t.id] || 0) < t.parts.length && Date.now() - (tales[t.id + "@"] || 0) > 480000;
    });
    if (s.length && Math.random() < 0.5) {
      var t = pick(s),
        n = tales[t.id] || 0;
      tales[t.id] = n + 1;
      tales[t.id + "@"] = Date.now();
      store("vamp-crew-tales", JSON.stringify(tales));
      return { with: t.with, talk: t.parts[n], story: t.id };
    }
    var l = K.CHATS.filter(function (c) {
      return (
        both(c) &&
        fits(c.when, f) &&
        c.talk.every(function (u) {
          return fill(u[1], x);
        })
      );
    });
    if (!l.length) return null;
    var tight = l.filter(function (c) {
      return c.when && !used[c.talk[0][1]];
    });
    if (tight.length && Math.random() < 0.7) l = tight;
    return deck(l, function (c) {
      return c.talk[0][1];
    });
  }
  function talk(a, b, x) {
    var c = chatFor(a.who, b.who, x);
    if (!c) return false;
    var me = (chat = { a: a, b: b, c: c }),
      by = {},
      i = 0;
    by[a.who] = a;
    by[b.who] = b;
    a.till = b.till = Date.now() + 60000;
    whenReady(a, function () {
      whenReady(b, function () {
        if (chat !== me) return;
        if (a.on === "floor" && b.on === "floor") {
          var gap = Math.max(120, 58 * (a.s + b.s)),
            l = a.x < b.x ? a : b,
            r = l === a ? b : a;
          if (r.x - l.x > gap * 1.5) l.steps = [walk(Math.max(L + 50, r.x - gap))];
        }
        whenReady(a, function () {
          whenReady(b, function () {
            a.duo = a.x < b.x ? -1 : 1;
            b.duo = -a.duo;
            if (a.on !== "swing") a.dir = b.x > a.x ? 1 : -1;
            if (b.on !== "swing") b.dir = a.x > b.x ? 1 : -1;
            (function next() {
              if (chat !== me || a.dead || b.dead) {
                a.duo = b.duo = 0;
                hush(a);
                hush(b);
                return;
              }
              if (i >= c.talk.length && sides(a, b, me)) return;
              if (i >= c.talk.length) {
                chat = null;
                a.duo = b.duo = 0;
                a.after = setTimeout(function () {
                  hush(a);
                  hush(b);
                }, 700);
                a.till = Date.now() + rnd(5000, 9000);
                b.till = a.till + rnd(1500, 5000);
                return;
              }
              var t = c.talk[i++],
                s = by[t[0]],
                o = s === a ? b : a;
              // what the other one just said stays up, a little quieter, so you can follow both of them
              if (o.say) {
                clearInterval(o.typing);
                o.talking = false;
                o.say.classList.add("said");
                if (o.after) clearTimeout(o.after);
                o.after = 0;
              }
              play(o, rest(o));
              speak(s, fill(edited(t[1]), x), function () {
                setTimeout(next, c.talk[i] && c.talk[i][2] === "cut" ? 20 : rnd(120, 340));
              });
            })();
          });
        });
      });
    });
    return true;
  }

  // they turn around and ask you who's right
  var lastSide = 0;
  function sides(a, b, me) {
    var S_ = K.SIDES;
    if (
      !S_ ||
      !window.VAMPB ||
      !window.VAMPS ||
      !VAMPS.S ||
      !VAMPS.S.me ||
      !K.met(a.who) ||
      !K.met(b.who) ||
      Date.now() - lastSide < 150000 ||
      Math.random() > 0.6
    )
      return false;
    lastSide = Date.now();
    var by = {},
      asker = pick([a, b]),
      n = function (q) {
        return K.CAST[q.who].name.toLowerCase().replace(/(^|\s)\w/g, function (c) {
          return c.toUpperCase();
        });
      };
    by[a.who] = a;
    by[b.who] = b;
    function close() {
      if (chat === me) chat = null;
      a.duo = b.duo = 0;
      hush(a);
      hush(b);
      a.told = b.told = false;
      a.till = Date.now() + rnd(5000, 9000);
      b.till = a.till + rnd(1500, 5000);
    }
    speak(
      asker,
      pick(S_.ask),
      function (o) {
        if (!o) {
          close();
          return;
        }
        var win = o[3] ? by[o[3]] : asker,
          lose = win === a ? b : a;
        if (lose.say) hush(lose);
        a.told = b.told = true;
        typing(win, function () {
          if (o[3]) VAMPB.reply(win.who, "side" + Math.floor(Date.now() / 6e5), 5);
          speak(
            win,
            o[3] ? S_.won[win.who] : S_.both[win.who],
            function () {
              if (!o[3]) {
                close();
                return;
              }
              win.say && win.say.classList.add("said");
              speak(lose, S_.lost[lose.who], close, { solo: true, mood: "sweat" });
            },
            { solo: true, mood: o[3] ? "spark" : "dots" },
          );
        });
      },
      {
        mood: "q",
        solo: true,
        pick: [
          ["I'm with " + n(a), 0, "", a.who],
          ["I'm with " + n(b), 0, "", b.who],
        ],
      },
    );
    // nobody's making you answer
    asker.after && clearTimeout(asker.after);
    setTimeout(function () {
      if (chat === me && asker.say && asker.say.classList.contains("asks") && Date.now() - (asker.into || 0) > 20000)
        close();
    }, 20000);
    return true;
  }

  // =====================================================================
  //  THE DIRECTOR
  // =====================================================================
  var BIG = { sent: 1, toolong: 1, win: 1 }; // rare moments that matter: whoever is on screen steps out, no waiting, and they show on chill too
  var CHANCE = {
    play: 0.8,
    end: 0.6,
    light: 0.85,
    vamp: 0.85,
    replay: 0.9,
    color: 0.6,
    mode: 0.9,
    sent: 1,
    studios: 0.7,
    people: 0.55,
    missions: 0.65,
    back: 1,
    handover: 1,
  };
  // WHEN PEOPLE SHOW UP ON THEIR OWN. Milliseconds, [shortest, longest]. first: after you land. gap: after the last one left.
  var PACE = { first: [4500, 7500], gap: [14000, 26000], chill: [80000, 140000] };
  var seen = Date.now(),
    nextPeek = Date.now() + 45000,
    nextOut = Date.now() + rnd(PACE.first[0], PACE.first[1]),
    lastMoment = 0,
    busyAt = 0,
    mouse = null;
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach(function (e) {
    window.addEventListener(
      e,
      function () {
        busyAt = Date.now();
      },
      { passive: true, capture: true },
    );
  });
  window.addEventListener(
    "pointermove",
    function (e) {
      if (e.pointerType === "mouse") mouse = [e.clientX, e.clientY];
    },
    { passive: true },
  );
  ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(function (e) {
    window.addEventListener(
      e,
      function () {
        seen = Date.now();
      },
      { passive: true, capture: true },
    );
  });
  // ONE conversation at a time. While somebody is asking you something, or telling you something you're tapping through, nobody else walks in, talks or takes over.
  var event = false;
  function locked(x) {
    return (
      (!x && event) ||
      !!(chat && chat.tree) ||
      cast.some(function (a) {
        return a.told || (a.say && a.say.classList.contains("asks"));
      })
    );
  }
  function struck() {
    // jets in the air. Nobody talks over that
    return !!(window.VAMPORB && VAMPORB.mode() === "hit") || !!(window.VAMPFX && VAMPFX.busy());
  }
  function ok() {
    var a = document.activeElement,
      p = document.getElementById("colors");
    return (
      mode !== "off" &&
      !locked() &&
      !struck() &&
      document.visibilityState === "visible" &&
      !window.VAMPY.busy() &&
      !document.querySelector("dialog[open]") &&
      (!p || p.hidden) &&
      !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) &&
      Date.now() > quietTo
    );
  }
  function free() {
    var on = present();
    return WHO.filter(function (w) {
      return (
        on[w] != null &&
        !cast.some(function (a) {
          return a.who === w;
        })
      );
    });
  }
  function enter(who, way, till) {
    var twin = cast.filter(function (q) {
      return q.who === who;
    })[0];
    if (twin) {
      if (!twin.peek && !twin.leaving) return twin;
      gone(twin);
    } // never two of the same person
    edge();
    var a = Actor(who),
      seat = null,
      r = Math.random();
    a.till = Date.now() + (till || rnd(16000, 26000));
    if (!way) way = r < 0.34 ? "walk" : r < 0.6 ? "pop" : r < 0.72 ? "drop" : r < 0.88 ? "ledge" : "swing";
    if (who === "king" && (way === "swing" || way === "drop")) way = "walk";
    if (way === "ledge") {
      seat = seatOn();
      if (
        !seat ||
        cast.some(function (q) {
          return q !== a && q.on === "ledge";
        })
      )
        way = "pop";
    }
    if (way === "swing" && W < 700) way = "pop";
    if (CALM && way !== "ledge") way = "still";
    lane(a);
    if (way === "still") {
      a.x = spotX(a.s);
      settle(a);
    } else ENTER[way](a, way === "swing" ? L + (W - L) * pick([0.3, 0.7, 0.8]) : spotX(a.s), seat);
    a.way = way;
    return a;
  }
  function visit(moment, x, who, way) {
    // somebody comes out because of something
    if (!ok()) return false;
    var l = lineFor(moment, x, who);
    if (
      !l ||
      cast.some(function (a) {
        return a.who === l[0] && !a.peek;
      })
    )
      return false;
    cast.slice().forEach(function (a) {
      if (a.peek) gone(a);
    });
    var a = enter(l[0], way);
    whenReady(a, function () {
      speak(
        a,
        fill(edited(l[2]), x) || "...",
        function () {
          hush(a);
          maybeSecond(a, x);
        },
        { when: l[1], mood: l[3] },
      );
    });
    return a;
  }
  function maybeSecond(a, x) {
    if (mode !== "on" || cast.length > 1 || Math.random() > 0.75) return;
    second(a, x);
  }
  function second(a, x) {
    // someone they work with walks in, does their own thing, then the two of them get talking
    var f = free();
    if (!f.length || a.dead || a.leaving || locked()) return false;
    var b = enter(pick(f), a.on === "floor" ? pick(["walk", "walk", "pop"]) : null);
    a.till = b.till = Date.now() + 40000;
    setTimeout(
      function () {
        if (!a.dead && !b.dead && !a.leaving && !b.leaving && ok()) {
          if (!talk(a, b, x)) a.till = b.till = Date.now() + 5000;
        }
      },
      rnd(5200, 8200),
    );
    return b;
  }
  function peek() {
    // easter eggs: half a face or just a hand. Catch them and they come out.
    var f = free();
    if (!f.length || CALM) return false;
    edge();
    var a = Actor(pick(f)),
      k = Math.random(),
      x = spotX();
    a.peek = true;
    a.till = Infinity;
    a.x = x;
    lane(a, 1);
    a.y = H;
    a.air = true;
    a.hit.classList.add("egg");
    a.hit.setAttribute("aria-label", "Somebody's hiding here. Tap to bring them out");
    if (k < 0.3) {
      a.hand = true;
      play(a, "hand");
      a.y = H + 50 * a.s;
      a.steps = [
        {
          tick: function (q, dt, t) {
            q.y = H + 50 * q.s * (1 - Math.min(1, t / 160));
            return t > 160;
          },
        },
        wait(2600),
      ];
    } else if (k < 0.55) {
      a.side = 1;
      a.dir = -1;
      a.y = H + 34 * a.s;
      a.x = W + 40 * a.s;
      play(a, "look");
      var tx = W + 2 * a.s;
      a.steps = [
        {
          tick: function (q, dt, t) {
            q.x = W + 40 * q.s + (tx - W - 40 * q.s) * Math.min(1, t / 190);
            return t > 190;
          },
        },
        wait(1500, "look"),
        wait(1700, "blink"),
      ];
      a.rot = 0.12;
    } else {
      var up = a.who === "king" ? 104 : 92;
      play(a, "idle");
      a.y = H + 150 * a.s;
      a.steps = [
        {
          tick: function (q, dt, t) {
            q.y = H + (150 - up * Math.min(1, t / 170)) * q.s;
            return t > 170;
          },
        },
        wait(900, "idle"),
        {
          ms: 700,
          go: function (q) {
            q.dir = -q.dir;
            play(q, "look");
          },
        },
        {
          ms: 800,
          go: function (q) {
            q.dir = -q.dir;
            play(q, "look");
          },
        },
        wait(700, "idle"),
      ];
    }
    a.steps.push({
      ms: 0,
      end: function (q) {
        q.steps = [duck(q), { ms: 0, end: gone }];
      },
    });
    return a;
  }
  function leaveSoon(a) {
    a.till = Date.now() + 1200;
  }
  function poked(a) {
    if (a.held || a.spin) {
      if (a.spin && a.spin.save) a.spin.save();
      return;
    }
    if (a.leaving || a.quiet) return;
    if (a.say && !a.say.classList.contains("asks") && a.next && !(chat && chat.b)) {
      a.next();
      return;
    } // tapping them is the same as the arrow
    if (chat && (chat.a === a || chat.b === a)) return;
    if (locked()) return; // somebody else has the floor
    var pay = !a.talking && window.VAMPS && VAMPS.claimFor && VAMPS.claimFor(a.who);
    if (pay) {
      a.owes = false;
      if (a.peek) {
        a.peek = false;
        a.hit.classList.remove("egg");
        a.steps = [];
        settle(a);
      }
      a.till = Date.now() + 30000;
      pay.done();
      whenReady(a, function () {
        a.told = true;
        speak(
          a,
          pay.say,
          function () {
            a.told = false;
            hush(a);
            feel(a, "gem", 2600);
            a.till = Date.now() + 12000;
            // and since you're here
            setTimeout(function () {
              if (a.dead || a.leaving || a.say || locked()) return;
              var nx = window.VAMPS && VAMPS.offer ? VAMPS.offer([a.who], true) : null;
              if (nx) ask(nx, null, a);
            }, 2900);
          },
          { mood: "ex", solo: true },
        );
      });
      return;
    }
    if (a.peek) {
      var w = a.who,
        x = Math.max(L + 60, Math.min(W - 60, a.x));
      gone(a);
      var b = Actor(w);
      b.till = Date.now() + 18000;
      b.x = x;
      lane(b, 1);
      b.y = H + 100 * b.s;
      b.steps = hop(x, floorOf(b), b.s, 440, "floor", 40 * b.s).concat([wait(500, "wave")]);
      whenReady(b, function () {
        var l = lineFor("caught", null, w) || lineFor("poke", null, w);
        if (window.VAMPB) VAMPB.ev("found", { who: w });
        speak(
          b,
          l ? l[2] : "Hm?",
          function () {
            hush(b);
            maybeSecond(b);
          },
          { when: "caught" },
        );
      });
      window.dispatchEvent(new CustomEvent("vamp:caught", { detail: w }));
      return;
    }
    if (a.talking) return;
    var t0 = Date.now();
    a.taps = (a.taps || []).filter(function (t) {
      return t0 - t < 60000;
    });
    a.taps.push(t0);
    a.till = Math.max(a.till, t0 + 14000);
    a.steps = a.steps.filter(function (s) {
      return s.tick;
    });
    if (a.taps.length > 9 && !a.fed) {
      a.fed = true;
      if (window.VAMPB) VAMPB.ev("annoy", { who: a.who });
      whenReady(a, function () {
        a.told = true;
        speak(
          a,
          pick([
            "Okay. That's enough poking.",
            "I'm out of things to say. That's a first.",
            "You've heard everything. Go make some of it up.",
          ]),
          function () {
            a.told = false;
            hush(a);
            leaveSoon(a);
          },
          { mood: "vein", solo: true },
        );
      });
      return;
    }
    if (!K.met(a.who) && !a.tried) {
      // you two haven't met. That comes before anything else, and if it goes badly they'll try again next time they're out
      var hi = K.TREES.filter(function (t) {
        return t.meet && t.who === a.who;
      })[0];
      if (hi) {
        a.tried = true;
        ask(hi, null, a);
        return;
      }
    }
    var k = (a.turn = (a.turn || 0) + 1),
      fav = window.VAMPS && VAMPS.offer && (a.want || k % 3 === 0) ? VAMPS.offer([a.who], !!a.want) : null;
    a.want = false;
    if (fav) {
      ask(fav, null, a);
      return;
    }
    var t = k % 2 === 0 || Math.random() < 0.4 ? pick(treeFor("poke", a.who).concat(treeFor("idle", a.who))) : null;
    if (t) {
      ask(t, null, a);
      return;
    }
    var tk = k > 1 || Math.random() < 0.5 ? talkFor(a.who) : null;
    if (tk) {
      whenReady(a, function () {
        tellAll(
          a,
          tk.say,
          tk.mood,
          function () {
            if (window.VAMPB) VAMPB.ev("talk-end", { who: a.who });
            if (window.VAMPS && VAMPS.met) VAMPS.met(a.who);
          },
          tk.re,
        );
      });
      return;
    }
    var l = lineFor(a.doing && Math.random() < 0.6 ? a.doing : "poke", null, a.who) || lineFor("poke", null, a.who),
      br = Math.random() < 0.8 ? backFor(a.who) : null;
    whenReady(a, function () {
      speak(
        a,
        l ? l[2] : "Hm?",
        function () {
          hush(a);
          if (window.VAMPS && VAMPS.met) VAMPS.met(a.who);
        },
        { when: l ? l[1] : "poke", solo: true, re: br, now: !!br },
      );
    });
  }
  setInterval(function () {
    // once a second: is it time for somebody?
    if (!ok()) {
      if (window.VAMPY.busy() || document.querySelector("dialog[open]")) {
        seen = Date.now();
        nextPeek = Math.max(nextPeek, seen + 20000);
        nextOut = Math.max(nextOut, seen + 3500);
      } // give it a beat after a tour or a box closes
      if (
        cast.length &&
        mode !== "off" &&
        !event &&
        !cast.some(function (a) {
          return a.owes;
        }) &&
        (window.VAMPY.busy() || document.querySelector("dialog[open]"))
      )
        clear();
      return;
    }
    if (locked()) return;
    var now = Date.now(),
      still = now - seen,
      on = cast.filter(function (a) {
        return !a.leaving;
      }),
      chill = mode === "chill";
    if (!on.length) {
      if (now > nextOut && now - busyAt > 1100) {
        nextOut = now + 7000;
        var tr =
          now - lastAsk > (chill ? 900000 : 150000)
            ? (window.VAMPS && VAMPS.offer && Math.random() < 0.5 && VAMPS.offer(Object.keys(present()))) ||
              pick(treeFor("idle"))
            : null;
        if (tr) {
          ask(tr);
          return;
        }
        var l = pick(
          song && song.on
            ? ["play", song.type || "idle", shift()]
            : ["idle", shift(), facts().late ? "late" : "idle", facts().morning ? "morning" : "idle"],
        );
        if (Math.random() < 0.3) {
          var f = free();
          if (f.length) {
            var a = enter(pick(f));
            if (!chill)
              setTimeout(function () {
                maybeSecond(a);
              }, 5200);
          }
        } else if (!visit(l)) visit("idle");
      } else if (now > nextPeek) {
        nextPeek = now + rnd(chill ? 90000 : 22000, chill ? 160000 : 44000);
        peek();
      }
    } else {
      nextPeek = Math.max(nextPeek, now + 16000);
      if (
        !on.every(function (a) {
          return a.peek;
        })
      ) {
        var gap = chill ? PACE.chill : PACE.gap;
        nextOut = now + rnd(gap[0], gap[1]);
      }
      if (
        !chill &&
        on.length === 1 &&
        !on[0].peek &&
        now - busyAt > 1500 &&
        !on[0].steps.length === false &&
        now - on[0].born > 12000 &&
        !on[0].asked
      ) {
        on[0].asked = true;
        second(on[0]);
      }
    }
  }, 1000);
  function clear() {
    chat = null;
    cast.slice().forEach(function (a) {
      if (a.peek) gone(a);
      else leave(a);
    });
  }
  function moment(type, d) {
    d = d || {};
    if (type === "play" && d.song) {
      song = d.song;
      song.on = true;
    }
    if (type === "end" || type === "stop") {
      if (song) song.on = false;
    }
    if (type === "stop") return;
    if (type === "play" && window.VAMPB && d.song && VAMPB.taste(d.song)) return;
    if (type === "vote") {
      if (chat && !chat.tree) {
        chat = null;
        cast.forEach(function (a) {
          hush(a);
          a.till = Date.now() + 1500;
        });
      }
      return;
    }
    state = {};
    state[type] = 1;
    setTimeout(function () {
      delete state[type];
    }, 20000);
    if (locked() && !BIG[type]) return;
    if (BIG[type]) {
      setTimeout(function () {
        hold(type, d, Date.now() + 90000);
      }, 700);
      return;
    }
    if (
      mode === "chill" ||
      cast.some(function (a) {
        return !a.peek;
      }) ||
      Date.now() - lastMoment < 12000
    )
      return;
    if (Math.random() < (CHANCE[type] || 0.5)) {
      lastMoment = Date.now();
      setTimeout(
        function () {
          visit(type, d);
        },
        type === "play" ? 2400 : 500,
      );
    }
  }
  function hold(type, d, until) {
    if (locked() && Date.now() < until) {
      setTimeout(function () {
        hold(type, d, until);
      }, 1000);
      return;
    }
    if (document.querySelector("dialog[open]")) {
      if (Date.now() < until)
        setTimeout(function () {
          hold(type, d, until);
        }, 500);
      return;
    }
    state[type] = 1;
    var w = cast.length ? 1100 : 0;
    if (w) clear();
    setTimeout(function () {
      var t = pick(treeFor(type));
      if (t && ok()) ask(t);
      else visit(type, d, null, pick(["pop", "walk"]));
    }, w);
  }
  window.addEventListener("vamp:moment", function (e) {
    moment(e.detail.type, e.detail);
  });
  window.addEventListener("hashchange", function () {
    var h = location.hash.slice(1),
      m = {
        shop: "shop",
        studios: "studios",
        missions: "missions",
        championships: "missions",
        artists: "people",
        producers: "people",
        members: "people",
      }[h];
    cast.forEach(function (a) {
      if (a.on === "ledge") leave(a);
    });
    if (m) {
      var t = Date.now() - lastAsk > 60000 && !cast.length && ok() ? pick(treeFor(m)) : null;
      if (t && mode === "on")
        setTimeout(function () {
          if (ok() && !cast.length) ask(t);
        }, 2600);
      else moment(m);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && cast.length) clear();
  });
  window.addEventListener("resize", size);
  size();
  art();
  var been = Number(store("vamp-last") || 0);
  store("vamp-last", String(Date.now()));
  window.addEventListener("vampnet:ready", function () {
    edge();
    if (been && Date.now() - been > 3600000)
      setTimeout(function () {
        visit("back");
      }, 5000);
  });

  // =====================================================================
  //  WHO'S ON: the panel at the bottom of the sidebar
  // =====================================================================
  var panel = null,
    sched = store("vamp-sched") === "1",
    onNow = "",
    shiftNow = shift();
  function faceOf(w) {
    var c = el("canvas"),
      x = c.getContext("2d"),
      s = art();
    c.width = c.height = 58;
    c.setAttribute("aria-hidden", "true");
    function d() {
      x.imageSmoothingEnabled = false;
      x.drawImage(s.img, AN.idle[0] * FW + 29, ROW[w] * FH + (w === "king" ? 4 : 17), 58, 58, 0, 0, 58, 58);
    }
    if (s.ok) d();
    else s.wait.push(d);
    return c;
  }
  function hours(w, day) {
    return plan(day)
      .filter(function (b) {
        return b.who === w;
      })
      .map(function (b) {
        return clock(b.a) + " to " + clock(b.b);
      });
  }
  function fillPanel() {
    var on = present(),
      sh = shift(),
      n = miami(),
      boss = BOSS[sh],
      later = WHO.filter(function (w) {
        return on[w] == null;
      })
        .map(function (w) {
          return [w, nextIn(w)];
        })
        .filter(function (q) {
          return q[1] != null;
        })
        .sort(function (p, q) {
          return p[1] - q[1];
        });
    panel.textContent = "";
    panel.dataset.shift = sh;
    var hd = el("div", "tm-h");
    hd.appendChild(el("span", "", "current shift"));
    hd.appendChild(el("b", "", sh));
    var cupE = el("i", "cup " + sh);
    cupE.setAttribute("aria-hidden", "true");
    hd.appendChild(cupE);
    var sw = el("button", "staffsw");
    sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-checked", String(mode !== "off"));
    sw.setAttribute("aria-label", "Staff on the screen");
    sw.appendChild(el("span", "", "staff"));
    sw.appendChild(el("i"));
    sw.addEventListener("click", function () {
      setMode(mode === "off" ? "on" : "off");
    });
    hd.appendChild(sw);
    hd.appendChild(el("small", "", K.CAST[boss].name + " is running it till " + (sh === "day" ? "8 PM" : "8 AM")));
    panel.appendChild(hd);
    var row = el("div", "tm-f");
    WHO.slice()
      .sort(function (p, q) {
        return (on[q] != null) - (on[p] != null) || (q === boss) - (p === boss);
      })
      .forEach(function (w) {
        var b = el("button", on[w] != null ? "in" : "");
        b.type = "button";
        b.appendChild(faceOf(w));
        var nx = nextIn(w),
          t = K.CAST[w].name + (on[w] != null ? ", here till " + clock(n.min + on[w]) : ", back at " + clock(nx));
        b.title = t;
        b.setAttribute("aria-label", t + (on[w] != null ? ". Tap to call them over" : ""));
        if (w === boss) b.classList.add("boss");
        b.addEventListener("click", function () {
          if (on[w] == null) {
            note.textContent = K.CAST[w].name + " is off. Back at " + clock(nx) + ".";
            return;
          }
          var m = document.getElementById("side");
          if (m && m.classList.contains("open")) document.getElementById("menu").click();
          if (locked()) {
            note.textContent = "Hold on, somebody's talking to you.";
            return;
          }
          if (
            mode === "off" ||
            cast.some(function (a) {
              return a.who === w;
            })
          )
            return;
          quietTo = 0;
          var a = enter(w, pick(["walk", "pop", "pop"]));
          whenReady(a, function () {
            var l = lineFor("called", null, w) || lineFor("poke", null, w);
            speak(
              a,
              l ? l[2] : "Yeah?",
              function () {
                hush(a);
                maybeSecond(a);
              },
              { when: "called" },
            );
          });
        });
        row.appendChild(b);
      });
    panel.appendChild(row);
    var note = el(
      "p",
      "tm-n",
      later.length ? "Next in: " + K.CAST[later[0][0]].name + " at " + clock(later[0][1]) : "Everybody's here",
    );
    note.setAttribute("aria-live", "polite");
    panel.appendChild(note);
    var tg = el("button", "fold", "schedule");
    tg.type = "button";
    tg.setAttribute("aria-expanded", sched ? "true" : "false");
    tg.setAttribute("aria-controls", "tm-s");
    var ul = el("ul", "tm-s");
    ul.id = "tm-s";
    ul.hidden = !sched;
    tg.addEventListener("click", function () {
      sched = !sched;
      store("vamp-sched", sched ? "1" : "0");
      ul.hidden = !sched;
      tg.setAttribute("aria-expanded", sched ? "true" : "false");
      if (sched) ul.scrollIntoView({ block: "nearest" });
    });
    ["rex", "silver", "dino", "girl", "king", "fang", "dreads", "spirit"].forEach(function (w) {
      var li = el("li", on[w] != null ? "in" : ""),
        tr = el("i"),
        st = n.min < 480 ? -1 : 0;
      li.appendChild(faceOf(w));
      var d = el("div");
      d.appendChild(el("b", "", K.CAST[w].name));
      d.appendChild(
        el(
          "span",
          "",
          hours(
            w,
            n.day +
              (on[w] != null &&
              !plan(n.day).some(function (b) {
                return b.who === w && n.min >= b.a && n.min < b.b;
              })
                ? -1
                : 0),
          ).join(", then "),
        ),
      );
      d.appendChild(tr);
      li.appendChild(d);
      [
        [st, 0],
        [st + 1, 1440],
      ].forEach(function (q) {
        plan(n.day + q[0]).forEach(function (b) {
          if (b.who !== w) return;
          var o = 480,
            a1 = Math.max(0, b.a + q[1] - o),
            b1 = Math.min(1440, b.b + q[1] - o);
          if (b1 <= a1) return;
          var bar = el("u");
          bar.style.left = a1 / 14.4 + "%";
          bar.style.width = (b1 - a1) / 14.4 + "%";
          tr.appendChild(bar);
        });
      });
      var now = el("em");
      now.style.left = ((n.min - 480 + 1440) % 1440) / 14.4 + "%";
      tr.appendChild(now);
      ul.appendChild(li);
    });
    ul.appendChild(el("li", "tm-x", "Miami time. Hours move around every day."));
    panel.appendChild(tg);
    panel.appendChild(ul);
  }
  function tickPanel() {
    var k = Object.keys(present()).join() + shift() + (sched ? miami().min : "");
    if (panel && k !== onNow && !(panel.contains(document.activeElement) && document.activeElement !== document.body)) {
      onNow = k;
      fillPanel();
    }
    shiftNow = shift(); // a shift change is quiet: the next people through the door are just the new shift
  }
  setInterval(tickPanel, 15000);

  // =====================================================================
  //  EVENTS: TEMPO takes somebody, or a shift lead scoops somebody up. One at a time, never over a conversation
  // =====================================================================
  var EV = K.EVENTS || {},
    lastEvent = Date.now();
  function eventReady() {
    return mode === "on" && !CALM && ok() && !chat && !(window.VAMPY && VAMPY.busy());
  }
  function someone() {
    var l = cast.filter(function (a) {
      return a.on === "floor" && !a.peek && !a.leaving && !a.owes && !a.air && !a.say;
    });
    return l.length ? pick(l) : null;
  }
  function yell(a, text) {
    hush(a);
    var b = el("div", "cw-say yell"),
      n = el("b", "", K.CAST[a.who].name),
      p = el("p", "", edited(text));
    b.dataset.who = a.who;
    b.appendChild(n);
    b.appendChild(p);
    layer.appendChild(b);
    a.say = b;
    live.textContent = K.CAST[a.who].name + ": " + text;
  }
  function abduct(a) {
    // the planet parks over them, the light comes down, and up they go, round and round
    if (!window.VAMPORB || !VAMPORB.grab || !(a = a || someone())) return false;
    var who = a.who,
      w = pick((EV.up || {})[who] || ["Hey!"]);
    event = true;
    lastEvent = Date.now();
    // whatever they were talking about can wait
    chat = null;
    cast.forEach(function (q) {
      q.told = false;
      if (q.say) hush(q);
      if (q !== a && !q.leaving && !q.air) feel(q, "ex", 2200);
    });
    a.steps = [];
    play(a, "look");
    a.till = Infinity;
    feel(a, "ex", 1600);
    if (
      !VAMPORB.grab(Math.max(L + 90, Math.min(W - 90, a.x)), Math.max(barBottom() + 90, H * 0.3), function (o) {
        if (a.dead) {
          event = false;
          o.done();
          return;
        }
        a.steps = [];
        play(a, "jump");
        yell(a, w);
        var t = 0,
          y0 = a.y,
          x0 = a.x,
          saved = false;
        a.spin = {
          save: function () {
            if (saved) return;
            saved = true;
          },
        };
        a.k = 1;
        beam = { o: o, a: a, y0: y0 };
        o.tap = function () {
          a.spin && a.spin.save();
        };
        a.steps = [
          {
            tick: function (q, dt) {
              t += dt / 2.9;
              if (saved) return true;
              var k = Math.min(1, t),
                e = k * k,
                p = o.at(),
                an = k * k * 17,
                rr = 62 * Math.sin(k * Math.PI) * (1 - k * 0.4);
              q.k = 1 - 0.88 * e;
              q.x = x0 + (p[0] - x0) * e + Math.sin(an) * rr;
              q.y = y0 + (p[1] + 62 * q.s * q.k - y0) * e;
              q.rot = an;
              return k >= 1;
            },
            end: function (q) {
              beam = null;
              hush(q);
              if (saved) {
                q.spin = null;
                q.rot = 0;
                q.k = 1;
                o.done(pick(EV.saved || ["Fine."]));
                var v = 0;
                q.air = true;
                play(q, "jump");
                q.steps = [
                  {
                    tick: function (z, dt2) {
                      v += 1900 * dt2;
                      z.y = Math.min(y0, z.y + v * dt2);
                      return z.y >= y0;
                    },
                    end: function (z) {
                      z.air = false;
                      puff(z.x, z.y, z.s, 14);
                    },
                  },
                  wait(400, "land"),
                ];
                event = false;
                q.till = Date.now() + 14000;
                if (window.VAMPB) VAMPB.ev("abducted", { who: who });
                whenReady(q, function () {
                  speak(
                    q,
                    "You got me out. I owe you one.",
                    function () {
                      hush(q);
                    },
                    { mood: "heart", solo: true },
                  );
                });
                return;
              }
              o.done();
              gone(q);
              setTimeout(function () {
                event = false;
                if (!ok()) return;
                var b = enter(who, who === "king" ? "pop" : "drop", 22000);
                whenReady(b, function () {
                  speak(
                    b,
                    pick((EV.back || {})[who] || ["I'm back."]),
                    function () {
                      hush(b);
                      maybeSecond(b);
                    },
                    { mood: "q", solo: true },
                  );
                });
              }, 5200);
            },
          },
        ];
      })
    ) {
      event = false;
      a.till = Date.now() + 8000;
      return false;
    }
    return true;
  }
  var beam = null;
  function drawBeam(now, front) {
    if (!beam || beam.a.dead || !window.VAMPFX) return;
    var p = beam.o.at(),
      a = beam.a,
      w1 = 70 * a.s + 14,
      y1 = Math.min(H, beam.y0 || floorOf(a)) + 4;
    beam.k = Math.min(1, (beam.k || 0) + 0.035); // it opens, it doesn't just appear
    VAMPFX.beam(g, p[0], p[1] + 26, y1, 12, w1, now, front, beam.k);
    dirty.push([p[0] - w1 - 30, p[1] + 20, w1 * 2 + 60, y1 - p[1] + 30]);
  }
  function scoop(a) {
    // HALO or Vampy drops in, grabs them by the collar and carries them off the top of the screen
    if (!window.VAMPY || !VAMPY.scoop || !(a = a || someone())) return false;
    event = true;
    lastEvent = Date.now();
    a.steps = [];
    play(a, "look");
    a.till = Infinity;
    var lead = VAMPY.lead(),
      who = a.who,
      h = head(a);
    if (
      !VAMPY.scoop(
        { x: h.x, y: h.y },
        pick((EV.scoop || {})[lead] || ["Come on."]),
        function (pos) {
          if (a.dead) return;
          a.held = true;
          a.k = 1;
          play(a, "jump");
          yell(a, pick((EV.held || {})[who] || ["Hey!"]));
          var s = snap(a.s);
          a.steps = [
            {
              tick: function (q, dt, t) {
                var p = pos();
                q.x = p.x;
                q.y = p.y + 128 * s;
                q.rot = Math.sin(t / 130) * 0.12;
                return false;
              },
            },
          ];
        },
        function () {
          if (!a.dead) gone(a);
          event = false;
        },
      )
    ) {
      event = false;
      a.till = Date.now() + 6000;
      return false;
    }
    return true;
  }
  setInterval(function () {
    if (Date.now() - lastEvent < 170000 || !eventReady() || Date.now() - seen > 90000) return;
    var a = someone();
    if (!a) return;
    if (Math.random() < 0.3) {
      if (Math.random() < 0.62) abduct(a);
      else scoop(a);
    }
  }, 9000);
  K.abduct = abduct;
  K.scoop = scoop;
  // ---------- crew switch: on, chill (rarely, no chats), off (nobody, and Vampy lies still) ----------
  function setMode(m) {
    mode = m;
    store("vamp-crew", m);
    document.querySelectorAll(".staffsw").forEach(function (b) {
      b.setAttribute("aria-checked", String(m !== "off"));
    });
    if (m === "off") {
      event = false;
      beam = null;
      cast.slice().forEach(gone);
      chat = null;
    }
    window.VAMPY.rest(m === "off");
  }
  if (mode === "off")
    setTimeout(function () {
      window.VAMPY.rest(true);
    }, 1200);
  K.mode = function (m) {
    if (m) setMode(m);
    return mode;
  };
  K.panel = function () {
    if (!panel) {
      panel = el("section", "team");
      panel.setAttribute("aria-label", "Who's on shift");
      fillPanel();
      onNow = "";
    }
    return panel;
  };
  K.locked = locked;
  K.shift = shift;
  K.present = present;
  K.under = function (x, y) {
    // who's standing at this spot
    return (
      cast.filter(function (a) {
        var h = head(a);
        return (
          a.on === "floor" &&
          !a.peek &&
          !a.leaving &&
          !a.air &&
          !a.owes &&
          Math.abs(h.x - x) < 46 * a.s &&
          y > h.y - 30 &&
          y < a.y + 10
        );
      })[0] || null
    );
  };
  K.ask = function (id) {
    var t = (K.TREES || []).filter(function (q) {
      return q.id === id;
    })[0];
    if (cast.length) clear();
    quietTo = 0;
    return ask(t);
  };
  K.moment = moment;
  K.FX = FX;
  K.AN = AN;
  // somebody who owes you: they turn up on the right page and stand there with a gem over their head till you talk to them
  K.wait = function (who) {
    var here = cast.filter(function (q2) {
      return q2.who === who && !q2.leaving;
    })[0];
    if (here && !here.peek) {
      here.owes = true;
      here.till = Date.now() + 90000;
      return here;
    }
    if (
      locked() ||
      window.VAMPY.busy() ||
      document.querySelector("dialog[open]") ||
      document.visibilityState !== "visible"
    )
      return null;
    cast.slice().forEach(function (a) {
      if (a.peek) gone(a);
      else leave(a);
    });
    chat = null;
    var a = enter(who, "pop", 90000);
    a.owes = true;
    a.quiet = false;
    return a;
  };
  setInterval(function () {
    cast.forEach(function (a) {
      if (a.owes && !a.fx && !a.say && !a.leaving) feel(a, "gem", 2300);
      if (!a.owes && !a.peek && !a.leaving && window.VAMPS && VAMPS.wants) {
        if (a.want == null) a.want = VAMPS.wants(a.who) && Math.random() < 0.7;
        if (a.want && !a.fx && !a.say && !a.air) feel(a, "ex", 2300);
      }
    });
  }, 2600);
  // you played their kind of music: a hand comes out, and the number goes with it
  K.shakeOn = function (a, n) {
    if (a.dead || a.leaving || a.say || !window.VAMPB) return; // mid talk, the one by their name shakes instead
    var d = el("div", "shk"),
      h = head(a);
    d.appendChild(VAMPB.hand(a.who));
    if (n) d.appendChild(el("b", "", "+" + n));
    d.style.left = Math.round(h.x) + "px";
    d.style.top = Math.round(Math.max(barBottom() + 60, h.y - 14)) + "px";
    layer.appendChild(d);
    setTimeout(function () {
      d.remove();
    }, 2600);
  };
  window.addEventListener("vamp:tempo", function (e) {
    if (e.detail === "incoming") {
      // everybody shuts up and looks
      chat = null;
      cast.forEach(function (a) {
        a.th = [];
        a.told = false;
        if (a.say) hush(a);
        if (!a.leaving && !a.air) feel(a, "q", 2200);
      });
      return;
    }
    // the planet just blew up. Somebody has to say something
    var on = cast.filter(function (a) {
      return !a.peek && !a.leaving && !a.air;
    });
    on.forEach(function (a) {
      feel(a, "ex", 2400);
    });
    (function react(n) {
      setTimeout(function () {
        if (struck()) {
          if (n < 8) react(n + 1);
          return;
        }
        var a = cast.filter(function (q) {
            return !q.dead && !q.leaving && !q.say && !q.peek && !q.air;
          })[0],
          l = lineFor("boom", null, a && a.who);
        if (l && !locked()) K.near(l[0], l[2], "sweat");
      }, 1000);
    })(0);
  });
  K.near = function (who, text, mood) {
    var a = cast.filter(function (q) {
      return q.who === who && !q.peek && !q.leaving;
    })[0];
    if (locked()) return false;
    if (!a) {
      if (!ok()) return false;
      a = enter(who, pick(["walk", "pop"]), 14000);
    }
    whenReady(a, function () {
      speak(
        a,
        text,
        function () {
          hush(a);
        },
        { mood: mood },
      );
    });
    return true;
  };
  K.seeing = function (who) {
    return (
      cast.filter(function (q) {
        return q.who === who && !q.peek;
      })[0] || null
    );
  };
  K.feel = feel;
  K.show = function (who) {
    var a = K.seeing(who);
    if (a) a.see = Date.now();
  };
  K.askTree = function (t, a) {
    // you called them over, so they come straight up
    var r = ask(t, "pop", a);
    if (r && chat) chat.a.into = Date.now();
    return r;
  };
  K.say = function (who, text, mood) {
    if (locked()) {
      setTimeout(function () {
        K.say(who, text, mood);
      }, 3000);
      return;
    }
    if (mode === "off" || !ok()) return;
    if (cast.length) clear();
    setTimeout(
      function () {
        if (!ok()) return;
        var a = enter(who, "pop", 12000);
        whenReady(a, function () {
          speak(
            a,
            text,
            function () {
              hush(a);
            },
            { mood: mood },
          );
        });
      },
      cast.length ? 1000 : 0,
    );
  };
  // ---------- outfits: recolors one row of the crew sheet. tint: black ice blood gold, or null for normal ----------
  var skins = {},
    base = null,
    TINT = {
      black: function (l, h, s) {
        return s > 0.35 && l > 0.45 ? null : [l * 0.5, l * 0.48, l * 0.56];
      },
      ice: function (l) {
        return [l * 0.55 + 0.02, l * 0.82 + 0.05, Math.min(1, l * 1.1 + 0.12)];
      },
      blood: function (l, h, s) {
        return h > 215 && h < 345 && s > 0.25 ? [Math.min(1, l * 1.5 + 0.12), l * 0.22, l * 0.3] : null;
      },
      gold: function (l) {
        return [Math.min(1, l * 1.55 + 0.06), Math.min(1, l * 1.12 + 0.02), l * 0.32];
      },
    };
  function dye(x, row, tint) {
    var d = x.getImageData(0, row * FH, FW * COLS, FH),
      a = d.data,
      f = TINT[tint];
    for (var i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 200) continue;
      var R = a[i] / 255,
        G = a[i + 1] / 255,
        B = a[i + 2] / 255,
        mx = Math.max(R, G, B),
        mn = Math.min(R, G, B),
        l = (mx + mn) / 2,
        s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)),
        h = 0;
      if (l < 0.07) continue;
      if (mx !== mn) {
        h = mx === R ? (G - B) / (mx - mn) : mx === G ? 2 + (B - R) / (mx - mn) : 4 + (R - G) / (mx - mn);
        h = (h * 60 + 360) % 360;
      }
      if (who_skin(h, s, l)) continue;
      var o = f(l, h, s);
      if (!o) continue;
      a[i] = o[0] * 255;
      a[i + 1] = o[1] * 255;
      a[i + 2] = o[2] * 255;
    }
    x.putImageData(d, 0, row * FH);
  }
  function who_skin(h, s, l) {
    return h > 8 && h < 32 && s > 0.2 && s < 0.75 && l > 0.2 && l < 0.75;
  } // leave faces and hands alone
  function whole() {
    var c = el("canvas");
    c.width = FW * COLS;
    c.height = FH * WHO.length;
    return c;
  }
  K.skin = function (who, tint) {
    var s = art();
    function go() {
      if (!base) base = s.img;
      skins[who] = tint;
      if (!tint) delete skins[who];
      var c = whole(),
        x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(base, 0, 0);
      for (var w in skins) dye(x, ROW[w], skins[w]);
      s.img = c;
    }
    if (s.ok) go();
    else s.wait.push(go);
  };
  var tried = {};
  function wearing(who, tint) {
    var k = who + tint;
    if (tried[k]) return tried[k];
    var c = el("canvas");
    c.width = FW * COLS;
    c.height = FH;
    var x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(base || art().img, 0, ROW[who] * FH, FW * COLS, FH, 0, 0, FW * COLS, FH);
    dye(x, 0, tint);
    return (tried[k] = c);
  }
  // ---------- a looping crew picture: chat emotes, the shop counter, the crowning ----------
  // o: { who, anim, fx, size (css px), full (whole body), shadow (black shape), tint }
  K.pic = function (o) {
    var c = el("canvas", "cpic " + (o.cls || "")),
      full = o.full,
      w = full ? 120 : 76,
      h = full ? 144 : 76,
      x = c.getContext("2d"),
      s = art(),
      i = 0,
      tm = 0;
    c.width = w;
    c.height = h;
    if (o.size) {
      c.style.width = o.size + "px";
      c.style.height = Math.round((o.size * h) / w) + "px";
    }
    if (o.label) {
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", o.label);
    } else c.setAttribute("aria-hidden", "true");
    function draw() {
      var an = AN[o.anim || "idle"],
        f = an[0] + (CALM ? 0 : Math.floor((i * 150) / an[2]) % an[1]);
      x.clearRect(0, 0, w, h);
      x.imageSmoothingEnabled = false;
      x.drawImage(
        o.skin ? wearing(o.who, o.skin) : s.img,
        f * FW + (full ? 0 : 20),
        (o.skin ? 0 : ROW[o.who] * FH) + (full ? 0 : o.who === "king" ? 0 : 12),
        w,
        h,
        0,
        0,
        w,
        h,
      );
      if (o.shadow) {
        x.globalCompositeOperation = "source-in";
        x.fillStyle = o.shadow;
        x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = "source-over";
      }
      if (o.fx && fxok) {
        var n = FX.indexOf(o.fx),
          top = o.fx === "gloom" || o.fx === "steam",
          z = 30;
        if (n > -1)
          x.drawImage(
            fxi,
            n * 32,
            CALM ? 0 : ((i >> 1) % 2) * 32,
            32,
            32,
            full ? 78 : top ? 23 : w - z,
            full ? 6 : top ? -4 : 0,
            z,
            z,
          );
      }
    }
    function go() {
      draw();
      if (!CALM)
        tm = setInterval(function () {
          if (!c.isConnected && i > 20) {
            clearInterval(tm);
            return;
          }
          i++;
          if (c.offsetParent) draw();
        }, 150);
    }
    if (s.ok) go();
    else s.wait.push(go);
    c.stop = function () {
      clearInterval(tm);
    };
    return c;
  };
  K.spark = function (x, y) {
    // bits of music TEMPO leaves behind it
    if (CALM) return;
    var c = window.VAMPT.get(),
      n = Math.random() < 0.3;
    dust.push({
      x: x,
      y: y,
      vx: rnd(-8, 8),
      vy: rnd(6, 26),
      a: 1,
      z: n ? 3 : 2,
      c: window.VAMPT.rgb(Math.random() < 0.5 ? c.wl : c.wv).join(","),
      d: 0.9,
      sway: 10,
      note: n,
    });
    wake();
  };
  K.test = {
    visit: visit,
    enter: enter,
    peek: peek,
    talk: function (p, q) {
      var a = enter(p, "pop", 60000),
        b = enter(q, "walk", 60000);
      setTimeout(function () {
        talk(a, b);
      }, 4200);
      return [a, b];
    },
    cast: function () {
      return cast;
    },
    here: function () {
      return cast.map(function (a) {
        return a.who;
      });
    },
    chatting: function () {
      return !!chat;
    },
    speak: speak,
    poke: poked,
    abduct: abduct,
    scoop: scoop,
    tell: tellAll,
    clear: clear,
    leave: leave,
    plan: plan,
    clock: clock,
    time: function (min) {
      fake = min;
      onNow = "";
      tickPanel();
    },
  };
})();
