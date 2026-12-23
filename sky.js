// METEORS. Little pieces of TEMPO: the same storm on a small rock, dragging its staff lines and notes behind it.
// The color is the rarity of what's inside, decided before it shows up, so you know what you're chasing (VAMPS.starPlan, social.js).
// The first one you catch each day always has a coffin. With reduced motion on, it sits still for a while so you can tap it.
(function () {
  "use strict";
  var C = window.VAMPNET || {};
  if (!C.social) return;
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    on = true,
    star = null,
    n = 0;
  try {
    on = localStorage.getItem("vamp-stars") !== "0";
  } catch (e) {}

  var W = 150,
    H = 84,
    R = 11,
    SLOPE = 0.42; // the picture, the rock, how steep the tail is
  var ROCK = []; // where every pixel of the rock sits on a sphere, worked out once
  for (var j = -R; j <= R; j++)
    for (var i = -R; i <= R; i++) {
      var q = i * i + j * j,
        bump = R * R - 10 + 12 * Math.sin(Math.atan2(j, i) * 5 + 1); // a lumpy edge, so it's a rock and not a ball
      if (q <= bump) ROCK.push([i, j, Math.atan2(i, Math.sqrt(Math.max(1, R * R - q))), Math.asin(j / R)]);
    }
  var NOTES = [
    ["..www", "..w.w", "..w.w", "www.w", "www.."],
    ["..w", "..w", "..w", "www", "ww."],
  ];

  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function css(c, a) {
    return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")";
  }
  function hex(x) {
    var v = parseInt(x.slice(1), 16);
    return [v >> 16, (v >> 8) & 255, v & 255];
  }

  // what color each kind is. "gems" wears the site's own two colors, like TEMPO does
  function colors(kind) {
    var rar = window.VAMPSHOP && VAMPSHOP.RARITY,
      tier = { pine: "common", blood: "rare", night: "cursed", king: "royal" }[kind],
      t = window.VAMPT && VAMPT.get();
    if (tier && rar) {
      var c = hex(rar[tier][1]);
      if (tier === "common") c = [214, 222, 236];
      return { a: mix(c, [255, 255, 255], 0.35), v: c };
    }
    return t ? { a: VAMPT.rgb(t.light), v: VAMPT.rgb(t.vamp) } : { a: [255, 179, 122], v: [212, 20, 42] };
  }

  function paint(g, t, flip, col) {
    var dark = [18, 8, 24],
      white = [255, 250, 244],
      pal = [mix(dark, col.v, 0.2), mix(dark, col.v, 0.55), col.v, mix(col.v, col.a, 0.6), mix(col.a, white, 0.55)],
      hx = 20,
      hy = H - 20,
      k,
      s;
    g.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? W : 0, 0);
    g.clearRect(0, 0, W, H);
    function at(d, off) {
      return hy - d * SLOPE + off * (1 + d * 0.006) + Math.sin(d * 0.11 - t * 7 + off * 0.6) * d * 0.022;
    }
    for (s = 0; s < 5; s++) {
      // the staff: five lines coming off the back of it
      var off = (s - 2) * 3.6,
        len = 118 - Math.abs(s - 2) * 14;
      for (k = 4; k < len; k++) {
        if ((k + Math.floor(t * 34) + s * 3) % 11 === 0) continue;
        var f = 1 - k / len;
        g.fillStyle = css(s % 2 ? col.a : col.v, 0.9 * f);
        g.fillRect(hx + k, Math.round(at(k, off)), 1, k < 34 ? 2 : 1);
      }
    }
    for (k = 0; k < 3; k++) {
      // notes sliding down it
      var d = 26 + ((t * 34 + k * 31) % 84),
        G = NOTES[k % 2],
        y0 = Math.round(at(d, (k - 1) * 5)) - 4,
        fade = 1 - (d - 26) / 90;
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [0, 0],
      ].forEach(function (o, z) {
        g.fillStyle = z < 4 ? css(dark, fade) : css(white, fade);
        G.forEach(function (r, v) {
          for (var u = 0; u < r.length; u++)
            if (r[u] === "w")
              g.fillRect(Math.round(hx + d) + (flip ? r.length - 1 - u : u) + o[0], y0 + v + o[1], 1, 1);
        });
      });
    }
    ROCK.forEach(function (p) {
      // the same storm TEMPO has, turning
      var lon = p[2] + t * 1.9,
        lat = p[3] + 0.22 * p[2],
        sw = Math.sin(lon * 2 + lat * 3 + t),
        v =
          Math.sin(lat * 6 + 1.7 * sw + t) +
          0.6 * Math.sin(lon * 4 - t * 2 + lat * 7 + sw * 2) -
          p[0] * 0.1 +
          p[1] * 0.05;
      g.fillStyle = css(
        pal[Math.max(0, Math.min(4, Math.floor((v + 1.6) * 1.25 + ((p[0] + p[1]) % 2 ? 0.35 : 0))))],
        1,
      );
      g.fillRect(hx + p[0], hy + p[1], 1, 1);
    });
    for (k = 0; k < 26; k++) {
      var an = 1.5 + (k / 26) * 2.5,
        rr = R + 1 + ((k + Math.floor(t * 18)) % 3) * 0.7;
      g.fillStyle = css(k % 2 ? white : col.a, 0.95);
      g.fillRect(Math.round(hx + Math.cos(an) * rr), Math.round(hy + Math.sin(an) * rr), 1, 1);
    } // the front edge, burning
  }

  // it cracks: pieces of the rock fly out in its own color
  function crack(x, y, col, S) {
    if (CALM) return;
    var c = document.createElement("canvas"),
      g = c.getContext("2d"),
      Z = 130,
      t0 = performance.now(),
      bits = [];
    c.className = "crack";
    c.width = c.height = Z * 2;
    c.style.width = c.style.height = (Z * 2 * S) / 2 + "px";
    c.style.left = x - (Z * S) / 2 + "px";
    c.style.top = y - (Z * S) / 2 + "px";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    for (var k = 0; k < 34; k++) {
      var an = Math.random() * 6.283,
        sp = 60 + Math.random() * 190;
      bits.push({
        x: Z,
        y: Z,
        vx: Math.cos(an) * sp,
        vy: Math.sin(an) * sp - 30,
        s: 2 + Math.floor(Math.random() * 5),
        c: [col.a, col.v, [255, 250, 244]][k % 3],
      });
    }
    (function tick(now) {
      var t = (now - t0) / 1000,
        dt = 1 / 60;
      g.clearRect(0, 0, Z * 2, Z * 2);
      if (t > 0.75) {
        c.remove();
        return;
      }
      for (var a = 0; a < 56; a++) {
        var an = (a / 56) * 6.283,
          r = 14 + 96 * (1 - Math.pow(1 - Math.min(1, t / 0.5), 3));
        g.fillStyle = css(a % 2 ? col.a : col.v, Math.max(0, 1 - t / 0.5));
        g.fillRect(Math.round(Z + Math.cos(an) * r), Math.round(Z + Math.sin(an) * r), 3, 3);
      }
      bits.forEach(function (b) {
        b.vy += 260 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        g.fillStyle = css(b.c, Math.max(0, 1 - t / 0.75));
        g.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s);
      });
      requestAnimationFrame(tick);
    })(t0);
  }

  function free() {
    return (
      on &&
      !star &&
      document.visibilityState === "visible" &&
      window.VAMPS &&
      !(window.VAMPY && VAMPY.busy()) &&
      !document.querySelector("dialog[open]") &&
      !(window.VAMPCREW && VAMPCREW.locked && VAMPCREW.locked())
    );
  }
  function fly(force, kind) {
    if ((!force && !free()) || star) return false;
    n++;
    kind = kind || (window.VAMPS && VAMPS.starPlan ? VAMPS.starPlan() : "gems");
    var b = document.createElement("button"),
      c = document.createElement("canvas"),
      g = c.getContext("2d"),
      iw = innerWidth,
      S = iw < 700 ? 1.5 : 2,
      right = Math.random() < 0.5,
      col = colors(kind),
      end = false,
      slow = false,
      t = 0,
      last = performance.now(),
      raf = 0,
      grow = 1;
    b.type = "button";
    b.className = "star";
    b.dataset.kind = kind;
    b.setAttribute("aria-label", "A meteor. Catch it");
    c.width = W;
    c.height = H;
    c.setAttribute("aria-hidden", "true");
    b.appendChild(c);
    b.style.width = W * S + "px";
    b.style.height = H * S + "px";
    document.body.appendChild(b);
    var bar = document.querySelector(".top"),
      top = (bar ? bar.getBoundingClientRect().bottom : 60) + 50,
      hx = (right ? 20 : W - 20) * S,
      hy = (H - 20) * S,
      x0 = right ? iw + 60 : -60,
      x1 = right ? -W * S : iw + W * S,
      y0 = top + Math.random() * 30,
      y1 = Math.min(innerHeight * 0.66, y0 + Math.abs(x1 - x0) * 0.2),
      dur = iw < 700 ? 7.5 : 8.5;
    b.style.transformOrigin = hx + "px " + hy + "px";
    star = b;
    function gone() {
      if (end) return;
      end = true;
      cancelAnimationFrame(raf);
      b.remove();
      star = null;
    }
    function grab() {
      if (end) return;
      var r = b.getBoundingClientRect(),
        x = r.left + (r.width * hx) / (W * S),
        y = r.top + (r.height * hy) / (H * S);
      gone();
      crack(x, y, col, S);
      if (window.VAMPS && VAMPS.star)
        setTimeout(
          function () {
            VAMPS.star(kind);
          },
          CALM ? 0 : 420,
        );
    }
    b.addEventListener("click", grab);
    ["pointerenter", "focus"].forEach(function (e) {
      b.addEventListener(e, function () {
        slow = true;
      });
    });
    ["pointerleave", "blur"].forEach(function (e) {
      b.addEventListener(e, function () {
        slow = false;
      });
    });
    if (CALM) {
      paint(g, 0.4, !right, col);
      b.style.transform = "translate(" + Math.round(iw - W * S - 24) + "px," + Math.round(top) + "px)";
      setTimeout(gone, 20000);
      return true;
    }
    var pt = 0;
    (function tick(now) {
      if (end) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.querySelector("dialog[open]") && !force) {
        gone();
        return;
      }
      t += dt * (slow ? 0.78 : 1); // it barely waits for you, so what's inside is worth more
      pt += dt;
      grow += ((slow ? 1.22 : 1) - grow) * Math.min(1, dt * 10);
      var k = t / dur;
      if (k >= 1) {
        gone();
        return;
      }
      paint(g, pt, !right, col);
      b.style.transform =
        "translate(" +
        (x0 + (x1 - x0) * k - hx).toFixed(1) +
        "px," +
        (y0 + (y1 - y0) * k - hy).toFixed(1) +
        "px) scale(" +
        grow.toFixed(3) +
        ")";
      raf = requestAnimationFrame(tick);
    })(last);
    return true;
  }
  (function again() {
    setTimeout(
      function () {
        fly();
        again();
      },
      (n ? 150000 : 42000) + Math.random() * (n ? 150000 : 15000),
    );
  })();
  window.VAMPSKY = {
    fly: fly,
    on: function (v) {
      if (v !== undefined) {
        on = v;
        try {
          localStorage.setItem("vamp-stars", v ? "1" : "0");
        } catch (e) {}
      }
      return on;
    },
    now: function () {
      return star;
    },
  };
})();
