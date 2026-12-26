// HOME: the building at night (or day). Every page is a room. Whoever's on shift is standing in it. Also the five buttons at the bottom of a phone.
(function () {
  "use strict";
  var N = window.VAMPN,
    V = window.VAMPS,
    K = window.VAMPCREW,
    T = window.VAMPAPP,
    tabs = document.getElementById("tabs");
  if (!N || !V || !V.on || !T) {
    if (tabs) tabs.remove();
    window.VAMPHOME = { on: false };
    return;
  }
  document.documentElement.classList.add("appy");
  var h = N.h,
    S = V.S,
    CALM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    busy = false;
  // ------------------------------------------------------------ the bottom buttons
  var TB = [
    ["home", "house", "Home"],
    ["feed", "reel", "Feed"],
    ["post", "plus", "Post"],
    ["library", "crate", "Crate"],
    ["dm", "chat", "Chat"],
  ];
  TB.forEach(function (t) {
    var b = t[0] === "post" || t[0] === "dm" ? h("button", { type: "button" }) : h("a", { href: "#" + t[0] });
    b.dataset.t = t[0];
    b.appendChild(V.svg(t[1], 26));
    b.appendChild(h("span", { text: t[2] }));
    if (t[0] === "dm") b.appendChild(h("i", { class: "dot", hidden: true }));
    if (t[0] === "home") b.appendChild(h("i", { class: "dot", "data-n": "jobs", hidden: true }));
    b.addEventListener("click", function () {
      if (t[0] === "post") N.openPost();
      else if (t[0] === "dm") V.dm.show(!V.dm.open());
      else if (V.dm.open()) V.dm.show(false);
    });
    tabs.appendChild(b);
  });
  function mark() {
    var r = location.hash.replace(/^#/, "") || "home",
      on = /^library/.test(r) ? "library" : r;
    tabs.querySelectorAll("a").forEach(function (a) {
      if (a.dataset.t === on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    var n = V.unread() + (window.VAMPTHREAD && VAMPTHREAD.fresh() ? 1 : 0),
      d = tabs.querySelector("[data-t=dm] .dot"),
      b = tabs.querySelector("[data-t=dm]");
    d.textContent = n || "";
    d.hidden = !n;
    b.setAttribute("aria-label", "Chat" + (n ? ", " + n + " new" : ""));
    b.setAttribute("aria-expanded", V.dm.open() ? "true" : "false");
  }
  window.addEventListener("hashchange", function () {
    if (V.dm.open() && innerWidth < 769) V.dm.show(false);
    mark();
  });
  window.addEventListener("vamp:marks", mark);
  new MutationObserver(mark).observe(V.dm.panel, { attributes: true, attributeFilter: ["hidden"] });
  // ------------------------------------------------------------ the building
  function live() {
    var D = N.D,
      now = Date.now(),
      open = D.missions.filter(function (m) {
        return Date.parse(m.opens_at) <= now && Date.parse(m.closes_at) > now;
      }),
      cash = open.reduce(function (a, m) {
        return a + (m.payout_cents || 0);
      }, 0),
      fresh = D.uploads.filter(function (u) {
        return now - Date.parse(u.created_at) < 3 * 864e5;
      }).length,
      top = D.news.slice().sort(function (a, b) {
        return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || Date.parse(b.published_at) - Date.parse(a.published_at);
      })[0],
      j = V.job(),
      jobs = V.jobs() + (window.VAMPSHOOT && VAMPSHOOT.current() && !VAMPSHOOT.busy(VAMPSHOOT.current()) ? 1 : 0);
    return {
      news: top ? top.title : "",
      feed: fresh ? fresh + " new" : "",
      groups: "",
      library: VAMPLIB.likes().length ? VAMPLIB.likes().length + " liked" : "",
      championships: cash ? N.money(cash) + " open" : "",
      missions: jobs ? jobs + (jobs === 1 ? " job" : " jobs") : "",
      me: S.me ? S.gems.toLocaleString() + " gems" : "sign in",
      shop: S.drops.length ? S.drops.length + " to open" : "",
      studio: "",
      people: "",
      job: j,
    };
  }
  function shelf(e) {
    // the record room's wall is your own records
    var l = VAMPLIB.likes();
    if (l.length < 6)
      l = l.concat(
        N.D.uploads.map(function (u) {
          return String(u.id);
        }),
      );
    for (var i = 0; i < 8 && l.length; i++) e.appendChild(VAMPLIB.art(N.song(l[i % l.length])));
  }
  function view() {
    document.documentElement.classList.add("homing");
    var L = live(),
      on = K && K.present ? K.present() : {},
      bl = h("div", { class: "bld" });
    T.ROOMS.forEach(function (r) {
      var a = h("a", {
          class: "door door-" + r.id,
          href: "#" + r.to,
          "aria-label": r.name + ". " + r.note + (L[r.id] ? " " + L[r.id] : ""),
        }),
        wall = h("span", { class: "rm-w", "aria-hidden": "true" });
      if (r.id === "library") shelf(wall);
      if (r.id === "shop") wall.appendChild(h("i", { class: "rm-c" }));
      a.appendChild(wall);
      a.appendChild(
        h(
          "span",
          { class: "rm-n" },
          h("b", { text: r.id === "news" ? L.news || r.name : r.name }),
          r.id !== "news" && L[r.id] ? h("em", { text: L[r.id] }) : null,
        ),
      );
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        enter(bl, r, a);
      });
      var cell = h("div", { class: "rmc rc-" + r.id }, a);
      (r.crew || [])
        .filter(function (w) {
          return on[w] != null;
        })
        .forEach(function (w, i) {
          var want = V.wants(w),
            c = h(
              "button",
              {
                type: "button",
                class: "rp p" + i,
                "aria-label": K.CAST[w].name + (want ? " has something for you" : "") + ". Talk to them",
              },
              K.pic({ who: w, anim: "idle", full: true, size: 74 }),
            );
          if (want) c.appendChild(h("i", { class: "rp-w", "aria-hidden": "true" }, "!"));
          c.addEventListener("click", function () {
            talk(w);
          });
          cell.appendChild(c);
        });
      bl.appendChild(cell);
    });
    return h(
      "div",
      { class: "home" },
      h("h1", { class: "sr", text: "home" }),
      h(
        "div",
        { class: "hm-s" },
        S.me
          ? h(
              "p",
              null,
              h("b", { text: S.me.name }),
              h("span", {
                text: (L.job ? L.job.title : "") + (window.VAMPPAY ? ", " + VAMPPAY.rate() + " gems an hour" : ""),
              }),
            )
          : h("p", null, h("b", { text: "You're outside" }), h("span", { text: "Sign in at the front desk." })),
        h("i", { class: "moon", "aria-hidden": "true" }),
      ),
      bl,
      h("div", { class: "street", "aria-hidden": "true" }),
    );
  }
  // at home the crew is in the rooms, not walking on top of them. They step out when you call one
  var out = 0;
  function call() {
    var r = document.documentElement.classList;
    r.add("called");
    clearInterval(out);
    var idle = 0;
    out = setInterval(function () {
      idle = document.querySelector(".cw-say, .gd:not([hidden])") ? 0 : idle + 1;
      if (idle < 5) return;
      clearInterval(out);
      r.remove("called");
    }, 1000);
  }
  function talk(w) {
    call();
    var had = K.hand.first(w) || K.hand.bring(w);
    if (!had) return V.toast("dots", K.CAST[w].name + " is busy", "Try them in a minute");
    setTimeout(
      function () {
        if (had.hit) had.hit.click();
      },
      CALM ? 60 : 900,
    );
  }
  // fly into the room, then the page is there
  function enter(bl, r, a) {
    if (busy) return;
    if (r.more) return doors(r);
    if (CALM) {
      location.hash = "#" + r.to;
      return;
    }
    busy = true;
    var b = bl.getBoundingClientRect(),
      c = a.getBoundingClientRect(),
      s = Math.max(innerWidth / c.width, innerHeight / c.height),
      x = innerWidth / 2 - (c.left + c.width / 2),
      y = innerHeight / 2 - (c.top + c.height / 2);
    bl.style.transformOrigin = c.left + c.width / 2 - b.left + "px " + (c.top + c.height / 2 - b.top) + "px";
    bl.classList.add("fly");
    bl.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
    setTimeout(function () {
      busy = false;
      location.hash = "#" + r.to;
    }, 430);
  }
  function doors(r) {
    N.shell(r.name.toLowerCase(), [
      h("p", { class: "dim", text: r.note }),
      h(
        "ul",
        { class: "mlist doors" },
        r.more
          .filter(function (d) {
            return (
              d[0] === "explore" ||
              d[0] === "staff" ||
              N.D.folders.some(function (f) {
                return f.slug === d[0];
              })
            );
          })
          .map(function (d) {
            return h("li", null, h("a", { class: "mrow", href: "#" + d[0], on: { click: N.closeDlg } }, d[1]));
          }),
      ),
    ]);
  }
  window.VAMPHOME = { on: true, view: view, call: call };
  mark();
})();
