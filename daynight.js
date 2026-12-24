// =====================================================================
//  THE LIGHT SWITCH: the sun and the moon are on the same wheel. Press the star and the wheel turns over the city.
//  Drawn small and blown up, so it's pixels like everything else.
// =====================================================================
(function () {
  "use strict";
  var MS = 1700,
    cv = null,
    going = null;
  // top of the sky, middle, bottom
  var NIGHT = [
      [9, 6, 18],
      [30, 8, 40],
      [92, 14, 44],
    ],
    EDGE = [
      [52, 18, 74],
      [206, 44, 72],
      [255, 146, 70],
    ],
    DAY = [
      [255, 190, 122],
      [255, 222, 170],
      [255, 244, 226],
    ],
    BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function sky(k) {
    return [0, 1, 2].map(function (i) {
      return k < 0.5 ? mix(NIGHT[i], EDGE[i], k * 2) : mix(EDGE[i], DAY[i], k * 2 - 1);
    });
  }
  function rnd(n) {
    var x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
  }
  function go(light, swap) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    if (going) going(); // pressed again halfway: finish the last one first
    cv = document.createElement("canvas");
    cv.className = "dayn";
    cv.setAttribute("aria-hidden", "true");
    var P = innerWidth < 700 ? 3 : 5,
      W = Math.ceil(innerWidth / P),
      H = Math.ceil(innerHeight / P),
      g = cv.getContext("2d"),
      img = g.createImageData(W, H),
      D = img.data,
      R = Math.max(13, Math.min(W, H) * 0.13),
      t0 = 0,
      raf = 0,
      swapped = false,
      B = [];
    cv.width = W;
    cv.height = H;
    for (var x = -3, n = 0; x < W; n++) {
      var bw = 7 + Math.floor(rnd(n) * 13);
      B.push([x, bw, Math.floor(H * (0.08 + rnd(n + 50) * 0.17)), n]);
      x += bw;
    }
    document.body.appendChild(cv);
    function flip() {
      if (swapped) return;
      swapped = true;
      swap();
    }
    function end() {
      cancelAnimationFrame(raf);
      flip();
      cv.remove();
      going = null;
    }
    going = end;
    function ball(cx, cy, r, f) {
      for (var y = -Math.ceil(r); y <= r; y++)
        for (var x = -Math.ceil(r); x <= r; x++)
          if (x * x + y * y <= r * r) f(Math.round(cx + x), Math.round(cy + y), x / r, y / r);
    }
    function dot(x, y, c, s) {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), s || 1, s || 1);
    }
    function frame(now) {
      if (!t0) t0 = now;
      var p = Math.min(1, (now - t0) / MS),
        q = Math.max(0, Math.min(1, (p - 0.08) / 0.8)),
        e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2,
        k = light ? e : 1 - e, // 0 is night, 1 is day
        c = sky(k),
        i = 0;
      cv.style.opacity = p < 0.12 ? p / 0.12 : p > 0.84 ? (1 - p) / 0.16 : 1;
      for (var y = 0; y < H; y++) {
        var v = (y / H) * 2;
        for (var x = 0; x < W; x++) {
          // twelve bands, dithered into each other
          var u = Math.min(1.999, (Math.floor(v * 7 + BAY[(y & 3) * 4 + (x & 3)] / 16) / 7) % 2.2),
            a = c[u < 1 ? 0 : 1],
            b = c[u < 1 ? 1 : 2],
            f = u < 1 ? u : u - 1;
          D[i++] = a[0] + (b[0] - a[0]) * f;
          D[i++] = a[1] + (b[1] - a[1]) * f;
          D[i++] = a[2] + (b[2] - a[2]) * f;
          D[i++] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      // stars
      g.globalAlpha = Math.max(0, 1 - k * 2.2);
      for (var s = 0; s < 60; s++) {
        var tw = Math.sin(now / 160 + s * 9) > 0.2;
        dot(rnd(s) * W, rnd(s + 99) * H * 0.7, s % 6 ? "#ffd9e6" : "#ff5a72", s % 9 === 0 && tw ? 2 : 1);
      }
      g.globalAlpha = 1;
      // the wheel. It always turns the same way
      var turn = (light ? e - 1 : e) * Math.PI - Math.PI / 2,
        cx = W / 2,
        cy = H * 0.74,
        L = H * 0.44,
        Lx = Math.min(L * 1.3, W * 0.36),
        sx = cx + Math.cos(turn) * Lx,
        sy = cy + Math.sin(turn) * L,
        mx = cx - Math.cos(turn) * Lx,
        my = cy - Math.sin(turn) * L;
      // sun: a white ball with light going out every way
      if (sy < H + R * 2) {
        for (var r = 0; r < 16; r++) {
          var an = (r / 16) * Math.PI * 2 + now / 1400,
            len = R * (r % 2 ? 1.75 : 2.5) + Math.sin(now / 110 + r) * 2;
          for (var d = R * 1.12; d < len; d += 1)
            dot(
              sx + Math.cos(an) * d,
              sy + Math.sin(an) * d,
              d > len * 0.78 ? "#ff8a3d" : "#ffd23a",
              d < R * 1.6 && !(r % 2) ? 2 : 1,
            );
        }
        ball(sx, sy, R, function (x, y, a, b) {
          var q = Math.hypot(a, b);
          dot(x, y, q > 0.9 ? "#ff7a1f" : q > 0.72 ? "#ffc02e" : q > 0.5 ? "#ffe98a" : "#ffffff");
        });
      }
      // moon: a bite out of it, two holes, and a bat that lives there
      if (my < H + R * 2) {
        ball(mx, my, R * 1.35, function (x, y, a, b) {
          if (Math.hypot(a, b) > 0.8 && (x + y) % 2) dot(x, y, "rgba(255,90,114,.55)");
        });
        ball(mx, my, R, function (x, y, a, b) {
          if (Math.hypot(a - 0.42, b + 0.3) < 0.82) return;
          var hole = Math.hypot(a + 0.52, b - 0.28) < 0.16 || Math.hypot(a + 0.1, b - 0.7) < 0.12;
          dot(x, y, hole ? "#b9a6bd" : Math.hypot(a, b) > 0.88 ? "#ffb3c2" : "#fff4ee");
        });
        for (var bt = 0; bt < 3; bt++) {
          var bx = mx + Math.cos(now / 420 + bt * 2.1) * R * 1.7,
            by = my + Math.sin(now / 420 + bt * 2.1) * R * 0.8,
            fl = Math.sin(now / 55 + bt) > 0 ? -1 : 1;
          g.fillStyle = "#12060f";
          g.fillRect(Math.round(bx) - 1, Math.round(by), 3, 2);
          g.fillRect(Math.round(bx) - 4, Math.round(by) + fl, 3, 1);
          g.fillRect(Math.round(bx) + 2, Math.round(by) + fl, 3, 1);
        }
      }
      // the city. Everybody turns their lights off when the sun's up
      var wall = mix([14, 6, 18], [226, 170, 128], k);
      B.forEach(function (b) {
        g.fillStyle =
          "rgb(" +
          mix(wall, [255, 255, 255], (b[3] % 3) * 0.035)
            .map(Math.round)
            .join() +
          ")";
        g.fillRect(b[0], H - b[2], b[1], b[2]);
        if (b[3] % 4 === 1) g.fillRect(b[0] + (b[1] >> 1), H - b[2] - 5, 1, 5);
        for (var wy = H - b[2] + 3; wy < H - 1; wy += 4)
          for (var wx = b[0] + 2; wx < b[0] + b[1] - 2; wx += 3)
            if (rnd(wx * 7 + wy * 3) > 0.55 + k * 0.5) dot(wx, wy, rnd(wx + wy) > 0.8 ? "#ff4a62" : "#ffc766");
      });
      if (p > 0.5) flip();
      if (p >= 1) return end();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  window.VAMPDAY = { go: go };
})();
