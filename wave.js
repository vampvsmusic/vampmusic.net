// THE VAMP NETWORK waveform voting.
// A song is cut into 24 squares, top and bottom. Tap a top square for LIGHT, a bottom square for VAMP. That's one vote, and you get 24 a song.
// Tap it again to take it back. A filled square is always YOUR vote. How tall a bar is shows what everybody voted. The line underneath skips through the song.
// This is a vibe meter, not how competition winners are picked.
(function () {
  "use strict";
  var N = 96,
    B = 4,
    PARTS = N / B; // bars, bars in a part, parts in a song
  var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {},
    PK = "vamp-peaks-"; // votes by song: { L:[96], V:[96], pl:[96], pv:[96] }
  function zeros() {
    var a = [];
    for (var i = 0; i < N; i++) a.push(0);
    return a;
  }
  function votes(id) {
    return store[id] || (store[id] = { L: zeros(), V: zeros(), pl: zeros(), pv: zeros(), dirty: false });
  }
  function sum(a) {
    return a.reduce(function (x, y) {
      return x + y;
    }, 0);
  }

  // ---------- shape of the song ----------
  function fromString(s) {
    return /^[0-9a-z]{96}$/.test(s || "")
      ? s.split("").map(function (c) {
          return parseInt(c, 36) / 35;
        })
      : null;
  }
  function toPeaks(buf) {
    // loudest-average per slice, squashed to one character each
    var d = buf.getChannelData(0),
      n = N,
      step = Math.floor(d.length / n),
      out = [],
      max = 0.0001;
    for (var i = 0; i < n; i++) {
      var s = 0,
        c = 0;
      for (var j = i * step; j < (i + 1) * step; j += 24) {
        s += d[j] * d[j];
        c++;
      }
      var v = Math.sqrt(s / Math.max(1, c));
      out.push(v);
      if (v > max) max = v;
    }
    var lo = Math.min.apply(
      null,
      out
        .slice()
        .sort(function (a, b) {
          return a - b;
        })
        .slice(5),
    ); // loud masters look flat, so stretch quiet to loud
    return out
      .map(function (v) {
        var q = Math.max(0, (v - lo) / Math.max(0.0001, max - lo));
        return Math.round((0.16 + 0.84 * Math.pow(q, 0.85)) * 35).toString(36);
      })
      .join("");
  }
  function decode(ab) {
    var A = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!A) return Promise.reject(new Error("no audio"));
    var ctx = new A(1, 2, 22050);
    return new Promise(function (ok, no) {
      var p = ctx.decodeAudioData(ab, ok, no);
      if (p && p.then) p.then(ok, no);
    }).then(toPeaks);
  }
  function placeholder(seed) {
    // stands in until the real shape is known
    var x = 7,
      out = [],
      i;
    for (i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0;
    for (i = 0; i < N; i++) {
      x = (x * 1664525 + 1013904223) >>> 0;
      out.push(0.28 + 0.3 * Math.abs(Math.sin(i * 0.13 + (x % 7))) + 0.42 * (x / 4294967296));
    }
    return out.map(function (v) {
      return Math.min(1, v);
    });
  }
  function peaksFor(id, extra) {
    var s = extra && extra.peaks;
    if (!s)
      try {
        s = localStorage.getItem(PK + id);
      } catch (e) {}
    return fromString(s);
  }

  // ---------- one waveform ----------
  var live = [],
    raf = 0,
    last = 0;
  function kick() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }
  function loop(t) {
    raf = 0;
    var dt = Math.min(50, t - last) / 1000,
      more = false;
    last = t;
    live = live.filter(function (w) {
      return w.cv.isConnected || !w.seen;
    });
    live.forEach(function (w) {
      if (w.on && w.step(dt)) more = true;
    });
    if (more) raf = requestAnimationFrame(loop);
  }
  function lerp(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function css(c, a) {
    return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a == null ? 1 : a) + ")";
  }
  var W3 = [255, 255, 255],
    DAY = false; // W3 is "brightest": white at night, near black in light mode

  // soft round glow, drawn once per colour and stamped with "lighter" so overlaps get brighter
  var glows = {};
  function glow(c) {
    var k = c.join();
    if (glows[k]) return glows[k];
    var g = document.createElement("canvas"),
      x = g.getContext("2d"),
      f = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.width = g.height = 128;
    f = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, DAY ? css(c, 1) : "rgba(255,255,255,1)");
    f.addColorStop(0.16, css(lerp(c, W3, DAY ? 0.1 : 0.55), 0.95));
    f.addColorStop(0.42, css(c, 0.42));
    f.addColorStop(1, css(c, 0));
    x.fillStyle = f;
    x.fillRect(0, 0, 128, 128);
    return (glows[k] = g);
  }
  window.addEventListener("vampcolor", function () {
    glows = {};
  });

  // one vote per part, kept on this device until accounts are on (then the server checks it too)
  var MK = "vamp-mine",
    mine = {};
  try {
    mine = JSON.parse(localStorage.getItem(MK) || "{}");
  } catch (e) {}
  function myVotes(id) {
    var m = mine[id];
    if (!m || m.length !== PARTS) {
      m = mine[id] = [];
      for (var i = 0; i < PARTS; i++) m.push(0);
    }
    return m;
  }
  function keepMine() {
    try {
      localStorage.setItem(MK, JSON.stringify(mine));
    } catch (e) {}
  }

  // o: { id, title, extra, now():{on,t,d}, play(frac) }
  // Two zones. Top squares are LIGHT, bottom squares are VAMP. Tapping a square IS the vote.
  function make(o) {
    var v = votes(o.id),
      my = myVotes(o.id),
      real = peaksFor(o.id, o.extra),
      pk = real || placeholder(o.id + o.title),
      FREE = !!(window.VAMPNET || {}).social; // with accounts on you can always change your mind
    function el(t, c, x) {
      var e = document.createElement(t);
      if (c) e.className = c;
      if (x) e.textContent = x;
      return e;
    }
    var cv = el("canvas"),
      box = el("div", "wv"),
      pad = el("div", "wv-pad"),
      bar = el("div", "wv-bar"),
      say = el("span", "wv-say"),
      t0 = el("span", "wv-t"),
      t1 = el("span", "wv-t"),
      seek = el("input", "wv-seek"),
      tip = el("i", "wv-tip"),
      sr = el("span", "sr");
    sr.setAttribute("aria-live", "polite");
    cv.setAttribute("aria-hidden", "true");
    tip.setAttribute("aria-hidden", "true");
    tip.hidden = true;
    pad.tabIndex = 0;
    pad.setAttribute("role", "slider");
    pad.setAttribute(
      "aria-label",
      "Squares of " + o.title + ". Left and right pick a square, L votes LIGHT, V votes VAMP, Enter plays it.",
    );
    pad.setAttribute("aria-valuemin", 1);
    pad.setAttribute("aria-valuemax", PARTS);
    seek.type = "range";
    seek.min = 0;
    seek.max = 1000;
    seek.step = 1;
    seek.value = 0;
    seek.setAttribute("aria-label", "Skip through " + o.title);
    var c = cv.getContext("2d"),
      w = 0,
      H = 0,
      hov = [],
      lit = [],
      flash = [],
      balls = [],
      bits = [],
      s;
    for (s = 0; s < PARTS; s++) {
      hov.push(0);
      lit.push(my[s] ? 1 : 0);
      flash.push(0);
    }
    var over = -1,
      overUp = true,
      pick = 0,
      back = {},
      row = 0,
      rowUp = null,
      lastPart = -1,
      lastSec = -1,
      dragging = false,
      press = null,
      me = { cv: cv, on: true, seen: false };
    function clock(x) {
      x = Math.max(0, x);
      return Math.floor(x / 60) + ":" + ("0" + Math.floor(x % 60)).slice(-2);
    }
    function len() {
      return o.now().d || Number(o.len) || 0;
    }
    function where(p) {
      return len() ? clock((p * len()) / PARTS) : "square " + (p + 1);
    }
    function playing() {
      var n = o.now();
      return n.d ? Math.min(PARTS - 1, Math.floor((n.t / n.d) * PARTS)) : -1;
    }
    function cur() {
      var p = playing();
      return p >= 0 ? p : pick;
    }
    // the header of each zone says what it's for. It's a button too: it votes on whatever part is playing
    function zone(up) {
      var b = el("button", "wv-go " + (up ? "l" : "v")),
        i = el("img"),
        n = up ? "LIGHT" : "VAMP",
        hint = el("span"),
        tot = el("em");
      b.type = "button";
      i.alt = "";
      i.width = i.height = 24;
      i.src = "art/" + (up ? "starmini" : "wingmini") + ".png?v=20261237";
      [i, el("b", "", n), hint, tot].forEach(function (e) {
        b.appendChild(e);
      });
      b.addEventListener("click", function () {
        cast(cur(), up);
      });
      b.set = function () {
        var k = my.filter(function (m) {
          return up ? m > 0 : m < 0;
        }).length;
        hint.textContent = "tap here if it's " + n;
        tot.textContent = sum(up ? v.L : v.V).toLocaleString();
        b.setAttribute(
          "aria-label",
          "Vote " +
            n +
            " on the part that's playing. " +
            tot.textContent +
            " " +
            n +
            " votes so far, " +
            k +
            " from you.",
        );
      };
      return b;
    }
    var bl = zone(true),
      bv = zone(false),
      hl = el("i", "wv-h l"),
      hv = el("i", "wv-h v");
    [bl, pad, bv].forEach(function (e) {
      box.appendChild(e);
    });
    [cv, hl, hv, tip].forEach(function (e) {
      pad.appendChild(e);
    });
    [t0, seek, t1].forEach(function (e) {
      bar.appendChild(e);
    });
    box.appendChild(bar);
    box.appendChild(say);
    box.appendChild(sr);
    function size() {
      var r = pad.getBoundingClientRect(),
        dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width) return;
      w = r.width;
      H = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      me.seen = true;
      draw();
    }
    function value(p) {
      pad.setAttribute("aria-valuenow", p + 1);
      pad.setAttribute(
        "aria-valuetext",
        where(p) + (my[p] ? (my[p] > 0 ? ", you voted LIGHT" : ", you voted VAMP") : ", not voted yet"),
      );
    }
    function text() {
      var t = sum(v.L) + sum(v.V),
        done = my.filter(Boolean).length;
      bl.set();
      bv.set();
      box.dataset.aim = over < 0 ? "" : overUp ? "l" : "v";
      say.textContent =
        done === PARTS
          ? "Every square voted"
          : done
            ? done + " of your " + PARTS + " votes used"
            : t
              ? t.toLocaleString() + " votes so far. You get " + PARTS
              : "You get " + PARTS + " votes, one a square";
      tip.hidden = over < 0;
      if (over >= 0) {
        tip.textContent = where(over) + (my[over] && my[over] > 0 === overUp ? " · take it back" : "");
        tip.className = "wv-tip " + (overUp ? "l" : "v");
        tip.style.left = Math.max(28, Math.min(w - 28, ((over + 0.5) * w) / PARTS)) + "px";
      }
      value(over >= 0 ? over : cur());
    }
    function times() {
      var n = o.now(),
        d = len(),
        f = n.d ? n.t / n.d : 0;
      t0.textContent = clock(n.t || 0);
      t1.textContent = d ? clock(d) : "-:--";
      if (!dragging) {
        seek.value = Math.round(f * 1000);
        seek.style.setProperty("--p", f * 100 + "%");
      }
      seek.setAttribute("aria-valuetext", clock(n.t || 0) + (d ? " of " + clock(d) : ""));
    }
    function cast(p, up) {
      // tap: vote. Same square again: take it back. Other side: switch
      var spot = p * B + 2,
        was = my[p],
        same = !!was && was > 0 === up,
        i;
      if (was) {
        for (i = p * B; i < p * B + B && !(was > 0 ? v.pl : v.pv)[i]; i++);
        if (i === p * B + B) {
          if (!FREE) {
            say.textContent = same ? "That one's counted" : "That one's counted already. Try another square";
            sr.textContent = say.textContent;
            nudge(was > 0 ? bl : bv);
            return;
          }
          i = spot;
        }
        (was > 0 ? v.pl : v.pv)[i]--;
        if ((was > 0 ? v.L : v.V)[i] > 0) (was > 0 ? v.L : v.V)[i]--;
      }
      if (!was && !o.now().d && !o.now().on) o.play((p + 0.01) / PARTS); // first tap on a song nobody's playing: hear what you voted on
      if (same) {
        my[p] = 0;
        lit[p] = 0;
        flash[p] = 0;
        keepMine();
        v.dirty = true;
        later();
        sr.textContent = "Vote on " + where(p) + " taken back";
        text();
        kick();
        return;
      }
      my[p] = up ? 1 : -1;
      keepMine();
      (up ? v.L : v.V)[spot]++;
      (up ? v.pl : v.pv)[spot]++;
      v.dirty = true;
      later();
      lit[p] = 0;
      row = rowUp === up ? row + 1 : 1;
      rowUp = up;
      tellCrew(p, up);
      if (!/^beat-/.test(o.id) && !was)
        window.dispatchEvent(
          new CustomEvent("vamp:vote", { detail: { id: o.id, i: p, up: up, all: my.every(Boolean) } }),
        );
      window.dispatchEvent(new CustomEvent("vamp:cast", { detail: { up: up } }));
      if (REDUCE || !w) lit[p] = 1;
      else balls.push({ p: p, up: up, x: ((p + 0.5) * w) / PARTS, y: up ? 0 : H, y0: up ? 0 : H, t: 0 });
      if (navigator.vibrate)
        try {
          navigator.vibrate(8);
        } catch (e) {}
      sr.textContent = (up ? "LIGHT" : "VAMP") + " on " + where(p);
      text();
      kick();
    }
    function nudge(b) {
      b.classList.remove("no");
      void b.offsetWidth;
      b.classList.add("no");
    }
    var lastTold = 0;
    function tell(d) {
      window.dispatchEvent(new CustomEvent("vamp:moment", { detail: d }));
    }
    function tellCrew(p, up) {
      if (row === 6) {
        row = 0;
        tell({ type: up ? "light" : "vamp", spot: where(p) });
      } else if (performance.now() - lastTold > 1500) {
        lastTold = performance.now();
        tell({ type: "vote" });
      }
    }
    function burst(p, up) {
      var x = ((p + 0.5) * w) / PARTS,
        y = up ? H * 0.25 : H * 0.75,
        k;
      flash[p] = 1;
      for (k = 0; k < 8; k++) {
        var an = (k / 8) * Math.PI * 2 + Math.random() * 0.5,
          sp = 60 + Math.random() * 90;
        bits.push({ x: x, y: y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, a: 1, up: up, s: 2 + Math.random() * 2 });
      }
    }
    function stamp(g, x, y, r, a) {
      c.globalAlpha = Math.max(0, Math.min(1, a));
      c.drawImage(g, x - r, y - r, r * 2, r * 2);
    }
    function draw() {
      if (!w) return;
      var th = window.VAMPT.get(),
        A = window.VAMPT.rgb(th.wl),
        V = window.VAMPT.rgb(th.wv),
        bg = window.VAMPT.rgb(th.bg),
        mid = H / 2,
        sw = w / N,
        pw = w / PARTS,
        now = o.now(),
        played = now.d ? (now.t / now.d) * N : -1,
        p,
        i,
        k;
      DAY = !!th.day;
      W3 = DAY ? [21, 12, 20] : [255, 255, 255];
      if (DAY) A = lerp(A, [120, 50, 0], 0.35);
      var REST = DAY ? [150, 142, 148] : [108, 102, 112],
        HEARD = DAY ? [84, 74, 82] : [196, 190, 200],
        mx = Math.max(1, Math.max.apply(null, v.L), Math.max.apply(null, v.V)),
        INK = DAY ? [255, 250, 246] : bg;
      c.globalAlpha = 1;
      c.clearRect(0, 0, w, H);
      for (p = 0; p < PARTS; p++)
        for (k = 0; k < 2; k++) {
          // the squares
          var up = !k,
            m = my[p] && my[p] > 0 === up,
            C = up ? A : V,
            x0 = p * pw + 1,
            y0 = up ? 0 : mid + 1,
            hh = mid - 1,
            aim = over === p && overUp === up;
          c.fillStyle = m
            ? css(lerp(C, W3, 0.35 * flash[p]), 0.12 + 0.88 * lit[p])
            : css(aim ? C : W3, aim ? 0.26 : p % 2 ? 0.05 : 0.075);
          c.fillRect(x0, y0, pw - 2, hh);
          if (aim) {
            c.strokeStyle = css(m ? W3 : C);
            c.lineWidth = 2;
            c.strokeRect(x0 + 1, y0 + 1, pw - 4, hh - 2);
          }
        }
      for (p = 0; p < PARTS; p++) {
        // the song itself. The part under you swells, the ones beside it lean in a little
        var hp = hov[p],
          big = 1 + 0.42 * hp,
          cx = (p + 0.5) * pw,
          wide = 1 + (hp > 0.5 ? 0.2 : 0.1) * hp;
        for (i = p * B; i < p * B + B; i++) {
          var q = pk[i],
            base = lerp(played >= i ? HEARD : REST, W3, hp),
            hu = Math.min(mid - 4, (mid - 6) * q * (0.46 + 0.34 * Math.sqrt(v.L[i] / mx)) * big),
            hd = Math.min(mid - 4, (mid - 6) * q * (0.46 + 0.34 * Math.sqrt(v.V[i] / mx)) * big);
          var bw = Math.max(1.5, sw - 1.6) * wide,
            x = cx + (i - p * B - 1.5) * (sw - 0.6) * wide - bw / 2,
            l = lit[p],
            mu = my[p] > 0,
            mv = my[p] < 0;
          c.fillStyle = css(mu ? lerp(base, INK, l) : mv ? lerp(base, bg, 0.5 * l) : base);
          c.fillRect(x, mid - 1 - hu, bw, hu);
          c.fillStyle = css(mv ? lerp(base, INK, l) : mu ? lerp(base, bg, 0.5 * l) : base);
          c.fillRect(x, mid + 1, bw, hd);
        }
      }
      bits.forEach(function (b) {
        c.globalAlpha = Math.max(0, b.a);
        c.fillStyle = css(lerp(b.up ? A : V, W3, 0.4));
        c.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      });
      balls.forEach(function (b) {
        var g = glow(b.up ? A : V);
        stamp(g, b.x, b.y, 22, 0.6);
        stamp(g, b.x, b.y, 10, 1);
      });
      c.globalAlpha = 1;
      if (now.d && (now.t || now.on)) {
        c.fillStyle = css(W3);
        c.fillRect(Math.round((now.t / now.d) * w) - 1, 0, 2, H);
      }
    }
    me.step = function (dt) {
      var busy = false,
        p;
      for (p = 0; p < PARTS; p++) {
        var to = over < 0 ? 0 : p === over ? 1 : Math.abs(p - over) === 1 ? 0.3 : 0,
          d = to - hov[p];
        hov[p] = REDUCE ? to : hov[p] + d * (1 - Math.exp(-dt * (d > 0 ? 26 : 12)));
        if (Math.abs(d) > 0.004) busy = true;
        if (
          my[p] &&
          lit[p] < 1 &&
          !balls.some(function (b) {
            return b.p === p;
          })
        ) {
          lit[p] = Math.min(1, lit[p] + dt * 6);
          busy = true;
        }
        flash[p] *= Math.exp(-dt * 4);
        if (flash[p] > 0.01) busy = true;
      }
      balls = balls.filter(function (b) {
        b.t += dt / 0.16;
        if (b.t >= 1) {
          burst(b.p, b.up);
          return false;
        }
        b.y = b.y0 + ((b.up ? H * 0.25 : H * 0.75) - b.y0) * b.t * b.t;
        return true;
      });
      bits = bits.filter(function (b) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.exp(-dt * 4);
        b.vy *= Math.exp(-dt * 4);
        b.a -= dt * 2.4;
        return b.a > 0;
      });
      p = cur();
      if (p !== lastPart) {
        lastPart = p;
        text();
      }
      var sec = Math.floor(o.now().t);
      if (sec !== lastSec) {
        lastSec = sec;
        times();
      }
      draw();
      return busy || balls.length + bits.length > 0 || o.now().on;
    };
    function at(e) {
      var r = pad.getBoundingClientRect();
      return {
        p: Math.max(0, Math.min(PARTS - 1, Math.floor(((e.clientX - r.left) / r.width) * PARTS))),
        up: e.clientY - r.top < r.height / 2,
      };
    }
    function aim(e) {
      var a = at(e);
      if (a.p !== over || a.up !== overUp) {
        over = a.p;
        overUp = a.up;
        text();
        kick();
      }
      return a;
    }
    function go(p, frac) {
      pick = p;
      o.play(frac == null ? (p + 0.01) / PARTS : frac);
      back[p] = (back[p] || 0) + 1;
      if (back[p] === 3) {
        back[p] = 0;
        tell({ type: "replay", spot: where(p) });
      }
      times();
      text();
      kick();
    }
    function leave() {
      over = -1;
      press = null;
      text();
      kick();
    }
    // press, slide to line it up, let go to vote. Scrolling the page cancels it
    pad.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      press = e.pointerId;
      aim(e);
    });
    pad.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse" || press === e.pointerId) aim(e);
    });
    pad.addEventListener("pointerup", function (e) {
      if (press !== e.pointerId) return;
      press = null;
      var r = pad.getBoundingClientRect();
      if (e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) {
        leave();
        return;
      }
      var a = aim(e);
      pick = a.p;
      cast(a.p, a.up);
      if (e.pointerType !== "mouse")
        setTimeout(function () {
          if (press == null) leave();
        }, 450);
    });
    pad.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse" || press === e.pointerId) leave();
    });
    pad.addEventListener("pointercancel", leave);
    pad.addEventListener("blur", leave);
    pad.addEventListener("keydown", function (e) {
      var k = e.key,
        p = over >= 0 ? over : cur();
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === "ArrowLeft" || k === "ArrowRight")
        over = pick = Math.max(0, Math.min(PARTS - 1, p + (k === "ArrowLeft" ? -1 : 1)));
      else if (k === "ArrowUp" || k === "ArrowDown") {
        over = pick = p;
        overUp = k === "ArrowUp";
      } else if (k === "Home" || k === "End") over = pick = k === "Home" ? 0 : PARTS - 1;
      else if (k === " ") cast(p, overUp);
      else if (k === "Enter") go(p);
      else if (k === "l" || k === "L") cast(p, true);
      else if (k === "v" || k === "V") cast(p, false);
      else return;
      e.preventDefault();
      e.stopPropagation();
      text();
      kick();
    });
    seek.addEventListener("input", function () {
      dragging = true;
      seek.style.setProperty("--p", seek.value / 10 + "%");
      if (len()) t0.textContent = clock((seek.value / 1000) * len());
    });
    seek.addEventListener("change", function () {
      dragging = false;
      var f = Math.min(0.995, seek.value / 1000);
      go(Math.floor(f * PARTS), f);
    });
    if (window.ResizeObserver) new ResizeObserver(size).observe(pad);
    else setTimeout(size, 50);
    if (window.IntersectionObserver)
      new IntersectionObserver(function (x) {
        me.on = x[0].isIntersecting;
        if (me.on) kick();
      }).observe(pad);
    me.redraw = function () {
      text();
      times();
      draw();
    };
    me.id = o.id;
    me.vote = cast;
    me.mine = my;
    me.setPeaks = function (s) {
      var p = fromString(s);
      if (p) {
        pk = p;
        real = p;
        draw();
      }
    };
    me.hasReal = function () {
      return !!real;
    };
    live.push(me);
    text();
    times();
    box.wave = me;
    return box;
  }

  // ---------- saving: votes are sent in small bundles ----------
  var cfg = null,
    tm = 0;
  function later() {
    if (!tm) tm = setTimeout(flush, 5000);
  }
  function floor0(x) {
    return Math.max(0, x);
  }
  function flush() {
    clearTimeout(tm);
    tm = 0;
    if (!cfg) return;
    Object.keys(store).forEach(function (id) {
      var s = store[id];
      if (!s.dirty) return;
      var body = { p_upload: id, p_light: s.pl.map(floor0), p_vamp: s.pv.map(floor0) };
      s.pl = zeros();
      s.pv = zeros();
      s.dirty = false;
      fetch(cfg.api + "rpc/wave_tap", {
        method: "POST",
        keepalive: true,
        headers: { apikey: cfg.key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
        .then(function (r) {
          if (!r.ok && r.status !== 404) throw r.status;
        })
        .catch(function () {
          // keep them and try again later
          for (var i = 0; i < N; i++) {
            s.pl[i] += body.p_light[i];
            s.pv[i] += body.p_vamp[i];
          }
          s.dirty = true;
          clearTimeout(tm);
          tm = setTimeout(flush, 20000);
        });
    });
  }
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("vampcolor", function () {
    live.forEach(function (w) {
      w.redraw();
    });
  });
  function pull() {
    // everyone's votes; ours that haven't been sent yet stay on top
    if (!cfg) return Promise.resolve();
    return fetch(cfg.api + "waves?select=upload_id,light,vamp&limit=500", { headers: { apikey: cfg.key } })
      .then(function (r) {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(function (rows) {
        rows.forEach(function (r) {
          var s = votes(r.upload_id);
          for (var i = 0; i < N; i++) {
            s.L[i] = Math.max(s.L[i], (r.light[i] || 0) + s.pl[i]);
            s.V[i] = Math.max(s.V[i], (r.vamp[i] || 0) + s.pv[i]);
          }
        });
        live.forEach(function (w) {
          w.redraw();
        });
      })
      .catch(function () {});
  }
  // the first time a song without a saved shape is played, work out its real one
  function learn(id, src) {
    var ws = live.filter(function (w) {
      return w.id === id && !w.hasReal();
    });
    if (!ws.length || !src) return;
    fetch(src)
      .then(function (r) {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(decode)
      .then(function (s) {
        try {
          localStorage.setItem(PK + id, s);
        } catch (e) {}
        live.forEach(function (w) {
          if (w.id === id) w.setPeaks(s);
        });
      })
      .catch(function () {});
  }
  window.VAMPW = {
    make: make,
    pull: pull,
    kick: kick,
    learn: learn,
    peaksOf: function (file) {
      return file.arrayBuffer().then(decode);
    },
    init: function (api, key) {
      cfg = { api: api, key: key };
    },
  };
})();
