// ROCKS FROM SPACE. Three kinds: a shooting star (small, fast, long tail), an asteroid (a big jagged rock tumbling by), and one that comes down and rolls out along the floor.
// Every rock is a different shape. The bright cracks in it are the color of what's inside, decided before it shows up (VAMPS.starPlan, social.js).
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

  var W = 170,
    H = 96,
    HX = 26, // where the rock is in the picture
    HY = H - 26,
    SLOPE = 0.42; // how steep the tail is
  var STONE = ["#17110f", "#33291f", "#594a3c", "#85715c", "#b8a388", "#e2d3ba"];
  // ---------- one rock: an uneven outline, flat broken faces, a few craters, and a couple of cracks ----------
  function rock(R) {
    var N = 13 + Math.floor(Math.random() * 4),
      out = [],
      faces = [],
      pits = [],
      cr = [],
      i;
    for (i = 0; i < N; i++) {
      // a corner sticks out, the next one's knocked in
      var an = ((i + (Math.random() - 0.5) * 0.7) / N) * 6.283,
        r = R * (i % 2 ? 0.68 + Math.random() * 0.18 : 0.86 + Math.random() * 0.16);
      out.push([Math.cos(an) * r * 1.08, Math.sin(an) * r * 0.92]);
    }
    for (i = 0; i < 8; i++) {
      var fa = Math.random() * 6.283,
        fr = Math.sqrt(Math.random()) * R * 0.9;
      faces.push([Math.cos(fa) * fr, Math.sin(fa) * fr, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9]);
    }
    for (i = 0; i < 3; i++) {
      var pa = Math.random() * 6.283,
        pr = R * (0.15 + Math.random() * 0.4);
      pits.push([Math.cos(pa) * pr, Math.sin(pa) * pr, R * (0.12 + Math.random() * 0.12)]);
    }
    for (i = 0; i < 2; i++) {
      // a crack: a few short pieces that change direction
      var x = (Math.random() - 0.5) * R,
        y = (Math.random() - 0.5) * R,
        d = Math.random() * 6.283,
        k;
      for (k = 0; k < 4; k++) {
        var x2 = x + Math.cos(d) * R * 0.32,
          y2 = y + Math.sin(d) * R * 0.32;
        cr.push([x, y, x2, y2]);
        x = x2;
        y = y2;
        d += (Math.random() - 0.5) * 2;
      }
    }
    // worked out once, looked up every frame while it tumbles
    var S = Math.ceil(R * 1.2) * 2,
      map = [];
    function inside(px, py) {
      for (var c = false, a = 0, b = out.length - 1; a < out.length; b = a++)
        if (
          out[a][1] > py !== out[b][1] > py &&
          px < ((out[b][0] - out[a][0]) * (py - out[a][1])) / (out[b][1] - out[a][1]) + out[a][0]
        )
          c = !c;
      return c;
    }
    function near(px, py, s) {
      var dx = s[2] - s[0],
        dy = s[3] - s[1],
        u = Math.max(0, Math.min(1, ((px - s[0]) * dx + (py - s[1]) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(px - s[0] - u * dx, py - s[1] - u * dy);
    }
    for (var v = -S; v <= S; v++)
      for (var u = -S; u <= S; u++) {
        var px = u / 2,
          py = v / 2;
        if (!inside(px, py)) {
          map.push(null);
          continue;
        }
        var best = 1e9,
          f = 0;
        faces.forEach(function (q, z) {
          var e = Math.hypot(px - q[0], py - q[1]);
          if (e < best) {
            best = e;
            f = z;
          }
        });
        var nx = px / R + faces[f][2],
          ny = py / R + faces[f][3],
          pit = 0;
        pits.forEach(function (q) {
          var e = Math.hypot(px - q[0], py - q[1]) / q[2];
          if (e < 1) {
            pit = 1;
            nx = (-(px - q[0]) / q[2]) * 1.1;
            ny = (-(py - q[1]) / q[2]) * 1.1;
          }
        });
        map.push([
          nx,
          ny,
          pit,
          cr.some(function (s) {
            return near(px, py, s) < 0.55;
          })
            ? 1
            : 0,
          Math.random(),
        ]);
      }
    return {
      R: R,
      at: function (x, y) {
        var u = Math.round(x * 2) + S,
          v = Math.round(y * 2) + S;
        return u < 0 || v < 0 || u > S * 2 || v > S * 2 ? null : map[v * (S * 2 + 1) + u];
      },
    };
  }
  function drawRock(g, o, cx, cy, ang, col, hot) {
    var R = Math.ceil(o.R * 1.2),
      c = Math.cos(-ang),
      s = Math.sin(-ang),
      ca = Math.cos(ang),
      sa = Math.sin(ang);
    function look(x, y) {
      return o.at(x * c - y * s, x * s + y * c);
    }
    for (var y = -R - 1; y <= R + 1; y++)
      for (var x = -R - 1; x <= R + 1; x++) {
        var p = look(x, y);
        if (!p) {
          // a dark line around it so it reads on any page
          if (look(x + 1, y) || look(x - 1, y) || look(x, y + 1) || look(x, y - 1)) {
            g.fillStyle = "#0a0a0c";
            g.fillRect(cx + x, cy + y, 1, 1);
          }
          continue;
        }
        var nx = p[0] * ca - p[1] * sa,
          ny = p[0] * sa + p[1] * ca,
          l = 2.5 - nx * 1.7 - ny * 2.3 - p[2] * 0.7 + (p[4] - 0.5) * 0.7; // light from up and to the left, the way everything else here is lit
        g.fillStyle = STONE[Math.max(0, Math.min(5, Math.round(l)))];
        if (p[3]) g.fillStyle = css(l > 2 ? mix(col.a, [255, 255, 255], 0.3) : col.v, 1);
        else if (hot && x - y * 0.6 < -o.R * 0.55 && (!look(x - 1, y) || !look(x - 1, y + 1) || !look(x - 2, y + 1)))
          g.fillStyle = p[4] > 0.4 ? "#ffd98a" : "#ff8a3d"; // the front edge, where it's burning
        g.fillRect(cx + x, cy + y, 1, 1);
      }
  }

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

  // kind: "star" is mostly tail, "rock" is mostly rock, "roll" is only rock
  function paint(g, t, flip, col, o, how, ang) {
    g.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? W : 0, 0);
    g.clearRect(0, 0, W, H);
    var white = [255, 250, 240],
      k,
      i;
    if (how === "star") {
      // one clean streak: white at the head, its own color after that, thinner and dimmer the further back
      for (k = 0; k < 136; k++) {
        var f = 1 - k / 136,
          th = Math.max(1, Math.round(o.R * 1.5 * Math.pow(f, 1.7))),
          y0 = HY - k * SLOPE;
        if (HX + k > W) break;
        g.fillStyle = css(mix(col.v, col.a, f), 0.75 * f);
        g.fillRect(HX + k, Math.round(y0 - th / 2), 1, th);
        if (th > 2) {
          g.fillStyle = css(white, 0.9 * f * f);
          g.fillRect(HX + k, Math.round(y0 - th / 4), 1, Math.max(1, Math.round(th / 2)));
        }
      }
    } else if (how === "rock") {
      // heat coming off it: ragged licks, then sparks
      for (i = -4; i <= 4; i++) {
        var len = 40 - Math.abs(i) * 6 + Math.sin(t * 9 + i * 2.1) * 7;
        for (k = 6; k < len; k++) {
          var q = 1 - k / len;
          g.fillStyle =
            q > 0.7
              ? "rgba(255,217,138," + q * 0.8 + ")"
              : q > 0.4
                ? "rgba(255,122,48," + q * 0.8 + ")"
                : css(col.v, q);
          g.fillRect(
            HX + k,
            Math.round(HY - k * SLOPE + i * o.R * 0.2 * (0.35 + q * 0.65) + Math.sin(k * 0.4 - t * 12 + i)),
            1,
            q > 0.5 ? 2 : 1,
          );
        }
      }
    }
    if (how !== "roll")
      for (k = 0; k < 9; k++) {
        // crumbs that came loose
        var d = 22 + ((t * (30 + k * 3) + k * 23) % 110),
          fd = 1 - d / 135;
        if (HX + d > W) continue;
        g.fillStyle = k % 3 ? css(hex(STONE[3]), fd) : css(col.a, fd);
        g.fillRect(
          Math.round(HX + d),
          Math.round(HY - d * SLOPE + Math.sin(k * 7.3) * (5 + d * 0.09)),
          k % 4 ? 1 : 2,
          k % 4 ? 1 : 2,
        );
      }
    drawRock(g, o, HX, HY, flip ? -ang : ang, col, how !== "roll");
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
        c: [hex(STONE[2]), col.v, hex(STONE[4]), hex(STONE[3])][k % 4],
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

  function puff(x, y, n) {
    // dirt, when it lands
    if (window.VAMPCREW && VAMPCREW.dirt) VAMPCREW.dirt(x, y, n);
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
  function fly(force, kind, how) {
    if ((!force && !free()) || star) return false;
    n++;
    kind = kind || (window.VAMPS && VAMPS.starPlan ? VAMPS.starPlan() : "gems");
    var b = document.createElement("button"),
      c = document.createElement("canvas"),
      g = c.getContext("2d"),
      iw = innerWidth,
      S = iw < 700 ? 1.5 : 2,
      pickd = Math.random(),
      right = Math.random() < 0.5,
      col = colors(kind),
      end = false,
      slow = false,
      t = 0,
      last = performance.now(),
      raf = 0,
      grow = 1;
    how = how || (CALM ? "rock" : pickd < 0.4 ? "star" : pickd < 0.75 ? "rock" : "roll");
    var o = rock(how === "star" ? 6 : how === "rock" ? 15 + Math.random() * 4 : 13 + Math.random() * 3),
      ang = Math.random() * 6;
    b.type = "button";
    b.className = "star";
    b.dataset.how = how;
    b.dataset.kind = kind;
    b.setAttribute("aria-label", how === "star" ? "A shooting star. Catch it" : "An asteroid. Catch it");
    c.width = W;
    c.height = H;
    c.setAttribute("aria-hidden", "true");
    b.appendChild(c);
    b.style.width = W * S + "px";
    b.style.height = H * S + "px";
    document.body.appendChild(b);
    var bar = document.querySelector(".top"),
      top = (bar ? bar.getBoundingClientRect().bottom : 60) + 50,
      hx = (right ? HX : W - HX) * S,
      hy = HY * S,
      x0 = right ? iw + 60 : -60,
      x1 = right ? -W * S : iw + W * S,
      y0 = top + Math.random() * 30,
      y1 = Math.min(innerHeight * 0.66, y0 + Math.abs(x1 - x0) * 0.2),
      dur = how === "star" ? 5.5 : how === "rock" ? 11 : 13,
      floor = innerHeight - (o.R - 2) * S;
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
      paint(g, 0.4, !right, col, o, how, ang);
      b.style.transform = "translate(" + Math.round(iw - W * S - 24) + "px," + Math.round(top) + "px)";
      setTimeout(gone, 20000);
      return true;
    }
    var pt = 0,
      hits = 0;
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
      var x = x0 + (x1 - x0) * k,
        y = y0 + (y1 - y0) * k;
      if (how === "roll") {
        // it drops in, bounces twice, smaller each time, and rolls the rest of the way
        x = x0 + (x1 - x0) * (1 - Math.pow(1 - k, 1.25));
        var fall = 0.16,
          b1 = 0.3,
          b2 = 0.38,
          hop = function (a, z, tall) {
            var u = (k - a) / (z - a);
            return floor - 4 * tall * u * (1 - u);
          };
        y =
          k < fall
            ? y0 + (floor - y0) * Math.pow(k / fall, 2)
            : k < b1
              ? hop(fall, b1, 90)
              : k < b2
                ? hop(b1, b2, 26)
                : floor + Math.abs(Math.sin(ang * 4.5)) * -3;
        var hit = k >= b2 ? 3 : k >= b1 ? 2 : k >= fall ? 1 : 0;
        if (hit !== hits && hit) {
          hits = hit;
          puff(x, floor + o.R * S * 0.8, 12 - hit * 3);
        }
        ang = ((x - x0) / (o.R * S * 0.9)) * 1;
      } else ang += dt * (how === "star" ? 5 : 1.1) * (right ? -1 : 1);
      paint(g, pt, !right, col, o, how, how === "roll" && !right ? ang : how === "roll" ? ang : right ? ang : -ang);
      b.style.transform =
        "translate(" + (x - hx).toFixed(1) + "px," + (y - hy).toFixed(1) + "px) scale(" + grow.toFixed(3) + ")";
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
