// =====================================================================
//  SHOWING YOU WHERE: a mission takes you to the spot, puts a ring around it, and counts in the top right as you go
//  VAMPGUIDE.show({ go: "#feed", say: "Leave a comment here", find: function () { return the thing, or null } })
//  VAMPGUIDE.pop({ title: "Say something", n: 1, goal: 3, did: "commented", next: function () {} })
// =====================================================================
(function () {
  "use strict";
  var CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x) e.textContent = x;
    return e;
  }
  var ring = el("div", "gd"),
    tag = el("div", "gd-t"),
    txt = el("span"),
    shut = el("button", "", "✕"),
    now = null,
    raf = 0;
  ring.hidden = tag.hidden = true;
  ring.setAttribute("aria-hidden", "true");
  tag.setAttribute("role", "status");
  shut.type = "button";
  shut.setAttribute("aria-label", "Stop showing me");
  shut.addEventListener("click", stop);
  tag.appendChild(txt);
  tag.appendChild(shut);
  document.body.appendChild(ring);
  document.body.appendChild(tag);

  function stop() {
    now = null;
    cancelAnimationFrame(raf);
    ring.hidden = tag.hidden = true;
  }
  function show(o) {
    stop();
    if (o.go && location.hash !== o.go) location.hash = o.go;
    now = { o: o, t0: performance.now(), look: 0, e: null };
    raf = requestAnimationFrame(tick);
  }
  function bring(e) {
    var r = e.getBoundingClientRect(),
      top = document.querySelector(".top").getBoundingClientRect().bottom;
    if (getComputedStyle(e).position === "fixed" || e.closest(".top,.orb,dialog")) return;
    if (r.top > top + 70 && r.bottom < innerHeight * 0.7) return;
    window.scrollBy({ top: r.top - innerHeight * 0.36, behavior: CALM ? "auto" : "smooth" });
  }
  function tick(t) {
    var n = now;
    if (!n) return;
    raf = requestAnimationFrame(tick);
    if (t > n.look) {
      n.look = t + 220;
      var e = n.o.find();
      if (e && !e.getClientRects().length) e = null;
      if (e !== n.e) {
        n.e = e;
        if (e) {
          txt.textContent = typeof n.o.say === "function" ? n.o.say(e) : n.o.say;
          bring(e);
        }
      }
      // nothing here to point at, or you've been at it a while: leave you alone
      if (e) n.seen = true;
      if ((!e && t - n.t0 > 6000) || t - n.t0 > 60000) {
        stop();
        if (!n.seen && n.o.none) n.o.none();
        return;
      }
    }
    var dlg = document.querySelector("dialog[open]"),
      on = n.e && n.e.isConnected && (!dlg || dlg.contains(n.e));
    if (dlg && ring.parentNode !== dlg && on) {
      dlg.appendChild(ring); // a dialog sits over everything, so the ring has to be inside it
      dlg.appendChild(tag);
    } else if (!dlg && ring.parentNode !== document.body) {
      document.body.appendChild(ring);
      document.body.appendChild(tag);
    }
    ring.hidden = tag.hidden = !on;
    if (!on) return;
    var r = n.e.getBoundingClientRect(),
      w = tag.offsetWidth,
      h = tag.offsetHeight,
      up =
        r.top - h - 18 > document.querySelector(".top").getBoundingClientRect().bottom ||
        r.bottom + h + 20 > innerHeight;
    ring.style.transform = "translate(" + (r.left - 6) + "px," + (r.top - 6) + "px)";
    ring.style.width = r.width + 12 + "px";
    ring.style.height = r.height + 12 + "px";
    tag.style.transform =
      "translate(" +
      Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) +
      "px," +
      Math.max(6, up ? r.top - h - 16 : r.bottom + 16) +
      "px)";
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") stop();
  });

  // ---------- the count, top right ----------
  var box = el("div", "pp"),
    cards = {};
  box.setAttribute("role", "status");
  document.body.appendChild(box);
  function pop(o) {
    var c = cards[o.title],
      n = Math.min(o.n, o.goal),
      done = n >= o.goal;
    if (!c) {
      c = cards[o.title] = { e: el("button", "pp-c") };
      c.e.type = "button";
      box.appendChild(c.e);
      while (box.children.length > 3) box.firstChild.remove();
    }
    var top = document.querySelector(".top").getBoundingClientRect().bottom;
    box.style.top = Math.max(8, top + 8) + "px";
    c.e.textContent = "";
    c.e.classList.toggle("done", done);
    c.e.appendChild(el("b", "", n + "/" + o.goal + " " + o.did));
    c.e.appendChild(el("span", "", done ? o.over || "Mission done" : o.title));
    var bar = el("i", "pp-b");
    for (var i = 0; i < Math.min(12, o.goal); i++)
      bar.appendChild(el("i", i < Math.round((n / o.goal) * Math.min(12, o.goal)) ? "on" : ""));
    c.e.appendChild(bar);
    if (!done && o.next) c.e.appendChild(el("small", "", "Tap for the next one"));
    c.e.onclick = function () {
      away();
      if (!done && o.next) o.next();
    };
    c.e.classList.remove("in");
    void c.e.offsetWidth;
    c.e.classList.add("in");
    function away() {
      clearTimeout(c.t);
      c.e.remove();
      if (cards[o.title] === c) delete cards[o.title];
    }
    clearTimeout(c.t);
    c.t = setTimeout(away, done ? 5000 : 4200);
  }
  window.VAMPGUIDE = {
    show: show,
    stop: stop,
    pop: pop,
    on: function () {
      return !!now;
    },
  };
})();
