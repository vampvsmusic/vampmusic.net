// THE VAMP NETWORK aura: lines near the pointer light up a piece at a time, then cool off slowly.
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ALL =
      ".fcard,.card,.mbox,.hud,.daily,.studios li,.fpost,.empty,.win,.next,.btn.ghost,.how,.wk li,.q-n,.hero,.gt,.av,.search input",
    BOTTOM = ".ls li,.trk,.top,.ftabs,.ring",
    TOP = ".foot,.facts div,.steps li",
    RIGHT = ".side";
  var SEG = 26,
    REACH = 150,
    COOL = 0.55; // px per piece, px around the pointer, cooling speed (lower = slower)
  var cv = document.createElement("canvas"),
    c = cv.getContext("2d"),
    W,
    H,
    els = [],
    hot = new Map(),
    px = -999,
    py = -999,
    ax = -999,
    ay = -999,
    glow = 0,
    on = false,
    raf = 0,
    last = 0,
    stale = true;
  cv.className = "aura";
  cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  function size() {
    var d = Math.min(1.5, window.devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * d;
    cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    stale = true;
  }
  function scan() {
    els = [];
    stale = false;
    [
      [ALL, "trbl"],
      [BOTTOM, "b"],
      [TOP, "t"],
      [RIGHT, "r"],
    ].forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el) {
        els.push([el, g[1]]);
      });
    });
    hot.forEach(function (_, el) {
      if (!el.isConnected) hot.delete(el);
    });
  }
  function lines(r, s) {
    // [x, y, dx, dy, length]
    var o = [];
    if (s.indexOf("t") > -1) o.push([r.left, r.top + 0.5, 1, 0, r.width]);
    if (s.indexOf("r") > -1) o.push([r.right - 0.5, r.top, 0, 1, r.height]);
    if (s.indexOf("b") > -1) o.push([r.left, r.bottom - 0.5, 1, 0, r.width]);
    if (s.indexOf("l") > -1) o.push([r.left + 0.5, r.top, 0, 1, r.height]);
    return o;
  }
  function frame(t) {
    raf = 0;
    var dt = Math.min(50, t - last) / 1000,
      th = window.VAMPT.get(),
      V = window.VAMPT.rgb(th.vamp).join(","),
      L = window.VAMPT.rgb(th.light).join(",");
    last = t;
    if (stale) scan();
    c.clearRect(0, 0, W, H);
    ax += (px - ax) * (1 - Math.exp(-dt * 9));
    ay += (py - ay) * (1 - Math.exp(-dt * 9));
    glow += ((on ? 1 : 0) - glow) * (1 - Math.exp(-dt * (on ? 5 : 1.4)));
    var busy = glow > 0.01 && (!on || Math.abs(px - ax) + Math.abs(py - ay) > 0.5);
    if (glow > 0.01) {
      var g = c.createRadialGradient(ax, ay, 0, ax, ay, 240);
      g.addColorStop(0, "rgba(" + V + "," + 0.17 * glow + ")");
      g.addColorStop(0.45, "rgba(" + V + "," + 0.06 * glow + ")");
      g.addColorStop(1, "rgba(" + V + ",0)");
      c.fillStyle = g;
      c.fillRect(ax - 240, ay - 240, 480, 480);
    }
    var fade = Math.exp(-dt * COOL);
    els.forEach(function (it) {
      var el = it[0],
        e = hot.get(el),
        r = el.getBoundingClientRect();
      var near = on && px > r.left - REACH && px < r.right + REACH && py > r.top - REACH && py < r.bottom + REACH;
      if (!near && !e) return;
      if (r.bottom < -20 || r.top > H + 20 || !r.width) {
        if (e) hot.delete(el);
        return;
      }
      if (!e) hot.set(el, (e = []));
      var k = 0,
        any = false;
      lines(r, it[1]).forEach(function (l) {
        var n = Math.max(1, Math.round(l[4] / SEG)),
          s = l[4] / n;
        for (var i = 0; i < n; i++, k++) {
          var x = l[0] + l[2] * s * (i + 0.5),
            y = l[1] + l[3] * s * (i + 0.5),
            h = (e[k] || 0) * fade;
          if (near) {
            var d = Math.hypot(x - px, y - py);
            if (d < REACH) h = Math.max(h, h + (Math.pow(1 - d / REACH, 1.4) - h) * (1 - Math.exp(-dt * 10)));
          }
          e[k] = h;
          if (h < 0.015) {
            e[k] = 0;
            continue;
          }
          any = true;
          var x0 = l[0] + l[2] * s * i,
            y0 = l[1] + l[3] * s * i,
            w = l[2] ? s - 1 : 0,
            q = l[3] ? s - 1 : 0;
          c.fillStyle = "rgba(" + V + "," + 0.1 * h + ")";
          c.fillRect(x0 - (q ? 7 : 0), y0 - (w ? 7 : 0), w || 14, q || 14);
          c.fillStyle = "rgba(" + V + "," + 0.24 * h + ")";
          c.fillRect(x0 - (q ? 3 : 0), y0 - (w ? 3 : 0), w || 6, q || 6);
          c.fillStyle = "rgba(" + V + "," + Math.min(1, h * 1.3) + ")";
          var th2 = 1 + 1.6 * h;
          c.fillRect(x0 - (q ? th2 / 2 : 0), y0 - (w ? th2 / 2 : 0), w || th2, q || th2);
          if (h > 0.55) {
            c.fillStyle = "rgba(" + L + "," + (h - 0.55) * 1.6 + ")";
            c.fillRect(x0 - (q ? 0.5 : 0), y0 - (w ? 0.5 : 0), w || 1, q || 1);
          }
        }
      });
      if (any) busy = true;
      else if (!near) hot.delete(el);
    });
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function move(x, y) {
    if (!on) {
      ax = x;
      ay = y;
    }
    px = x;
    py = y;
    on = true;
    kick();
  }
  window.addEventListener(
    "pointermove",
    function (e) {
      move(e.clientX, e.clientY);
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    function (e) {
      var t = e.touches[0];
      if (t) move(t.clientX, t.clientY);
    },
    { passive: true },
  );
  window.addEventListener("scroll", kick, { passive: true });
  function off() {
    on = false;
    kick();
  }
  document.documentElement.addEventListener("pointerleave", off);
  window.addEventListener("blur", off);
  window.addEventListener("touchend", off, { passive: true });
  window.addEventListener("resize", function () {
    size();
    kick();
  });
  window.addEventListener("vampcolor", kick);
  new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++)
      if (!m[i].target.closest || !m[i].target.closest(".wv")) {
        stale = true;
        return;
      }
  }).observe($("view"), { childList: true, subtree: true });
  function $(id) {
    return document.getElementById(id);
  }
  size();
})();
