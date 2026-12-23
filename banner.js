// THE BANNER: whoever's in the office right now, moving a little. People come and go with their shifts (ROTA in crew.js). It sits behind the logo on the front page and behind everybody's picture on their page.
// The room is art/studio-day.png and studio-night.png (tools/studio.py). The people are the same pictures the rest of the site uses.
(function () {
  "use strict";
  var V = "?v=20261237",
    CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    FW = 120,
    FH = 144,
    GROUND = 139,
    pics = {};
  // left to right. row 1 stands in front. "do" is what they're up to: frames in art/crew.png
  var STAFF = [
    { who: "dreads", r: 7, row: 0, do: [35, 36, 37, 38] },
    { who: "fang", r: 3, row: 1, do: [0, 1, 2, 3] },
    { who: "spirit", r: 5, row: 0, do: [35, 36, 37, 38] },
    { who: "girl", r: 0, row: 1, do: [0, 1, 2, 3] },
    { who: "king", r: 1, row: 0, do: [0, 1, 2, 3] },
    { who: "rex", r: 2, row: 1, do: [0, 1, 2, 3] },
    { who: "dino", r: 6, row: 0, do: [35, 36, 37, 38] },
    { who: "silver", r: 4, row: 1, do: [35, 36, 37, 38] },
  ];
  function pic(n) {
    var p = pics[n];
    if (!p) {
      p = pics[n] = new Image();
      p.src = "art/" + n + ".png" + V;
    }
    return p;
  }
  function ok(p) {
    return p.complete && p.naturalWidth;
  }
  function day() {
    var hr = window.VAMPT && VAMPT.hour ? VAMPT.hour() : new Date().getHours();
    return hr >= 8 && hr < 20;
  }
  function make(chat) {
    var box = document.createElement("div"),
      cv = document.createElement("canvas"),
      g = cv.getContext("2d"),
      W = 0,
      H = 0,
      k = 1,
      n = 0,
      seen = true,
      spots = [],
      tm = 0,
      born = false,
      talk = null,
      nextTalk = 70 + Math.random() * 50,
      leads = {};
    box.className = "ban";
    box.appendChild(cv);
    cv.setAttribute("role", "img");
    var inNow = [],
      inAt = 0;
    function office() {
      // only the people who are here. True if that changed
      var on = window.VAMPCREW && VAMPCREW.present ? VAMPCREW.present() : null,
        l = STAFF.filter(function (q) {
          return !on || on[q.who] != null;
        }),
        same =
          l.length === inNow.length &&
          l.every(function (q, i) {
            return q === inNow[i];
          });
      inNow = l;
      inAt = Date.now();
      if (same) return false;
      cv.setAttribute(
        "aria-label",
        "The VAMP office. In right now: " +
          (l
            .map(function (q) {
              return window.VAMPCREW && VAMPCREW.CAST ? VAMPCREW.CAST[q.who].name : q.who;
            })
            .join(", ") || "just the shift leads"),
      );
      return true;
    }
    function size() {
      // wide: one line of people. Narrow: two rows, like a group photo
      var w = box.clientWidth;
      if (!w) return;
      var narrow = w < 680,
        lw = narrow ? 460 : Math.min(1000, w);
      W = Math.round(lw);
      H = 276;
      k = w / W;
      var d = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(w * d);
      cv.height = Math.round(H * k * d);
      cv.style.height = Math.round(H * k) + "px";
      g.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
      g.imageSmoothingEnabled = false;
      office();
      spots = inNow
        .map(function (s, i) {
          // a full house goes wall to wall, a few people stand together near the middle
          var m = narrow ? 44 : 74,
            n1 = inNow.length,
            gap = Math.min((W - m * 2) / Math.max(1, n1 - 1), narrow ? 92 : 150),
            x = W / 2 + (i - (n1 - 1) / 2) * gap,
            row = narrow && n1 > 5 ? s.row : n1 > 5 ? s.row : i % 2;
          return { s: s, x: x, y: narrow ? (row ? H - 10 : n1 > 5 ? H - 54 : H - 30) : row ? H - 12 : H - 34 };
        })
        .sort(function (a, b) {
          return a.y - b.y;
        });
      draw();
    }
    function lead(img, cols, f, x, y, s) {
      if (ok(img))
        g.drawImage(
          img,
          (f % cols) * 176,
          Math.floor(f / cols) * 96,
          176,
          96,
          Math.round(x - 88 * s),
          Math.round(y),
          176 * s,
          96 * s,
        );
    }
    function draw() {
      if (!W) return;
      var D = day(),
        bg = pic(D ? "studio-day" : "studio-night"),
        crew = pic("crew"),
        halo = pic("halo"),
        bat = pic("vampy");
      g.fillStyle = D ? "#3b2046" : "#1f0f2a";
      g.fillRect(0, 0, W, H);
      if (ok(bg)) g.drawImage(bg, Math.round((W - 1000) / 2), H - 300);
      var hf = window.VAMPHALO ? VAMPHALO.fr : null,
        bf = window.VAMPY && VAMPY.FR,
        narrow = W === 460,
        s = narrow ? 0.9 : 1,
        hx = narrow ? W * 0.15 : W * 0.17,
        bx = narrow ? W * 0.86 : W * 0.845;
      function fr(l) {
        return l[n % l.length][0];
      }
      leads = { halo: hx, vampy: bx };
      function up(w, on) {
        return talk ? (w === talk.who ? "talk_a" : "hover_a") : on ? "hover_a" : "sleep";
      }
      if (hf) lead(halo, VAMPHALO.cols, fr(hf[up("halo", D)]), hx, D || talk ? 4 + Math.sin(n / 5) * 3 : 0, s);
      if (bf) lead(bat, 12, fr(bf[up("vampy", !D)]), bx, D && !talk ? 0 : 4 + Math.sin(n / 5 + 2) * 3, s);
      if (ok(crew))
        spots.forEach(function (p, i) {
          var q = n + i * 5,
            f = p.s.do[Math.floor(q / 2) % 4];
          if (p.s.do[0] === 0 && q % 34 === 33) f = 4;
          g.fillStyle = "rgba(6,3,10,.38)";
          g.fillRect(Math.round(p.x) - 30, p.y - 4, 60, 6);
          g.fillRect(Math.round(p.x) - 24, p.y - 6, 48, 10);
          g.drawImage(crew, f * FW, p.s.r * FH, FW, FH, Math.round(p.x) - 60, Math.round(p.y) - GROUND, FW, FH);
        });
    }
    // on the front page the two shift leads go back and forth up there now and then (leads-lines.js, TALKS)
    function argue() {
      var K = window.VAMPCREW,
        D = day(),
        hr = window.VAMPT ? VAMPT.hour() : 0,
        all = (K && K.LEADS && K.LEADS.TALKS) || [],
        l = all.filter(function (t) {
          return (
            t.when === "any" || t.when === (D ? "day" : "night") || (t.when === "change" && (hr === 8 || hr === 20))
          );
        });
      nextTalk = n + 360 + Math.random() * 240;
      if (!l.length || document.querySelector("dialog[open]")) return;
      var t = l[Math.floor(Math.random() * l.length)].talk,
        b = document.createElement("div"),
        nm = document.createElement("b"),
        p = document.createElement("p"),
        i = 0;
      b.className = "ban-say";
      b.setAttribute("aria-hidden", "true");
      b.appendChild(nm);
      b.appendChild(p);
      box.appendChild(b);
      (function next() {
        if (!box.isConnected || i >= t.length || hush()) {
          talk = null;
          b.remove();
          return;
        }
        var q = t[i++],
          x = leads[q[0]] * k;
        talk = { who: q[0] };
        nm.textContent = q[0] === "halo" ? "HALO" : "VAMPY";
        p.textContent = (K.EDITS && K.EDITS[q[1]]) || q[1];
        b.classList.toggle("r", x > (W * k) / 2);
        b.style.left = x > (W * k) / 2 ? "auto" : Math.max(8, x - 40) + "px";
        b.style.right = x > (W * k) / 2 ? Math.max(8, W * k - x - 40) + "px" : "auto";
        b.style.top = Math.round(92 * k) + "px";
        setTimeout(next, 1700 + q[1].length * 48);
      })();
    }
    function hush() {
      // nobody argues over a conversation, or over TEMPO getting blown up
      return !!(
        document.querySelector(".cine.on") ||
        (window.VAMPFX && VAMPFX.busy()) ||
        (window.VAMPORB && VAMPORB.mode() === "hit")
      );
    }
    function tick() {
      if (box.isConnected) born = true;
      else if (born) return;
      if (seen && document.visibilityState === "visible") {
        n++;
        if (Date.now() - inAt > 30000 && office()) size();
        else draw();
        if (chat && !CALM && !talk && n > nextTalk && !hush()) argue();
      }
      tm = setTimeout(tick, CALM ? 1200 : 125);
      if (CALM && n > 6) clearTimeout(tm);
    }
    function who(e) {
      var r = cv.getBoundingClientRect(),
        x = (e.clientX - r.left) / k,
        y = (e.clientY - r.top) / k,
        hit = null;
      spots.forEach(function (p) {
        if (Math.abs(p.x - x) < 32 && y > p.y - 134 && y < p.y + 6) hit = p.s.who;
      });
      return hit;
    }
    if (window.VAMPS && VAMPS.on && window.VAMPB && VAMPB.open) {
      cv.addEventListener("pointermove", function (e) {
        cv.style.cursor = who(e) ? "pointer" : "";
      });
      cv.addEventListener("click", function (e) {
        var w = who(e);
        if (w) VAMPB.open(w);
      });
    }
    if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    else setTimeout(size, 40);
    if (window.IntersectionObserver)
      new IntersectionObserver(function (x) {
        seen = x[0].isIntersecting;
      }).observe(box);
    tick();
    return box;
  }
  window.VAMPBAN = { make: make };
})();
