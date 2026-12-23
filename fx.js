// THE BIG MOMENTS, drawn the way TEMPO is: chunky pixels, five shades with a dithered seam, staff lines for trails, notes for sparks.
//   VAMPFX.strike(o)  three bat-wing jets hunt a planet down and blow it up. orb.js calls it and hides the planet when boom() fires
//   VAMPFX.gather(o)  the pieces fly back together
//   VAMPFX.beam(...)  the light that pulls somebody up (crew.js, abduct)
// Nothing here runs with reduced motion on, and there is only ever one flash.
(function () {
  "use strict";
  var DARK = [16, 7, 22],
    WHITE = [255, 250, 244],
    NOTES = [
      ["..www", "..w.w", "..w.w", "www.w", "www.."],
      ["..w", "..w", "..w", "www", "ww."],
      ["wwwww", "w...w", "w...w", "w...w", "ww.ww"],
    ];
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function easeOut(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }
  // the site's two colors, and the five shades between them
  function colors() {
    var th = window.VAMPT && VAMPT.get(),
      A = th ? VAMPT.rgb(th.light) : [255, 179, 122],
      V = th ? VAMPT.rgb(th.vamp) : [212, 20, 42];
    return { a: A, v: V, pal: [mix(DARK, V, 0.15), mix(DARK, V, 0.6), V, mix(V, A, 0.55), mix(A, WHITE, 0.5)] };
  }
  // a small picture you can put single pixels on
  function Buf(w, h) {
    this.c = document.createElement("canvas");
    this.size(w, h);
  }
  Buf.prototype.size = function (w, h) {
    this.w = this.c.width = Math.max(2, w | 0);
    this.h = this.c.height = Math.max(2, h | 0);
    this.g = this.c.getContext("2d");
    this.im = this.g.createImageData(this.w, this.h);
    this.d = this.im.data;
  };
  Buf.prototype.put = function (x, y, c, al) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || al <= 0) return;
    var k = (y * this.w + x) * 4,
      d = this.d,
      under = d[k + 3] / 255;
    if (al >= 1 || !under) {
      d[k] = c[0];
      d[k + 1] = c[1];
      d[k + 2] = c[2];
      d[k + 3] = Math.min(255, al * 255);
      return;
    }
    d[k] += (c[0] - d[k]) * al;
    d[k + 1] += (c[1] - d[k + 1]) * al;
    d[k + 2] += (c[2] - d[k + 2]) * al;
    d[k + 3] = 255 * (al + under * (1 - al));
  };
  Buf.prototype.note = function (n, x, y, c, al, flip) {
    var G = NOTES[n % 3],
      self = this;
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0, 0],
    ].forEach(function (o, z) {
      G.forEach(function (r, v) {
        for (var u = 0; u < r.length; u++)
          if (r[flip ? r.length - 1 - u : u] === "w")
            self.put(x + u - 2 + o[0], y + v - 2 + o[1], z < 4 ? DARK : c, z < 4 ? al * 0.8 : al);
      });
    });
  };
  Buf.prototype.show = function () {
    this.g.putImageData(this.im, 0, 0);
  };
  Buf.prototype.clear = function () {
    this.d.fill(0);
  };

  // ------------------------------------------------------------------ the jet
  // a real little 3D shape: x is forward, y is out to the wing, z is up. Wings are cut like a bat's
  var T = [];
  (function () {
    function tri(a, b, c, k) {
      T.push([a, b, c, k || 0]);
    }
    [1, -1].forEach(function (s) {
      var nose = [27, 0, -0.5],
        top = [6, 0, 4.4],
        spine = [-12, 0, 4],
        tail = [-19, 0, 1.4],
        side = [6, 4.2 * s, 0],
        hip = [-15, 5 * s, 0],
        belly = [2, 0, -3],
        under = [-16, 0, -2.6];
      tri(nose, top, side);
      tri(top, spine, side);
      tri(spine, hip, side);
      tri(spine, tail, hip);
      tri(nose, side, belly);
      tri(side, hip, belly);
      tri(hip, under, belly);
      tri(hip, tail, under);
      var root = [10, 3.6 * s, 0.4],
        edge = [
          [-9, 29 * s, 1.6],
          [-6, 22 * s, 0.6],
          [-14, 18 * s, 0.9],
          [-8, 13 * s, 0.4],
          [-17, 9 * s, 0.6],
          [-12, 5 * s, 0.2],
        ];
      for (var i = 0; i < 5; i++) tri(root, edge[i], edge[i + 1], i % 2 ? 2 : 1);
      tri([-8, 3.4 * s, 3], [-21, 8 * s, 12], [-19, 4 * s, 2.5], 1);
      tri([15, 0, 2.4], [8, 2.2 * s, 3.4], [1, 0, 6], 3);
    });
  })();
  var F = 260; // how strong the perspective is
  function Stage() {
    this.sc = 2;
    this.b = new Buf(innerWidth / this.sc, innerHeight / this.sc);
    this.c = this.b.c;
    this.c.className = "vfx";
    this.c.setAttribute("aria-hidden", "true");
    document.body.appendChild(this.c);
    this.zb = new Float32Array(this.b.w * this.b.h);
    this.own = new Uint8Array(this.b.w * this.b.h);
    this.cx = this.b.w / 2;
    this.cy = this.b.h / 2;
  }
  Stage.prototype.p = function (q) {
    var s = F / Math.max(24, F + q[2]);
    return [this.cx + (q[0] - this.cx) * s, this.cy + (q[1] - this.cy) * s, s];
  };
  Stage.prototype.jet = function (id, pos, dir, roll, col, hide, t) {
    var b = this.b,
      w = b.w,
      h = b.h,
      n = Math.hypot(dir[0], dir[1], dir[2]) || 1,
      f = [dir[0] / n, dir[1] / n, dir[2] / n],
      up = [0, -1, 0],
      r = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]],
      rn = Math.hypot(r[0], r[1], r[2]);
    if (rn < 0.05) {
      r = [1, 0, 0];
      rn = 1;
    }
    r = [r[0] / rn, r[1] / rn, r[2] / rn];
    var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]],
      cr = Math.cos(roll),
      sr = Math.sin(roll),
      R2 = [r[0] * cr + u[0] * sr, r[1] * cr + u[1] * sr, r[2] * cr + u[2] * sr],
      U2 = [u[0] * cr - r[0] * sr, u[1] * cr - r[1] * sr, u[2] * cr - r[2] * sr],
      self = this,
      x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    function world(v) {
      return [
        pos[0] + f[0] * v[0] + R2[0] * v[1] + U2[0] * v[2],
        pos[1] + f[1] * v[0] + R2[1] * v[1] + U2[1] * v[2],
        pos[2] + f[2] * v[0] + R2[2] * v[1] + U2[2] * v[2],
      ];
    }
    if (pos[2] < -F + 34) return;
    var flame = 7 + 5 * Math.sin(t * 60) + 3 * Math.sin(t * 97);
    T.forEach(function (q) {
      var A = world(q[0]),
        B = world(q[1]),
        C = world(q[2]),
        e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
        e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
        nx = e1[1] * e2[2] - e1[2] * e2[1],
        ny = e1[2] * e2[0] - e1[0] * e2[2],
        nz = e1[0] * e2[1] - e1[1] * e2[0],
        nn = Math.hypot(nx, ny, nz) || 1;
      if (nz > 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      } // always look at the side facing us
      var lit = (-nx * 0.45 - ny * 0.75 - nz * 0.5) / nn,
        a = self.p(A),
        c2 = self.p(B),
        d2 = self.p(C),
        den = (c2[1] - d2[1]) * (a[0] - d2[0]) + (d2[0] - c2[0]) * (a[1] - d2[1]);
      if (Math.abs(den) < 0.01) return;
      var mx0 = Math.max(0, Math.floor(Math.min(a[0], c2[0], d2[0]))),
        mx1 = Math.min(w - 1, Math.ceil(Math.max(a[0], c2[0], d2[0]))),
        my0 = Math.max(0, Math.floor(Math.min(a[1], c2[1], d2[1]))),
        my1 = Math.min(h - 1, Math.ceil(Math.max(a[1], c2[1], d2[1])));
      x0 = Math.min(x0, mx0);
      x1 = Math.max(x1, mx1);
      y0 = Math.min(y0, my0);
      y1 = Math.max(y1, my1);
      for (var y = my0; y <= my1; y++)
        for (var x = mx0; x <= mx1; x++) {
          var l0 = ((c2[1] - d2[1]) * (x - d2[0]) + (d2[0] - c2[0]) * (y - d2[1])) / den,
            l1 = ((d2[1] - a[1]) * (x - d2[0]) + (a[0] - d2[0]) * (y - d2[1])) / den,
            l2 = 1 - l0 - l1;
          if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
          if (hide && pos[2] > 0 && (x - hide[0]) * (x - hide[0]) + (y - hide[1]) * (y - hide[1]) < hide[2] * hide[2])
            continue;
          var k = y * w + x,
            iz = l0 * a[2] + l1 * c2[2] + l2 * d2[2];
          if (iz <= self.zb[k]) continue;
          self.zb[k] = iz;
          self.own[k] = id;
          var mx = q[0][0] * l0 + q[1][0] * l1 + q[2][0] * l2,
            my = q[0][1] * l0 + q[1][1] * l1 + q[2][1] * l2,
            v =
              1.1 +
              lit * 1.9 +
              0.55 * Math.sin(mx * 0.35 + Math.sin(my * 0.4) * 1.6 - t * 3) +
              (q[3] === 1 ? 0.35 : q[3] === 2 ? -0.25 : 0),
            c =
              q[3] === 3
                ? lit > 0.2 || (x + y) % 2
                  ? WHITE
                  : col.a
                : col.pal[clamp(Math.floor(v + ((x + y) % 2 ? 0.35 : 0)), 0, 4)];
          b.put(x, y, c, 1);
        }
    });
    // a dark line around it, so it reads over anything
    for (var y = Math.max(1, y0 - 1); y <= Math.min(h - 2, y1 + 1); y++)
      for (var x = Math.max(1, x0 - 1); x <= Math.min(w - 2, x1 + 1); x++) {
        var k = y * w + x;
        if (
          this.own[k] !== id &&
          (this.own[k - 1] === id || this.own[k + 1] === id || this.own[k - w] === id || this.own[k + w] === id)
        )
          b.put(x, y, DARK, 1);
      }
    // two engines
    [2.6, -2.6].forEach(function (s) {
      for (var i = 0; i < flame; i += 0.5) {
        var q = self.p(world([-19 - i, s, 0.4])),
          rr = Math.max(0.5, (1 - i / flame) * 2.1 * q[2]);
        if (hide && pos[2] > 0 && Math.hypot(q[0] - hide[0], q[1] - hide[1]) < hide[2]) continue;
        for (var a = -rr; a <= rr; a++)
          b.put(q[0], q[1] + a, i < flame * 0.35 ? WHITE : i < flame * 0.7 ? col.a : col.v, 1);
      }
    });
    return { tail: world([-20, 0, 0]), right: R2, gun: world([4, 9, -2]), gun2: world([4, -9, -2]) };
  };

  // follow the dots: [time, x, y, z, roll], smooth between them
  function along(keys, t) {
    var i = 0,
      n = keys.length;
    if (t <= keys[0][0]) i = 0;
    else while (i < n - 2 && t > keys[i + 1][0]) i++;
    var a = keys[Math.max(0, i - 1)],
      b = keys[i],
      c = keys[i + 1],
      d = keys[Math.min(n - 1, i + 2)],
      u = clamp((t - b[0]) / (c[0] - b[0]), 0, 1),
      o = [];
    for (var k = 1; k < 5; k++) {
      var m0 = ((c[k] - a[k]) / Math.max(0.01, c[0] - a[0])) * (c[0] - b[0]),
        m1 = ((d[k] - b[k]) / Math.max(0.01, d[0] - b[0])) * (c[0] - b[0]),
        u2 = u * u,
        u3 = u2 * u;
      o.push((2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m1);
    }
    return o;
  }

  var busy = false;
  // o: at() -> [x, y] on screen, r: planet radius on screen, pixels() -> [[dx, dy, [r,g,b]]…] in planet pixels, px: how big one is on screen
  //    hit(n), boom(), shake(amount), end()
  function strike(o) {
    if (busy) return false;
    busy = true;
    var S = new Stage(),
      b = S.b,
      W = b.w,
      H = b.h,
      sc = S.sc,
      col = colors(),
      t = 0,
      last = performance.now(),
      boomed = -1,
      P,
      R = o.r / sc,
      BOOM = 6.0,
      END = 10.4,
      small = W < 420,
      zoom = small ? 0.62 : 1,
      trails = [[], [], []],
      puffs = [],
      bits = [],
      chunks = [],
      shots = [],
      rings = [],
      gone = 0,
      suck = 0,
      dusted = false;
    function place() {
      var q = o.at();
      P = [q[0] / sc, q[1] / sc];
    }
    place();
    var cx = S.cx,
      cy = S.cy,
      off = [
        [0, 0, 0],
        [-46 * zoom, 16, 34],
        [46 * zoom, 20, 40],
      ];
    function keys(i) {
      var x = off[i][0],
        y = off[i][1],
        z = off[i][2],
        side = i === 1 ? -1 : 1;
      return {
        // first you only see them far away, crossing behind it
        a: [
          [0, cx - W * 1.75 + x - z, cy - H * 0.72 + y, 430 + z, 0.1],
          [0.9, cx - W * 0.4 + x - z, cy - H * 0.5 + y, 430 + z, 0.25],
          [1.9, cx + W * 0.95 + x - z, cy - H * 0.66 + y, 400 + z, -0.6],
          [2.5, cx + W * 2.2 + x - z, cy - H * 1.1 + y, 330 + z, -1.1],
        ],
        // then they come in right over your shoulder
        b: [
          [2.6, cx - W * 0.13 + x * 0.5, cy + H * 0.13 + y * 0.35, -221 + z * 0.3, -0.6],
          [3.15, cx - W * 0.1 + x * 0.72, cy + H * 0.1 + y * 0.6, -148 + z * 0.7, -0.34],
          [3.7, cx - W * 0.09 + x * 0.9, cy + H * 0.1 + y * 0.8, -40 + z, -0.1],
          [4.2, P[0] - 74 * zoom + x, P[1] + 34 + y, 40 + z, 0.1],
          [4.75, P[0] - 26 * zoom + x * 1.1, P[1] - 12 + y, 150 + z, i ? side * 0.8 : 0.4],
          i === 0
            ? [5.35, P[0] + 34, P[1] - H * 0.42, 190, 2.4]
            : [5.35, P[0] + side * W * 0.34, P[1] - (i === 1 ? 70 : 12), 60, side * 2.1],
          i === 0
            ? [6.1, P[0] + 70, P[1] - H * 1.15, 60, 3.14]
            : [6.1, P[0] + side * W * 1.0, P[1] - (i === 1 ? 150 : 40), -40, side * 2.9],
        ],
        // and one of them comes back through the smoke to show off, while the others leave
        c:
          i === 0
            ? [
                [7.0, cx + W * 0.85, cy + H * 0.3, 40, 0.2],
                [7.7, cx + W * 0.16, cy + H * 0.02, -96, 2.6],
                [8.35, cx - W * 0.34, cy - H * 0.16, -70, 5.6],
                [9.1, cx - W * 1.3, cy - H * 0.5, 60, 6.28],
              ]
            : [
                [7.6, cx - W * 1.5 + x, cy - H * 0.4 + y, 380 + z, 0],
                [8.6, cx + x, cy - H * 0.62 + y, 420 + z, 0.2],
                [9.8, cx + W * 1.9 + x, cy - H * 0.9 + y, 440 + z, 0.6],
              ],
      };
    }
    var K3 = [keys(0), keys(1), keys(2)];
    // six missiles, two each, the last one a beat late
    for (var s = 0; s < 6; s++)
      shots.push({
        j: s % 3,
        g: s < 3 ? 1 : 2,
        t0: 4.05 + s * 0.13 + (s === 5 ? 0.12 : 0),
        t1: 5.16 + s * 0.12 + (s === 5 ? 0.24 : 0),
      });

    function puff(x, y, r, life, c) {
      if (puffs.length < 160) puffs.push({ x: x, y: y, r: r, t: 0, l: life, c: c });
    }
    function burst(x, y, n, sp) {
      for (var i = 0; i < n; i++) {
        var a = Math.random() * 6.283,
          v = sp * (0.3 + Math.random());
        bits.push({
          x: x,
          y: y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          t: 0,
          l: 0.5 + Math.random() * 0.9,
          c: [WHITE, col.a, col.v, col.a][i % 4],
          n: i % 9 === 0 ? ((i / 9) % 3) | 0 : -1,
        });
      }
    }
    function explode() {
      boomed = 0;
      var px = o.pixels(),
        k = o.px / sc,
        seeds = [],
        i;
      for (i = 0; i < 17; i++) {
        var a = i * 2.4,
          r = Math.sqrt((i + 0.5) / 17) * 19;
        seeds.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      chunks = seeds.map(function (q, i) {
        var a = Math.atan2(q[1], q[0]) + (Math.random() - 0.5) * 0.5,
          v = (50 + Math.random() * 120) * (small ? 0.7 : 1);
        return {
          q: q,
          px: [],
          x: P[0] + q[0] * k,
          y: P[1] + q[1] * k,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 26,
          z: 0,
          vz: i % 4 === 0 ? 0.55 + Math.random() * 0.5 : Math.random() * 0.2 - 0.12,
          a: 0,
          va: (Math.random() - 0.5) * 7,
        };
      });
      px.forEach(function (q) {
        var best = 0,
          bd = 1e9,
          sd = 1e9;
        seeds.forEach(function (s, i) {
          var d = (q[0] - s[0]) * (q[0] - s[0]) + (q[1] - s[1]) * (q[1] - s[1]);
          if (d < bd) {
            sd = bd;
            bd = d;
            best = i;
          } else if (d < sd) sd = d;
        });
        var hot = Math.sqrt(sd) - Math.sqrt(bd) < 1.5; // the broken edge glows
        chunks[best].px.push([(q[0] - seeds[best][0]) * k, (q[1] - seeds[best][1]) * k, q[2], hot]);
      });
      burst(P[0], P[1], 230, small ? 150 : 250);
      rings.push({ t: 0, l: 1.5, big: 1 });
      rings.push({ t: -0.14, l: 1.25, big: 0.6 });
      rings.push({ t: -0.5, l: 1.6, big: 1.5 });
      o.boom();
      o.shake(9);
    }

    function step(now) {
      if (gone) return;
      requestAnimationFrame(step);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var slow = t > BOOM - 0.55 && t < BOOM ? 0.42 : t > BOOM && t < BOOM + 0.3 ? 0.55 : 1;
      dt *= slow;
      t += dt;
      if (t < BOOM) place();
      if (o.cave && boomed < 0 && t > BOOM - 0.42) {
        // everything nearby gets pulled in first
        var cv = clamp((t - (BOOM - 0.42)) / 0.42, 0, 1);
        o.cave(cv * cv);
        suck = cv;
      }
      if (o.dust && !dusted && boomed > 0.55) {
        dusted = true;
        o.dust([P[0] * sc, P[1] * sc]);
      }
      b.clear();
      S.zb.fill(0);
      S.own.fill(0);
      var i, k, q;

      // smoke that's been hanging around
      for (i = puffs.length - 1; i >= 0; i--) {
        q = puffs[i];
        q.t += dt;
        var u = q.t / q.l;
        if (u >= 1) {
          puffs.splice(i, 1);
          continue;
        }
        var r = q.r * (0.6 + u * 1.5),
          th = 1 - u;
        for (var y = -r; y <= r; y++)
          for (var x = -r; x <= r; x++)
            if (x * x + y * y < r * r && ((q.x + x) | 0) % 2 === ((q.y + y) | 0) % 2 && Math.random() < th + 0.25)
              b.put(q.x + x, q.y + y, y < -r * 0.2 ? mix(q.c, WHITE, 0.25) : q.c, 0.75 * th + 0.1);
      }

      if (suck && boomed < 0)
        for (i = 0; i < 46; i++) {
          var sa2 = i * 2.4 + (i % 5),
            sd = R * (1.1 + ((i * 13) % 17) / 4) * (1 - suck * 0.8) + 2;
          for (k = 0; k < 3 + suck * 9; k++)
            b.put(
              P[0] + Math.cos(sa2) * (sd + k),
              P[1] + Math.sin(sa2) * (sd + k) * 0.9,
              i % 3 ? col.a : WHITE,
              (1 - k / 12) * suck,
            );
        }
      // the fire
      if (boomed >= 0) {
        boomed += dt;
        var bt = boomed,
          Rb = R * (1 + 4.6 * easeOut(bt / 1.5)) * (small ? 0.85 : 1),
          hollow = clamp((bt - 0.28) / 1.2, 0, 1);
        if (bt < 0.75) {
          // light getting out: rays, and one long streak across the whole screen
          var ra = 1 - bt / 0.75,
            rl = R * (2.5 + 9 * easeOut(bt / 0.4));
          for (k = 0; k < 18; k++) {
            var an0 = k * 0.349 + (k % 3) * 0.11 + bt * 0.25,
              wide = 0.035 + (k % 4) * 0.02;
            for (var z0 = R; z0 < rl * (0.55 + ((k * 7) % 10) / 20); z0++)
              for (var w1 = -z0 * wide; w1 <= z0 * wide; w1++) {
                var X0 = (P[0] + Math.cos(an0) * z0 - Math.sin(an0) * w1) | 0,
                  Y0 = (P[1] + Math.sin(an0) * z0 + Math.cos(an0) * w1) | 0;
                if ((X0 + Y0) % 2 === 0) b.put(X0, Y0, k % 2 ? col.a : WHITE, ra * 0.8 * (1 - z0 / rl));
              }
          }
          for (var sx = -W; sx < W; sx++) {
            var sa = ra * (1 - Math.abs(sx) / (W * (0.35 + bt * 1.6)));
            if (sa <= 0) continue;
            for (var sy = -2; sy <= 2; sy++)
              if (Math.abs(sy) < 3 * sa && (Math.abs(sy) < 1 || (sx + sy) % 2 === 0))
                b.put(P[0] + sx, P[1] + sy, sy ? col.a : WHITE, sa);
          }
        }
        if (bt < 2.5)
          for (var fy = -Rb; fy <= Rb; fy++)
            for (var fx = -Rb; fx <= Rb; fx++) {
              var d0 = Math.sqrt(fx * fx + fy * fy) / Rb;
              if (d0 > 1) continue;
              var an = Math.atan2(fy, fx),
                // the edge isn't round: it reaches out in fingers
                edge =
                  0.72 +
                  0.13 * Math.sin(an * 5 + 1 + bt * 0.6) +
                  0.09 * Math.sin(an * 11 - bt * 0.9) +
                  0.05 * Math.sin(an * 23 + 2),
                d = d0 / edge;
              if (d > 1) continue;
              var wx = fx * 0.075 + Math.sin(fy * 0.06 + bt * 1.7) * 1.7,
                wy = fy * 0.075 + Math.sin(fx * 0.055 - bt * 1.4) * 1.7,
                n =
                  Math.sin(wx * 1.3 + Math.sin(wy * 1.9 + bt * 2.4)) * Math.cos(wy * 1.1 - bt * 1.6) * 0.9 +
                  Math.sin(wx * 2.9 - wy * 2.3 + bt * 3) * 0.4,
                rib = 1 - Math.abs(Math.sin(an * 9 + n * 1.6 + d * 5 - bt)), // threads of hotter stuff running outward
                heat =
                  1.62 -
                  bt * 0.52 -
                  Math.abs(d - hollow * 0.86) * (0.9 + hollow * 1.7) +
                  n * 0.24 +
                  rib * 0.34 * hollow +
                  (((fx | 0) + (fy | 0)) % 2 ? 0.06 : 0);
              if (heat < 0.1) continue;
              b.put(
                P[0] + fx,
                P[1] + fy - bt * 5,
                heat > 1.12 ? WHITE : heat > 0.86 ? col.pal[4] : heat > 0.6 ? col.a : heat > 0.34 ? col.v : col.pal[1],
                heat > 0.34 ? 1 : (fx + fy) & 1 ? heat * 2.6 : 0,
              );
            }
      }

      // rings: five staff lines going out flat, notes riding them
      for (i = rings.length - 1; i >= 0; i--) {
        q = rings[i];
        q.t += dt;
        if (q.t < 0) continue;
        if (q.t > q.l) {
          rings.splice(i, 1);
          continue;
        }
        var e = easeOut(q.t / q.l),
          al = 1 - q.t / q.l;
        for (k = 0; k < 5; k++) {
          var rx = R + (W * 0.62 * q.big + k * 7) * e,
            steps = Math.min(900, Math.ceil(rx * 5));
          for (var a = 0; a < steps; a++) {
            if ((a + k * 3) % 7 === 0) continue;
            var A = (a / steps) * 6.283,
              ex = Math.cos(A) * rx,
              ey = Math.sin(A) * rx * 0.24 + Math.sin(A * 6 + q.t * 9 + k) * 1.4;
            b.put(P[0] + ex * 0.95 - ey * 0.31, P[1] + ex * 0.31 + ey * 0.95, k % 2 ? col.a : WHITE, al);
          }
        }
        for (k = 0; k < 9; k++) {
          var A2 = k * 0.7 + q.t,
            rx2 = R + (W * 0.62 * q.big + 14) * e,
            nx = Math.cos(A2) * rx2,
            ny = Math.sin(A2) * rx2 * 0.24;
          b.note(k, P[0] + nx * 0.95 - ny * 0.31, P[1] + nx * 0.31 + ny * 0.95, WHITE, al, k % 2);
        }
      }

      // the planet, in pieces
      if (boomed >= 0)
        chunks.forEach(function (c, ci) {
          c.vy += 34 * dt;
          c.vx *= 1 - dt * 0.35;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.z += c.vz * dt;
          c.a += c.va * dt;
          var s2 = clamp(1 / (1 - c.z * 0.55), 0.4, 3.2),
            ca = Math.cos(c.a) * s2,
            sa = Math.sin(c.a) * s2,
            fade = clamp((3.4 - boomed) / 1.1, 0, 1),
            cool = clamp(1 - boomed / 1.7, 0, 1),
            m = Math.max(1, Math.ceil((o.px / sc) * s2 + 0.35));
          if (!fade) return;
          if (Math.random() < 0.3 && boomed < 1.6) puff(c.x, c.y, 3 * s2, 0.7, mix(col.pal[1], DARK, 0.3));
          c.px.forEach(function (p, pi) {
            if (fade < 1 && (pi * 7 + ci) % 10 > fade * 10) return;
            var X = c.x + p[0] * ca - p[1] * sa,
              Y = c.y + p[0] * sa + p[1] * ca,
              cc = p[3] ? mix(p[2], cool > 0.6 ? WHITE : col.a, cool) : mix(p[2], WHITE, cool * 0.25);
            for (var f1 = 0; f1 < m; f1++) for (var f2 = 0; f2 < m; f2++) b.put(X + f1, Y + f2, cc, 1);
          });
        });

      // sparks and notes thrown out
      for (i = bits.length - 1; i >= 0; i--) {
        q = bits[i];
        q.t += dt;
        if (q.t > q.l) {
          bits.splice(i, 1);
          continue;
        }
        q.vy += 60 * dt;
        q.vx *= 1 - dt * 1.4;
        q.vy *= 1 - dt * 1.4;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.n >= 0) b.note(q.n, q.x, q.y, WHITE, clamp((q.l - q.t) * 3, 0, 1));
        else
          for (k = 0; k < 4; k++)
            b.put(q.x - q.vx * k * 0.012, q.y - q.vy * k * 0.012, q.c, (1 - k / 4) * clamp((q.l - q.t) * 3, 0, 1));
      }

      // the jets
      var hide = boomed < 0 ? [P[0], P[1], R] : null;
      K3.forEach(function (Q, j) {
        var ks = t < 2.52 ? Q.a : t < 6.2 ? Q.b : Q.c,
          T0 = ks[0][0],
          T1 = ks[ks.length - 1][0],
          tr = trails[j];
        if (t > T0 && t < T1) {
          var p0 = along(ks, t),
            p1 = along(ks, t + 0.03),
            m = S.jet(j + 1, p0, [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], p0[3], col, hide, t + j);
          if (m) {
            Q.m = m;
            tr.push([m.tail, m.right, t]);
          }
        }
        while (tr.length && t - tr[0][2] > 1.1) tr.shift();
        // five lines behind each one, like the staff behind a meteor
        for (var z = 1; z < tr.length; z++) {
          if (tr[z][2] - tr[z - 1][2] > 0.2) continue;
          var age = 1 - (t - tr[z][2]) / 1.1;
          for (var l = -2; l <= 2; l++) {
            var w0 = l * (3.4 + (1 - age) * 3),
              A = tr[z - 1],
              B = tr[z],
              s0 = S.p([A[0][0] + A[1][0] * w0, A[0][1] + A[1][1] * w0, A[0][2] + A[1][2] * w0]),
              s1 = S.p([B[0][0] + B[1][0] * w0, B[0][1] + B[1][1] * w0, B[0][2] + B[1][2] * w0]),
              len = Math.min(120, Math.ceil(Math.hypot(s1[0] - s0[0], s1[1] - s0[1])));
            if (A[0][2] < -F + 40) continue;
            for (var y2 = 0; y2 < len; y2++) {
              if ((y2 + z * 5 + l) % 9 === 0) continue;
              var X = s0[0] + ((s1[0] - s0[0]) * y2) / len,
                Y = s0[1] + ((s1[1] - s0[1]) * y2) / len;
              if (hide && A[0][2] > 0 && Math.hypot(X - hide[0], Y - hide[1]) < hide[2]) continue;
              var kk = (Y | 0) * W + (X | 0);
              if (X >= 0 && Y >= 0 && X < W && Y < H && S.own[kk]) continue;
              b.put(X, Y, l % 2 ? col.a : col.v, age * 0.85);
            }
          }
          if (z % 13 === 0) {
            var np = S.p(tr[z][0]);
            b.note(z, np[0], np[1] - 3, WHITE, age, j % 2);
          }
        }
      });

      // missiles
      shots.forEach(function (m, n) {
        if (m.dead || t < m.t0) return;
        if (!m.p) {
          var J = K3[m.j].m;
          if (!J) return;
          m.p = m.g === 1 ? J.gun : J.gun2;
          var out = (n % 2 ? 1 : -1) * (70 + n * 16) * zoom;
          m.c1 = [m.p[0] + out, m.p[1] + 40 - n * 14, m.p[2] + 20];
          m.c2 = [P[0] + out * 1.2, P[1] - 70 + n * 30, -40 + n * 12];
        }
        var u = clamp((t - m.t0) / (m.t1 - m.t0), 0, 1);
        u = u * u * (1.6 - 0.6 * u);
        function at(v) {
          var w = 1 - v,
            q = [0, 1, 2].map(function (i) {
              return (
                w * w * w * m.p[i] +
                3 * w * w * v * m.c1[i] +
                3 * w * v * v * m.c2[i] +
                v * v * v * (i < 2 ? P[i] : -R * 0.7)
              );
            });
          return S.p(q);
        }
        var h0 = at(u);
        for (var z = 0; z < 26; z++) {
          var v = u - z * 0.012;
          if (v < 0) break;
          var g0 = at(v);
          b.put(g0[0], g0[1], z < 3 ? WHITE : z < 12 ? col.a : col.v, 1 - z / 27);
          b.put(g0[0], g0[1] + 1, z < 5 ? WHITE : col.v, (1 - z / 27) * 0.8);
          if (z < 4) {
            b.put(g0[0] + 1, g0[1], WHITE, 1);
            b.put(g0[0] - 1, g0[1], col.a, 1);
          }
        }
        if (Math.random() < 0.6) puff(h0[0], h0[1], 2.4, 0.55, mix(col.a, DARK, 0.55));
        if (t >= m.t1) {
          m.dead = true;
          if (n < 5) {
            o.hit(n);
            o.shake(2.5);
            var an = n * 1.3;
            burst(P[0] + Math.cos(an) * R * 0.7, P[1] + Math.sin(an) * R * 0.7, 16, 80);
            for (var f = 0; f < 5; f++)
              puff(
                P[0] + Math.cos(an) * R * 0.7 + Math.random() * 8 - 4,
                P[1] + Math.sin(an) * R * 0.7 + Math.random() * 8 - 4,
                5,
                0.6,
                f % 2 ? col.a : col.pal[4],
              );
          }
        }
      });
      if (boomed < 0 && t >= BOOM) explode();
      if (boomed >= 0 && boomed < 0.2) {
        // the one flash
        var fl = 0.62 * (1 - boomed / 0.2);
        for (i = 0; i < b.d.length; i += 4) {
          var al2 = b.d[i + 3] / 255;
          b.d[i] = b.d[i] * al2 * (1 - fl) + 255 * fl;
          b.d[i + 1] = b.d[i + 1] * al2 * (1 - fl) + 246 * fl;
          b.d[i + 2] = b.d[i + 2] * al2 * (1 - fl) + 236 * fl;
          b.d[i + 3] = 255 * Math.max(al2, fl);
        }
      }
      b.show();
      if (t > END) {
        gone = 1;
        S.c.remove();
        busy = false;
        o.end();
      }
    }
    requestAnimationFrame(step);
    if (window.VAMPFX.watch)
      VAMPFX.watch(function () {
        return t;
      });
    return true;
  }

  // STARDUST. What's left of it hangs around the screen. Sweep through it, or tap near it, and it comes to you.
  // o: at [x, y] where it blew up, n how many, gems how many of those are gems, get(gem, left), done(n collected, all of them)
  var dusting = null;
  function dust(o) {
    if (dusting) dusting(true);
    var c = document.createElement("canvas"),
      g = c.getContext("2d"),
      Z = innerWidth < 700 ? 2 : 3,
      W = Math.ceil(innerWidth / Z),
      H = Math.ceil(innerHeight / Z),
      col = colors(),
      small = innerWidth < 700,
      l = [],
      t = 0,
      last = performance.now(),
      mx = -999,
      my = -999,
      pull = 0,
      got = 0,
      stop = false,
      LIFE = 45;
    c.className = "vfx dust";
    c.width = W;
    c.height = H;
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var cols = Math.ceil(Math.sqrt((o.n * W) / H)),
      rows = Math.ceil(o.n / cols),
      top = 64 / Z;
    for (var i = 0; i < o.n; i++) {
      var gx = ((i % cols) + 0.5 + (Math.random() - 0.5) * 0.8) / cols,
        gy = (((i / cols) | 0) + 0.5 + (Math.random() - 0.5) * 0.8) / rows;
      l.push({
        x: o.at[0] / Z,
        y: o.at[1] / Z,
        tx: 8 + gx * (W - 16),
        ty: top + gy * (H - top - 12),
        w: 0.05 + Math.random() * 0.35,
        p: Math.random() * 6.28,
        s: 0.6 + Math.random() * 0.9,
        gem: i % Math.max(1, Math.round(o.n / o.gems)) === 0,
        c: [WHITE, col.a, col.v, col.pal[4]][i % 4],
        tr: [],
      });
    }
    function css(q, a) {
      return "rgba(" + (q[0] | 0) + "," + (q[1] | 0) + "," + (q[2] | 0) + "," + a + ")";
    }
    function at(e) {
      mx = e.clientX / Z;
      my = e.clientY / Z;
      pull = e.type === "pointerdown" ? 0.5 : Math.max(pull, 0.12);
    }
    window.addEventListener("pointermove", at, { passive: true });
    window.addEventListener("pointerdown", at, { passive: true });
    function end(quiet) {
      if (stop) return;
      stop = true;
      dusting = null;
      window.removeEventListener("pointermove", at);
      window.removeEventListener("pointerdown", at);
      c.remove();
      if (!quiet) o.done(got, !l.length);
    }
    dusting = end;
    var SHAPE = [
      [[0, 0]],
      [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ],
      [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
        [3, 0],
        [-3, 0],
        [0, 3],
        [0, -3],
      ],
    ];
    var GEM = [".rwr.", "rwrrr", "rrrrd", ".rrd.", "..d.."],
      GC = { r: [227, 27, 35], w: [255, 214, 214], d: [122, 12, 24] };
    (function step(now) {
      if (stop) return;
      requestAnimationFrame(step);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      t += dt;
      pull = Math.max(0, pull - dt);
      g.clearRect(0, 0, W, H);
      var fade = clamp((LIFE - t) / 4, 0, 1),
        reach = pull > 0.13 ? 124 / Z : 92 / Z;
      for (var i = l.length - 1; i >= 0; i--) {
        var q = l[i],
          d = Math.hypot(mx - q.x, my - q.y);
        q.tr.push([q.x, q.y]);
        if (q.tr.length > 7) q.tr.shift();
        if (t > q.w + 0.7 && (q.mine || (pull > 0 && d < reach) || o.all)) {
          // it's coming to you
          q.mine = (q.mine || 0) + dt;
          var tx = o.all ? W / 2 : mx,
            ty = o.all ? H - 20 : my,
            k = Math.min(1, dt * (5 + q.mine * 26));
          q.x += (tx - q.x) * k;
          q.y += (ty - q.y) * k;
          if (Math.hypot(tx - q.x, ty - q.y) < 7) {
            l.splice(i, 1);
            got++;
            o.get(q.gem, l.length, q.x * Z, q.y * Z);
            continue;
          }
        } else {
          var e = clamp(dt * (t < 1.6 ? 2.6 : 1), 0, 1);
          q.x += (q.tx + Math.sin(t * q.s + q.p) * 5 - q.x) * e;
          q.y += (q.ty + Math.cos(t * q.s * 0.8 + q.p) * 4 - q.y) * e;
        }
        q.tr.forEach(function (r, z) {
          if (Math.hypot(r[0] - q.x, r[1] - q.y) > 1.5) {
            g.fillStyle = css(q.c, (z / 9) * fade);
            g.fillRect(r[0] | 0, r[1] | 0, 1, 1);
          }
        });
        var tw = 0.5 + 0.5 * Math.sin(t * 3 * q.s + q.p * 3),
          X = q.x | 0,
          Y = q.y | 0;
        if (q.gem) {
          for (var v = 0; v < 5; v++)
            for (var u = 0; u < 5; u++) {
              var ch = GEM[v][u];
              if (ch === ".") continue;
              g.fillStyle = css(GC[ch], fade);
              g.fillRect(X - 2 + u, Y - 2 + v, 1, 1);
            }
          if (tw > 0.8) {
            g.fillStyle = css(WHITE, fade);
            g.fillRect(X + 2, Y - 3, 1, 1);
            g.fillRect(X + 3, Y - 2, 1, 1);
          }
          continue;
        }
        SHAPE[tw > 0.88 ? 2 : tw > 0.4 ? 1 : 0].forEach(function (z, n) {
          g.fillStyle = css(n ? q.c : WHITE, (n > 4 ? 0.45 : n ? 0.8 : 1) * fade);
          g.fillRect(X + z[0], Y + z[1], 1, 1);
        });
      }
      if (!l.length || t > LIFE) end();
    })(last);
    return {
      all: function () {
        o.all = true;
      },
      end: end,
    };
  }

  // the pieces come home. o: at() -> where, r: radius, done()
  function gather(o) {
    var S = new Stage(),
      b = S.b,
      col = colors(),
      t = 0,
      last = performance.now(),
      q = [];
    for (var i = 0; i < 90; i++)
      q.push({
        a: i * 2.4,
        d: (0.35 + ((i * 37) % 60) / 60) * Math.max(b.w, b.h) * 0.6,
        s: 1 + (i % 3),
        e: (i % 9) * 0.05,
        n: i % 11 === 0 ? i % 3 : -1,
      });
    (function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      b.clear();
      var p = o.at(),
        x = p[0] / S.sc,
        y = p[1] / S.sc;
      q.forEach(function (c, i) {
        var u = clamp((t - c.e) / 1.35, 0, 1);
        if (u >= 1) return;
        for (var k = 0; k < 9; k++) {
          var v = Math.max(0, u - k * 0.014),
            d = c.d * Math.pow(1 - v, 1.8) + (o.r / S.sc) * 0.4,
            a = c.a + v * 3.4;
          var X = x + Math.cos(a) * d,
            Y = y + Math.sin(a) * d * 0.72;
          if (!k && c.n >= 0) b.note(c.n, X, Y, WHITE, 1);
          else
            for (var z = 0; z < (k ? 1 : c.s); z++)
              b.put(X + z, Y, k ? (i % 2 ? col.a : col.v) : col.pal[2 + (i % 3)], 1 - k / 9);
        }
      });
      b.show();
      if (t < 1.8) requestAnimationFrame(step);
      else {
        S.c.remove();
        o.done();
      }
    })(last);
  }

  // the abduction light. Draws onto the crew's own canvas: back half before the person, front half after
  var bb = null;
  function beam(g, x0, y0, y1, w0, w1, now, front, k0) {
    var Z = 2,
      w = Math.ceil((w1 * 2 + 24) / Z),
      h = Math.ceil((y1 - y0 + 18) / Z),
      col = colors(),
      t = now / 1000,
      cx = w / 2,
      n = Math.max(1, h - 9),
      y,
      x,
      i;
    if (h < 6) return;
    if (!bb) bb = new Buf(w, h);
    if (bb.w !== w || bb.h !== h) bb.size(w, h);
    bb.clear();
    function half(k) {
      return ((w0 + (w1 - w0) * Math.pow(k, 0.8)) / Z) * k0;
    }
    if (!front)
      for (y = 0; y < n; y++) {
        var k = y / n,
          hw = half(k);
        for (x = -hw; x <= hw; x++) {
          // the planet's own weather, poured down the light
          var u = x / hw,
            sw = Math.sin(u * 2.4 + k * 5 + t * 1.6),
            v =
              Math.sin(k * 26 + t * 9 + sw * 1.8) +
              0.5 * Math.sin(u * 6 - t * 3 + k * 12) +
              (1 - Math.abs(u)) * 0.9 -
              0.35;
          if (((x + 500) | 0) % 2 === y % 2 && v > -0.35)
            bb.put(cx + x, y, v > 1.2 ? col.pal[4] : v > 0.55 ? col.a : v > 0 ? col.pal[3] : col.v, 0.62 - k * 0.22);
        }
      }
    // five staff lines wound around it
    for (i = 0; i < 5; i++)
      for (y = 0; y < n; y++) {
        var k2 = y / n,
          an = k2 * 7.5 - t * 5 + i * 1.2566;
        if (Math.cos(an) > 0 !== front || (y + Math.floor(t * 40)) % 11 === 0) continue;
        bb.put(cx + Math.sin(an) * half(k2), y, i % 2 ? col.a : front ? WHITE : col.v, front ? 1 : 0.6);
        if (front) bb.put(cx + Math.sin(an) * half(k2) + 1, y, i % 2 ? col.pal[3] : col.a, 0.8);
      }
    // rings rising
    for (i = 0; i < 4; i++) {
      var kr = 1 - ((t * 0.7 + i / 4) % 1),
        rr = half(kr) + 2,
        ry = Math.max(1.5, rr * 0.2);
      for (x = 0; x < 120; x++) {
        var a = (x / 120) * 6.283;
        if (Math.sin(a) > 0 !== front || x % 6 === 0) continue;
        bb.put(cx + Math.cos(a) * rr, kr * n + Math.sin(a) * ry, i % 2 ? WHITE : col.a, 0.4 + 0.6 * kr);
      }
    }
    // notes and loose pixels lifting off the floor
    for (i = 0; i < 6; i++) {
      var kn = 1 - ((t * 0.55 + i * 0.17) % 1),
        a2 = i * 2.1 + t * 2.4;
      if (Math.cos(a2) > 0 !== front) continue;
      if (i < 4) bb.note(i, cx + Math.sin(a2) * half(kn) * 0.8, kn * n, WHITE, Math.min(1, kn * 3), i % 2);
      else bb.put(cx + Math.sin(a2) * half(kn), kn * n, WHITE, 1);
    }
    // where it lands
    for (x = 0; x < 200; x++) {
      var ag = (x / 200) * 6.283;
      if (Math.sin(ag) > 0 !== front) continue;
      for (i = 0; i < 2; i++)
        bb.put(
          cx + Math.cos(ag) * (half(1) + 1 + i * 3),
          n + Math.sin(ag) * (half(1) * 0.2 + i),
          i ? col.v : WHITE,
          (x + i) % 3 ? 0.9 : 0.4,
        );
    }
    bb.show();
    g.drawImage(bb.c, 0, 0, w, h, Math.round(x0 - w), Math.round(y0), w * Z, h * Z);
  }

  window.VAMPFX = {
    strike: strike,
    gather: gather,
    dust: dust,
    beam: beam,
    busy: function () {
      return busy;
    },
  };
})();
