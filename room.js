// YOUR STUDIO. A room you decorate, with you standing in it. Tap the floor and you walk there. If somebody on shift likes you enough (a Friend, 45%), they hang out.
// What the pieces cost and who gives them away is in bond-lines.js (ROOM). The art comes from tools/room.py.
// Saved on this device until accounts are on. Only runs when VAMPNET.social is on.
(function () {
  "use strict";
  var C = window.VAMPNET || {},
    K = window.VAMPCREW,
    S = window.VAMPS;
  if (!C.social || !S || !K.ROOM) return;
  var ART = {
      arcade: [0, 0, 36, 66],
      mic: [37, 0, 22, 64],
      fridge: [60, 0, 34, 64],
      lamp: [95, 0, 22, 58],
      throne: [118, 0, 36, 56],
      desk: [155, 0, 68, 46],
      plant: [224, 0, 24, 42],
      chair: [0, 67, 26, 40],
      typewriter: [27, 67, 34, 40],
      console: [62, 67, 84, 38],
      amp: [147, 67, 34, 38],
      couch: [182, 67, 64, 36],
      pads: [0, 108, 34, 36],
      poster: [35, 108, 22, 30],
      clipboard: [58, 108, 20, 28],
      shelf: [79, 108, 38, 26],
      record: [118, 108, 24, 24],
      neon: [143, 108, 58, 22],
      rug: [0, 145, 64, 16],
      "wall-brick": [0, 0, 320, 112],
      "wall-foam": [320, 0, 320, 112],
      "wall-graffiti": [0, 112, 320, 112],
      "wall-night": [320, 112, 320, 112],
      "floor-wood": [0, 224, 320, 68],
      "floor-check": [320, 224, 320, 68],
      "floor-stage": [0, 292, 320, 68],
    },
    ME = {
      skin: 0,
      eyes: 1,
      eyes2: 2,
      legs: 3,
      shoes: 4,
      "top-hoodie": 5,
      "top-zip": 6,
      "top-tee": 7,
      arms: 8,
      "hair-locs": 9,
      "hair-fade": 10,
      "hair-fro": 11,
      "hair-long": 12,
      "hair-buns": 13,
      "hair-spikes": 14,
      "acc-cans": 15,
      "acc-shades": 16,
      "acc-cap": 17,
      "acc-beanie": 18,
      "acc-crown": 19,
      "acc-mask": 20,
      "acc-fangs": 21,
    };
  var V = "?v=20261237",
    CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    H = 360,
    T = 32,
    ROWS = [268, 306, 344],
    HANGS = [34, 92];
  function load(n) {
    var i = new Image();
    i.onload = function () {
      i.ok = true;
      if (cur) cur.dirty = true;
      heads.forEach(function (f) {
        f();
      });
    };
    i.src = "art/" + n + ".png" + V;
    return i;
  }
  var heads = [],
    imgs = null,
    cur = null;
  function need() {
    if (!imgs) imgs = { room: load("room"), bg: load("room-bg"), me: load("me") };
    return imgs;
  }
  var LOOK = {
    skin: ["#f3c9a4", "#dba27a", "#c07f56", "#96593a", "#6e3f2a", "#4a2a20", "#9ad0a0", "#b7a2f0"],
    paint: [
      "#17151f",
      "#f3eeff",
      "#d4142a",
      "#ff8a3d",
      "#ffcf3a",
      "#3aa67a",
      "#2f9fd8",
      "#5a3ac0",
      "#a14ee0",
      "#ff4fa0",
      "#8c5a3a",
      "#6a6478",
    ],
  };
  var PARTS = {
    hair: [
      ["locs", "locs"],
      ["fade", "fade"],
      ["fro", "fro"],
      ["long", "long"],
      ["buns", "buns"],
      ["spikes", "spikes"],
      ["", "none"],
    ],
    top: [
      ["hoodie", "hoodie"],
      ["zip", "zip up"],
      ["tee", "tee"],
    ],
    acc: [
      ["", "none"],
      ["cans", "headphones"],
      ["shades", "shades"],
      ["cap", "cap"],
      ["beanie", "beanie"],
      ["mask", "mask"],
      ["fangs", "fangs"],
      ["crown", "crown"],
    ],
  };
  var R = (S.S.room = S.S.room || {});
  if (!R.items) {
    R.items = [
      { id: "desk", x: 7, y: 0 },
      { id: "chair", x: 9, y: 1 },
      { id: "plant", x: 1, y: 0 },
    ];
    R.wall = "wall-brick";
    R.floor = "floor-wood";
  }
  if (!R.me) R.me = { skin: 2, hair: "locs", hc: 0, top: "hoodie", tc: 2, legs: 0, shoes: 1, acc: "cans", ac: 4 };
  if (R.mx == null) R.mx = 300;
  function def(id) {
    return K.ROOM.filter(function (i) {
      return i.id === id;
    })[0];
  }
  function pts(w) {
    return window.VAMPB ? VAMPB.pts(w) : 0;
  }
  function own(i) {
    return i.free || S.S.inv["room-" + i.id] || (i.need && pts(i.need[0]) >= i.need[1]);
  }
  function wide() {
    return R.big ? 1280 : 640;
  }
  function keep() {
    S.save();
    if (window.VAMPB) VAMPB.ev("room");
  }

  // ---------- you: grey parts tinted once, then stamped ----------
  var tinted = {};
  function part(n, color) {
    var i = need().me;
    if (!i.ok || ME[n] == null) return null;
    var k = n + color;
    if (tinted[k]) return tinted[k];
    var c = document.createElement("canvas"),
      g = c.getContext("2d"),
      q = ME[n],
      sx = (q % 8) * 76,
      sy = Math.floor(q / 8) * 144;
    c.width = 76;
    c.height = 144;
    g.drawImage(i, sx, sy, 76, 144, 0, 0, 76, 144);
    if (color) {
      g.globalCompositeOperation = "multiply";
      g.fillStyle = color;
      g.fillRect(0, 0, 76, 144);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(i, sx, sy, 76, 144, 0, 0, 76, 144);
      g.globalCompositeOperation = "source-over";
    }
    return (tinted[k] = c);
  }
  function me(g, x, y, s, m, shut, bob) {
    // x middle, y feet
    var P = LOOK.paint,
      L = [
        ["legs", P[m.legs]],
        ["shoes", P[m.shoes]],
        ["skin", LOOK.skin[m.skin]],
        m.top === "tee" ? ["arms", LOOK.skin[m.skin]] : null,
        ["top-" + m.top, P[m.tc]],
        [shut ? "eyes2" : "eyes", ""],
        (m.hair && !(m.acc === "cap" || m.acc === "beanie")) || m.hair === "long" || m.hair === "locs"
          ? ["hair-" + m.hair, P[m.hc]]
          : null,
        m.acc ? ["acc-" + m.acc, m.acc === "shades" || m.acc === "fangs" ? "" : P[m.ac]] : null,
      ];
    L.forEach(function (l, i) {
      if (!l) return;
      var c = part(l[0], l[1]);
      if (c) g.drawImage(c, Math.round(x - 38 * s), Math.round(y - 139 * s + (i > 1 ? bob || 0 : 0)), 76 * s, 144 * s);
    });
  }
  function head(size) {
    var c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = c.height = 64;
    c.className = "mehead";
    c.setAttribute("aria-hidden", "true");
    if (size) c.style.width = c.style.height = size + "px";
    function d() {
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, 64, 64);
      me(g, 32, 126, 1, R.me);
    }
    if (need().me.ok) d();
    else heads.push(d);
    return c;
  }

  // ---------- the room ----------
  function box(it) {
    var d = def(it.id),
      a = ART[it.id],
      w = a[2] * 2,
      h = a[3] * 2,
      cx = it.x * T + ((d.w || 1) * T) / 2;
    return d.kind === "hang"
      ? { x: cx - w / 2, y: HANGS[it.y] || HANGS[0], w: w, h: h, z: -1 }
      : {
          x: cx - w / 2,
          y: ROWS[it.y] - h + (d.kind === "flat" ? 10 : 0),
          w: w,
          h: h,
          z: d.kind === "flat" ? 0 : ROWS[it.y],
        };
  }
  function Room(cv) {
    var g = cv.getContext("2d"),
      r = {
        dirty: true,
        sel: -1,
        edit: false,
        ghost: null,
        mx: R.mx,
        my: R.my == null ? 2 : R.my,
        to: null,
        t: 0,
        blink: 3,
      },
      raf = 0,
      last = 0,
      who = [];
    cv.width = wide();
    cv.height = H;
    need();
    var on = K.present ? Object.keys(K.present()) : [];
    who = on
      .filter(function (w) {
        return pts(w) >= 50;
      })
      .slice(0, R.big ? 4 : 2)
      .map(function (w, i) {
        return { who: w, x: [500, 130, 780, 1080][i], t: i * 300, anim: ["actA", "idle"][i % 2] };
      });
    r.who = who;
    function draw(dt) {
      var im = need(),
        W = cv.width,
        i;
      if (!im.room.ok || !im.bg.ok) return;
      g.imageSmoothingEnabled = false;
      r.t += dt;
      var a = ART[R.wall],
        b = ART[R.floor];
      for (i = 0; i < W; i += 640) {
        g.drawImage(im.bg, a[0], a[1], a[2], a[3], i, 0, 640, 224);
        g.drawImage(im.bg, b[0], b[1], b[2], b[3], i, 224, 640, 136);
      }
      var L = R.items.map(function (it, n) {
        return { n: n, it: it, b: box(it) };
      });
      if (r.ghost) L.push({ n: -2, it: r.ghost, b: box(r.ghost) });
      L.forEach(function (q) {
        q.z = q.b.z;
      });
      L.push({ z: ROWS[r.my] + 1, me: true });
      who.forEach(function (w) {
        L.push({ z: ROWS[1] + 1, w: w });
      });
      L.sort(function (p, q) {
        return p.z - q.z;
      });
      if (r.edit) {
        g.fillStyle = "rgba(255,255,255,.07)";
        for (i = 0; i < W; i += T) {
          ROWS.forEach(function (y) {
            g.fillRect(i + 1, y - 4, T - 2, 4);
          });
        }
      }
      L.forEach(function (q) {
        if (q.me) {
          shadow(r.mx, ROWS[r.my], 26);
          var hop = r.to != null && !CALM ? -Math.abs(Math.sin(r.t * 11)) * 7 : 0;
          g.save();
          if (r.flip) {
            g.translate(r.mx * 2, 0);
            g.scale(-1, 1);
          }
          me(g, r.mx, ROWS[r.my] + hop, 1, R.me, r.blink < 0.14, CALM || hop ? 0 : Math.round(Math.sin(r.t * 2.4)));
          g.restore();
          return;
        }
        if (q.w) {
          var sh = VAMPY.sheet(),
            an = K.AN[q.w.anim],
            f = an[0] + (CALM ? 0 : Math.floor((r.t * 1000 + q.w.t) / an[2]) % an[1]);
          shadow(q.w.x, ROWS[1], 28);
          if (sh.ok)
            g.drawImage(sh.img, f * 120, VAMPY.rows[q.w.who] * 144, 120, 144, q.w.x - 58, ROWS[1] - 139, 120, 144);
          return;
        }
        var c = ART[q.it.id],
          b2 = q.b;
        if (q.n === -2) g.globalAlpha = 0.7;
        g.drawImage(im.room, c[0], c[1], c[2], c[3], b2.x, b2.y, b2.w, b2.h);
        g.globalAlpha = 1;
        if ((q.n === r.sel && r.edit) || q.n === -2) {
          g.strokeStyle = "#fff";
          g.lineWidth = 2;
          g.strokeRect(b2.x - 3, b2.y - 3, b2.w + 6, b2.h + 6);
        }
      });
      R.items.forEach(function (it) {
        if (it.id === "lamp" || it.id === "neon") {
          var b3 = box(it),
            x = b3.x + b3.w / 2,
            y = b3.y + (it.id === "lamp" ? 24 : b3.h / 2),
            k;
          g.globalCompositeOperation = "lighter";
          for (k = 4; k > 0; k--) {
            g.fillStyle = "rgba(255,40,80," + (0.035 + 0.01 * Math.sin(r.t * 1.6)) + ")";
            g.beginPath();
            g.ellipse(x, y, k * (it.id === "lamp" ? 28 : 38), k * 24, 0, 0, 7);
            g.fill();
          }
          g.globalCompositeOperation = "source-over";
        }
      });
    }
    function shadow(x, y, w) {
      g.fillStyle = "rgba(0,0,0,.32)";
      g.fillRect(x - w, y - 3, w * 2, 5);
      g.fillRect(x - w * 0.7, y + 2, w * 1.4, 3);
    }
    r.stop = function () {
      cancelAnimationFrame(raf);
      if (cur === r) cur = null;
    };
    r.redraw = function () {
      r.dirty = true;
      if (CALM) draw(0);
    };
    (function loop(n) {
      if (!cv.isConnected && r.t > 1) {
        r.stop();
        return;
      }
      raf = requestAnimationFrame(loop);
      var dt = Math.min(0.05, (n - last) / 1000 || 0);
      last = n;
      r.blink -= dt;
      if (r.blink < 0) r.blink = 3 + Math.random() * 3;
      if (r.to != null) {
        var d = r.to - r.mx,
          v = 150 * dt;
        r.flip = d < 0;
        if (Math.abs(d) <= v || CALM) {
          r.mx = r.to;
          r.to = null;
          R.mx = r.mx;
          R.my = r.my;
          S.save();
        } else r.mx += Math.sign(d) * v;
      }
      if (r.t < 1) r.t += 0.001;
      draw(dt);
    })(0);
    return r;
  }

  function view(N) {
    var h = N.h,
      cv = h("canvas", { class: "rm-cv", tabindex: "0", role: "img", "aria-label": "Your studio" }),
      wrap = h("div", { class: "rm" + (R.big ? " big" : "") }, h("div", { class: "rm-s" }, cv)),
      tray = h("div", { class: "rm-t" }),
      live = h("p", { class: "rm-l", role: "status" }),
      tab = "",
      r;
    if (!S.S.me)
      return [
        h("h1", { text: "your studio" }),
        h("p", { class: "lead", text: "You get one when you're on the list." }),
        (function () {
          var b = h("button", { class: "btn", type: "button", text: "SIGN IN AT THE FRONT DESK" });
          b.addEventListener("click", S.welcome);
          return b;
        })(),
      ];
    if (cur) cur.stop();
    r = cur = Room(cv);
    function say(t) {
      live.textContent = t;
    }
    function at(e) {
      var q = cv.getBoundingClientRect();
      return { x: ((e.clientX - q.left) / q.width) * cv.width, y: ((e.clientY - q.top) / q.height) * H };
    }
    function rowOf(d, y) {
      var L = d.kind === "hang" ? HANGS : ROWS,
        b = 0;
      L.forEach(function (v, i) {
        if (Math.abs(v + (d.kind === "hang" ? 26 : -20) - y) < Math.abs(L[b] + (d.kind === "hang" ? 26 : -20) - y))
          b = i;
      });
      return b;
    }
    function fit(it) {
      var d = def(it.id),
        L = d.kind === "hang" ? HANGS : ROWS;
      it.x = Math.max(0, Math.min(cv.width / T - (d.w || 1), it.x));
      it.y = Math.max(0, Math.min(L.length - 1, it.y));
      return it;
    }
    function hit(p) {
      var best = -1,
        z = -99;
      R.items.forEach(function (it, i) {
        var b = box(it);
        if (p.x > b.x - 4 && p.x < b.x + b.w + 4 && p.y > b.y - 4 && p.y < b.y + b.h + 4 && b.z >= z) {
          best = i;
          z = b.z;
        }
      });
      return best;
    }
    var drag = null;
    cv.addEventListener("pointerdown", function (e) {
      var p = at(e);
      if (r.ghost) {
        r.ghost.x = Math.floor(p.x / T - ((def(r.ghost.id).w || 1) - 1) / 2);
        r.ghost.y = rowOf(def(r.ghost.id), p.y);
        fit(r.ghost);
        r.redraw();
        return;
      }
      if (r.edit) {
        var i = hit(p);
        r.sel = i;
        if (i > -1) {
          drag = { i: i, dx: p.x / T - R.items[i].x, id: e.pointerId };
          try {
            cv.setPointerCapture(e.pointerId);
          } catch (x) {}
        }
        bar();
        r.redraw();
        return;
      }
      var w = r.who.filter(function (q) {
        return Math.abs(q.x - p.x) < 34 && p.y > ROWS[1] - 120 && p.y < ROWS[1] + 6;
      })[0];
      if (w && window.VAMPB) {
        VAMPB.open(w.who);
        return;
      }
      if (p.y > 214) {
        r.my = rowOf({ kind: "thing" }, p.y);
        r.to = Math.max(30, Math.min(cv.width - 30, p.x));
      }
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var p = at(e),
        it = R.items[drag.i];
      it.x = Math.round(p.x / T - drag.dx);
      it.y = rowOf(def(it.id), p.y);
      fit(it);
      r.redraw();
    });
    ["pointerup", "pointercancel"].forEach(function (n) {
      cv.addEventListener(n, function () {
        if (drag) {
          drag = null;
          keep();
        }
      });
    });
    cv.addEventListener("keydown", function (e) {
      var M = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key],
        it = r.ghost || (r.edit && R.items[r.sel]);
      if (!M) return;
      e.preventDefault();
      if (it) nudge(it, M);
      else {
        r.my = Math.max(0, Math.min(2, r.my + M[1]));
        if (M[0]) r.to = Math.max(30, Math.min(cv.width - 30, r.mx + M[0] * 64));
      }
    });
    function nudge(it, M) {
      it.x += M[0];
      it.y += M[1];
      fit(it);
      if (it !== r.ghost) keep();
      r.redraw();
      say(def(it.id).name + ", spot " + (it.x + 1) + ", row " + (it.y + 1));
    }
    function b(text, fn, cls, label) {
      var x = h("button", { type: "button", class: cls || "btn ghost", text: text });
      if (label) x.setAttribute("aria-label", label);
      x.addEventListener("click", fn);
      return x;
    }
    var tools = h("div", { class: "rm-b" });
    function bar() {
      tools.textContent = "";
      var it = r.ghost || (r.edit && R.items[r.sel]);
      if (it) {
        [
          ["←", -1, 0, "left"],
          ["→", 1, 0, "right"],
          ["↑", 0, -1, "back"],
          ["↓", 0, 1, "forward"],
        ].forEach(function (a) {
          tools.appendChild(
            b(
              a[0],
              function () {
                nudge(it, [a[1], a[2]]);
              },
              "btn ghost sq2",
              "Move " + a[3],
            ),
          );
        });
        if (r.ghost) {
          tools.appendChild(
            b(
              "PUT IT HERE",
              function () {
                R.items.push(r.ghost);
                r.sel = R.items.length - 1;
                r.ghost = null;
                r.edit = true;
                keep();
                bar();
                list();
                say("Looks good there.");
              },
              "btn",
            ),
          );
          tools.appendChild(
            b("NEVER MIND", function () {
              r.ghost = null;
              bar();
              r.redraw();
            }),
          );
        } else
          tools.append(
            b("PUT IT AWAY", function () {
              R.items.splice(r.sel, 1);
              r.sel = -1;
              keep();
              bar();
              list();
              r.redraw();
            }),
            b(
              "DONE",
              function () {
                r.edit = false;
                r.sel = -1;
                bar();
                r.redraw();
                say("");
              },
              "btn",
            ),
          );
      } else {
        tools.appendChild(
          b(
            r.edit ? "DONE" : "MOVE STUFF",
            function () {
              r.edit = !r.edit;
              r.sel = -1;
              bar();
              r.redraw();
              say(r.edit ? "Tap something to pick it up, or drag it." : "");
            },
            r.edit ? "btn" : "btn ghost",
          ),
        );
        [
          ["stuff", "FURNITURE"],
          ["walls", "WALLS AND FLOORS"],
          ["you", "YOU"],
        ].forEach(function (t) {
          var x = b(
            t[1],
            function () {
              tab = tab === t[0] ? "" : t[0];
              bar();
              list();
            },
            "btn ghost",
          );
          x.setAttribute("aria-expanded", String(tab === t[0]));
          tools.appendChild(x);
        });
      }
    }
    function pic(i) {
      var c = h("canvas", { "aria-hidden": "true" }),
        g = c.getContext("2d"),
        a = ART[i.id];
      c.width = c.height = 72;
      function d() {
        g.imageSmoothingEnabled = false;
        if (i.kind === "wall" || i.kind === "floor")
          g.drawImage(
            need().bg,
            a[0] + (i.id === "wall-night" ? 200 : 20),
            a[1] + (i.kind === "wall" ? 14 : 2),
            64,
            64,
            0,
            0,
            72,
            72,
          );
        else {
          var s = Math.min(68 / a[2], 68 / a[3], 2);
          g.drawImage(
            need().room,
            a[0],
            a[1],
            a[2],
            a[3],
            Math.round(36 - (a[2] * s) / 2),
            Math.round(70 - a[3] * s),
            Math.round(a[2] * s),
            Math.round(a[3] * s),
          );
        }
      }
      if (need().room.ok && need().bg.ok) d();
      else heads.push(d);
      return c;
    }
    function card(i) {
      var o = own(i),
        using =
          i.kind === "wall"
            ? R.wall === i.id
            : i.kind === "floor"
              ? R.floor === i.id
              : R.items.some(function (q) {
                  return q.id === i.id;
                }),
        li = h("li", { class: (o ? "own" : "") + (using ? " use" : "") }),
        n = i.need;
      li.appendChild(pic(i));
      li.appendChild(h("b", { text: i.name }));
      if (!o && n) {
        li.appendChild(
          h("small", {
            text:
              K.CAST[n[0]].name +
              " gives you this when you two get to " +
              K.TIERS.filter(function (x) {
                return x[0] <= n[1];
              }).pop()[1] +
              ".",
          }),
        );
        return li;
      }
      if (!o) {
        var x = b(
          String(i.gems),
          function () {
            if (S.S.gems < i.gems) {
              say("You're " + (i.gems - S.S.gems) + " gems short for that one.");
              S.toast("sweat", "Not enough gems", "You have " + S.S.gems);
              return;
            }
            S.gems(-i.gems);
            S.S.inv["room-" + i.id] = Date.now();
            S.save();
            use(i);
            list();
          },
          "btn it-b",
          "Buy " + i.name + " for " + i.gems + " gems",
        );
        x.textContent = "";
        x.appendChild(S.img("gem", 20));
        x.appendChild(h("span", { text: String(i.gems) }));
        li.appendChild(x);
        return li;
      }
      li.appendChild(
        using
          ? h("small", { text: "in the room" })
          : b(
              i.kind === "wall" || i.kind === "floor" ? "USE IT" : "PLACE IT",
              function () {
                use(i);
              },
              "btn ghost",
              (i.kind === "wall" || i.kind === "floor" ? "Use " : "Place ") + i.name,
            ),
      );
      return li;
    }
    function use(i) {
      if (i.kind === "wall") R.wall = i.id;
      else if (i.kind === "floor") R.floor = i.id;
      else {
        r.ghost = fit({ id: i.id, x: Math.floor(r.mx / T), y: i.kind === "hang" ? 0 : 1 });
        bar();
        r.redraw();
        say("Tap where it goes, or use the arrows. Then put it down.");
        wrap.scrollIntoView({ block: "nearest", behavior: CALM ? "auto" : "smooth" });
        return;
      }
      keep();
      list();
      r.redraw();
    }
    function sw(label, l, now, fn) {
      return h(
        "div",
        { class: "sws", role: "group", "aria-label": label },
        h("span", { class: "dim", text: label }),
        l.map(function (c, i) {
          var x = h("button", {
            type: "button",
            "aria-label": label + " " + (i + 1),
            "aria-pressed": String(i === now),
          });
          x.style.background = c;
          x.addEventListener("click", function () {
            fn(i);
            S.save();
            list();
            r.redraw();
          });
          return x;
        }),
      );
    }
    function list() {
      tray.textContent = "";
      if (!tab) return;
      if (tab === "you") {
        var m = R.me;
        [
          ["hair", "Hair"],
          ["top", "Top"],
          ["acc", "Extra"],
        ].forEach(function (p) {
          tray.appendChild(
            h(
              "div",
              { class: "fld" },
              h("label", { text: p[1] }),
              N.seg(
                p[1],
                PARTS[p[0]].filter(function (o) {
                  return o[0] !== "crown" || S.S.badges.champion;
                }),
                m[p[0]],
                function (v) {
                  m[p[0]] = v;
                  R.face = 1;
                  S.save();
                  r.redraw();
                },
              ),
            ),
          );
        });
        [
          ["Skin", LOOK.skin, "skin"],
          ["Hair color", LOOK.paint, "hc"],
          ["Top color", LOOK.paint, "tc"],
          ["Pants", LOOK.paint, "legs"],
          ["Shoes", LOOK.paint, "shoes"],
          ["Extra color", LOOK.paint, "ac"],
        ].forEach(function (q) {
          tray.appendChild(
            sw(q[0], q[1], m[q[2]], function (i) {
              m[q[2]] = i;
              R.face = 1;
            }),
          );
        });
        tray.appendChild(h("p", { class: "dim", text: "This is you on your page and in your messages too." }));
        return;
      }
      var l = K.ROOM.filter(function (i) {
        return tab === "walls" ? i.kind === "wall" || i.kind === "floor" : /thing|flat|hang/.test(i.kind);
      }).sort(function (a, b2) {
        return !!own(b2) - !!own(a);
      });
      tray.appendChild(h("ul", { class: "rm-i" }, l.map(card)));
    }
    bar();
    var vis = r.who.map(function (w) {
        return K.CAST[w.who].name;
      }),
      m0 = K.MAIN
        ? K.MAIN.filter(function (q) {
            return S.S.side.done[q.id];
          }).length
        : 0;
    return [
      h("h1", { text: "your studio" }),
      h("p", {
        class: "lead",
        text: vis.length
          ? vis.join(" and ") + (vis.length > 1 ? " are" : " is") + " hanging out. Tap them to see where you stand."
          : "Tap the floor to walk around. Make a Friend on the staff and they'll start showing up.",
      }),
      wrap,
      live,
      tools,
      tray,
      R.big
        ? null
        : h(
            "p",
            { class: "dim" },
            "Studio B is locked. It's twice this size. ",
            h("a", { href: N.lk("missions"), text: "Find the key" }),
            " (" + m0 + " of 8).",
          ),
    ];
  }
  window.VAMPROOM = {
    view: view,
    head: head,
    look: function () {
      return [LOOK.skin[R.me.skin], LOOK.paint[R.me.tc]];
    },
    R: R,
    test: function () {
      return cur;
    },
  };
})();
