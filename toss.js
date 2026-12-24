// =====================================================================
//  PICK THEM UP AND THROW THEM
//  The crew: drag anybody by the head. They hang, they kick, they complain. Let go while you're moving and they fly.
//  The shift lead asleep at the top: he can't fly when he just woke up. Throw him once and he flies home mad. The second time, he comes back.
//  What they say is in toss-lines.js
// =====================================================================
(function () {
  "use strict";
  var K = window.VAMPCREW,
    X = K && K.hand;
  if (!X || !K.TOSS) return;
  var CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    WHEN = [0.25, 3, 6], // seconds in your hand before each line
    HOLD = null,
    times = {};
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x) e.textContent = x;
    return e;
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function line(w) {
    var n = (times[w] = (times[w] || 0) + 1);
    return K.TOSS[w].back[(n - 1) % 3];
  }
  function dislike(w) {
    var b = window.VAMPB,
      was = b ? b.pts(w) : 0;
    if (b) b.add(w, -3, null, "not thrilled"); // that lights the menu up red by itself, unless they were already at the bottom
    if (!b || b.pts(w) === was) window.dispatchEvent(new CustomEvent("vamp:feel", { detail: "bad" }));
  }
  function shake(n) {
    var m = document.getElementById("main");
    if (CALM || !m || !m.animate) return;
    m.animate(
      [1, -0.8, 0.6, -0.4, 0.2, 0].map(function (k) {
        return { translate: n * k + "px " + n * k * -0.7 + "px" };
      }),
      { duration: 320 },
    );
  }

  // ---------- your finger ----------
  var F = { x: 0, y: 0, l: [] };
  function track(e) {
    F.x = e.clientX;
    F.y = e.clientY;
    F.l.push([e.clientX, e.clientY, performance.now()]);
    while (F.l.length > 2 && F.l[F.l.length - 1][2] - F.l[0][2] > 90) F.l.shift();
  }
  function speed() {
    var a = F.l[0],
      b = F.l[F.l.length - 1];
    if (!a || performance.now() - b[2] > 90) return [0, 0]; // held still before letting go
    var dt = Math.max(12, b[2] - a[2]) / 1000;
    return [clamp((b[0] - a[0]) / dt, -3200, 3200), clamp((b[1] - a[1]) / dt, -2600, 2600)];
  }
  document.addEventListener("pointerdown", function (e) {
    if (HOLD || e.button || !e.isPrimary || !e.target.closest) return;
    if (document.documentElement.classList.contains("helping")) return;
    var hit = e.target.closest(".cw-hit"),
      nest = e.target.closest(".vampy"),
      a = hit && X.of(hit);
    if (!a && !nest) return;
    HOLD = { id: e.pointerId, a: a, el: hit || nest, x: e.clientX, y: e.clientY, on: false };
    F.l = [];
    track(e);
  });
  document.addEventListener("pointermove", function (e) {
    if (!HOLD || e.pointerId !== HOLD.id) return;
    track(e);
    if (HOLD.on || Math.hypot(e.clientX - HOLD.x, e.clientY - HOLD.y) < 9) return;
    var ok = HOLD.a ? grab(HOLD.a) : grabLead();
    if (!ok) {
      HOLD = null;
      return;
    }
    HOLD.on = true;
    try {
      HOLD.el.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  function up(e) {
    if (!HOLD || (e.pointerId !== undefined && e.pointerId !== HOLD.id)) return;
    var h = HOLD;
    HOLD = null;
    if (!h.on) return;
    h.a ? toss(h.a) : tossLead();
  }
  document.addEventListener("pointerup", up);
  document.addEventListener("pointercancel", up);
  document.addEventListener("visibilitychange", up);

  // ---------- the crew ----------
  function grab(a) {
    if (a.dead || a.peek || a.quiet || X.busy(a)) return false;
    X.hush(a);
    a.from = clamp(a.x, X.left() + 40, innerWidth - 40);
    a.leaving = false;
    a.quiet = a.held = a.air = true;
    a.on = "floor";
    a.k = null;
    a.clip = "";
    a.rot = 0;
    a.till = Date.now() + 9e5;
    X.play(a, "walk"); // legs going, nothing under them
    var t0 = performance.now(),
      w = 0,
      lv = 0,
      px = F.x,
      n = 0;
    a.steps = [
      {
        tick: function (q, dt) {
          var s = X.snap(q.s),
            L = 44 * s,
            v = dt ? (F.x - px) / dt : 0,
            held = (performance.now() - t0) / 1000;
          px = F.x;
          if (!CALM) {
            // they hang from your finger like a coat
            w += clamp((v - lv) / L, -14, 14) * 0.55 - (Math.sin(q.rot) * 46 + w * 3) * dt;
            w += Math.sin(held * 11) * 5 * dt;
            q.rot = clamp(q.rot + w * dt, -2.4, 2.4);
          }
          lv = v;
          q.x = F.x - Math.sin(q.rot) * L;
          q.y = F.y + Math.cos(q.rot) * L + 62 * s;
          q.dir = F.x > innerWidth / 2 ? -1 : 1;
          if (n < 3 && held > WHEN[n]) {
            X.yell(q, K.TOSS[q.who].up[n]);
            X.feel(q, ["ex", "sweat", "vein"][n], 2200);
            n++;
          }
          return false;
        },
      },
    ];
    X.wake();
    return true;
  }
  function toss(a) {
    var v = speed(),
      s = X.snap(a.s),
      floor = X.floor(a),
      rough = Math.hypot(v[0], v[1]) > 300 || a.y < floor - 150,
      vx = v[0],
      vy = v[1],
      w = clamp(vx / 130, -16, 16),
      hits = 0,
      far = Math.abs(vx) > 1400; // that hard, and the wall doesn't stop them
    X.hush(a);
    if (CALM) {
      a.x = a.from;
      return stand(a, rough);
    }
    X.play(a, rough ? "jump" : "idle");
    a.steps = [
      {
        tick: function (q, dt) {
          vy += 2500 * dt;
          q.x += vx * dt;
          q.y += vy * dt;
          q.rot += w * dt;
          var lo = X.left() + 26 * s,
            hi = innerWidth - 26 * s;
          if (!far && ((q.x < lo && vx < 0) || (q.x > hi && vx > 0))) {
            q.x = clamp(q.x, lo, hi);
            vx *= -0.62;
            w *= -0.8;
            X.puff(q.x, q.y - 60 * s, q.s, 8);
          }
          if (far && (q.x < -110 * s || q.x > innerWidth + 110 * s)) return true;
          if (q.y > floor && vy > 0) {
            q.y = floor;
            if (!hits && rough) shake(Math.min(9, vy / 190));
            X.puff(q.x, Math.min(innerHeight, floor) - 4, q.s, rough ? 12 : 5);
            hits++;
            if (vy < 330 || hits > 3) return true;
            vy *= -0.42;
            vx *= 0.62;
            w *= 0.6;
          }
          return false;
        },
        end: function (q) {
          far && (q.x < 0 || q.x > innerWidth) ? walkBack(q) : lie(q, rough);
        },
      },
    ];
  }
  function lie(a, rough) {
    if (!rough) return stand(a, false);
    var r0 = a.rot,
      flat = (Math.round((r0 - Math.PI / 2) / Math.PI) + 0.5) * Math.PI, // the nearest way to be on the floor
      r1 = Math.round(flat / (Math.PI * 2)) * Math.PI * 2,
      y0 = a.y,
      s = X.snap(a.s),
      down = y0 + 30 * s;
    X.play(a, "blink");
    X.feel(a, "dots", 900);
    a.steps = [
      {
        tick: function (q, dt, t) {
          var k = Math.min(1, t / 130);
          q.rot = r0 + (flat - r0) * k;
          q.y = y0 + (down - y0) * k;
          return t > 850;
        },
      },
      {
        tick: function (q, dt, t) {
          var k = Math.min(1, t / 220);
          q.rot = flat + (r1 - flat) * k;
          q.y = down + (y0 - down) * k - Math.sin(k * Math.PI) * 36 * s;
          return k === 1;
        },
        end: function (q) {
          stand(q, true);
        },
      },
    ];
  }
  function walkBack(a) {
    // thrown clean off the screen. A second of nothing, then here they come
    var right = a.x > innerWidth / 2;
    a.x = right ? innerWidth + 70 * a.s : -70 * a.s;
    a.steps = [
      {
        ms: 1300,
        end: function (q) {
          stand(q, true);
        },
      },
    ];
  }
  function stand(a, mad) {
    a.held = a.air = false;
    a.rot = 0;
    X.settle(a);
    a.steps = [];
    if (!mad) {
      a.quiet = false;
      a.till = Date.now() + 12000;
      X.play(a, "idle");
      return;
    }
    var to = Math.abs(a.x - a.from) < 24 ? (a.x > innerWidth / 2 ? a.x - 40 : a.x + 40) : a.from;
    a.steps = [
      X.walk(to),
      {
        ms: 3800,
        go: function (q) {
          q.dir = q.x > innerWidth / 2 ? -1 : 1;
          X.play(q, "talk");
          X.yell(q, line(q.who));
          X.feel(q, "vein", 3000);
          dislike(q.who);
        },
        end: function (q) {
          X.hush(q);
          X.play(q, "idle");
          q.quiet = false;
          q.till = Date.now() + 9000;
        },
      },
    ];
    X.wake();
  }

  // ---------- the shift lead ----------
  var V = window.VAMPY && VAMPY.hand,
    bat = null,
    raf = 0,
    throws = 0;
  function B(k, v) {
    // where he is and which way he's facing, onto the screen
    var b = bat;
    b.el.style.transform =
      "translate(" +
      (b.x - b.w / 2).toFixed(1) +
      "px," +
      (b.y - b.h / 2).toFixed(1) +
      "px) rotate(" +
      b.rot.toFixed(3) +
      "rad) scale(" +
      (b.flip ? -b.z : b.z).toFixed(3) +
      "," +
      b.z.toFixed(3) +
      ")";
    if (b.say) {
      var w = b.say.offsetWidth,
        h = b.say.offsetHeight,
        top = b.y + b.h * 0.36,
        x = clamp(b.x - w / 2, 8, innerWidth - w - 8);
      b.say.style.left = x + "px";
      b.say.style.top = clamp(top, 8, innerHeight - h - 8) + "px";
      b.say.style.setProperty("--tail", clamp(b.x - x, 16, w - 16) + "px");
    }
  }
  function says(t) {
    if (bat.say) bat.say.remove();
    bat.say = t ? V.bubble(bat.who, t) : null;
    if (!t) return;
    document.body.appendChild(bat.say);
    X.live(bat.name + ": " + t);
  }
  function loop(f) {
    // one mover at a time. f(dt, t) says true when it's done with
    cancelAnimationFrame(raf);
    var t0 = performance.now(),
      last = t0;
    raf = requestAnimationFrame(function tick(now) {
      var dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      raf = 0;
      var done = f(dt, (now - t0) / 1000);
      if (!bat) return;
      B();
      if (!done && !raf) raf = requestAnimationFrame(tick);
    });
  }
  function grabLead() {
    if (!V || bat || !V.idle()) return false;
    var r = V.nest.getBoundingClientRect(),
      z = innerWidth < 700 ? 1.3 : 2,
      sp = V.make("toss-pic");
    bat = {
      who: VAMPY.lead(),
      name: VAMPY.leadName(),
      el: el("div", "tossv"),
      sp: sp,
      w: 176 * z,
      h: 96 * z,
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      rot: Math.PI,
      z: 1,
      flip: false,
      say: null,
    };
    bat.el.style.width = bat.w + "px";
    bat.el.style.height = bat.h + "px";
    bat.el.appendChild(sp.el);
    document.body.appendChild(bat.el);
    V.hold(true);
    sp.play("go");
    var ox = bat.x - F.x,
      oy = bat.y - F.y,
      vx = 0,
      vy = 0,
      w = 0,
      kick = 0,
      n = 0;
    loop(function (dt, t) {
      // he keeps falling out of your hand and flapping back up to it
      kick -= dt;
      if (kick < 0 && !CALM) {
        kick = 0.28 + Math.random() * 0.4;
        vx += (Math.random() - 0.5) * 760;
        vy += 180 + Math.random() * 420;
        w += (Math.random() - 0.5) * 26;
        bat.flip = !bat.flip;
      }
      vx += (-ox * 90 - vx * 5) * dt;
      vy += (-oy * 90 - vy * 5) * dt;
      ox += vx * dt;
      oy += vy * dt;
      w += (-Math.sin(bat.rot) * 34 - w * 2.6) * dt;
      if (CALM) ox = oy = bat.rot = 0;
      else bat.rot += w * dt;
      bat.x = F.x + ox;
      bat.y = F.y + oy;
      if (n < 3 && t > WHEN[n]) says(K.TOSS[bat.who].up[n++]);
      return false;
    });
    return true;
  }
  function tossLead() {
    var v = speed(),
      vx = v[0],
      vy = v[1],
      w = clamp(vx / 70, -26, 26) || 8,
      aim = [clamp(F.x, 60, innerWidth - 60), clamp(F.y, 120, innerHeight - 90)];
    throws++;
    says("");
    if (CALM) return goHome(true);
    loop(function (dt, t) {
      vy += 1700 * dt;
      bat.x += vx * dt;
      bat.y += vy * dt;
      bat.rot += w * dt;
      if ((bat.x < 30 && vx < 0) || (bat.x > innerWidth - 30 && vx > 0)) {
        vx *= -0.7;
        w *= -1;
        bat.x = clamp(bat.x, 30, innerWidth - 30);
      }
      if (bat.y > innerHeight - 30 && vy > 0) {
        bat.y = innerHeight - 30;
        vy *= -0.5;
        shake(5);
      }
      if (t < 0.95) return false;
      throws % 2 ? angry() : eagle(aim);
      return true;
    });
  }
  function angry() {
    // the first time: catches himself, turns red, says it to your face, flies home
    var r = bat.rot % (Math.PI * 2),
      x0 = bat.x,
      y0 = bat.y,
      mx = clamp(x0, bat.w * 0.4, innerWidth - bat.w * 0.4),
      my = clamp(y0, 150, innerHeight * 0.55);
    bat.el.classList.add("mad");
    bat.sp.play("hover");
    dislike(bat.who);
    var said = false;
    loop(function (dt, t) {
      var k = Math.min(1, t / 0.45),
        e = 1 - Math.pow(1 - k, 3);
      bat.rot = r * (1 - e);
      bat.x = x0 + (mx - x0) * e + (t < 2.6 ? Math.sin(t * 42) * 2.2 : 0);
      bat.y = y0 + (my - y0) * e + Math.sin(t * 5) * 5;
      if (k === 1 && !said) {
        said = true;
        says(line(bat.who));
      }
      if (t < 4) return false;
      goHome();
      return true;
    });
  }
  function eagle(aim) {
    // the second time. Up out of sight, a very quiet second, and then
    var fx = el("div", "eagle"),
      mark = el("i", "eagle-x"),
      hud = el("div", "eagle-h"),
      patience = el("i");
    hud.appendChild(el("b", "", bat.name));
    hud.appendChild(el("span", "", "patience"));
    hud.appendChild(patience);
    fx.appendChild(hud);
    fx.appendChild(mark);
    mark.style.left = aim[0] + "px";
    mark.style.top = aim[1] + "px";
    fx.setAttribute("aria-hidden", "true");
    document.body.insertBefore(fx, bat.el);
    var side = aim[0] > innerWidth / 2 ? -1 : 1, // he turns around and comes from the far side
      x0 = bat.x,
      y0 = bat.y,
      r = bat.rot % (Math.PI * 2),
      hit = false,
      said = false;
    bat.sp.play("go");
    bat.el.classList.add("mad");
    loop(function (dt, t) {
      var k, e;
      if (t < 0.7) {
        k = t / 0.7;
        e = k * k;
        bat.rot = r * (1 - Math.min(1, k * 2)) - side * 0.5 * k;
        bat.x = x0 + (innerWidth / 2 - side * innerWidth * 0.3 - x0) * k;
        bat.y = y0 + (-160 - y0) * e;
        bat.flip = side < 0;
        return false;
      }
      if (t < 1.7) {
        if (!said) {
          said = true;
          says(K.TOSS[bat.who].eagle);
          bat.say.classList.add("scream");
        }
        bat.x = innerWidth / 2;
        bat.y = -innerHeight; // the words stay up at the top
        return false;
      }
      if (t < 2.1) {
        if (bat.say) says("");
        k = (t - 1.7) / 0.4;
        e = k * k * k;
        var sx = side > 0 ? -120 : innerWidth + 120;
        bat.flip = side > 0;
        bat.x = sx + (aim[0] - sx) * e;
        bat.y = -160 + (aim[1] + 160) * e;
        bat.z = 0.8 + 1.5 * e;
        bat.rot = side * 0.75;
        return false;
      }
      if (!hit) {
        hit = true;
        fx.classList.add("hit");
        for (var i = 0; i < 3; i++) {
          var c = el("i", "claw");
          c.style.left = aim[0] + (i - 1) * 46 + "px";
          c.style.top = aim[1] + "px";
          c.style.animationDelay = i * 0.04 + "s";
          fx.appendChild(c);
        }
        shake(16);
        if (navigator.vibrate)
          try {
            navigator.vibrate([40, 30, 60]);
          } catch (x) {}
        dislike(bat.who);
      }
      k = Math.min(1, (t - 2.1) / 0.6);
      bat.rot = side * 0.75 * (1 - k * 2);
      bat.x = aim[0] + side * k * innerWidth * 0.22;
      bat.y = aim[1] - k * aim[1] * 0.55;
      bat.z = 2.3 - 1.3 * k;
      if (k < 1) return false;
      if (t < 3.1) return false;
      fx.remove();
      bat.rot = 0;
      bat.z = 1;
      bat.sp.play("hover");
      says(line(bat.who));
      var t1 = 0,
        y1 = bat.y;
      loop(function (d) {
        t1 += d;
        bat.y = y1 + Math.sin(t1 * 5) * 5;
        if (t1 < 3.2) return false;
        goHome();
        return true;
      });
      return true;
    });
  }
  function goHome(quick) {
    if (quick) dislike(bat.who);
    says("");
    bat.el.classList.remove("mad");
    bat.sp.play("go");
    var x0 = bat.x,
      y0 = bat.y;
    function finish() {
      cancelAnimationFrame(raf);
      bat.sp.stop();
      bat.el.remove();
      bat = null;
      V.hold(false);
    }
    if (CALM) return finish();
    loop(function (dt, t) {
      var r = V.nest.getBoundingClientRect(),
        k = Math.min(1, t / 0.9),
        e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
        tx = r.width ? r.left + r.width / 2 : innerWidth - 40,
        ty = r.width ? Math.max(-120, r.top + r.height / 2) : -120;
      bat.flip = tx < x0;
      bat.rot = 0;
      bat.x = x0 + (tx - x0) * e;
      bat.y = y0 + (ty - y0) * e - Math.sin(k * Math.PI) * 60;
      if (k < 1) return false;
      finish();
      return true;
    });
  }
  window.VAMPTOSS = {
    busy: function () {
      return !!bat || !!(HOLD && HOLD.on);
    },
  };
})();
