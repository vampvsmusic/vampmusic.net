// GETTING PAID BY THE HOUR, AND THE BIG ANNOUNCEMENT WHEN YOU MOVE UP. Numbers are in job-lines.js (pay on each job, and PAY)
// The clock runs while the site is open and you're doing something or listening to something. It saves in S.clock.
(function () {
  "use strict";
  var K = window.VAMPCREW,
    P = (K && K.PAY) || { top: 100, photo: 5, shift: 3, away: 5, shot: 40 },
    ME = Math.random().toString(36).slice(2),
    seen = Date.now(),
    last = Date.now(),
    queue = [],
    up = null;
  function V() {
    return window.VAMPS && VAMPS.S && VAMPS.S.me ? VAMPS : null;
  }
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function day() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function shots(S) {
    return Object.keys(S.shots || {}).length;
  }
  // gems an hour, for a job number and how many photo jobs are done
  function rate(n, k) {
    var v = V();
    if (!v) return 0;
    if (n == null) n = v.job().n;
    if (k == null) k = shots(v.S);
    return Math.min(P.top, ((K.JOBS[n] || {}).pay || 0) + k * P.photo);
  }
  function clock(S) {
    if (!S.clock || S.clock.d !== day()) S.clock = { d: day(), ms: 0, got: 0, part: (S.clock && S.clock.part) || 0 };
    return S.clock;
  }
  function busy() {
    if (document.visibilityState !== "visible") return false;
    if (Date.now() - seen < P.away * 60000) return true;
    return Array.prototype.some.call(document.querySelectorAll("audio"), function (a) {
      return !a.paused && !a.ended;
    });
  }
  // two tabs open is still one shift
  function mine() {
    try {
      var x = JSON.parse(localStorage.getItem("vamp-clock") || "null");
      if (x && x.id !== ME && Date.now() - x.t < 25000) return false;
      localStorage.setItem("vamp-clock", JSON.stringify({ id: ME, t: Date.now() }));
    } catch (e) {}
    return true;
  }
  function tick() {
    var now = Date.now(),
      dt = Math.max(0, Math.min(now - last, 20000)), // a laptop that slept doesn't get paid for it
      v = V();
    last = now;
    if (!v || !busy() || !mine()) return draw();
    var c = clock(v.S),
      left = P.shift * 3600000 - c.ms;
    dt = Math.min(dt, left);
    if (dt > 0) {
      c.ms += dt;
      c.part += (rate() * dt) / 3600000;
      var n = Math.floor(c.part + 1e-9);
      if (n > 0) {
        c.part -= n;
        c.got += n;
        v.gems(n, null, true);
      } else v.save();
    }
    draw();
  }
  function draw() {
    document.querySelectorAll("[data-pay]").forEach(function (e) {
      var v = V();
      if (v) fill(e, v.S);
    });
  }
  function fill(e, S) {
    var c = clock(S),
      left = Math.max(0, P.shift * 60 - Math.floor(c.ms / 60000));
    e.textContent = "";
    var a = el("b", "", rate() + " gems an hour");
    e.appendChild(a);
    e.appendChild(
      el(
        "span",
        "",
        left
          ? c.got +
              " earned today. " +
              (left >= 60 ? Math.floor(left / 60) + "h " : "") +
              (left % 60) +
              "m left on your shift."
          : c.got + " earned today. Shift's over. Go outside.",
      ),
    );
  }
  function box() {
    var v = V();
    if (!v) return null;
    var e = el("div", "jb-pay");
    e.dataset.pay = "1";
    fill(e, v.S);
    return e;
  }
  // ------------------------------------------------------------ the announcement
  // { title, promo, was, now, gems, who, say }
  function tell(o) {
    queue.push(o);
    next();
  }
  function next() {
    if (up || !queue.length) return;
    if (document.querySelector("dialog[open]")) return setTimeout(next, 700);
    show(queue.shift());
  }
  function show(o) {
    var CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      d = (up = el("dialog", "raise")),
      card = el("div", "raise-c"),
      back = document.activeElement,
      nums = el("p", "raise-n"),
      a = el("s", "", String(o.was)),
      b = el("b", "", String(CALM ? o.now : o.was)),
      ok = el("button", "btn", "LET'S GO");
    d.setAttribute("aria-labelledby", "raise-h");
    card.appendChild(K.pic({ who: o.who, anim: "wave", full: true, size: 120, cls: "raise-p" }));
    card.appendChild(el("small", "", o.promo ? "You got promoted" : "You got a raise"));
    var h = el("h2", "", o.title);
    h.id = "raise-h";
    card.appendChild(h);
    if (o.say) card.appendChild(el("p", "raise-s", o.say));
    // the numbers get read out once, whole, not while they're counting
    var sr = el(
      "p",
      "sr",
      (o.was === o.now ? "You make " + o.now : "Your pay went from " + o.was + " to " + o.now) + " gems an hour.",
    );
    card.appendChild(sr);
    nums.setAttribute("aria-hidden", "true");
    if (o.was !== o.now) nums.appendChild(a);
    nums.appendChild(b);
    nums.appendChild(el("span", "", "gems an hour"));
    card.appendChild(nums);
    if (o.gems) card.appendChild(el("p", "raise-g", "+" + o.gems + " gems up front, already in your pocket"));
    ok.type = "button";
    card.appendChild(ok);
    d.appendChild(card);
    document.body.appendChild(d);
    function shut() {
      if (up !== d) return;
      up = null;
      d.close();
      d.remove();
      if (back && back.isConnected) back.focus({ preventScroll: true });
      setTimeout(next, 400);
    }
    ok.addEventListener("click", shut);
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      shut();
    });
    d.showModal();
    ok.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent("vamp:feel", { detail: "good" }));
    if (!CALM && o.now > o.was) {
      var t0 = performance.now() + 700;
      (function step(t) {
        if (up !== d) return;
        var p = Math.max(0, Math.min(1, (t - t0) / 900));
        b.textContent = Math.round(o.was + (o.now - o.was) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    }
  }
  ["pointerdown", "keydown", "scroll", "touchmove"].forEach(function (k) {
    window.addEventListener(
      k,
      function () {
        seen = Date.now();
      },
      { passive: true, capture: true },
    );
  });
  document.addEventListener("visibilitychange", tick);
  setInterval(tick, 10000);
  window.VAMPPAY = {
    rate: rate,
    box: box,
    tell: tell,
    tick: tick,
    shot: P.shot,
    P: P,
    open: function () {
      return up;
    },
  };
})();
