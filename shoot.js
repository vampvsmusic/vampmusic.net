// THE PHOTO JOBS: two people stop you in the hall, you walk into Studio A, time stops, you take the picture or you don't.
// Words are in shoot-lines.js, art comes from tools/shoot.py. Same way of telling it as Vampy's walkthrough: big people who walk in, words that type out, next and back.
// VAMPSHOOT.open("mice") plays one. box() is the part of the missions page. offer() and from() let the crew bring it up while they're wandering.
(function () {
  "use strict";
  var K = window.VAMPCREW,
    T = K && K.SHOOT,
    W = 640,
    H = 440,
    R = 2, // the picture is drawn at twice the pixel size, so the camera can glide
    FLOOR = 352,
    LCD = [60, 48, 84, 56],
    CROP = [230, 153], // what the camera sees
    IMG = {},
    now_ = null,
    ac = null;
  if (!T) return;
  var EXTRA = {
    client: ["???", "guitar player"],
    grat: ["GRAT", "mouse, vocals"],
    toosie: ["TOOSIE", "mouse, also vocals"],
  };
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function calm() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  // ------------------------------------------------------------ which one's next, and whether they're talking to you
  function st() {
    var S = window.VAMPS && VAMPS.S;
    if (!S || !S.me) return null;
    S.shots = S.shots || {};
    S.shoot = S.shoot || {};
    return S;
  }
  function current() {
    var S = st();
    return S
      ? K.SHOOTS.filter(function (q) {
          return !S.shots[q.id];
        })[0] || null
      : null;
  }
  function waiting(q) {
    var S = st(),
      w = S && S.shoot[q.id];
    return w && w.until > Date.now() ? w : null;
  }
  function from(who) {
    var q = current();
    return !!q && !waiting(q) && q.who.indexOf(who) > -1 && K.met(who);
  }
  function offer(who) {
    var q = current();
    if (!q || waiting(q)) return null;
    var w = q.who.filter(function (x) {
      return who.indexOf(x) > -1 && K.met(x);
    })[0];
    if (!w) return null;
    return {
      id: "side-shoot",
      who: w,
      when: "side",
      nodes: {
        start: {
          say: q.come,
          mood: "ex",
          pick: [
            ["Yeah, what's up?", "go", "shoot:" + q.id],
            ["Not right now", "no"],
          ],
        },
        go: { say: "Walk with me.", mood: "spark" },
        no: { say: "Okay. It's still going to be a thing later.", mood: "dots" },
      },
    };
  }
  // ------------------------------------------------------------ reading the words
  function read(q) {
    if (q.steps) return q.steps;
    var out = {},
      cur = null;
    q.text.split("\n").forEach(function (l) {
      l = l.trim();
      var m;
      if (!l) return;
      if ((m = /^== (\w+)$/.exec(l))) cur = out[m[1]] = [];
      else if ((m = /^> (.+) -> (\w+)$/.exec(l))) {
        var p = cur[cur.length - 1];
        if (!p || !p.pick) cur.push((p = { pick: [] }));
        p.pick.push([m[1], m[2]]);
      } else if ((m = /^!! (.+) -> (\w+)$/.exec(l))) cur[cur.length - 1].cut = [m[1], m[2]];
      else if ((m = /^-> (\w+)$/.exec(l))) cur.push({ go: m[1] });
      else if ((m = /^\* (.+)$/.exec(l))) cur.push({ sign: m[1] });
      else if ((m = /^@ (.+)$/.exec(l))) cur.push({ dir: m[1].split(/\s+/) });
      else if ((m = /^(\w+): (.+)$/.exec(l))) cur.push({ who: m[1], say: m[2] });
    });
    return (q.steps = out);
  }
  function load(go, fail) {
    var L = {
        hall: "sho-hall",
        door: "sho-door",
        room: "sho-room",
        mice: "sho-mice",
        cam: "sho-cam",
        camf: "sho-camf",
        bits: "sho-bits",
        client: "ses-client",
        crew: "crew",
      },
      k = Object.keys(L),
      n = k.length;
    k.forEach(function (x) {
      if (IMG[x]) return --n || go();
      var i = new Image();
      i.onload = function () {
        IMG[x] = i;
        if (!--n) go();
      };
      i.onerror = function () {
        if (fail) fail();
        fail = null;
      };
      i.src = "art/" + L[x] + ".png";
    });
  }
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
    function hiss(at, len, v) {
      var n = Math.floor(ac.sampleRate * len),
        b = ac.createBuffer(1, n, ac.sampleRate),
        d = b.getChannelData(0),
        s = ac.createBufferSource(),
        g = ac.createGain();
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      s.buffer = b;
      g.gain.value = v;
      s.connect(g);
      g.connect(ac.destination);
      s.start(t + at);
    }
    if (kind === "shutter") {
      hiss(0, 0.05, 0.5);
      tone(2200, 900, 0, 0.03, "square", 0.06);
      hiss(0.13, 0.07, 0.35);
      tone(1500, 600, 0.13, 0.04, "square", 0.05);
    } else if (kind === "stop") tone(420, 60, 0, 0.7, "triangle", 0.25);
    else if (kind === "door") {
      tone(190, 260, 0, 0.35, "sawtooth", 0.02);
      hiss(0.02, 0.08, 0.2);
    } else if (kind === "steps") for (var i = 0; i < 4; i++) tone(95, 60, 0.35 + i * 0.36, 0.08, "sine", 0.22);
    else if (kind === "gasp") tone(500, 980, 0, 0.14, "triangle", 0.1);
    else if (kind === "run") for (i = 0; i < 7; i++) tone(700 - i * 30, 500, i * 0.07, 0.04, "square", 0.02);
    else tone(kind === "low" ? 130 : 230, kind === "low" ? 105 : 190, 0, 0.07, "triangle", 0.07);
  }
  function ease(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  // ============================================================ the scene
  function open(id, o) {
    var q = K.SHOOTS.filter(function (x) {
      return x.id === id;
    })[0];
    if (!q || now_ || document.querySelector("dialog[open]")) return false;
    o = o || {};
    var CALM = calm(),
      S = st(),
      steps = read(q),
      came = document.activeElement,
      d = el("dialog", "sho"),
      cv = el("canvas", "sho-c"),
      bub = el("div", "sho-b"),
      row = el("div", "sho-r"),
      out = el("button", "sho-x", "LEAVE"),
      live = el("p", "sr"),
      g = cv.getContext("2d"),
      s = 2,
      vw = W,
      vh = H,
      raf = 0,
      timers = [],
      typing = 0,
      ops = [],
      at = 0,
      onNext = null,
      cast = [],
      prop = {},
      stop = 0, // the time it was when everything froze
      V = { stage: "hall", walk: 0, hands: 0, press: 0, shut: 0, black: 0, cool: 0, curtain: 0 };
    now_ = d;
    d.setAttribute("aria-label", q.title);
    cv.setAttribute("aria-hidden", "true");
    live.setAttribute("aria-live", "polite");
    out.type = "button";
    out.setAttribute("aria-label", "Leave");
    [cv, live, out, bub, row].forEach(function (e) {
      d.appendChild(e);
    });
    document.body.appendChild(d);
    function later(f, ms) {
      timers.push(
        setTimeout(function () {
          if (now_ === d) f();
        }, ms),
      );
    }
    function to(o_, k, v, ms, done, curve) {
      if (CALM || !ms) {
        o_[k] = v;
        if (done) later(done, 0);
        return;
      }
      var a = o_[k],
        t0 = performance.now();
      (function step() {
        if (now_ !== d) return;
        var p = Math.min(1, (performance.now() - t0) / ms);
        o_[k] = a + (v - a) * (curve || ease)(p);
        if (p < 1) requestAnimationFrame(step);
        else if (done) done();
      })();
    }
    function size() {
      var w = innerWidth,
        h = innerHeight;
      s = Math.max(w / W, h / H);
      vw = Math.min(W, w / s);
      vh = Math.min(H, h / s);
      cv.width = Math.round(vw * R);
      cv.height = Math.round(vh * R);
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      place();
      draw(performance.now());
    }
    function topY() {
      return H - vh;
    }
    // ------------------------------------------------------------ people
    function who(w) {
      return cast.filter(function (a) {
        return a.w === w;
      })[0];
    }
    function put(w, x, y) {
      var a = who(w);
      if (!a) cast.push((a = { w: w, x: x, y: y || FLOOR, up: 0, anim: "idle", go: false, a: 1 }));
      a.x = x;
      return a;
    }
    function move(a, x, ms, done) {
      a.go = true;
      a.flip = x < a.x;
      to(
        a,
        "x",
        x,
        ms,
        function () {
          a.go = false;
          a.flip = a.x > 330 && !!K.CAST[a.w];
          if (done) done();
        },
        function (p) {
          return p;
        },
      );
    }
    function man(c, a, t, shot) {
      // shot: this is the photograph. Spirit doesn't show up in those
      var mouse = a.w === "grat" || a.w === "toosie",
        y = a.y - a.up;
      c.save();
      c.translate(a.x, y);
      if (mouse) {
        var F = { idle: 0, talk: 1, reach: 2, caught: 3 },
          f = a.go
            ? 4 + (Math.floor(t / 90) % 2)
            : a.anim === "caught" || a.anim === "reach"
              ? F[a.anim]
              : a.talk && Math.floor(t / 130) % 2
                ? 1
                : 0;
        if (a.go) c.translate(0, -Math.abs(Math.sin(t / 60)) * 4);
        if (a.flip) c.scale(-1, 1);
        c.drawImage(IMG.mice, f * 92, a.w === "grat" ? 0 : 100, 92, 100, -46, -95, 92, 100);
      } else if (a.w === "client") {
        // he doesn't get up. He takes the stool with him
        if (a.go) c.translate(0, -Math.abs(Math.sin(t / 110)) * 7);
        var cf = a.look ? 2 : a.talk && Math.floor(t / 130) % 3 ? 1 : 0;
        c.drawImage(IMG.client, cf * 104, 0, 104, 136, -52, -135, 104, 136);
        if (prop.sandwich)
          c.drawImage(IMG.bits, 0, 0, 56, 44, -26, -52 + (a.talk ? Math.sin(t / 90) * 1.5 : 0), 56, 44);
      } else {
        var n = a.go ? "walk" : a.anim !== "idle" ? a.anim : a.talk ? "talk" : "idle",
          A = K.AN[n],
          fr = A[0] + (Math.floor(t / A[2]) % A[1]);
        if (a.flip) c.scale(-1, 1);
        if (a.w === "spirit" && shot) c.drawImage(gone(fr), -60, -139);
        else
          c.drawImage(
            IMG.crew,
            fr * 120,
            { girl: 0, king: 1, rex: 2, fang: 3, silver: 4, spirit: 5, dino: 6, dreads: 7 }[a.w] * 144,
            120,
            144,
            -60,
            -139,
            120,
            144,
          );
      }
      c.restore();
      if (a.has) c.drawImage(IMG.camf, a.x - 4, y - (mouse ? 96 : 88) + (a.go ? Math.sin(t / 60) * 3 : 0), 60, 42);
      if (a.mic) c.drawImage(IMG.bits, 60, 0, 60, 66, a.x - 44, y - 128 + (a.go ? Math.sin(t / 60) * 3 : 0), 60, 66);
    }
    // only what isn't him: the glasses, the guitar, the shoes
    function gone(f) {
      gone.l = gone.l || {};
      if (gone.l[f]) return gone.l[f];
      var c = document.createElement("canvas"),
        x = c.getContext("2d");
      c.width = 120;
      c.height = 144;
      x.drawImage(IMG.crew, f * 120, 5 * 144, 120, 144, 0, 0, 120, 144);
      var D = x.getImageData(0, 0, 120, 144),
        p = D.data;
      for (var i = 0; i < p.length; i += 4) {
        var px = (i / 4) % 120,
          py = Math.floor(i / 480),
          warm = p[i] > 150 && p[i + 1] > 70 && p[i + 2] < 120,
          lens = py > 24 && py < 50 && px > 34 && px < 82 && p[i] > 60 && p[i] < 190 && p[i + 2] > p[i + 1] + 50;
        if (!warm && !lens) p[i + 3] = 0;
      }
      x.putImageData(D, 0, 0);
      return (gone.l[f] = c);
    }
    function world(c, t, shot) {
      c.drawImage(V.stage === "room" ? IMG.room : IMG.hall, 0, 0);
      if (V.stage === "hall") c.drawImage(IMG.door, 262, 120);
      if (prop.mic) {
        c.drawImage(IMG.bits, 0, 58, 60, 112, 322, 242, 60, 112);
        if (prop.mic !== "gone") c.drawImage(IMG.bits, 60, 0, 60, 66, 322, 186, 60, 66);
      }
      cast.forEach(function (a) {
        c.fillStyle = "rgba(20,8,16,.28)";
        if (!a.up) for (var i = 0; i < 3; i++) c.fillRect(a.x - 30 + i * 4, FLOOR - 2 + i * 2, 60 - i * 8, 3);
      });
      // whoever's behind the curtain gets drawn first
      if (prop.curtain) {
        var gl = who("girl");
        if (gl) man(c, gl, t, shot);
        var k = V.curtain,
          y0 = 138,
          top = y0 + k * (FLOOR - y0 - 16),
          bot = FLOOR + 4;
        c.fillStyle = "#c89a40";
        c.fillRect(326, 132, 104, 4);
        c.fillRect(324, 130, 4, 8);
        c.fillRect(428, 130, 4, 8);
        for (var i = 0; i < 13; i++) {
          var sw = CALM ? 0 : Math.sin(t / 500 + i) * 1.4 * (1 - k);
          c.fillStyle = ["#8a1024", "#b81a34", "#6a0c1c"][i % 3];
          c.fillRect(330 + i * 7.4 + sw - k * (6 - i) * 2, top, 7.8 + k * 3, bot - top);
        }
      }
      cast.forEach(function (a) {
        if (!(prop.curtain && a.w === "girl")) man(c, a, t, shot);
      });
    }
    function see(c, x, y, w, h, t) {
      // what the camera sees, put anywhere
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.translate(x, y);
      c.scale(w / CROP[0], h / CROP[1]);
      c.translate(-(focus() - CROP[0] / 2), -200);
      world(c, t, true);
      c.restore();
    }
    function focus() {
      if (!cast.length) return 320;
      var a = 0;
      cast.forEach(function (x) {
        a += x.x;
      });
      return Math.max(280, Math.min(360, a / cast.length));
    }
    function draw(tt) {
      var t = CALM ? 0 : stop || tt,
        x0 = W / 2 - vw / 2,
        y0 = topY();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      g.fillStyle = "#0a0610";
      g.fillRect(0, 0, cv.width, cv.height);
      function cam(z, cx, cy) {
        // zoom z around a spot that stays where it is
        g.setTransform(R * z, 0, 0, R * z, (cx - x0 - cx * z) * R, (cy - y0 - cy * z) * R);
      }
      if (V.walk > 0 && V.walk < 1) {
        // the room's already there behind the door. The hall grows past you
        var p = V.walk,
          sh = 1 + 6 * Math.pow(p, 3),
          sr = 0.6 + 0.4 * (1 - Math.pow(1 - p, 3)),
          bob = Math.sin(p * Math.PI * 8) * 2.2 * (1 - p),
          open_ = Math.min(1, p / 0.42);
        g.setTransform(R, 0, 0, R, 0, 0);
        g.fillStyle = "#3c3a44";
        g.fillRect(0, 0, vw, vh);
        cam(sr, 320, 236 + bob * 0.4);
        world(g, t);
        cam(sh, 320, 236);
        g.translate(0, bob);
        var c = Math.cos((ease(open_) * Math.PI) / 2.1);
        if (c > 0.02) {
          g.drawImage(IMG.door, 262, 120, 117 * c, 232);
          g.fillStyle = "rgba(10,4,12," + (1 - c) * 0.5 + ")";
          g.fillRect(262, 120, 117 * c, 232);
        }
        g.drawImage(IMG.hall, 0, 0);
      } else {
        cam(1, 320, 236);
        world(g, t);
      }
      g.setTransform(R, 0, 0, R, 0, 0);
      if (V.cool > 0) {
        // stopped: the color drains out of everything except the little screen
        g.globalCompositeOperation = "saturation";
        g.fillStyle = "rgba(128,128,128," + 0.85 * V.cool + ")";
        g.fillRect(0, 0, vw, vh);
        g.globalCompositeOperation = "source-over";
        g.fillStyle = "rgba(16,10,40," + 0.34 * V.cool + ")";
        g.fillRect(0, 0, vw, vh);
        var bw = Math.min(vw - 16, 190) / 2 + (1 - V.cool) * 30,
          bx = Math.max(bw + 4, Math.min(vw - bw - 4, focus() - x0)),
          by = 188 - y0 - (1 - V.cool) * 20,
          bh = 98;
        g.fillStyle = "#fff4e4";
        [
          [bx - bw, by, 1, 1],
          [bx + bw, by, -1, 1],
          [bx - bw, by + bh, 1, -1],
          [bx + bw, by + bh, -1, -1],
        ].forEach(function (k) {
          g.fillRect(k[0], k[1], 16 * k[2], 2 * k[3]);
          g.fillRect(k[0], k[1], 2 * k[2], 16 * k[3]);
        });
      }
      if (V.hands > 0) {
        var hx = Math.round(vw / 2 - 105),
          hy = Math.round(vh - 150 * V.hands + (CALM || stop ? 0 : Math.sin(t / 700) * 1.5));
        see(g, hx + LCD[0], hy + LCD[1], LCD[2], LCD[3], t);
        g.fillStyle = "#ff3a52";
        g.fillRect(hx + LCD[0] + 4, hy + LCD[1] + 4, 4, 4);
        g.fillStyle = "#fff";
        [0, 1, 2].forEach(function (i) {
          g.fillRect(hx + LCD[0] + LCD[2] - 16 + i * 4, hy + LCD[1] + 4, 3, 4);
        });
        if (V.shut > 0) {
          g.fillStyle = "#08060c";
          var hh = (LCD[3] / 2) * V.shut;
          g.fillRect(hx + LCD[0], hy + LCD[1], LCD[2], hh);
          g.fillRect(hx + LCD[0], hy + LCD[1] + LCD[3] - hh, LCD[2], hh);
        }
        g.drawImage(IMG.cam, 210, 0, 210, 150, hx, hy + V.press * 5, 210, 150);
        g.drawImage(IMG.cam, 0, 0, 210, 150, hx, hy, 210, 150);
      }
      if (V.black > 0) {
        g.fillStyle = "rgba(8,4,12," + V.black + ")";
        g.fillRect(0, 0, vw, vh);
      }
    }
    // ------------------------------------------------------------ words
    function nameOf(w) {
      return EXTRA[w] || [K.CAST[w].name, K.CAST[w].role];
    }
    var spk = null;
    function place() {
      if (bub.hidden) return;
      var a = spk && who(spk),
        w = innerWidth,
        bw = bub.offsetWidth,
        x = a ? (a.x - (W / 2 - vw / 2)) * s : w / 2,
        tall = a ? { client: 138, grat: 98, toosie: 98, girl: 134, king: 140 }[a.w] || 124 : 130,
        // when one's standing on the other, the words go over both
        up = a && (a.w === "grat" || a.w === "toosie") && who("toosie") ? Math.max(a.up, who("toosie").up) : 0,
        head = a ? (a.y - up - tall - topY()) * s : innerHeight * 0.45,
        l = Math.max(14, Math.min(w - bw - 14, x - bw / 2)),
        floor_ = innerHeight - 14 - (row.hidden || !row.firstChild ? 0 : row.offsetHeight + 12);
      bub.style.left = l + "px";
      bub.style.top = Math.max(66, Math.min(head - bub.offsetHeight - 14, floor_ - bub.offsetHeight)) + "px";
      bub.style.setProperty("--tip", Math.max(18, Math.min(bw - 18, x - l)) + "px");
    }
    function quiet() {
      clearInterval(typing);
      typing = 0;
      cast.forEach(function (a) {
        a.talk = false;
      });
    }
    function clear() {
      quiet();
      bub.hidden = true;
      bub.textContent = "";
      row.textContent = "";
      onNext = null;
    }
    function picks(list) {
      row.textContent = "";
      row.className = "sho-r";
      list.forEach(function (p) {
        var b = el("button", "btn" + (p[2] ? " " + p[2] : ""), p[0]);
        b.type = "button";
        b.addEventListener("click", p[1]);
        row.appendChild(b);
      });
      place();
      return row.firstChild;
    }
    function say(op, i) {
      clear();
      var w = op.who,
        you = w === "you",
        nm = you ? ["You", ""] : nameOf(w),
        a = who(w),
        p = el("p"),
        nav = el("div", "sho-n"),
        back = el("button", "sho-k"),
        fwd = el("button", "sho-f"),
        dots = op.say === "...",
        k = 0,
        cut = op.cut;
      spk = you ? null : w;
      bub.hidden = false;
      bub.className = "sho-b" + (you ? " you" : "");
      var hd = el("b", "", nm[0]);
      if (nm[1]) hd.appendChild(el("i", "", " " + nm[1]));
      p.setAttribute("aria-hidden", "true");
      live.textContent = nm[0] + ": " + (dots ? "says nothing" : op.say);
      p.textContent = op.say; // measured whole, so the box doesn't grow while it types
      bub.appendChild(hd);
      bub.appendChild(p);
      back.type = fwd.type = "button";
      back.textContent = "BACK";
      fwd.textContent = "NEXT";
      back.disabled = !(i > 0 && ops[i - 1].say && !ops[i - 1].cut);
      back.addEventListener("click", function (e) {
        e.stopPropagation();
        at = i - 1;
        run();
      });
      nav.appendChild(back);
      nav.appendChild(fwd);
      bub.appendChild(nav);
      place();
      p.style.minHeight = p.offsetHeight + "px";
      if (a) a.look = false;
      function full() {
        quiet();
        p.textContent = op.say;
      }
      onNext = function () {
        if (typing) return full();
        at = i + 1;
        run();
      };
      fwd.addEventListener("click", function (e) {
        e.stopPropagation();
        onNext();
      });
      if (cut) {
        picks([
          [
            T.interrupt,
            function () {
              var so = p.textContent.replace(/[\s,.]+$/, "") + "-";
              quiet();
              p.textContent = so;
              row.textContent = "";
              nav.remove();
              onNext = null;
              later(
                function () {
                  say({ who: "you", say: cut[0] }, 0);
                  onNext = function () {
                    if (typing) {
                      quiet();
                      bub.querySelector("p").textContent = cut[0];
                      return;
                    }
                    jump(cut[1]);
                  };
                  bub.querySelector(".sho-k").disabled = true;
                },
                CALM ? 0 : 450,
              );
            },
            "brk",
          ],
        ]);
      }
      fwd.focus({ preventScroll: true });
      if (CALM) return;
      p.textContent = "";
      if (a && !dots) a.talk = true;
      if (!dots) sound(/king|rex|client|dreads/.test(w) ? "low" : "say");
      typing = setInterval(
        function () {
          p.textContent = op.say.slice(0, ++k);
          if (k >= op.say.length) full();
        },
        dots ? 320 : cut ? 34 : 20,
      );
    }
    function ask(list) {
      // what they just said stays up while you decide
      quiet();
      onNext = null;
      var n = bub.querySelector(".sho-n");
      if (n) n.remove();
      picks(
        list.map(function (p, i) {
          return [
            p[0],
            function () {
              jump(p[1]);
            },
            "ghost",
          ];
        }),
      ).focus({ preventScroll: true });
    }
    function card(f) {
      clear();
      row.className = "sho-r card";
      var c = el("div", "sho-i"),
        pic = el("canvas"),
        b = el("button", "btn", T.go);
      pic.width = 150;
      pic.height = 104;
      pic.getContext("2d").drawImage(IMG.camf, 0, 0);
      pic.setAttribute("aria-hidden", "true");
      c.appendChild(pic);
      c.appendChild(el("b", "", T.camera[0]));
      c.appendChild(el("span", "", T.camera[1]));
      live.textContent = T.camera[0] + ". " + T.camera[1];
      b.type = "button";
      b.addEventListener("click", f);
      c.appendChild(b);
      row.appendChild(c);
      b.focus({ preventScroll: true });
    }
    // ------------------------------------------------------------ moving people around
    function fade(mid, done) {
      to(V, "black", 1, 260, function () {
        mid();
        to(V, "black", 0, 320, done);
      });
    }
    function spots(l) {
      return l.length > 1 ? [272, 368] : [320];
    }
    var DO = {
      in: function (a, go) {
        var room = V.stage === "room",
          left = a[1] === "left",
          x = room ? { grat: 256, toosie: 300 }[a[0]] || 320 : left ? 270 : 370,
          p = put(a[0], left ? 320 - vw / 2 - 60 : 320 + vw / 2 + 60);
        move(p, x, 750);
        // two in a row come in together
        later(go, a[0] === "grat" ? 160 : CALM ? 0 : 780);
      },
      out: function (a, go) {
        var p = who(a[0]);
        if (!p) return go();
        clear();
        p.look = false;
        p.anim = "idle";
        if (a[2] === "camera") {
          p.has = true;
          V.hands = 0;
        }
        move(p, a[1] === "left" ? -90 : 730, 1100);
        later(
          function () {
            cast.splice(cast.indexOf(p), 1);
            go();
          },
          CALM ? 0 : 900,
        );
      },
      leave: function () {
        // you said you'd report them
        clear();
        if (cast[0]) move(cast[0], -90, 1300);
        if (cast[1]) move(cast[1], 730, 1300);
        later(
          function () {
            result("report");
            picks([[T.left.replace(/\.$/, ""), close]]).focus({ preventScroll: true });
            row.className = "sho-r note";
            row.insertBefore(el("p", "", T.left), row.firstChild);
            row.lastChild.textContent = "OKAY";
            live.textContent = T.left;
          },
          CALM ? 0 : 1300,
        );
      },
      camera: function (a, go) {
        card(function () {
          jump("studio");
        });
      },
      walkin: function (a, go) {
        clear();
        function set() {
          cast = [];
          prop = {};
          ["mic", "sandwich", "curtain"].forEach(function (k) {
            if (a.indexOf(k) > -1) prop[k] = 1;
          });
          var ppl = a.filter(function (x) {
              return !/^(mic|sandwich|curtain)$/.test(x);
            }),
            X = prop.curtain ? [284, 378] : prop.mic ? [280] : spots(ppl);
          ppl.forEach(function (w, i) {
            put(w, X[i]).flip = !!K.CAST[w] && i === 1;
          });
          V.stage = "room";
        }
        sound("door");
        sound("steps");
        if (CALM) {
          set();
          return go();
        }
        set();
        V.walk = 0.001;
        to(
          V,
          "walk",
          1,
          2300,
          function () {
            V.walk = 0;
            go();
          },
          function (p) {
            return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          },
        );
      },
      stack: function (a, go) {
        clear();
        var gr = who("grat"),
          to_ = who("toosie");
        move(gr, 298, 450);
        move(to_, 300, 450, function () {
          to(to_, "up", 64, 420, function () {
            gr.flip = to_.flip = false;
            to_.anim = "reach";
            go();
          });
        });
      },
      raise: function (a, go) {
        clear();
        to(V, "hands", 1, 620, go);
      },
      caught: function (a, go) {
        clear();
        sound("gasp");
        ["grat", "toosie"].forEach(function (w) {
          if (who(w)) who(w).anim = "caught";
        });
        later(go, CALM ? 0 : 420);
      },
      look: function (a, go) {
        var p = who(a[0]);
        sound("gasp");
        p.anim = "idle";
        p.look = true;
        later(go, CALM ? 0 : 420);
      },
      nap: function (a, go) {
        who(a[0]).anim = "blink"; // out cold, on his feet
        go();
      },
      play: function (a, go) {
        who(a[0]).anim = "actA";
        go();
      },
      curtain: function (a, go) {
        clear();
        to(
          V,
          "curtain",
          1,
          560,
          function () {
            sound("gasp");
            who("king").anim = "idle";
            who("king").flip = false;
            later(go, CALM ? 0 : 500);
          },
          function (p) {
            return p * p;
          },
        );
      },
      freeze: function () {
        // everything stops. Take it or don't, there's no clock on you
        quiet();
        stop = performance.now();
        sound("stop");
        to(V, "cool", 1, 420);
        var n = bub.querySelector(".sho-n");
        if (n) n.remove();
        onNext = null;
        picks([
          [T.shutter, shoot, "shut"],
          [
            q.keep,
            function () {
              jump("kept");
            },
            "ghost",
          ],
        ]).focus({ preventScroll: true });
      },
      drop: function (a, go) {
        clear();
        stop = 0;
        to(V, "cool", 0, 260);
        to(V, "hands", 0, 420, go);
      },
      flee: function (a, go) {
        clear();
        var gr = who("grat"),
          to_ = who("toosie");
        if (a.indexOf("mic") > -1) {
          to_.mic = true;
          prop.mic = "gone";
        }
        if (a.indexOf("camera") > -1) gr.has = true;
        gr.anim = to_.anim = "idle";
        to(to_, "up", 0, 200);
        sound("run");
        move(gr, 760, 1250);
        later(function () {
          move(to_, 760, 1250);
        }, 180);
        later(go, CALM ? 0 : 1350);
      },
      hall: function (a, go) {
        fade(function () {
          V.stage = "hall";
          V.hands = V.cool = V.curtain = 0;
          stop = 0;
          prop = {};
          cast = [];
          put(q.who[0], 270);
          put(q.who[1], 370).flip = true;
        }, go);
      },
      paid: function () {
        result("got");
        close();
      },
      lost: function () {
        result("kept");
        close();
      },
    };
    // ------------------------------------------------------------ the picture
    function shoot() {
      row.textContent = "";
      bub.hidden = true;
      out.focus({ preventScroll: true });
      sound("shutter");
      if (navigator.vibrate) navigator.vibrate(25);
      to(V, "press", 1, 60, function () {
        to(V, "press", 0, 160);
      });
      to(V, "shut", 1, 90, function () {
        to(V, "shut", 0, 170, print);
      });
    }
    function print() {
      var c = document.createElement("canvas"),
        x = c.getContext("2d"),
        f = el("button", "sho-p"),
        i = el("img");
      c.width = CROP[0] * 2;
      c.height = CROP[1] * 2;
      x.imageSmoothingEnabled = false;
      see(x, 0, 0, c.width, c.height, stop);
      var url = c.toDataURL("image/png");
      if (!o.test)
        try {
          var l = JSON.parse(localStorage.getItem("vamp-shots") || "{}");
          l[q.id] = url;
          localStorage.setItem("vamp-shots", JSON.stringify(l));
        } catch (e) {}
      i.src = url;
      i.alt = "Your picture: " + q.caption;
      f.type = "button";
      f.appendChild(i);
      f.appendChild(el("span", "", q.caption));
      f.appendChild(el("small", "", "Tap to keep going"));
      f.addEventListener("click", function () {
        f.remove();
        jump("got");
      });
      d.appendChild(f);
      f.focus({ preventScroll: true });
    }
    function result(k) {
      var S_ = st();
      if (o.test || !S_) return;
      if (k === "got") {
        S_.shots[q.id] = Date.now();
        delete S_.shoot[q.id];
      } else S_.shoot[q.id] = { k: k, until: Date.now() + (k === "report" ? 2 : 1) * 3600000 };
      VAMPS.save();
      o.end = k;
    }
    // ------------------------------------------------------------ going through it
    function jump(n) {
      ops = steps[n] || [];
      at = 0;
      row.textContent = "";
      run();
    }
    function run() {
      if (now_ !== d) return;
      var op = ops[at],
        i = at;
      if (!op) return close();
      if (op.go) return jump(op.go);
      if (op.pick) return ask(op.pick);
      if (op.say) return say(op, i);
      if (op.dir)
        return DO[op.dir[0]](op.dir.slice(1), function () {
          if (now_ !== d) return;
          at = i + 1;
          run();
        });
      at++;
      run();
    }
    function close() {
      if (now_ !== d) return;
      now_ = null;
      cancelAnimationFrame(raf);
      clearInterval(typing);
      timers.forEach(clearTimeout);
      removeEventListener("resize", size);
      d.close();
      d.remove();
      document.documentElement.classList.remove("in-ses");
      if (came && came.isConnected) came.focus({ preventScroll: true });
      if (o.end) after(q, o.end);
      if (window.VAMPS && VAMPS.redraw) VAMPS.redraw();
    }
    out.addEventListener("click", close);
    cv.addEventListener("click", function () {
      if (onNext) onNext();
    });
    bub.addEventListener("click", function () {
      if (onNext) onNext();
    });
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      close();
    });
    d.addEventListener("keydown", function (e) {
      e.stopPropagation();
      var b = bub.querySelector(".sho-k");
      if (e.key === "ArrowRight" && onNext) onNext();
      if (e.key === "ArrowLeft" && b && !b.disabled) b.click();
    });
    addEventListener("resize", size);
    document.documentElement.classList.add("in-ses");
    bub.hidden = true;
    d.showModal();
    out.focus({ preventScroll: true });
    load(function () {
      if (now_ !== d) return;
      size();
      d.classList.add("up");
      (function loop(t) {
        if (now_ !== d) return;
        draw(t || 0);
        raf = CALM ? setTimeout(loop, 120) : requestAnimationFrame(loop);
      })(performance.now());
      var w = S && S.shoot[q.id];
      later(
        function () {
          if (o.from) jump(o.from);
          else if (w && w.k === "kept") {
            put(q.who[0], 270);
            put(q.who[1], 370).flip = true;
            ops = [{ dir: ["camera"] }];
            at = 0;
            run();
          } else jump(w && w.k === "report" ? "back" : "start");
        },
        CALM ? 0 : 500,
      );
    }, close);
    d.state = { V: V, cast: cast, jump: jump };
    return true;
  }
  // what it did to you, once you're back on the page
  function after(q, k) {
    var B = window.VAMPB;
    q.who.forEach(function (w) {
      if (B && k === "got") B.add(w, 5, "heart", "pleased");
      if (B && k === "report") B.add(w, -5, "vein", "not thrilled");
    });
    if (k === "got") {
      VAMPS.promote({ who: q.who[1], title: q.title, say: "Nice picture. Your hour's worth more now." });
    }
    if (k === "kept" && q.cut)
      setTimeout(function () {
        VAMPS.gems(q.cut, q.cutWhy);
      }, 2500);
  }
  // ------------------------------------------------------------ on the missions page
  function box() {
    var S = st();
    if (!S) return null;
    var q = current(),
      n = Object.keys(S.shots).length,
      e = el("section", "mq shox"),
      hd = el("div", "mq-h"),
      hw = el("div"),
      L = {};
    e.dataset.shoot = "1";
    hw.appendChild(el("h2", "", T.title));
    hw.appendChild(
      el(
        "p",
        "dim",
        n +
          " of " +
          K.SHOOTS.length +
          " done. Each one adds " +
          K.PAY.photo +
          " gems to your hour. " +
          (n ? "" : T.about),
      ),
    );
    hd.appendChild(hw);
    e.appendChild(hd);
    if (q) {
      var c = el("div", "shox-c"),
        w = waiting(q),
        old = S.shoot[q.id],
        pp = el("div", "shox-p"),
        tx = el("div");
      q.who.forEach(function (x) {
        pp.appendChild(K.pic({ who: x, anim: w ? "sit" : "talk", size: 72 }));
      });
      c.appendChild(pp);
      tx.appendChild(el("b", "", q.title));
      if (w) {
        var m = Math.max(1, Math.ceil((w.until - Date.now()) / 60000));
        tx.appendChild(
          el(
            "p",
            "",
            (w.k === "report" ? T.waitReport : T.waitKept) +
              " " +
              (m > 59 ? Math.floor(m / 60) + "h" + (m % 60 ? " " : "") : "") +
              (m % 60 ? (m % 60) + "m" : "") +
              ".",
          ),
        );
      } else {
        tx.appendChild(el("p", "", K.CAST[q.who[0]].name + " and " + K.CAST[q.who[1]].name + " want to talk to you."));
        var b = el("button", "btn", old && old.k === "kept" ? T.again : T.open);
        b.type = "button";
        b.addEventListener("click", function () {
          open(q.id);
        });
        tx.appendChild(b);
      }
      c.appendChild(tx);
      e.appendChild(c);
    }
    try {
      L = JSON.parse(localStorage.getItem("vamp-shots") || "{}");
    } catch (x) {}
    var g = el("div", "shox-g");
    K.SHOOTS.forEach(function (x) {
      if (!S.shots[x.id] || !L[x.id]) return;
      var f = el("figure"),
        i = el("img");
      i.src = L[x.id];
      i.alt = x.caption;
      i.width = 230;
      i.height = 153;
      f.appendChild(i);
      f.appendChild(el("figcaption", "", x.caption));
      g.appendChild(f);
    });
    if (g.firstChild) e.appendChild(g);
    return e;
  }
  window.VAMPSHOOT = {
    open: open,
    box: box,
    offer: offer,
    from: from,
    current: current,
    busy: waiting,
    on: function () {
      return now_;
    },
  };
})();
