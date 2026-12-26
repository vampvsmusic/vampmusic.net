// THE SESSION: you in Don's chair at Red Dot, somebody behind the glass, one button. Words are in session-lines.js, art comes from tools/session.py
// VAMPSESSION.open({ done: fn }) plays it. done only runs if you pressed record and heard him out.
(function () {
  "use strict";
  var W = 640,
    H = 440,
    MID = 320, // he sits here
    KEY = {
      n1: [311, 239],
      n2: [341, 239],
      n3: [371, 239],
      n4: [311, 209],
      n5: [341, 209],
      n6: [371, 209],
      n7: [311, 179],
      n8: [341, 179],
      n9: [371, 179],
    },
    KS = 27,
    IMG = {},
    now_ = null;
  function el(t, c, txt) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function load(go, fail) {
    var L = ["back", "client", "glare", "front", "keys"],
      n = L.length;
    L.forEach(function (k) {
      if (IMG[k]) return --n || go();
      var i = new Image();
      i.onload = function () {
        IMG[k] = i;
        if (!--n) go();
      };
      i.onerror = function () {
        if (fail) fail();
        fail = null;
      };
      i.src = "art/ses-" + k + ".png";
    });
  }
  // ------------------------------------------------------------ sound, made on the spot
  var ac = null;
  function sound(kind) {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try {
      ac = ac || new A();
      if (ac.resume) ac.resume();
    } catch (e) {
      return;
    }
    var t = ac.currentTime + 0.02;
    function tone(a, b, at, len, type, v) {
      var o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(a, t + at);
      o.frequency.exponentialRampToValueAtTime(b, t + at + len);
      g.gain.setValueAtTime(v, t + at);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t + at);
      o.stop(t + at + len);
    }
    function wind(at, len, a, b, v) {
      var n = Math.floor(ac.sampleRate * len),
        buf = ac.createBuffer(1, n, ac.sampleRate),
        d = buf.getChannelData(0),
        s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain();
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      s.buffer = buf;
      f.type = "bandpass";
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(a, t + at);
      f.frequency.exponentialRampToValueAtTime(b, t + at + len);
      g.gain.setValueAtTime(0.001, t + at);
      g.gain.exponentialRampToValueAtTime(v, t + at + len * 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      s.connect(f);
      f.connect(g);
      g.connect(ac.destination);
      s.start(t + at);
    }
    if (kind === "look") wind(0, 0.5, 900, 260, 0.12);
    else if (kind === "wrong") tone(190, 150, 0, 0.12, "square", 0.04);
    else if (kind === "say") tone(150, 118, 0, 0.09, "triangle", 0.09);
    else {
      tone(1500, 700, 0, 0.04, "square", 0.08); // the key
      tone(130, 34, 0.05, 0.95, "sine", 0.7); // boom
      wind(0.1, 0.6, 240, 3400, 0.4); // swoop
      tone(62, 40, 0.68, 0.5, "sine", 0.45); // the light going off
      tone(880, 878, 0.86, 0.14, "sine", 0.08); // rolling
    }
  }
  // ------------------------------------------------------------
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  // once you've met him the lamp is off. You already know who it is
  function knows(yes) {
    try {
      if (yes) localStorage.setItem("vamp-client", "1");
      return !!localStorage.getItem("vamp-client");
    } catch (e) {
      return false;
    }
  }
  function open(o) {
    var K = window.VAMPCREW,
      T = K && K.SESSION;
    if (!T || now_) return false;
    o = o || {};
    var CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      back = document.activeElement,
      d = el("dialog", "ses"),
      cv = el("canvas", "ses-c"),
      top = el("div", "ses-t"),
      box = el("div", "ses-b"),
      out = el("button", "ses-x"),
      g = cv.getContext("2d"),
      buf = document.createElement("canvas"),
      bg = buf.getContext("2d"),
      keys = [],
      s = 2, // how big one drawn pixel is
      vw = W,
      vh = H,
      raf = 0,
      last = 0,
      timers = [],
      wrong = 0,
      nos = 0,
      won = false,
      // the camera and everything that changes
      V = {
        look: 0,
        zoom: 1,
        glare: knows() ? 0 : 1,
        rec: 0,
        boom: 0,
        down: 0,
        face: 0,
        talk: false,
        lit: false,
        t0: 0,
        step: "in",
      };
    now_ = d;
    d.setAttribute("aria-label", T.where[0]);
    cv.setAttribute("aria-hidden", "true");
    out.type = "button";
    out.setAttribute("aria-label", "Leave the session");
    out.textContent = "LEAVE";
    top.appendChild(el("b", "", T.where[0]));
    top.appendChild(el("span", "", T.where[1]));
    box.setAttribute("aria-live", "polite");
    [cv, top, out, box].forEach(function (e) {
      d.appendChild(e);
    });
    document.body.appendChild(d);
    function later(f, ms) {
      timers.push(setTimeout(f, ms));
    }
    function size() {
      var w = innerWidth,
        h = innerHeight;
      s = Math.max(w / W, h / H);
      vw = Math.min(W, Math.ceil(w / s));
      vh = Math.min(H, Math.ceil(h / s));
      cv.width = buf.width = vw;
      cv.height = buf.height = vh;
      cv.style.width = vw * s + "px";
      cv.style.height = vh * s + "px";
      g.imageSmoothingEnabled = bg.imageSmoothingEnabled = false;
      place();
      draw(performance.now());
    }
    // where the camera is: the desk is stacked on top of the keyboard, and looking down slides from one to the other
    function camX() {
      return Math.round(Math.max(0, Math.min(W - vw, MID - vw / 2)) + (vw < 260 ? V.look * 12 : 0));
    }
    function camY() {
      var a = Math.min(18, H - vh),
        b = H + Math.max(0, Math.min(H - vh, 216 - vh / 2));
      return Math.round(a + (b - a) * V.look);
    }
    function place() {
      // his words sit just under the glass, the keyboard's just over the keys, always on the screen
      var cx = camX(),
        cy = camY(),
        looking = V.step === "keys";
      box.style.top = "";
      if (looking) box.style.top = Math.max(76, (H + 60 - cy) * s - box.offsetHeight - 4) + "px";
      else {
        var y = (V.zoom > 1.1 ? 262 : 214) - Math.min(18, H - vh);
        box.style.top = Math.min(y * s, innerHeight - box.offsetHeight - 14) + "px";
      }
      keys.forEach(function (b) {
        var k = KEY[b.dataset.k];
        b.style.left = (k[0] - 2 - cx) * s + "px";
        b.style.top = (H + k[1] - 1 - cy) * s + "px";
        b.style.width = b.style.height = 30 * s + "px";
      });
    }
    // ------------------------------------------------------------ drawing
    function room(c, t) {
      // the desk view, drawn with its top left at 0,0
      var on = V.rec > 0,
        tick = CALM ? 0 : t;
      c.drawImage(IMG.back, 0, 0);
      var bob = CALM ? 0 : Math.round(Math.sin(tick / 900) * 0.6),
        fr = V.face === 2 ? 2 : V.talk && !CALM && Math.floor(tick / 130) % 3 ? 1 : V.talk && CALM ? 1 : 0,
        dark = V.glare > 0.45 ? 1 : 0;
      c.drawImage(IMG.client, fr * 104, dark * 136, 104, 136, 268, 70 + bob, 104, 136);
      if (V.glare > 0) {
        // it breathes a little. When it drops it shrinks into itself, it never flashes
        var k = V.glare,
          a = CALM ? k : Math.min(1, k * (0.95 + 0.05 * Math.sin(tick / 700))),
          w = 640 * (0.25 + 0.75 * k),
          h_ = 440 * (0.12 + 0.88 * k);
        c.globalAlpha = a;
        c.drawImage(IMG.glare, 320 - w / 2, 98 - (98 / 440) * h_, w, h_);
        c.globalAlpha = 1;
      }
      c.drawImage(IMG.front, 0, 0);
      // needles
      var lv = on ? 1 : V.talk ? 0.45 : 0.08;
      for (var r = 0; r < 2; r++)
        for (var x = 20, i = 0; x < 622; x += 14, i++) {
          if (r && x + 6 > 262 && x + 6 < 378) continue;
          var y = r ? 214 : 204,
            n = CALM
              ? lv * 0.5
              : lv * Math.abs(Math.sin(tick / (150 + ((i * 37) % 90)) + i * 1.7) * Math.sin(tick / 430 + i));
          c.fillStyle = "#ffcf90";
          c.fillRect(x + 1, y + 1, 9, 5);
          c.fillStyle = "#d4142a";
          c.fillRect(x + 8, y + 1, 2, 2);
          c.fillStyle = "#3a1a10";
          var tip = Math.round(-4 + n * 8);
          c.fillRect(x + 5, y + 5, 1, 2);
          c.fillRect(x + 5 + Math.round(tip / 2), y + 3, 1, 2);
          c.fillRect(x + 5 + tip, y + 1, 1, 2);
        }
      // the computer: tracks waiting, or a take going down
      c.fillStyle = "#17131f";
      c.fillRect(363, 149, 59, 42);
      var run = on ? (CALM ? 0.6 : Math.min(1, (tick - V.t0) / 14000)) : 0.12;
      for (var q = 0; q < 5; q++) {
        c.fillStyle = q === 2 ? (on ? "#5a1020" : "#33202c") : "#231d30";
        c.fillRect(372, 157 + q * 7, 50, 6);
        c.fillStyle = q === 2 && (on || V.look > 0.1) ? "#ff3a52" : "#4a4260";
        c.fillRect(365, 158 + q * 7, 4, 4);
        if (q === 2 && !on) continue;
        c.fillStyle = ["#5ad0c0", "#ffb52e", "#ff5a6c", "#8a7aff", "#4fb85c"][q];
        for (var z = 0; z < (q === 2 ? run * 48 : 48); z += 2) {
          var am = 1 + Math.floor(Math.abs(Math.sin(z * 1.3 + q * 2.1) * Math.sin(z * 0.37 + q)) * 5);
          c.fillRect(373 + z, 160 + q * 7 - Math.floor(am / 2), 1, am);
        }
      }
      c.fillStyle = on ? "#ff3a52" : "#6a6080";
      c.fillRect(365, 151, 3, 3);
      c.fillStyle = "#f4ece4";
      c.fillRect(372 + Math.round(run * 48), 156, 1, 35);
      // the red light over the glass
      if (on) {
        [
          [34, 16, 0.1],
          [22, 9, 0.14],
          [10, 4, 0.2],
        ].forEach(function (b) {
          c.fillStyle = "rgba(255,40,64," + b[2] * V.rec + ")";
          c.fillRect(298 - b[0], 32 - b[1], 45 + b[0] * 2, 12 + b[1] * 2);
        });
        c.fillStyle = "#ff2a44";
        c.fillRect(298, 32, 45, 12);
        c.fillStyle = "#ff8a96";
        c.fillRect(298, 32, 45, 1);
        c.fillStyle = "#fff4f0";
        ["11101110111", "10101000100", "11001100100", "10101000100", "10101110111"].forEach(function (row, j) {
          for (var i = 0; i < 11; i++) if (row[i] === "1") c.fillRect(309 + i * 2, 33 + j * 2, 2, 2);
        });
        c.fillStyle = "rgba(200,16,40," + 0.1 * V.rec + ")";
        c.fillRect(0, 226, W, 214);
      }
    }
    function board(c) {
      c.drawImage(IMG.keys, 0, H);
      var k = KEY.n3;
      if (V.down) {
        // the 3, pushed in
        c.drawImage(IMG.keys, k[0], k[1], KS, 25, k[0], H + k[1] + 3, KS, 25);
        c.fillStyle = "#6a0c1c";
        c.fillRect(k[0], H + k[1], KS, 3);
      } else if (V.step === "keys") {
        // a ring that steps outward so you can't miss it
        var n = CALM ? 1 : Math.floor((performance.now() / 260) % 4);
        c.strokeStyle = ["#ff3a52", "#ff3a52", "#b81028", "#7a1020"][n];
        c.lineWidth = 2;
        c.strokeRect(k[0] - 3 - n, H + k[1] - 3 - n, KS + 6 + n * 2, 34 + n * 2);
      }
    }
    function draw(t) {
      var cx = camX(),
        cy = camY();
      bg.setTransform(1, 0, 0, 1, 0, 0);
      bg.fillStyle = "#0a0610";
      bg.fillRect(0, 0, vw, vh);
      bg.translate(-cx, -cy);
      if (cy < H) room(bg, t);
      if (cy + vh > H) board(bg);
      // the swoop: the picture smears along with the camera, then lands on him
      var z = V.zoom,
        sw = vw / z,
        sh = vh / z,
        px = MID - cx - sw / 2,
        py = Math.max(0, Math.min(vh - sh, 128 - cy - sh * 0.36));
      g.globalAlpha = 1;
      if (z === 1) g.drawImage(buf, 0, 0);
      else g.drawImage(buf, px, py, sw, sh, 0, 0, vw, vh);
      if (V.boom > 0 && !CALM) {
        g.globalAlpha = 0.28 * V.boom;
        for (var i = 1; i < 4; i++) g.drawImage(cv, 0, 0, vw, vh, 0, -i * 13 * V.boom, vw, vh);
        g.globalAlpha = 1;
        // speed lines, out from him
        var r0 = 0.62 - V.boom * 0.22,
          R = Math.hypot(vw, vh) / 2;
        for (i = 0; i < 46; i++) {
          var a = i * 2.399,
            b = r0 + ((i * 7) % 10) / 34,
            c = Math.cos(a),
            e = Math.sin(a);
          g.fillStyle = i % 3 ? "#ff3a52" : "#ffe0c0";
          for (var q = b; q < b + 0.32 * V.boom; q += 3 / R)
            g.fillRect(Math.round(vw / 2 + c * q * R), Math.round(vh / 2 + e * q * R), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
        }
      }
    }
    function loop(t) {
      raf = requestAnimationFrame(loop);
      if (t - last < 30) return;
      last = t;
      draw(t);
    }
    // moves one thing on V from where it is to somewhere else
    function to(k, v, ms, done, curve) {
      if (CALM || !ms) {
        V[k] = v;
        draw(performance.now());
        if (done) later(done, 0);
        return;
      }
      var a = V[k],
        t0 = performance.now();
      (function step() {
        if (now_ !== d) return;
        var p = Math.min(1, (performance.now() - t0) / ms);
        V[k] = a + (v - a) * (curve || ease)(p);
        if (p < 1) requestAnimationFrame(step);
        else {
          V[k] = v;
          if (done) done();
        }
      })();
    }
    // ------------------------------------------------------------ talking
    function say(who, text, picks) {
      box.textContent = "";
      box.className = "ses-b" + (who === "you" ? " you" : who === "cue" ? " cue" : "");
      var c = el("div", "ses-p");
      if (who === T.who) c.appendChild(el("b", "", who));
      c.appendChild(el("p", "", text));
      box.appendChild(c);
      if (who === T.who) {
        sound("say");
        V.talk = true;
        later(
          function () {
            V.talk = false;
          },
          350 + text.length * 38,
        );
      }
      if (picks) {
        var row = el("div", "ses-r");
        picks.forEach(function (p) {
          var b = el("button", "btn" + (p[2] ? " ghost" : ""), p[0]);
          b.type = "button";
          b.addEventListener("click", p[1]);
          row.appendChild(b);
        });
        box.appendChild(row);
        place();
        row.firstChild.focus({ preventScroll: true });
      } else place();
      return c;
    }
    function ask() {
      V.step = "ask";
      say(T.who, T.ready, [
        [T.yep, lookDown],
        [T.no, nope, 1],
      ]);
    }
    function nope() {
      say("you", T.notReady);
      out.focus({ preventScroll: true });
      later(function () {
        say(T.who, T.wait[nos++ % T.wait.length], [
          [T.okay, lookDown],
          [T.leave, close, 1],
        ]);
      }, 1500);
    }
    function lookDown() {
      if (V.step === "down") return;
      V.step = "down";
      box.textContent = "";
      top.hidden = true;
      sound("look");
      to("look", 1, 850, function () {
        V.step = "keys";
        var touch = window.matchMedia("(pointer: coarse)").matches,
          c = say("cue", T.press);
        c.appendChild(el("span", "", touch ? T.howPhone : T.how));
        Object.keys(KEY).forEach(function (k) {
          var b = el("button", "ses-k");
          b.type = "button";
          b.dataset.k = k;
          b.setAttribute("aria-label", k === "n3" ? "3. Record" : k.slice(1));
          if (k !== "n3") b.tabIndex = -1;
          b.addEventListener("click", function () {
            hit(k === "n3");
          });
          keys.push(b);
          d.appendChild(b);
        });
        place();
        keys[2].focus({ preventScroll: true });
      });
    }
    function hit(right) {
      if (V.step !== "keys") return;
      if (!right) {
        sound("wrong");
        box.querySelector("p").textContent = T.wrong[Math.min(wrong++, T.wrong.length - 1)];
        return;
      }
      V.step = "boom";
      won = true;
      knows(true);
      V.down = 1;
      box.textContent = "";
      keys.forEach(function (b) {
        b.remove();
      });
      keys = [];
      out.focus({ preventScroll: true });
      sound("boom");
      if (navigator.vibrate) navigator.vibrate(CALM ? 20 : [30, 40, 60]);
      later(
        function () {
          V.rec = 1;
          V.t0 = performance.now();
          V.boom = CALM ? 0 : 1;
          to("look", 0, 430, function () {
            V.down = 0;
            to("boom", 0, 520);
            to("glare", 0, 420);
            to(
              "zoom",
              vw < 260 ? 1.4 : 1.7,
              460,
              function () {
                later(reveal, CALM ? 300 : 500);
              },
              function (p) {
                // goes a bit past, then settles
                return 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
              },
            );
          });
        },
        CALM ? 0 : 170,
      );
    }
    function reveal() {
      V.step = "him";
      V.face = 2;
      later(function () {
        V.face = 0;
        say(
          T.who,
          T.seen,
          T.ask.map(function (q, i) {
            return [
              q,
              function () {
                say(T.who, T.answers[i]);
                out.focus({ preventScroll: true });
                later(function () {
                  V.face = 2;
                  say(T.who, T.shady, [[T.out, finish]]);
                }, 2900);
              },
              i,
            ];
          }),
        );
      }, 900);
    }
    function finish() {
      say("cue", T.done);
      out.focus({ preventScroll: true });
      to("zoom", 1, 500);
      later(function () {
        close(true);
      }, 1100);
    }
    function close(all) {
      if (now_ !== d) return;
      now_ = null;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      removeEventListener("resize", size);
      d.close();
      d.remove();
      document.documentElement.classList.remove("in-ses");
      if (back && back.isConnected) back.focus({ preventScroll: true });
      if (won && all === true && o.done) o.done();
      else if (o.left) o.left();
    }
    out.addEventListener("click", function () {
      // once it's recorded, it's recorded
      close(won);
    });
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      close(won);
    });
    d.addEventListener("keydown", function (e) {
      e.stopPropagation(); // the site's own shortcuts sleep while you're in here
      if (V.step !== "keys" || e.repeat) return;
      if (
        e.code === "Numpad3" ||
        e.key === "3" ||
        (e.code === "Space" && (e.metaKey || e.ctrlKey)) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        hit(true);
      } else if (/^[0-9]$/.test(e.key) || /^Numpad/.test(e.code)) {
        if (e.key === "Enter") return;
        e.preventDefault();
        hit(false);
      }
    });
    addEventListener("resize", size);
    document.documentElement.classList.add("in-ses");
    d.showModal();
    out.focus({ preventScroll: true });
    load(
      function () {
        if (now_ !== d) return;
        size();
        d.classList.add("up");
        if (CALM) {
          // nothing moves by itself, it's only redrawn when something happens
          raf = 0;
          (function slow() {
            if (now_ !== d) return;
            draw(0);
            setTimeout(slow, 250);
          })();
        } else raf = requestAnimationFrame(loop);
        later(ask, CALM ? 900 : 2300);
      },
      function () {
        close(false);
      },
    );
    d.state = V;
    return true;
  }
  window.VAMPSESSION = {
    open: open,
    on: function () {
      return now_;
    },
  };
})();
