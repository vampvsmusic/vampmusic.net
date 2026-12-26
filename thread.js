// THE CREW'S GROUP CHAT: a thread in your messages with everybody in it. Songs you swipe to vote on, missions, and a little money. Words are in app-lines.js
(function () {
  "use strict";
  var N = window.VAMPN,
    V = window.VAMPS,
    K = window.VAMPCREW,
    T = window.VAMPAPP;
  if (!N || !V || !V.on || !K || !T) return;
  var h = N.h,
    S = V.S,
    CALM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    X = (S.crewchat = S.crewchat || { day: "", ep: -1, at: 0, log: [] }),
    run = 0;
  function today() {
    return new Date().toDateString();
  }
  function fresh() {
    return X.day !== today();
  }
  function ep() {
    return T.CHAT[((X.ep % T.CHAT.length) + T.CHAT.length) % T.CHAT.length];
  }
  function head(w) {
    return h("i", { class: "tc-a", "aria-hidden": "true" }, K.pic({ who: w, size: 46 }));
  }
  function nm(w) {
    return K.CAST[w].name;
  }
  function said(m) {
    return typeof m[1] === "string" ? m[1] : "dropped a song";
  }
  function row() {
    var last = X.log.filter(function (m) {
        return m.w;
      }),
      l = last[last.length - 1],
      b = h(
        "button",
        { type: "button", class: "tc-r" + (fresh() || X.at < ep().length ? " un" : "") },
        h("i", { class: "tc-two", "aria-hidden": "true" }, head("girl"), head("king")),
        h(
          "span",
          null,
          h("b", { text: T.CHATNAME }),
          h("small", { text: fresh() ? "somebody's typing" : l ? (l.w === "me" ? "You" : nm(l.w)) + ": " + l.t : "" }),
        ),
        fresh() ? h("i", { class: "dot", "aria-label": "new" }) : null,
      );
    b.addEventListener("click", open);
    return b;
  }
  function open() {
    if (V.needName()) return;
    var P = V.dm.panel,
      bk = h("button", {
        class: "icb",
        type: "button",
        "aria-label": "Back to all messages",
        on: { click: V.dm.list },
      }),
      log = h("div", {
        class: "dm-log tc",
        role: "log",
        "aria-live": "polite",
        tabindex: "0",
        "aria-label": T.CHATNAME,
      }),
      foot = h("div", { class: "tc-f" }),
      me = ++run;
    V.dm.clear();
    P.hidden = false;
    P.textContent = "";
    bk.appendChild(V.svg("back"));
    P.appendChild(
      V.dm.head([
        bk,
        h(
          "div",
          { class: "tc-h" },
          h("h2", { text: T.CHATNAME }),
          h("small", { class: "dim", text: "7 people, 1 dinosaur" }),
        ),
      ]),
    );
    P.appendChild(log);
    P.appendChild(foot);
    if (fresh()) {
      X.day = today();
      X.ep++;
      X.at = 0;
      X.log = X.log.slice(-14);
      X.log.push({ t: "", day: 1 });
      V.save();
    }
    function live() {
      return me === run && log.isConnected && !P.hidden;
    }
    function down() {
      log.scrollTo({ top: 1e6, behavior: CALM ? "auto" : "smooth" });
    }
    function put(m, now) {
      var e;
      if (m.day) e = h("time", { text: "today" });
      else if (m.w === "me") e = h("div", { class: "mw me" }, h("div", { class: "bub mine", text: m.t }));
      else if (m.song) e = h("div", { class: "mw" }, head(m.w), swipe(m, now));
      else if (m.gems)
        e = h("div", { class: "tc-g" }, V.img("gem", 22), h("b", { text: "+" + m.gems + " gems" }), " from the crew");
      else
        e = h(
          "div",
          { class: "mw" },
          head(m.w),
          h("div", { class: "bub" }, h("b", { class: "tc-n", text: nm(m.w) }), m.t),
        );
      if (now) e.classList.add("tc-in");
      log.appendChild(e);
      return e;
    }
    function keep(m) {
      X.log.push(m);
      X.log = X.log.slice(-60);
      V.save();
      return m;
    }
    X.log.forEach(function (m) {
      put(m);
    });
    log.scrollTop = log.scrollHeight;
    // swipe right for LIGHT, left for VAMP. Buttons do the same thing
    function swipe(m, now) {
      var u = N.song(m.song);
      if (!u) return h("div", { class: "bub", text: "a song that's gone now" });
      var s = h("div", { class: "swp" }),
        c = h(
          "div",
          { class: "sw-c" },
          VAMPLIB.art(u, "m"),
          h(
            "span",
            null,
            h("b", { text: u.title }),
            h("small", { text: u.creator_name }),
            h("small", { class: "sw-s", text: m.v ? "you said " + (m.v > 0 ? "LIGHT" : "VAMP") : "swipe it" }),
          ),
        ),
        l = h("button", { type: "button", class: "sw-l", "aria-label": "LIGHT" }, "LIGHT"),
        v = h("button", { type: "button", class: "sw-v", "aria-label": "VAMP" }, "VAMP"),
        pl = h("button", { type: "button", class: "ib", "aria-label": "Play " + u.title }),
        x0 = null,
        z = 0;
      pl.appendChild(V.svg("play", 22));
      pl.addEventListener("click", function () {
        if (N.track() === u) VAMPLIB.toggle();
        else VAMPLIB.play([String(u.id)], 0, T.CHATNAME);
      });
      c.appendChild(pl);
      s.appendChild(l);
      s.appendChild(v);
      s.appendChild(c);
      function set(n) {
        z = n;
        c.style.transform = "translateX(" + n + "px)";
        l.style.opacity = n > 4 ? 1 : 0;
        v.style.opacity = n < -4 ? 1 : 0;
      }
      function vote(up) {
        if (m.v) return;
        m.v = up ? 1 : -1;
        V.save();
        c.classList.add("ease");
        set(up ? 84 : -84);
        c.querySelector(".sw-s").textContent = "you said " + (up ? "LIGHT" : "VAMP");
        // it counts for real: the first square you haven't used on that song
        var w = N.wave(u).wave,
          p = w.mine.indexOf(0);
        if (p > -1) w.vote(p, up);
        if (now) go();
      }
      l.addEventListener("click", function () {
        vote(true);
      });
      v.addEventListener("click", function () {
        vote(false);
      });
      l.addEventListener("focus", function () {
        if (!m.v) set(84);
      });
      v.addEventListener("focus", function () {
        if (!m.v) set(-84);
      });
      set(m.v ? (m.v > 0 ? 84 : -84) : 0);
      l.tabIndex = v.tabIndex = m.v ? -1 : 0;
      c.addEventListener("pointerdown", function (e) {
        if (m.v || e.target.closest("button")) return;
        x0 = e.clientX;
        c.classList.remove("ease");
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener("pointermove", function (e) {
        if (x0 != null) set(Math.max(-110, Math.min(110, e.clientX - x0)));
      });
      ["pointerup", "pointercancel"].forEach(function (k) {
        c.addEventListener(k, function () {
          if (x0 == null) return;
          x0 = null;
          c.classList.add("ease");
          if (Math.abs(z) > 62) vote(z > 0);
          else set(0);
        });
      });
      return s;
    }
    function chips(list, f) {
      foot.textContent = "";
      list.forEach(function (t, i) {
        var b = h("button", { type: "button", class: "tc-b", text: t });
        b.addEventListener("click", function () {
          foot.textContent = "";
          f(i, t);
        });
        foot.appendChild(b);
      });
    }
    function wait(f, ms) {
      setTimeout(
        function () {
          if (live()) f();
        },
        CALM ? Math.min(ms, 250) : ms,
      );
    }
    function go() {
      if (!live()) return;
      var q = ep()[X.at];
      if (!q) {
        foot.textContent = "";
        foot.appendChild(h("p", { class: "dim", text: "That's everybody. More tomorrow." }));
        return;
      }
      if (q.say) {
        // it stays on this line until you answer, even if you leave
        chips(q.say, function (i, t) {
          X.at++;
          put(keep({ w: "me", t: t }), true);
          down();
          wait(go, 700);
        });
        return;
      }
      X.at++;
      if (q.gems) {
        put(keep({ gems: q.gems }), true);
        V.gems(q.gems);
        down();
        return wait(go, 700);
      }
      if (q.job) return job();
      var w = q[0],
        dots = h("div", { class: "mw tc-in" }, head(w), h("div", { class: "typing" }, h("i"), h("i"), h("i")));
      log.appendChild(dots);
      down();
      wait(
        function () {
          dots.remove();
          if (q[1].song) {
            var l = N.D.uploads.filter(function (u) {
                return !X.log.some(function (m) {
                  return m.song === String(u.id);
                });
              }),
              u = (l.length ? l : N.D.uploads)[Math.floor(Math.random() * (l.length || N.D.uploads.length))];
            if (!u) return go();
            put(keep({ w: w, t: "dropped a song", song: String(u.id) }), true);
            down();
            return; // it goes on once you've swiped it
          }
          put(keep({ w: w, t: q[1] }), true);
          down();
          wait(go, 520);
        },
        q[1].song ? 700 : 520 + q[1].length * 11,
      );
    }
    function job() {
      var ph = window.VAMPSHOOT && VAMPSHOOT.current(),
        q = null;
      if (ph && !VAMPSHOOT.busy(ph))
        q = {
          w: ph.who[0],
          t: ph.come,
          yes: function () {
            V.dm.show(false);
            VAMPSHOOT.open(ph.id);
          },
        };
      if (!q) return go();
      put(keep({ w: q.w, t: q.t }), true);
      down();
      chips(["Yeah, what's up?", "Not right now"], function (i, t) {
        put(keep({ w: "me", t: t }), true);
        down();
        if (!i) wait(q.yes, 500);
        else wait(go, 600);
      });
    }
    // picked up in the middle: an unswiped song waits for you
    var lm = X.log[X.log.length - 1];
    if (lm && lm.song && !lm.v) {
      log.lastChild.remove();
      put(lm, true);
      log.scrollTop = log.scrollHeight;
    } else wait(go, 500);
    window.dispatchEvent(new CustomEvent("vamp:marks"));
  }
  window.VAMPTHREAD = { row: row, open: open, fresh: fresh };
})();
