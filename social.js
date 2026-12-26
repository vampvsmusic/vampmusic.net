// THE VAMP NETWORK, the people part: front desk, gems, shop, coffins, badges, ranks, explore, search, messages, groups, comments and gifts.
// OFF until VAMPNET.social is true. In the preview it runs on this browser only (pretend people, nothing sent).
// The live version swaps `save` and the seed for the tables in supabase/migrations/20261230_social.sql, where the server counts the gems.
(function () {
  "use strict";
  var N = window.VAMPN,
    P = window.VAMPSHOP,
    K = window.VAMPCREW,
    C = window.VAMPNET || {};
  if (!N || !P) return;
  var h = N.h,
    add = N.add,
    lk = N.lk,
    D = N.D,
    ON = !!C.social,
    SEED = window.VAMPSEED || {},
    CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches,
    V = "?v=20261237";
  function $(i) {
    return document.getElementById(i);
  }
  function pick(a) {
    return a[Math.floor(Math.random() * a.length)];
  }
  function by(l, id) {
    return l.filter(function (x) {
      return x.id === id;
    })[0];
  }
  function btn(cls, text, fn, label) {
    var b = h("button", { class: cls, type: "button", text: text });
    if (label) b.setAttribute("aria-label", label);
    b.addEventListener("click", fn);
    return b;
  }
  function img(src, s, cls) {
    return h("img", { src: "art/" + src + ".png" + V, alt: "", width: s, height: s, class: "px " + (cls || "") });
  }
  function icon(name, size) {
    var i = h("i", { class: "fxi", "aria-hidden": "true" }),
      n = ((K && K.FX) || []).indexOf(name),
      s = size || 24;
    i.style.cssText =
      "width:" +
      s +
      "px;height:" +
      s +
      "px;background-size:" +
      s * 14 +
      "px " +
      s * 2 +
      "px;background-position:-" +
      n * s +
      "px 0";
    return i;
  }
  // line icons, one stroke, one weight
  var SVG = {
    shop: "",
    home: "M4 20V10l8-6 8 6v10h-6v-6h-4v6z",
    heart:
      "M12 20C5 15 3 11.5 3 8.7 3 6.2 4.9 4.5 7.2 4.5c1.9 0 3.6 1 4.8 3 1.2-2 2.9-3 4.8-3 2.3 0 4.2 1.7 4.2 4.2 0 2.8-2 6.3-9 11.3",
    people:
      "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2.5 19c0-3 2.4-5 5.5-5s5.5 2 5.5 5M16 11a2.6 2.6 0 1 0-1.4-4.8M15.6 14.2c3 0 5.4 1.7 5.4 4.8M11.5 9.6",
    three:
      "M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6.5 20c0-3.2 2.4-5.6 5.5-5.6s5.5 2.4 5.5 5.6M4.6 12.6a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M1.5 18.4c0-2 1.2-3.4 3-3.4M19.4 12.6a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M22.5 18.4c0-2-1.2-3.4-3-3.4",
    chat: "M4 5h16v11H10l-4.5 4v-4H4z",
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    voice: "M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
    me: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.4-7 8-7s8 3 8 7",
    mic: "M12 4v9M9 7v4a3 3 0 0 0 6 0V7a3 3 0 0 0-6 0M6 11a6 6 0 0 0 12 0M12 17v4",
    off: "M12 4v9M9 7v4a3 3 0 0 0 6 0V7a3 3 0 0 0-6 0M6 11a6 6 0 0 0 12 0M12 17v4M4 4l16 16",
    smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9 9.5v.5M15 9.5v.5",
    back: "M14 5l-7 7 7 7",
    send: "M4 12h14M13 6l6 6-6 6",
    x: "M6 6l12 12M18 6L6 18",
    gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
    talk: "M4 5h16v11H10l-4.5 4v-4H4zM8 9h8M8 12h5",
    play: "M7 4.5v15l12-7.5z",
    pause: "M8 5v14M16 5v14",
    next: "M5 5v14l10-7zM19 5v14",
    prev: "M19 5v14L9 12zM5 5v14",
    shuffle:
      "M3 7h4c5 0 5 10 10 10h4M18 14l3 3-3 3M3 17h4c1.6 0 2.7-1 3.6-2.4M13.4 9.4C14.300 8 15.400 7 17 7h4M18 4l3 3-3 3",
    repeat: "M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3",
    queue: "M4 6h16M4 11h16M4 16h9M17 14v6M14 17h6",
    plus: "M12 5v14M5 12h14",
    dots: "M4.5 11.5h1v1h-1zM11.5 11.5h1v1h-1zM18.5 11.5h1v1h-1z",
    crate: "M3 10h18v10H3zM7 10V5M11 10V4M15 10V5M19 10V6M3 15h18",
    house: "M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18",
    reel: "M7 3h10v18H7zM11 9.500v5l3.500-2.500zM3 7v10M21 7v10",
    share: "M12 15V4M8 7.500L12 3.500l4 4M6 11H5v10h14V11h-1",
    moon: "M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500",
    down: "M5 9l7 7 7-7",
    look: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M15.500 15.500L21 21",
  };
  function svg(n, s) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    e.setAttribute("viewBox", "0 0 24 24");
    e.setAttribute("width", s || 20);
    e.setAttribute("height", s || 20);
    e.setAttribute("aria-hidden", "true");
    e.setAttribute("class", "ln");
    p.setAttribute("d", SVG[n]);
    e.appendChild(p);
    return e;
  }

  // =====================================================================
  //  WHAT WE KEEP
  // =====================================================================
  var KEY = "vamp-social",
    S = {
      me: null,
      gems: 0,
      xp: 0,
      inv: {},
      on: {},
      badges: {},
      show: [],
      follows: {},
      react: {},
      saw: {},
      dms: null,
      unread: {},
      drops: [],
      q: {},
      rooms: null,
      lfg: null,
      comments: null,
      gifts: null,
      voted: {},
      caught: [],
      recent: [],
      dock: { side: "right", emotes: true, who: "all" },
      day: {},
    };
  try {
    var old = JSON.parse(localStorage.getItem(KEY) || "null");
    if (old) for (var k0 in old) S[k0] = old[k0];
  } catch (e) {}
  if (ON)
    ["dms", "rooms", "lfg", "comments", "gifts"].forEach(function (k) {
      if (!S[k]) S[k] = JSON.parse(JSON.stringify(SEED[k] || (k === "dms" || k === "rooms" ? {} : [])));
    });
  var st = 0;
  function save() {
    clearTimeout(st);
    st = setTimeout(flush, 200);
  }
  function flush() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }
  window.addEventListener("pagehide", flush);
  function today() {
    return VAMPQ.day ? VAMPQ.day(Date.now()) : new Date().toISOString().slice(0, 10);
  }
  function week() {
    return VAMPQ.week ? VAMPQ.week(today()) : today().slice(0, 7);
  }
  function rankOf(xp) {
    var n = 0;
    P.RANKS.forEach(function (r, i) {
      if (xp >= r[0]) n = i;
    });
    return n;
  }
  function theirRank(p) {
    var x = SEED.xp && SEED.xp[p.id];
    return x == null ? null : rankOf(x);
  }
  function meName() {
    return S.me ? S.me.name : "you";
  }
  function owns(id) {
    return !!S.inv[id];
  }
  function item(id) {
    return by(P.ITEMS, id);
  }
  function worn(kind) {
    return S.on[kind] ? item(S.on[kind]) : null;
  }

  // ---------- little pop-ups, one at a time, bottom middle ----------
  var toasts = [],
    toasting = false,
    tl = h("div", { class: "vt", role: "status", "aria-live": "polite" });
  document.body.appendChild(tl);
  function toast(ic, big, small) {
    toasts.push([ic, big, small]);
    nextToast();
  }
  function nextToast() {
    if (toasting || !toasts.length) return;
    toasting = true;
    var t = toasts.shift();
    tl.textContent = "";
    tl.appendChild(
      h(
        "div",
        { class: "vt-b" },
        icon(t[0], 32),
        h("div", null, h("b", { text: t[1] }), t[2] ? h("span", { text: t[2] }) : null),
      ),
    );
    setTimeout(function () {
      tl.textContent = "";
      toasting = false;
      setTimeout(nextToast, 160);
    }, 3200);
  }

  // =====================================================================
  //  GEMS, QUESTS, BADGES, RANKS
  // =====================================================================
  function feel(k) {
    window.dispatchEvent(new CustomEvent("vamp:feel", { detail: k })); // the lights on the menu
  }
  function gems(n, why, quiet) {
    S.gems = Math.max(0, S.gems + n);
    save();
    document.querySelectorAll("[data-gems]").forEach(function (e) {
      e.textContent = S.gems.toLocaleString();
    });
    if (n > 0 && !quiet) feel("good");
    if (n > 0 && why) toast("gem", "+" + n + " gems", why);
  }
  function xp(n) {
    var a = rankOf(S.xp);
    S.xp += n;
    var b = rankOf(S.xp);
    save();
    if (b > a) {
      toast("crown", P.RANKS[b][1], "New rank");
      if (P.RANKUP[b]) coffin(P.RANKUP[b], "for making " + P.RANKS[b][1]);
    }
  }
  function coffin(t, why) {
    S.drops.push(t);
    save();
    toast("ex", P.COFFINS[t].name, why || "It's waiting in the shop");
    marks();
  }
  function badge(id) {
    var b = by(P.BADGES, id);
    if (!b || S.badges[id]) return;
    S.badges[id] = Date.now();
    if (S.show.length < 3) S.show.push(id);
    save();
    toast(b.icon, b.hidden ? "Hidden badge: " + b.name : "Badge: " + b.name, b.how);
    feel("good");
    if (id === "champion") window.dispatchEvent(new CustomEvent("vamp:win"));
  }
  function qk(q) {
    return q.id + "@" + (q.per === "day" ? today() : week());
  }
  function qn(q) {
    var x = S.q[qk(q)];
    return x ? x.n : 0;
  }
  function count(ev, what) {
    side(ev, what); // what = the song or person, so one thing only counts once
    if (!ON || !S.me) return;
    P.QUESTS.forEach(function (q) {
      if (q.ev !== ev) return;
      var k = qk(q),
        x = S.q[k] || (S.q[k] = { n: 0, of: [], done: 0 });
      if (x.done || (what && x.of.indexOf(what) > -1)) return;
      if (what) x.of.push(what);
      x.n++;
      counted(q, x);
      if (x.n < q.goal) return;
      x.done = Date.now();
      gems(q.gems, q.title);
      xp(q.xp);
      if (q.drop) coffin(q.drop, q.title);
      if (q.per === "day") {
        count("days", today());
        if (
          P.QUESTS.filter(function (z) {
            return z.per === "day";
          }).every(function (z) {
            return (S.q[qk(z)] || {}).done;
          })
        )
          badge("regular");
      }
    });
    var keep = {};
    Object.keys(S.q).forEach(function (k) {
      var d = k.split("@")[1];
      if (d === today() || d === week()) keep[k] = S.q[k];
    });
    S.q = keep;
    save();
    var b = document.querySelector("[data-quests]");
    if (b) b.replaceWith(quests());
  }
  function quests() {
    // the "no music needed" half of the missions page
    var box = h(
      "section",
      { class: "mq", "data-quests": "1" },
      h(
        "div",
        { class: "mq-h" },
        h(
          "div",
          null,
          h("h2", { text: "Everybody's missions" }),
          h("p", { class: "dim", text: "No music needed. Show up for people and get paid in gems." }),
        ),
        h(
          "a",
          { class: "gemb", href: lk("shop") },
          img("gem", 24),
          h("b", { "data-gems": "1", text: S.gems.toLocaleString() }),
          h("span", { class: "sr", text: "gems. Open the shop" }),
        ),
      ),
    );
    if (!S.me) {
      box.appendChild(btn("btn", "SIGN IN AT THE FRONT DESK", welcome));
      return box;
    }
    [
      ["day", "Today"],
      ["week", "This week"],
    ].forEach(function (g) {
      var ul = h("ul", { class: "mq-l" });
      P.QUESTS.filter(function (q) {
        return q.per === g[0];
      }).forEach(function (q) {
        var n = Math.min(q.goal, qn(q)),
          done = n >= q.goal,
          r = h(
            "div",
            { class: "mq-r" },
            h("span", { class: "pay" }, img("gem", 20), String(q.gems)),
            q.drop
              ? h(
                  "span",
                  { class: "pay" },
                  coffinPic(q.drop, 0, 18),
                  h("span", { class: "sr", text: P.COFFINS[q.drop].name }),
                )
              : null,
          );
        var bar = h("span", { class: "pips", "aria-hidden": "true" });
        for (var i = 0; i < q.goal; i++) bar.appendChild(h("i", { class: i < n ? "on" : "" }));
        ul.appendChild(
          h(
            "li",
            { class: done ? "done" : "" },
            h(
              "div",
              { class: "tx" },
              h("b", { text: q.title }),
              h("span", { text: q.how }),
              bar,
              h("small", { text: done ? "done" : n + " of " + q.goal }),
            ),
            r,
            !done
              ? btn(
                  "btn ghost",
                  "GO",
                  function () {
                    guideTo(q, (S.q[qk(q)] || {}).of);
                  },
                  "Go do " + q.title,
                )
              : null,
          ),
        );
      });
      box.appendChild(h("h3", { text: g[1] }));
      box.appendChild(ul);
    });
    return box;
  }
  // =====================================================================
  //  SIDE QUESTS: somebody asks for a favor, you do it, then you go find whoever's paying
  // =====================================================================
  var SQ = K.SIDE || [],
    MAXS = 5;
  S.side = S.side || { on: {}, done: {}, last: 0 };
  S.tempo = S.tempo || {};
  function sideName(to) {
    return to === "lead"
      ? window.VAMPY && VAMPY.leadName
        ? VAMPY.leadName()
        : "the shift lead"
      : to === "tempo"
        ? "TEMPO"
        : K.real(to); // you can know a name before you know the face
  }
  function ready(q) {
    var x = S.side.on[q.id];
    return !!x && x.n >= q.goal;
  }
  function side(ev, what) {
    if (window.VAMPB) VAMPB.ev(ev, { what: what });
    if (!ON || !S.me) return;
    SQ.forEach(function (q) {
      var x = S.side.on[q.id];
      if (!x || q.ev !== ev || x.n >= q.goal || (q.of && q.of.indexOf(what) < 0) || (what && x.of.indexOf(what) > -1))
        return;
      if (what) x.of.push(what);
      x.n++;
      save();
      counted(q, x);
      if (x.n >= q.goal && q.ev !== "tempo") {
        toast("ex", "Go find " + sideName(q.to), q.title + " is done. They've got your money.");
        setTimeout(near, 1200);
      }
      redraw();
    });
  }
  function redraw() {
    var jb = document.querySelector("[data-job]");
    if (jb) {
      var nj = jobBox();
      if (nj) jb.replaceWith(nj);
    }
    var xb = document.querySelector("section[data-shoot]");
    if (xb && window.VAMPSHOOT) xb.replaceWith(VAMPSHOOT.box());
    var tb = document.querySelector("[data-train]");
    var mb = document.querySelector("[data-main]");
    if (mb) {
      var nm = mainBox();
      if (nm) mb.replaceWith(nm);
    }
    if (tb) {
      var nt = trainBox();
      if (nt) tb.replaceWith(nt);
    }
    var b = document.querySelector("section[data-side]");
    if (b) b.replaceWith(sideBox());
    marks();
  }
  function open_() {
    return Object.keys(S.side.on).length;
  }
  // =====================================================================
  //  WHERE TO GO: every kind of mission knows the page and the thing on it. guide.js draws the ring
  // =====================================================================
  var DID = {
    vote: "voted",
    voted: "voted",
    comment: "commented",
    react: "reacted",
    follow: "followed",
    group: "messages sent",
    song: "songs played",
    beat: "beats played",
    light: "LIGHT votes",
    vamp: "VAMP votes",
    open: "posts opened",
    "give-gem": "given",
    visit: "places checked",
    invite: "invited",
    met: "staff talked to",
    crew: "answered",
    star: "meteors caught",
    hider: "caught hiding",
    lights: "flipped",
    fetch: "picked up",
    days: "days",
    late: "nights",
    record: "recorded",
  };
  function seen_(of, t) {
    return (of || []).some(function (o) {
      return o === t || o === "u:" + t || o === "p:" + t;
    });
  }
  function first_(sel, ok, root) {
    var l = (root || document).querySelectorAll(sel);
    for (var i = 0; i < l.length; i++) if (l[i].getClientRects().length && (!ok || ok(l[i]))) return l[i];
    return null;
  }
  function songOf(e) {
    var c = e.closest(".fcard"),
      b = c && c.querySelector("[data-u]");
    return b
      ? N.D.uploads.filter(function (u) {
          return String(u.id) === b.dataset.u;
        })[0]
      : null;
  }
  function feedAll(f) {
    // the feed can be on another tab, or the grid. Put it back so there's something to point at
    return function () {
      var e = f();
      if (!e && location.hash === "#feed" && window.VAMPREEL && VAMPREEL.on()) {
        VAMPREEL.list(); // full screen doesn't have every button. The regular feed does
        return f();
      }
      if (!e && location.hash === "#feed") {
        var t = document.querySelector('#view .ftabs button[aria-label="list view"][aria-pressed="false"]');
        if (!t) t = document.querySelector("#view .ftabs button");
        if (t && t.getAttribute("aria-pressed") !== "true" && t.getAttribute("aria-selected") !== "true") t.click();
      }
      return e;
    };
  }
  function person_(w, say) {
    var tried = 0;
    return {
      say: say,
      find: function () {
        if (location.hash === "#feed" && window.VAMPREEL && VAMPREEL.on()) VAMPREEL.list(); // nobody walks around in full screen
        if (window.VAMPHOME && VAMPHOME.call) VAMPHOME.call();
        var a = K.hand && K.hand.first(w);
        if (!a && K.hand && Date.now() - tried > 2500) {
          tried = Date.now();
          a = K.hand.bring(w);
        }
        return a ? a.hit : null;
      },
    };
  }
  function whereTo(q, of) {
    var ev = q.ev,
      new_ = function (e) {
        var u = songOf(e);
        return !u || !(seen_(of, u.id) || seen_(of, u.title));
      };
    if (ev === "comment")
      return {
        go: "#feed",
        say: function (e) {
          return e.tagName === "INPUT" ? "Say something here" : "Tap here to comment";
        },
        find: feedAll(function () {
          return (
            first_(".fcard .un-f input", new_) ||
            first_(".fcard .rx.tx", function (e) {
              return /comment/.test(e.textContent + e.getAttribute("aria-label")) && new_(e);
            })
          );
        }),
      };
    if (ev === "give-gem")
      return {
        go: "#feed",
        say: "Give them some gems",
        find: feedAll(function () {
          return first_(".fcard .rx.tx", function (e) {
            return e.textContent.trim() === "give";
          });
        }),
      };
    if (ev === "react")
      return {
        go: "#feed",
        say: "Tap one of these",
        find: feedAll(function () {
          return first_(".fcard .un-r", function (e) {
            return !e.querySelector('.rx[aria-pressed="true"]');
          });
        }),
      };
    if (ev === "song" || ev === "beat")
      return {
        go: "#feed",
        say: "Press play on this one",
        find: feedAll(function () {
          return first_(".fcard [data-u]", function (e) {
            var u = songOf(e);
            return u && (u.type_slug === "beat") === (ev === "beat") && new_(e);
          });
        }),
      };
    if (ev === "vote" || ev === "voted")
      return {
        go: "#feed",
        say: "Tap a square. Top is LIGHT, bottom is VAMP",
        find: feedAll(function () {
          return first_(".fcard .wv-pad", new_);
        }),
      };
    if (ev === "light" || ev === "vamp")
      return {
        go: "#feed",
        say: ev === "light" ? "Vote up here, on the LIGHT side" : "Vote down here, on the VAMP side",
        find: feedAll(function () {
          return first_(ev === "light" ? ".wv .wv-h.l" : ".wv .wv-h.v") || first_(".wv-pad");
        }),
      };
    if (ev === "follow")
      return {
        go: "#artists",
        say: function (e) {
          return e.tagName === "BUTTON" ? "Follow them here" : "Open their page";
        },
        find: function () {
          return (
            first_("#view .prof .btn,#view .rowbtns .btn", function (e) {
              return e.textContent.trim() === "FOLLOW";
            }) ||
            first_('#view .ls a[href*="#p-"]', function (e) {
              return !S.follows[e.getAttribute("href").split("#p-")[1]];
            })
          );
        },
      };
    if (ev === "group")
      return {
        go: "#groups",
        say: function (e) {
          return e.tagName === "INPUT" ? "Say something here" : "Go in here";
        },
        find: function () {
          return (
            first_('#view input[placeholder^="message #"]') ||
            first_('#view a[href*="#groups-"]', function (e) {
              return !/lfg/.test(e.getAttribute("href"));
            })
          );
        },
      };
    if (ev === "open")
      return {
        go: "#explore",
        say: "Open one of these",
        find: function () {
          return first_("#view .exg a", function (e) {
            return !seen_(of, e.getAttribute("href").replace(/^.*#/, ""));
          });
        },
      };
    if (ev === "visit") {
      var nx = (q.of || []).filter(function (p) {
        return (of || []).indexOf(p) < 0;
      })[0];
      return {
        go: "#" + (nx || q.page),
        say: "Checked. Have a look around",
        find: function () {
          return first_("#view h1") || first_("#view h2");
        },
      };
    }
    if (ev === "lights")
      return {
        say: "Press the star",
        find: function () {
          return $("mode");
        },
      };
    if (ev === "met" || ev === "crew") return person_(null, "Tap to talk");
    if (ev === "fetch") return person_(q.ask, "They've got it. Tap to ask");
    if (ev === "days")
      return {
        go: "#missions",
        say: "Finish one of today's",
        find: function () {
          return first_("[data-quests] li:not(.done)");
        },
      };
    return null;
  }
  function guideTo(q, of, none) {
    // say true if there was somewhere to take you
    if (!window.VAMPGUIDE) return false;
    if (document.querySelector("dialog[open]")) N.closeDlg();
    if (q.ev === "invite") {
      invite(q);
      return true;
    }
    if (q.ev === "record")
      return (
        !!window.VAMPSESSION &&
        VAMPSESSION.open({
          done: function () {
            side("record", "session");
          },
        })
      );
    var w = whereTo(q, of);
    if (!w) return false;
    w.none = none; // it never turned up
    VAMPGUIDE.show(w);
    return true;
  }
  function counted(q, x) {
    if (!window.VAMPGUIDE) return;
    VAMPGUIDE.stop();
    VAMPGUIDE.pop({
      title: q.title,
      n: x.n,
      goal: q.goal,
      did: DID[q.ev] || "done",
      over: q.to ? "Now go find " + sideName(q.to) : "+" + q.gems + " gems",
      next: whereTo(q, x.of)
        ? function () {
            guideTo(q, x.of);
          }
        : null,
    });
  }
  function takeSide(id) {
    if (needName()) return;
    var q = by(SQ, id);
    if (!q || S.side.on[id] || open_() >= MAXS) return;
    S.side.on[id] = { n: 0, of: [], t: Date.now() };
    save();
    redraw();
    marks();
    toast("ex", "New side mission", q.title);
    var h0 = location.hash.slice(1);
    if (q.ev === "visit") side("visit", h0 === "championships" ? "missions" : h0);
    // straight to the thing they asked for. If it isn't something you can point at, the mission itself
    setTimeout(
      function () {
        if (
          ready(q) ||
          !guideTo(q, S.side.on[id] ? S.side.on[id].of : [], function () {
            showQuest(id);
          })
        )
          showQuest(id);
      },
      q.ev === "record" ? 3200 : 1500,
    ); // let him finish his sentence first
  }
  function showQuest(id) {
    // straight to the quests tab, with the new one lit up
    if (document.querySelector("dialog[open]")) N.closeDlg();
    if (location.hash !== "#missions") location.hash = "#missions";
    var tries = 0;
    setTimeout(function look() {
      var li = document.querySelector('.sideq [data-q="' + id + '"]');
      if (!li) {
        if (++tries < 20) setTimeout(look, 100);
        return;
      }
      var r = li.getBoundingClientRect();
      window.scrollBy({ top: r.top - innerHeight * 0.32, behavior: CALM ? "auto" : "smooth" });
      li.classList.add("fresh");
      setTimeout(function () {
        li.classList.remove("fresh");
      }, 3200);
    }, 260);
  }
  function isDay() {
    var hr = VAMPT.hour();
    return hr >= 8 && hr < 20;
  }
  function likes(q) {
    return !q.needs || (window.VAMPB && VAMPB.pts(q.needs[0]) >= q.needs[1]);
  }
  function free_(q) {
    if ((q.ch && S.side.done[q.id]) || (q.after && !S.side.done[q.after]) || !likes(q)) return false;
    return (
      !S.side.on[q.id] &&
      !(q.ev === "fetch" && !(K.present && K.present()[q.ask] != null)) &&
      Date.now() - (S.side.done[q.id] || 0) > 5 * 864e5 &&
      !(q.day && !isDay()) &&
      !(q.night && isDay())
    );
  }
  function offerTree(q) {
    return {
      id: "side-" + q.id,
      who: q.from,
      when: "side",
      nodes: {
        start: {
          say: q.offer,
          mood: "ex",
          pick: [q.catch ? [q.ask1, "catch"] : ["I'm in", "yes", "side:" + q.id], ["What's it pay?", "pay"]],
        },
        catch: {
          say: q.catch || "",
          mood: "dots",
          pick: [
            ["Aight, I got it", "yes", "side:" + q.id],
            ["Pass", "no"],
          ],
        },
        pay: {
          say: q.pay,
          mood: "gem",
          pick: [
            ["Okay, I'm in", "yes", "side:" + q.id],
            ["Pass", "no"],
          ],
        },
        yes: { say: q.yes, mood: "spark" },
        no: { say: q.no, mood: "dots" },
      },
    };
  }
  // somebody else has the thing. You ask them for it, then take it back
  function fetch_(w) {
    if (!ON || !S.me) return null;
    var q = Object.keys(S.side.on)
      .map(function (i) {
        return by(SQ, i);
      })
      .filter(function (z) {
        return z && z.ev === "fetch" && z.ask === w && !ready(z);
      })[0];
    return q
      ? {
          say: q.hand,
          done: function () {
            if (!S.side.on[q.id]) return;
            S.side.on[q.id].n = q.goal;
            save();
            redraw();
            toast("ex", "You got it: " + q.item, "Take it back to " + sideName(q.to));
            setTimeout(near, 1500);
          },
        }
      : null;
  }
  // ---------- getting people to join. You write them something, in your own app, to somebody you know ----------
  var INV = [
    "yo {name}, there's a site where people vote on the exact part of your song that hits. a purple dinosaur runs it. vampmusic.net",
    "{name}. you still make music? don't lie. vampmusic.net, it's free, the front desk is a vampire",
    "{name} I put your name on a list. it's a good list. vampmusic.net",
    "okay {name} hear me out. songs, votes, cash championships, and a king who's scared of a microwave. vampmusic.net",
  ];
  function invite(q) {
    var nm = h("input", { type: "text", id: "inv-n", maxlength: 24, autocomplete: "off" }),
      ms = h("textarea", { id: "inv-m", rows: 4 }),
      note = h("p", { class: "dim small", role: "status", text: "Change any of it. It should sound like you." }),
      k = Math.floor(Math.random() * INV.length),
      own = false;
    function fill() {
      if (!own) ms.value = INV[k].replace("{name}", nm.value.trim() || "...");
    }
    var more = h("div");
    function sent() {
      var name = nm.value.trim(),
        who = name.toLowerCase();
      if (!who) return;
      S.list = S.list || {};
      if (S.list[who]) {
        note.textContent = name + " is already on the list. Somebody new counts.";
        return;
      }
      S.list[who] = Date.now();
      save();
      side("invite", who);
      note.textContent = name + " is on the list.";
      nm.value = "";
      own = false;
      k = (k + 1) % INV.length;
      if (ready(q) || !S.side.on[q.id])
        setTimeout(function () {
          N.closeDlg();
        }, 1800);
    }
    nm.addEventListener("input", fill);
    ms.addEventListener("input", function () {
      own = true;
    });
    fill();
    N.shell(q.title, [
      h(
        "div",
        { class: "row2" },
        K.CAST[q.from] ? K.pic({ who: q.from, anim: "talk", size: 84 }) : null,
        h("p", { text: q.how + " Send it yourself, to somebody you actually know." }),
      ),
      h("div", { class: "fld" }, h("label", { for: "inv-n", text: "WHO IS IT FOR? (FIRST NAME)" }), nm),
      h("div", { class: "fld" }, h("label", { for: "inv-m", text: "WHAT YOU'RE SENDING" }), ms),
      h(
        "div",
        { class: "rowbtns" },
        btn("btn", "SEND IT", function () {
          var who = nm.value.trim();
          if (!who) {
            note.textContent = "Who's it for? They need a name on the list.";
            nm.focus();
            return;
          }
          VAMPSHARE.open({ title: "VAMP", text: ms.value }, sent, function () {
            // no share sheet here, so the links go right under the message
            more.textContent = "";
            more.appendChild(VAMPSHARE.links({ title: "VAMP", text: ms.value, bare: true }, sent));
            more.scrollIntoView({ block: "nearest" });
          });
        }),
        btn("btn ghost", "ANOTHER ONE", function () {
          k = (k + 1) % INV.length;
          own = false;
          fill();
        }),
      ),
      more,
      note,
      h("p", {
        class: "dim small",
        text: "Sending it is what counts for now. Once accounts are on, it'll count when they join. If they ask, yes, you get gems for it.",
      }),
    ]);
  }
  function wants(who) {
    // does somebody have a favor to ask? Puts the ! over their head
    if (ON && S.me && window.VAMPSHOOT && VAMPSHOOT.from(who)) return true;
    return (
      ON &&
      !!S.me &&
      open_() < MAXS &&
      SQ.some(function (q) {
        return q.from === who && K.met(who) && free_(q);
      })
    );
  }
  function offer(who, force) {
    var ph = ON && S.me && window.VAMPSHOOT && (force || Date.now() - S.side.last > 60000) && VAMPSHOOT.offer(who);
    if (ph) {
      S.side.last = Date.now();
      save();
      return ph;
    }
    if (!ON || !S.me || open_() >= MAXS || (!force && Date.now() - S.side.last < 60000)) return null;
    var l = SQ.filter(function (q) {
      return who.indexOf(q.from) > -1 && K.met(q.from) && free_(q);
    });
    if (!l.length) return null;
    var big = l.filter(function (q) {
      return q.ch || (q.top && !S.side.done[q.id]);
    });
    S.side.last = Date.now();
    save();
    var ppl = l.filter(function (q) {
      return q.ev === "invite" || q.ev === "fetch";
    });
    return offerTree(big[0] || pick(ppl.length && Math.random() < 0.75 ? ppl : l));
  }
  function paid(q) {
    delete S.side.on[q.id];
    S.side.done[q.id] = Date.now();
    S.side.count = (S.side.count || 0) + 1;
    gems(q.gems, q.title);
    xp(q.xp);
    if (window.VAMPB) VAMPB.ev(q.ch ? "main-done" : "side-done", { giver: q.from, payer: q.to });
    if (q.crowns) {
      S.show = S.show || [];
      badge("heir");
      toast("crown", "You wore the crown", "Eight lessons. He's never finished them with anybody");
    } else if (q.arc) toast("crown", "Lesson " + q.ch + " done", "The king has another one when he likes you enough");
    else if (q.gives) {
      S.room = S.room || {};
      S.room.big = true;
      toast("crown", "Studio B is yours", "Your studio just doubled in size");
      badge("studio-b");
    } else if (q.ch) toast("q", "Chapter " + q.ch + " done", "The next one's in your missions tab");
    if (S.side.count === 1) badge("freelancer");
    if (S.side.count === 5) {
      badge("fixer");
      coffin("blood", "for five side missions");
    }
    // everybody's in: the crew you've helped remembers it
    if (S.side.count === 12) coffin("night", "for twelve side missions");
    save();
    promote();
    redraw();
  }
  // ---------- your job. You start as the intern and the staff moves you up (job-lines.js) ----------
  var JB = K.JOBS || [];
  function jobPts() {
    var big = SQ.filter(function (q) {
      return q.ch && S.side.done[q.id];
    }).length;
    return (S.side.count || 0) + big * 2 + Object.keys(S.shots || {}).length * 3; // a photo job counts like a chapter
  }
  function jobNo() {
    var n = 0,
      p = jobPts();
    JB.forEach(function (j, i) {
      if (p >= j.at) n = i;
    });
    return n;
  }
  function titles() {
    // everything you've earned the right to be called
    var l = JB.slice(0, jobNo() + 1).map(function (j) {
      return j.title;
    });
    if (S.badges.heir) l.push("The Heir");
    if (S.badges.champion) l.push("Champion");
    return l;
  }
  function job() {
    if (!S.me || !JB.length) return "";
    var l = titles();
    return S.title && l.indexOf(S.title) > -1 ? S.title : l[l.length - 1];
  }
  function nameJob() {
    document.querySelectorAll("[data-jobname]").forEach(function (e) {
      e.textContent = job();
    });
  }
  // shot: you just finished a photo job, { who, say, title }. That's a raise even when the job stays the same
  function promote(shot) {
    var n = jobNo(),
      n0 = Math.min(S.job || 0, n),
      up = n > (S.job || 0),
      PY = window.VAMPPAY;
    if (!S.me || (!up && !shot)) return;
    var j = JB[n],
      sum = shot && PY ? PY.shot : 0;
    if (up) {
      for (var i = n0 + 1; i <= n; i++) sum += JB[i].gems || 0;
      S.job = n;
      S.title = "";
    }
    save();
    if (sum) gems(sum, null);
    nameJob();
    marks();
    if (PY) {
      PY.tell({
        promo: up,
        title: up ? j.title : shot.title,
        who: up ? j.who : shot.who,
        say: up ? j.say : shot.say,
        was: PY.rate(n0, Object.keys(S.shots || {}).length - (shot ? 1 : 0)),
        now: PY.rate(n),
        gems: sum,
      });
      return;
    }
    toast("crown", j.title, "New job. It's on your door now");
    // whoever decided it comes and tells you
    (function tell_(k) {
      setTimeout(
        function () {
          if (K.near && K.near(j.who, j.say, "crown")) return;
          if (k < 60) tell_(k + 1);
        },
        k ? 1500 : 3600,
      );
    })(0);
  }
  function jobBox() {
    if (!S.me || !JB.length) return null;
    var n = jobNo(),
      p = jobPts(),
      j = JB[n],
      x = JB[n + 1],
      T = titles(),
      bar = h(
        "div",
        {
          class: "jb-b",
          role: "img",
          "aria-label": x ? p - j.at + " of " + (x.at - j.at) + " to " + x.title : "Top job",
        },
        h("i"),
      );
    bar.firstChild.style.width = (x ? ((p - j.at) / (x.at - j.at)) * 100 : 100) + "%";
    return h(
      "section",
      { class: "mq jobx", "data-job": "1" },
      h(
        "div",
        { class: "jb-t" },
        K.pic({ who: j.who, anim: "wave", size: 84 }),
        h(
          "div",
          null,
          h("small", { class: "dim", text: "Your job here" }),
          h("h2", { text: job() }),
          h("p", {
            class: "dim",
            text: x
              ? "Next is " +
                x.title +
                ". " +
                (x.at - p) +
                " to go. A favor counts as 1, a story chapter or a lesson counts as 3."
              : "There's nothing above this. People bring you the coffee now.",
          }),
          bar,
          window.VAMPPAY ? VAMPPAY.box() : null,
        ),
      ),
      h(
        "ol",
        { class: "jb-l", tabindex: "0", "aria-label": "Jobs here, lowest first" },
        JB.map(function (q, i) {
          return h(
            "li",
            { class: i < n ? "got" : i === n ? "now" : "" },
            h("i", { "aria-hidden": "true" }),
            h("span", { text: q.title }),
            q.pay ? h("small", { text: q.pay + " an hour" }) : null,
          );
        }),
      ),
      T.length > 1
        ? h(
            "div",
            { class: "jb-p" },
            h("small", { class: "dim", text: "What people call you" }),
            h(
              "div",
              { class: "rowbtns" },
              T.map(function (t) {
                var b = btn("chipb", t, function () {
                  S.title = t;
                  save();
                  redraw();
                  marks();
                  nameJob();
                });
                b.setAttribute("aria-pressed", t === job() ? "true" : "false");
                return b;
              }),
            ),
          )
        : null,
    );
  }
  // what somebody has going on with you right now, for the tag by their name
  function taskOf(w) {
    if (!ON || !S.me) return null;
    var ids = Object.keys(S.side.on)
        .map(function (i) {
          return by(SQ, i);
        })
        .filter(Boolean),
      pay = ids.filter(function (q) {
        return q.to === w && ready(q);
      })[0],
      on = ids.filter(function (q) {
        return q.from === w && !ready(q);
      })[0];
    if (pay) return { kind: "pay", id: pay.id, text: "Owes you " + pay.gems + " gems", title: pay.title };
    if (on)
      return {
        kind: "on",
        id: on.id,
        text: on.title + " · " + S.side.on[on.id].n + " of " + on.goal,
        title: on.title,
        how: on.how,
      };
    return wants(w) ? { kind: "wants", text: "Needs a favor" } : null;
  }
  function goTask(id) {
    function show(k) {
      var e = document.querySelector('[data-q="' + id + '"]') || document.querySelector("section[data-side]");
      if (!e) {
        if (k < 12) setTimeout(show, 120, k + 1);
        return;
      }
      e.scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" });
      e.classList.remove("ping");
      void e.offsetWidth;
      e.classList.add("ping");
    }
    if (location.hash !== "#missions") location.hash = "#missions";
    setTimeout(show, 160, 0);
  }
  function claimFor(who) {
    var q = SQ.filter(function (x) {
      return x.to === who && ready(x);
    })[0];
    return q
      ? {
          say: q.claim,
          done: function () {
            if (ready(q)) paid(q);
          },
        }
      : null;
  }
  function at() {
    // championships and missions share one page, so they count as the same place
    var p = location.hash.slice(1).split("-")[0] || "news";
    return p === "championships" ? "missions" : p;
  }
  function near() {
    // are you on the page where somebody's waiting to pay you?
    var h0 = at();
    var q = SQ.filter(function (x) {
      return ready(x) && x.page === h0 && K.CAST[x.to];
    })[0];
    if (!q || !K.wait) return;
    if (!K.wait(q.to))
      setTimeout(function () {
        if (at() === h0) near();
      }, 2500);
  }
  window.addEventListener("hashchange", function () {
    var h0 = location.hash.slice(1);
    side("visit", at());
    if (/^explore-/.test(h0)) side("open", h0);
    setTimeout(near, 900);
  });
  window.addEventListener("vamp:moment", function (e) {
    var d = e.detail;
    if (d.type === "play" && d.song) side(d.song.type === "beat" ? "beat" : "song", d.song.title);
  });
  var lastMode = document.documentElement.dataset.mode;
  window.addEventListener("vampcolor", function () {
    var m = document.documentElement.dataset.mode;
    if (m !== lastMode) {
      lastMode = m;
      side("lights");
    }
  });
  function leadTap() {
    // tapping whoever's asleep up top: money first, then maybe a favor, then the tour
    if (!ON || !S.me || !window.VAMPY.speak) return false;
    var p = claimFor("lead");
    if (p) return VAMPY.speak(p.say, p.done);
    if (Math.random() < 0.35 && localStorage.getItem("vampy-toured")) {
      var t = offer(["lead"]);
      if (t) {
        leadAsk(by(SQ, t.id.slice(5)));
        return true;
      }
    }
    return false;
  }
  function leadAsk(q) {
    var n = window.VAMPY.leadName();
    N.shell(n + " needs a favor", [
      h("div", { class: "row2" }, VAMPY.emote("talk"), h("p", { text: q.offer })),
      h("p", { class: "dim", text: q.how + " Pays " + q.gems + " gems. " + q.pay }),
      h(
        "div",
        { class: "rowbtns" },
        btn("btn", "I'M IN", function () {
          N.closeDlg();
          takeSide(q.id);
          setTimeout(function () {
            VAMPY.speak(q.yes);
          }, 500);
        }),
        btn("btn ghost", "NOT TODAY", function () {
          N.closeDlg();
          setTimeout(function () {
            VAMPY.speak(q.no);
          }, 400);
        }),
      ),
    ]);
  }
  // the news it carries: whoever won last, or what's closing next
  function winner() {
    var l = (D.missions || [])
      .filter(function (m) {
        return m.winner_profile_id && m.winner_announced_at;
      })
      .sort(function (a, b) {
        return a.winner_announced_at < b.winner_announced_at ? 1 : -1;
      })[0];
    if (!l) return null;
    var p = person(l.winner_profile_id);
    return p
      ? {
          id: l.id,
          go: "#m-" + l.slug,
          say:
            "News. " +
            p.display_name +
            " won " +
            l.title +
            ". I saw it from up there. The king did the whole kneeling thing.",
        }
      : null;
  }
  function tempoBack() {
    // it just put itself back together. A few gems fell out, once a day
    if (!ON || !S.me || S.tempoBoom === today()) return pick(K.TEMPO.back);
    S.tempoBoom = today();
    gems(10, "Fell out of TEMPO");
    save();
    return "Did you see that? They do it every time I owe somebody. Here, ten gems fell out of me. Finders keepers.";
  }
  // catching TEMPO: six good ones a day, then it's just company
  function tempo() {
    if (!ON || !S.me) return null;
    var T = K.TEMPO,
      d = S.tempo.day === today() ? S.tempo : (S.tempo = { day: today(), n: 0, cof: 0 }),
      r = Math.random(),
      p = claimFor("tempo");
    if (p) {
      p.done();
      return { say: p.say };
    }
    side("tempo");
    p = claimFor("tempo");
    if (p) {
      p.done();
      return { say: p.say };
    }
    if (d.n === 0) badge("sky");
    if (!S.tempo0) {
      S.tempo0 = Date.now();
      d.n++;
      gems(25, "From TEMPO, for saying hi");
      save();
      return {
        say: "First time? Here, hold these. Twenty-five gems. Everybody gets some the first time. I carry the news, too, so check with me.",
      };
    }
    var w0 = winner();
    if (w0 && S.tempoNews !== w0.id) {
      S.tempoNews = w0.id;
      save();
      return {
        say: w0.say,
        cta: "see the championship",
        act: function () {
          location.hash = w0.go;
        },
      };
    }
    d.n++;
    save();
    if (d.n === 1) {
      // the first one of the day always pays
      gems(10, "First catch of the day");
      return { say: pick(T.gems) };
    }
    if (d.n > 8) return { say: pick(T.facts) };
    if (r < 0.34 && open_() < MAXS) {
      var l = SQ.filter(function (q) {
        return q.from === "tempo" && free_(q);
      });
      if (l.length) {
        var q = pick(l),
          yes = function () {
            takeSide(q.id);
            return { say: q.yes };
          },
          no = function () {
            return { say: q.no };
          };
        return {
          say: q.offer,
          pick: [
            ["I'm in", yes],
            [
              "What's it pay?",
              function () {
                return {
                  say: q.pay,
                  pick: [
                    ["Okay, I'm in", yes],
                    ["Pass", no],
                  ],
                };
              },
            ],
          ],
        };
      }
    }
    if (r > 0.72) {
      xp(5);
      return { say: pick(T.facts) };
    }
    return { say: pick(T.facts) };
  }
  // STARDUST: what TEMPO leaves behind when it blows up. The first one of the day has gems in it
  function dust(at) {
    if (!window.VAMPFX || !VAMPFX.dust) return;
    var paid_ = !S.me || S.dustDay === today(),
      small = innerWidth < 700,
      n = small ? 34 : 60,
      won = 0,
      tag = h("span", { text: "Sweep up the stardust" }),
      box = h("div", { class: "sweep", role: "status" }, tag),
      d = VAMPFX.dust({
        at: at,
        n: n,
        gems: small ? 9 : 14,
        get: function (gem, left) {
          if (gem && !paid_) won += 5;
          tag.textContent = (won ? won + " gems, " : "") + left + " left";
        },
        done: function (got, all_) {
          box.remove();
          if (won) {
            S.dustDay = today();
            if (all_) won += 15;
            gems(won, all_ ? "Every last speck of TEMPO" : "Stardust");
          } else if (got)
            toast("spark", all_ ? "All of it" : "Stardust", "It gets everywhere. You'll find some in your shoe");
          if (got) xp(5);
          side("dust");
        },
      });
    box.appendChild(
      btn("", "Get all of it", function () {
        d.all();
      }),
    );
    document.body.appendChild(box);
  }
  // METEORS. What's inside is picked before it flies, so its color can tell you. They barely slow down for you, so what's inside is good. Three coffins a day at most, and the first catch of the day always has one.
  var STAR_ODDS = [
    ["king", 6],
    ["night", 20],
    ["blood", 40],
    ["pine", 34],
  ];
  function starDay() {
    return S.star && S.star.day === today() ? S.star : { day: today(), n: 0, cof: 0 };
  }
  function starPlan() {
    var d = starDay(),
      r = Math.random() * 100,
      i;
    if (!S.me || d.cof >= 3 || (d.n > 0 && Math.random() > 0.6)) return "gems";
    for (i = 0; i < STAR_ODDS.length; i++) {
      r -= STAR_ODDS[i][1];
      if (r < 0) return STAR_ODDS[i][0];
    }
    return "pine";
  }
  function star(kind) {
    if (needName()) return;
    var d = (S.star = starDay()),
      first = !d.n,
      t = P.COFFINS[kind] && d.cof < 3 ? kind : first ? "pine" : null;
    d.n++;
    side("star");
    if (first) badge("wish");
    if (t) {
      d.cof++;
      S.drops.push(t);
      save();
      marks();
      prize(t);
    } else gems(d.n <= 4 ? 5 : 1, "You caught it");
    save();
  }
  var TIER = { pine: "common", blood: "rare", night: "cursed", king: "royal" };
  function prize(t) {
    var r = P.RARITY[TIER[t]];
    N.shell("you caught it", [
      h(
        "div",
        { class: "row2 prz r-" + TIER[t] },
        coffinPic(t, 0, 96),
        h(
          "div",
          null,
          h("span", { class: "rar", text: r[0] }),
          h("b", { text: P.COFFINS[t].name }),
          h("p", { text: "It was inside. Don't ask how it breathes in there." }),
        ),
      ),
      h(
        "div",
        { class: "rowbtns" },
        btn("btn", "OPEN IT", function () {
          N.closeDlg();
          openCoffin(S.drops.lastIndexOf(t));
        }),
        btn("btn ghost", "SAVE IT", N.closeDlg),
      ),
      oddsNote(),
    ]);
  }
  function oddsNote() {
    return h(
      "p",
      { class: "dim small" },
      "Earned, never sold. ",
      h("a", { href: lk("shop"), on: { click: N.closeDlg }, text: "See the odds in the shop" }),
      ".",
    );
  }
  function sideBox() {
    var box = h(
      "section",
      { class: "mq sideq", "data-side": "1" },
      h(
        "div",
        { class: "mq-h" },
        h(
          "div",
          null,
          h("h2", { text: "Side missions" }),
          h("p", { class: "dim", text: "Favors for people around here. Finish one and go find whoever's paying." }),
        ),
      ),
    );
    var ids = Object.keys(S.side.on),
      bd = wanted();
    if (bd) box.appendChild(bd);
    if (!ids.length && bd) return box;
    if (!ids.length) {
      box.appendChild(
        h(
          "div",
          { class: "row2" },
          K.pic({ who: "dino", anim: "look", fx: "q", size: 84 }),
          h("p", {
            text: "Nobody needs anything right now. Talk to whoever walks by, wake up the shift lead, or catch TEMPO when it flies through.",
          }),
        ),
      );
      return box;
    }
    var ul = h("ul", { class: "mq-l" });
    ids
      .map(function (i) {
        return by(SQ, i);
      })
      .filter(Boolean)
      .forEach(function (q) {
        var x = S.side.on[q.id],
          done = ready(q),
          bar = h("span", { class: "pips", "aria-hidden": "true" }),
          big = q.goal > 8;
        for (var i = 0; i < (big ? 10 : q.goal); i++)
          bar.appendChild(h("i", { class: i < (big ? Math.floor((x.n / q.goal) * 10) : x.n) ? "on" : "" }));
        ul.appendChild(
          h(
            "li",
            { class: done ? "pay" : "", "data-q": q.id },
            K.CAST[done ? q.to : q.from]
              ? K.pic({ who: done ? q.to : q.from, anim: done ? "wave" : "idle", fx: done ? "gem" : null, size: 60 })
              : h(
                  "span",
                  { class: "sq-l", "aria-hidden": "true" },
                  (done ? q.to : q.from) === "tempo" ? icon("spark", 48) : icon(isDay() ? "spark" : "moon", 48),
                ),
            h(
              "div",
              { class: "tx" },
              h("b", { text: done ? "Go find " + sideName(q.to) : q.title }),
              h("span", {
                text: done
                  ? "Talk to them to get paid. Hint: " + q.hint.charAt(0).toLowerCase() + q.hint.slice(1)
                  : q.how,
              }),
              bar,
              h("small", { text: done ? q.title + ", done" : x.n + " of " + q.goal + " · for " + sideName(q.from) }),
              done
                ? K.CAST[q.to]
                  ? btn("btn", "TAKE ME TO THEM", function () {
                      location.hash = "#" + q.page;
                      setTimeout(near, 500);
                      VAMPGUIDE.show(person_(q.to, "They've got your money"));
                    })
                  : null
                : whereTo(q, x.of) || q.ev === "invite" || q.ev === "record"
                  ? btn(
                      "btn",
                      q.ev === "invite" ? "WRITE THE INVITE" : q.ev === "record" ? "GO TO THE STUDIO" : "SHOW ME WHERE",
                      function () {
                        guideTo(q, x.of);
                      },
                    )
                  : null,
            ),
            h("div", { class: "mq-r" }, h("span", { class: "pay" }, img("gem", 20), String(q.gems))),
            done
              ? null
              : btn(
                  "lnk",
                  "drop it",
                  function () {
                    if (window.VAMPB) VAMPB.ev("side-drop", { giver: q.from });
                    delete S.side.on[q.id];
                    save();
                    redraw();
                  },
                  "Drop " + q.title,
                ),
          ),
        );
      });
    box.appendChild(ul);
    return box;
  }
  // people who are here right now and want something. Tap one and they'll come ask you
  function wanted() {
    var on = K.present ? K.present() : {},
      l = Object.keys(K.CAST).filter(function (w) {
        return on[w] != null && wants(w);
      });
    if (!l.length || open_() >= MAXS) return null;
    return h(
      "div",
      { class: "qb" },
      h("b", { text: "Looking for help right now" }),
      h(
        "ul",
        null,
        l.map(function (w) {
          var b = h(
            "button",
            { type: "button" },
            K.pic({ who: w, anim: "wave", fx: "ex", size: 72 }),
            h("span", { text: K.CAST[w].name }),
          );
          b.addEventListener("click", function () {
            if (needName() || (K.locked && K.locked())) return;
            var t = offer([w], true);
            if (t) K.askTree(t);
          });
          return h("li", null, b);
        }),
      ),
    );
  }
  // the main story and the king's training: where you are, and what the next chapter is waiting on
  function mainBox() {
    var b = arcBox(K.MAIN || [], {
      title: "The key to Studio B",
      intro: "There's a locked room upstairs. Everybody has a theory.",
      unit: "Chapter",
      units: "chapters",
      over: ["You found it. It's yours. ", h("a", { href: lk("studio"), text: "Go upstairs" }), "."],
    });
    if (b) b.setAttribute("data-main", "1");
    return b;
  }
  function trainBox() {
    var b = arcBox(K.TRAIN || [], {
      title: "The training of a king",
      intro: "King Vamp is looking for an heir. Eight lessons. Most people quit at one.",
      unit: "Lesson",
      units: "lessons",
      over: ["You wore the crown for one more second than he said you could. He still brings it up."],
    });
    if (b) b.setAttribute("data-train", "1");
    return b;
  }
  function arcBox(M, W) {
    if (!M.length || !S.me) return null;
    var n = M.filter(function (q) {
        return S.side.done[q.id];
      }).length,
      q = M[n],
      pips = h(
        "span",
        { class: "pips", "aria-hidden": "true" },
        M.map(function (_, i) {
          return h("i", { class: i < n ? "on" : "" });
        }),
      ),
      box = h(
        "section",
        { class: "mq story" },
        h(
          "div",
          { class: "mq-h" },
          h(
            "div",
            null,
            h("h2", { text: W.title }),
            h("p", { class: "dim", text: n ? n + " of " + M.length + " " + W.units + " done" : W.intro }),
            pips,
          ),
        ),
      );
    if (!q) {
      box.appendChild(h.apply(null, ["p", null].concat(W.over)));
      return box;
    }
    var on = S.side.on[q.id],
      who = K.CAST[q.from],
      p = window.VAMPB ? VAMPB.pts(q.from) : 0,
      ok = p >= q.needs[1],
      here = K.present && K.present()[q.from] != null;
    box.appendChild(
      h(
        "div",
        { class: "row2" },
        K.pic({ who: q.from, anim: ok ? "wave" : "idle", size: 84, fx: ok && !on ? "ex" : null }),
        h(
          "div",
          null,
          h("b", { text: W.unit + " " + q.ch + ": " + q.title }),
          h("p", {
            text: on
              ? "You're on it. It's in your side missions."
              : ok
                ? here
                  ? who.name + " wants to talk to you about it."
                  : who.name + " wants to talk to you, but they're not on shift right now."
                : who.name +
                  " has to call you " +
                  K.TIERS.filter(function (x) {
                    return x[0] <= q.needs[1];
                  })
                    .pop()[1]
                    .toLowerCase() +
                  " first.",
          }),
        ),
      ),
    );
    if (!on && ok && here && open_() < MAXS)
      box.appendChild(
        btn("btn", "GO TALK TO " + who.name, function () {
          if (K.locked && K.locked()) return;
          S.side.last = Date.now();
          save();
          K.askTree(offerTree(q));
        }),
      );
    else if (!on && !ok)
      box.appendChild(
        btn("btn ghost", "WHAT DO THEY LIKE?", function () {
          VAMPB.open(q.from);
        }),
      );
    return box;
  }
  // things the rest of the site tells us about
  window.addEventListener("vamp:vote", function (e) {
    if (!ON || !S.me) return;
    var id = e.detail.id;
    count("vote", id);
    side("voted", id);
    side(e.detail.up ? "light" : "vamp");
    S.voted[id] = (S.voted[id] || 0) + 1;
    if (e.detail.all) badge("bloodthirsty");
    if (Object.keys(S.voted).length === 10) badge("critic");
    save();
  });
  window.addEventListener("vamp:caught", function (e) {
    if (!ON) return;
    if (S.caught.indexOf(e.detail) < 0) S.caught.push(e.detail);
    side("hider");
    if (S.caught.length === 3) badge("found-you");
    save();
  });

  // =====================================================================
  //  WHO YOU ARE NEXT TO PEOPLE'S NAMES
  // =====================================================================
  function works(p) {
    return !!(p && (p.open_to_work || (SEED.work && SEED.work[p.id])));
  }
  function champ(p) {
    return (
      p &&
      D.missions.some(function (m) {
        return m.winner_profile_id === p.id;
      })
    );
  }
  function crown(label) {
    return h(
      "span",
      { class: "champ", title: label || "Champion" },
      img("crown", 20),
      h("span", { class: "sr", text: "Champion. " }),
    );
  }
  function mark(p) {
    return [champ(p) ? crown() : null, ON && works(p) ? h("span", { class: "work", text: "looking for work" }) : null];
  }
  function face(p, size, frame) {
    // p = a profile, or "me"
    var me = p === "me",
      nm = me ? meName() : p.display_name,
      a = N.avatarFor(nm, me ? null : p),
      f = me ? worn("frame") : frame ? item(frame) : SEED.frames && SEED.frames[p.id] && item(SEED.frames[p.id]);
    a.classList.add("fc-" + (size || "m"));
    if (me && window.VAMPROOM) {
      a.textContent = "";
      a.appendChild(VAMPROOM.head());
    }
    if (f) a.classList.add(f.css);
    return a;
  }
  function meTag() {
    var n = worn("name");
    return h("b", { class: n ? n.css : "", text: meName() });
  }
  function person(id) {
    return N.profileById(id);
  }

  // =====================================================================
  //  FRONT DESK: a few questions before you walk in
  // =====================================================================
  // her behind the counter. Same pictures as everywhere else (art/crew.png, first row), at the same size as the room
  function deskGirl() {
    var e = h("div", { class: "dk-girl", role: "img", "aria-label": "Vamp Girl" }),
      cv = h("canvas", { width: 120, height: 144 }),
      fx = h("i", { class: "dk-fx" }),
      g = cv.getContext("2d"),
      pic = new Image(),
      t = 0,
      on = false,
      happy = 0,
      k = 0;
    e.appendChild(cv);
    e.appendChild(fx);
    function f(n) {
      g.clearRect(0, 0, 120, 144);
      if (pic.naturalWidth) g.drawImage(pic, n * 120, 0, 120, 144, 0, 0, 120, 144);
    }
    function step() {
      // talking, a little wave when something's good, and otherwise breathing, blinking and looking around
      k++;
      if (happy > 0) {
        happy--;
        f([17, 18, 19, 18][k % 4]);
      } else if (on) f([5, 6, 7, 8][k % 4]);
      else f(k % 26 === 0 ? 4 : k % 90 > 82 ? 9 : k % 90 > 60 && k % 90 < 66 ? 10 : [0, 1, 2, 3][(k >> 1) % 4]);
    }
    pic.onload = function () {
      f(0);
    };
    pic.src = "art/crew.png?v=20261237";
    if (!CALM)
      t = setInterval(function () {
        if (!e.isConnected && k > 20) {
          clearInterval(t);
          return;
        }
        step();
      }, 125);
    e.talk = function (v, mood) {
      on = v;
      if (mood) {
        fx.textContent = "";
        fx.appendChild(icon(mood, 48));
        fx.classList.remove("go");
        void fx.offsetWidth;
        fx.classList.add("go");
        if (/heart|spark|fire|gem/.test(mood)) happy = 12;
      }
      if (CALM) f(v ? 5 : 0);
    };
    e.stop = function () {
      clearInterval(t);
    };
    return e;
  }
  function does(R, L) {
    return (
      (S.me.does || [])
        .map(function (k) {
          return L[k];
        })
        .filter(Boolean)
        .slice(0, 3)
        .join(" · ") || R[S.me.role]
    );
  }
  // the rest of the site only needs to know: songs, beats, both or neither
  function roleOf(d) {
    var a = d.indexOf("artist") > -1 || d.indexOf("writer") > -1,
      p = d.indexOf("producer") > -1;
    return a && p ? "both" : p ? "producer" : a ? "artist" : "fan";
  }
  function maker(a) {
    return /artist|producer|both/.test(a.role || "");
  }
  function welcome() {
    if (!ON || document.querySelector("dialog[open]")) return;
    var a = {},
      W = K.WELCOME,
      i = -1,
      d = h("dialog", { class: "desk", "aria-label": "Front desk" }),
      stage = h("div", { class: "desk-set" }),
      who = deskGirl(),
      box = h("div", { class: "desk-box" }),
      dots = h("div", { class: "desk-dots", "aria-hidden": "true" }),
      typing = 0;
    stage.dataset.time = isDay() ? "day" : "night";
    ["bg", "neon", "who", "top", "cupx"].forEach(function (k) {
      stage.appendChild(k === "who" ? who : h("i", { class: "dk-" + k, "aria-hidden": "true" }));
    });
    d.appendChild(stage);
    d.appendChild(box);
    function steps() {
      return W.filter(function (q) {
        return q.when !== "maker" || maker(a);
      });
    }
    function edit(s) {
      return ((K.EDITS && K.EDITS[s]) || s).replace(/\{name\}/g, a.name || "You");
    }
    function say(text, mood, then) {
      clearInterval(typing);
      who.talk(true, mood);
      var p = box.querySelector(".desk-say p"),
        n = 0;
      box.querySelector(".sr.lv").textContent = text;
      if (CALM) {
        p.textContent = text;
        who.talk(false);
        then();
        return;
      }
      p.textContent = "";
      typing = setInterval(function () {
        p.textContent = text.slice(0, ++n);
        if (n >= text.length) {
          clearInterval(typing);
          who.talk(false);
          then();
        }
      }, 20);
    }
    function show(n) {
      var L = steps();
      if (n >= L.length) return finish();
      i = n;
      var q = L[n],
        ans = h("div", { class: "desk-a" });
      box.textContent = "";
      dots.textContent = "";
      L.forEach(function (_, j) {
        dots.appendChild(h("i", { class: j <= n ? "on" : "" }));
      });
      if (!n && K.ABOUT) box.appendChild(h("p", { class: "desk-what", text: edit(K.ABOUT) }));
      box.appendChild(
        h(
          "div",
          { class: "desk-say" },
          h("b", null, K.CAST.girl.name + " ", h("i", { text: "front desk" })),
          h("p", { "aria-hidden": "true" }),
          h("span", { class: "sr lv", "aria-live": "polite" }),
        ),
      );
      box.appendChild(ans);
      var nav = h("div", { class: "desk-nav" });
      box.appendChild(nav);
      var next = btn("btn", n === L.length - 1 ? "LET ME IN" : "NEXT", go),
        skip = btn("btn ghost", n ? "BACK" : "JUST LOOKING", function () {
          if (n) show(n - 1);
          else {
            S.day.skipped = 1;
            save();
            close();
          }
        });
      function go() {
        if (q.type === "text") {
          var v = inp.value.trim();
          if (!v && !q.optional) {
            inp.focus();
            err.textContent = "I need something to write down.";
            return;
          }
          a[q.id] = v;
        }
        show(i + 1);
      }
      if (q.type === "text") {
        var inp = h("input", {
            type: "text",
            maxlength: q.max || 40,
            "aria-label": q.hint,
            placeholder: q.hint,
            value: a[q.id] || "",
          }),
          err = h("p", { class: "err", role: "alert" });
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        });
        ans.appendChild(inp);
        ans.appendChild(err);
        nav.appendChild(skip);
        nav.appendChild(dots);
        nav.appendChild(next);
        setTimeout(function () {
          inp.focus();
        }, 60);
      } else {
        if (q.type === "many") ans.appendChild(h("p", { class: "pickn", text: "Pick as many as you want" }));
        var set = a[q.id] || (q.type === "many" ? [] : "");
        q.pick.forEach(function (o) {
          var b = btn("pickb", edit(o[1]), function () {
            if (q.type === "many") {
              var on = set.indexOf(o[0]) > -1;
              if (on) set.splice(set.indexOf(o[0]), 1);
              else set.push(o[0]);
              a[q.id] = set;
              b.setAttribute("aria-pressed", on ? "false" : "true");
            } else {
              a[q.id] = o[0];
              show(i + 1);
            }
          });
          b.setAttribute(
            "aria-pressed",
            (q.type === "many" ? set.indexOf(o[0]) > -1 : set === o[0]) ? "true" : "false",
          );
          ans.appendChild(b);
        });
        nav.appendChild(skip);
        nav.appendChild(dots);
        if (q.type === "many") nav.appendChild(next);
        else nav.appendChild(h("span"));
      }
      say(edit(q.say), q.mood, function () {});
    }
    function finish() {
      S.me = {
        name: a.name || "Somebody",
        role: roleOf(a.role || []),
        does: a.role || [],
        want: a.want || [],
        city: a.city || "",
        work: false,
        since: Date.now(),
        bio: "",
      };
      save();
      box.textContent = "";
      box.appendChild(
        h(
          "div",
          { class: "desk-say" },
          h("b", null, K.CAST.girl.name + " ", h("i", { text: "front desk" })),
          h("p", { "aria-hidden": "true" }),
          h("span", { class: "sr lv", "aria-live": "polite" }),
        ),
      );
      box.appendChild(
        h(
          "div",
          { class: "desk-gift" },
          img("gem", 48),
          h("b", { text: P.START + " gems" }),
          coffinPic("pine", 0, 44),
          h("b", { text: "and a coffin to open" }),
        ),
      );
      box.appendChild(
        h(
          "div",
          { class: "desk-job" },
          h("small", { text: "VAMP STAFF" }),
          h("b", { text: S.me.name }),
          h("span", { text: JB.length ? JB[0].title : "Member" }),
        ),
      );
      box.appendChild(
        h(
          "div",
          { class: "desk-nav end" },
          btn("btn", "WALK IN", function () {
            close();
            gems(P.START);
            S.drops.push("pine");
            badge("signed-in");
            save();
            marks();
            N.render(true);
            var w = S.me.want;
            if (w.indexOf("friends") > -1) location.hash = "#groups";
            else if (w.indexOf("listen") > -1) location.hash = "#explore";
            setTimeout(hello, 26000);
            window.dispatchEvent(new Event("vamp:in"));
          }),
        ),
      );
      say(edit(K.WELCOMED), "heart", function () {});
      box.querySelector(".btn").focus();
    }
    function close() {
      clearInterval(typing);
      who.stop && who.stop();
      d.close();
      d.remove();
    }
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      S.day.skipped = 1;
      save();
      close();
    });
    document.body.appendChild(d);
    d.showModal();
    show(0);
  }

  // =====================================================================
  //  THE SHOP
  // =====================================================================
  function coffinPic(t, frame, w) {
    var i = h("i", { class: "cof", "aria-hidden": "true" }),
      H = Math.round((w * 88) / 64);
    i.style.cssText =
      "width:" +
      w +
      "px;height:" +
      H +
      "px;background-size:" +
      w * 3 +
      "px " +
      H * 4 +
      "px;background-position:-" +
      frame * w +
      "px -" +
      P.COFFINS[t].t * H +
      "px";
    return i;
  }
  var KINDS = [
      ["name", "names"],
      ["frame", "picture frames"],
      ["color", "colorways"],
      ["skin", "crew skins"],
      ["emotes", "chat emotes"],
      ["chat", "chat bubbles"],
      ["tag", "producer tags"],
      ["beats", "beat packs"],
      ["feature", "get seen"],
    ],
    tab = "all";
  function look(it, big) {
    // what it actually looks like, on you
    var s = h("div", { class: "it-p k-" + it.kind });
    if (it.kind === "name") s.appendChild(h("b", { class: it.css, text: S.me ? S.me.name : "YOUR NAME" }));
    else if (it.kind === "frame") {
      var f = N.avatarFor(meName(), null);
      f.classList.add("fc-l", it.css);
      s.appendChild(f);
    } else if (it.kind === "color") {
      s.style.background = "linear-gradient(180deg," + it.light + " 50%," + it.vamp + " 50%)";
    } else if (it.kind === "skin")
      s.appendChild(K.pic({ who: it.who, anim: big ? "wave" : "idle", size: big ? 150 : 96, skin: it.tint }));
    else if (it.kind === "emotes")
      it.gives.forEach(function (e) {
        s.appendChild(emote(e, big ? 68 : 44));
      });
    else if (it.kind === "chat") s.appendChild(h("span", { class: "bub mine " + it.css, text: "you up?" }));
    else if (it.kind === "tag")
      s.appendChild(
        btn(
          "btn ghost",
          "▶ HEAR IT",
          function (e) {
            e.stopPropagation();
            tagSound(it.sound);
          },
          "Hear " + it.name,
        ),
      );
    else if (it.kind === "beats")
      s.appendChild(h("div", { class: "tape", "aria-hidden": "true" }, h("i"), h("i"), h("b", { text: "VAMP" })));
    else s.appendChild(it.id === "feat-shout" ? K.pic({ who: "king", anim: "talk", size: 96 }) : icon("fire", 64));
    return s;
  }
  function wearing(it) {
    return it.kind === "skin" ? !!(S.on.skins && S.on.skins[it.who]) : S.on[it.kind] === it.id;
  }
  function shelf(it) {
    var r = P.RARITY[it.r],
      have = owns(it.id),
      w = have && wearing(it),
      poor = S.gems < it.cost;
    var state = have ? (it.kind === "emotes" || it.kind === "beats" ? "yours" : w ? "wearing it" : "yours") : null;
    var li = h(
      "li",
      { class: "it r-" + it.r + (have ? " have" : "") },
      look(it),
      h(
        "div",
        { class: "it-t" },
        h("h3", { text: it.name }),
        h("span", { class: "rar", text: r[0].toLowerCase() + (it.sample ? " · placeholder" : "") }),
        h("p", { text: it.note }),
      ),
    );
    li.appendChild(
      have
        ? it.kind === "emotes" || it.kind === "beats"
          ? h("span", { class: "it-s", text: state })
          : btn(
              "btn ghost it-b",
              w ? "TAKE IT OFF" : it.kind === "tag" ? "USE THIS TAG" : "PUT IT ON",
              function () {
                wear(it, !w);
                N.render(true);
              },
              (w ? "Take off " : "Put on ") + it.name,
            )
        : btn(
            "btn it-b" + (poor ? " poor" : ""),
            "",
            function () {
              buy(it);
            },
            "Buy " + it.name + " for " + it.cost + " gems",
          ),
    );
    var b = li.querySelector(".it-b");
    if (!have) {
      b.textContent = "";
      b.appendChild(img("gem", 20));
      b.appendChild(h("span", { text: it.cost.toLocaleString() }));
    }
    return li;
  }
  function daily() {
    var n = Math.floor(Date.now() / 864e5),
      pool = P.ITEMS.filter(function (i) {
        return !owns(i.id) && !i.sample && i.kind !== "feature";
      });
    return pool.length ? pool[(n * 7) % pool.length] : null;
  }
  function dayBox() {
    // for anybody who turned the stars off: same prize, no chasing
    if (!window.VAMPSKY || VAMPSKY.on() || (S.star && S.star.day === today()) || !S.me) return null;
    return h(
      "section",
      { class: "today" },
      coffinPic("pine", 0, 72),
      h(
        "div",
        null,
        h("h2", { text: "Today's star" }),
        h("p", { text: "You've got the stars turned off, so it waited here." }),
        btn("btn", "TAKE IT", function () {
          star(false);
          N.render(true);
        }),
      ),
    );
  }
  function viewShop() {
    if (!S.me)
      return [
        shopHead(),
        h("p", {
          class: "lead",
          text: "You need a name on the list first. Takes 20 seconds and you get " + P.START + " gems.",
        }),
        btn("btn", "SIGN IN AT THE FRONT DESK", welcome),
      ];
    var out = [shopHead()],
      d = daily();
    out.push(dayBox());
    if (S.drops.length)
      out.push(
        h(
          "section",
          { class: "yours" },
          h("h2", { text: "Your coffins" }),
          h(
            "ul",
            { class: "cofs" },
            S.drops.map(function (t, i) {
              var b = btn(
                "cofb",
                "",
                function () {
                  openCoffin(i);
                },
                "Open your " + P.COFFINS[t].name,
              );
              b.appendChild(coffinPic(t, 0, 64));
              b.appendChild(h("span", { text: "open" }));
              return h("li", null, b);
            }),
          ),
        ),
      );
    if (d && tab === "all")
      out.push(
        h(
          "section",
          { class: "today r-" + d.r },
          look(d, true),
          h(
            "div",
            null,
            h("h2", { text: d.name }),
            h("p", { text: "Today's pick. " + d.note }),
            (function () {
              var b = btn(
                "btn it-b",
                "",
                function () {
                  buy(d);
                },
                "Buy " + d.name + " for " + d.cost + " gems",
              );
              b.appendChild(img("gem", 20));
              b.appendChild(h("span", { text: String(d.cost) }));
              return b;
            })(),
          ),
        ),
      );
    out.push(
      h(
        "div",
        { class: "ftabs", role: "group", "aria-label": "Shop sections" },
        [["all", "everything"]].concat(KINDS).map(function (t) {
          var b = btn("", t[1], function () {
            tab = t[0];
            N.render(true);
          });
          b.setAttribute("aria-pressed", tab === t[0] ? "true" : "false");
          return b;
        }),
      ),
    );
    KINDS.forEach(function (k) {
      if (tab !== "all" && tab !== k[0]) return;
      var l = P.ITEMS.filter(function (i) {
        return i.kind === k[0];
      });
      out.push(
        h(
          "section",
          { class: "shelf" },
          tab === "all" ? h("h2", { text: k[1] }) : null,
          h("ul", { class: "its" }, l.map(shelf)),
        ),
      );
    });
    out.push(
      h(
        "details",
        { class: "odds" },
        h("summary", { text: "What's in the coffins" }),
        h("p", {
          class: "dim",
          text: "You can't buy a coffin. You earn them from missions and from ranking up. If you already own what comes out, you get gems instead.",
        }),
        h("p", {
          class: "dim",
          text: "Meteors: the color is the rarity. The first one you catch each day always has a coffin: 66% common, 24% rare, 8% cursed, 2% royal. After that, 4 in 10 do, up to two coffins a day.",
        }),
        h(
          "table",
          null,
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              ["", "gems", "chance of an item", "common", "rare", "cursed", "royal"].map(function (x) {
                return h("th", { scope: "col", text: x });
              }),
            ),
          ),
          h(
            "tbody",
            null,
            Object.keys(P.COFFINS).map(function (t) {
              var c = P.COFFINS[t];
              return h(
                "tr",
                null,
                h("th", { scope: "row", text: c.name }),
                h("td", { text: c.gems.join(" to ") }),
                h("td", { text: c.item + "%" }),
                ["common", "rare", "cursed", "royal"].map(function (r) {
                  return h("td", { text: c.odds[r] ? c.odds[r] + "%" : "none" });
                }),
              );
            }),
          ),
        ),
      ),
    );
    return out;
  }
  function shopHead() {
    var on = K.present ? Object.keys(K.present()) : ["girl"],
      w = on.indexOf("girl") > -1 ? "girl" : on[0] || "rex",
      l = K.LINES.filter(function (q) {
        return q[0] === w && q[1] === "shop";
      })[0];
    return h(
      "div",
      { class: "shoph" },
      h("div", { class: "awn", "aria-hidden": "true" }),
      h(
        "div",
        { class: "keeper" },
        K.pic({ who: w, anim: "idle", size: 152 }),
        h("div", { class: "till", "aria-hidden": "true" }),
      ),
      h(
        "div",
        { class: "shopt" },
        h("h1", { text: "The VAMP shop" }),
        h(
          "p",
          { class: "ksay" },
          h("b", { text: K.CAST[w].name + " " }),
          h("span", { text: l ? (K.EDITS && K.EDITS[l[2]]) || l[2] : "" }),
        ),
        h(
          "div",
          { class: "bal" },
          img("gem", 40),
          h("b", { "data-gems": "1", text: S.gems.toLocaleString() }),
          h("span", { text: "gems" }),
          h("a", { class: "btn ghost", href: lk("missions"), text: "GET MORE" }),
        ),
      ),
    );
  }
  function buy(it) {
    if (S.gems < it.cost) {
      N.shell("not enough gems", [
        h(
          "div",
          { class: "row2" },
          K.pic({ who: "rex", anim: "talk", fx: "sweat", size: 96 }),
          h("p", {
            text:
              "You're " + (it.cost - S.gems) + " short for " + it.name + ". Voting, commenting and reacting all pay.",
          }),
        ),
        h("a", { class: "btn", href: lk("missions"), on: { click: N.closeDlg }, text: "SHOW ME THE MISSIONS" }),
      ]);
      return;
    }
    N.shell(it.name, [
      h("div", { class: "today r-" + it.r }, look(it, true)),
      h("p", { text: it.note }),
      h("p", {
        class: "dim",
        text:
          "Costs " + it.cost + " gems. You'll have " + (S.gems - it.cost) + " left. Gems don't turn back into money.",
      }),
      btn("btn", "BUY IT FOR " + it.cost + " GEMS", function () {
        gems(-it.cost);
        if (!it.again) S.inv[it.id] = Date.now();
        N.closeDlg();
        if (it.id === "feat-shout") {
          var w = pick(Object.keys(K.present())) || "rex";
          setTimeout(function () {
            K.say(
              w,
              pick([
                meName() + ". Remember that name. I'll forget it, but you remember it.",
                "Everybody look at " + meName() + ". Okay, stop. That's enough.",
                meName() + " paid for this. Worth it.",
              ]),
              "spark",
            );
          }, 900);
        } else if (it.id === "feat-feed") {
          S.day.front = 1;
          toast("fire", "Front of the feed", "Your next post sits on top for a day");
        } else {
          wear(it, true);
        }
        if (K.moment)
          setTimeout(function () {
            K.moment("bought", {});
          }, 1200);
        save();
        N.render(true);
      }),
    ]);
  }
  function wear(it, on) {
    if (it.kind === "skin" && on && window.VAMPB) VAMPB.ev("skin", { who: it.who, what: it.id });
    if (it.kind === "skin") {
      S.on.skins = S.on.skins || {};
      if (on) S.on.skins[it.who] = it.tint;
      else delete S.on.skins[it.who];
      K.skin(it.who, on ? it.tint : null);
    } else if (it.kind === "color") {
      S.on.color = on ? it.id : null;
      VAMPT.set(on ? { id: "custom", name: it.name, light: it.light, vamp: it.vamp } : VAMPT.LIST[0]);
    } else if (it.kind !== "emotes" && it.kind !== "beats" && it.kind !== "feature") S.on[it.kind] = on ? it.id : null;
    save();
    marks();
  }
  var ac = null;
  function tagSound(kind) {
    // two short stingers, made on the spot
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    ac = ac || new A();
    if (ac.resume) ac.resume();
    var t = ac.currentTime + 0.03;
    function tone(f0, f1, at, len, type, v) {
      var o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t + at);
      o.frequency.exponentialRampToValueAtTime(f1, t + at + len);
      g.gain.setValueAtTime(v, t + at);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t + at);
      o.stop(t + at + len);
    }
    function noise(at, len, v) {
      var n = Math.floor(ac.sampleRate * len),
        b = ac.createBuffer(1, n, ac.sampleRate),
        d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      var s = ac.createBufferSource(),
        g = ac.createGain();
      s.buffer = b;
      g.gain.value = v;
      s.connect(g);
      g.connect(ac.destination);
      s.start(t + at);
    }
    if (kind === "bite") {
      noise(0, 0.06, 0.5);
      tone(160, 40, 0, 0.5, "sine", 0.6);
      [0, 0.09, 0.17, 0.24, 0.3].forEach(function (a, i) {
        noise(0.35 + a, 0.04, 0.16 - i * 0.025);
        tone(900 + i * 220, 1500 + i * 260, 0.35 + a, 0.05, "square", 0.03);
      });
    } else {
      tone(70, 110, 0, 0.55, "sawtooth", 0.12);
      noise(0.55, 0.12, 0.6);
      tone(120, 32, 0.58, 0.9, "sine", 0.8);
      tone(660, 655, 0.62, 1.1, "triangle", 0.08);
      tone(990, 984, 0.62, 0.9, "triangle", 0.05);
    }
  }
  // ---------- opening a coffin: shakes, cracks, opens, something rises out ----------
  function roll(o) {
    var n = Math.random() * 100,
      s = 0,
      k;
    for (k in o) {
      s += o[k];
      if (n < s) return k;
    }
    return k;
  }
  function openCoffin(i) {
    var t = S.drops[i],
      c = P.COFFINS[t];
    if (!c) return;
    S.drops.splice(i, 1);
    var g = c.gems[0] + Math.floor(Math.random() * (c.gems[1] - c.gems[0] + 1)),
      it = null,
      dup = 0;
    if (Math.random() * 100 < c.item) {
      var r = roll(c.odds),
        pool = P.ITEMS.filter(function (q) {
          return q.r === r && !q.again && !q.sample;
        });
      it = pick(pool);
      if (it && owns(it.id)) {
        dup = P.RARITY[it.r][2];
      } else if (it) S.inv[it.id] = Date.now();
    }
    S.gems += g + dup;
    save();
    marks();
    var d = h("dialog", { class: "crypt", "aria-label": c.name }),
      pic = h("div", { class: "cr-c shake" }, coffinPic(t, 0, 192)),
      out = h("div", { class: "cr-o" }),
      live = h("p", { class: "sr", "aria-live": "polite" }),
      step = 0,
      tap = h("button", { class: "cr-t", type: "button", text: "tap to open" });
    d.appendChild(pic);
    d.appendChild(out);
    d.appendChild(live);
    d.appendChild(tap);
    document.body.appendChild(d);
    d.showModal();
    tap.focus();
    function reveal() {
      pic.className = "cr-c";
      pic.textContent = "";
      pic.appendChild(coffinPic(t, 2, 192));
      d.classList.add("open");
      d.style.setProperty("--rar", it ? P.RARITY[it.r][1] : "#FF5A4A");
      out.textContent = "";
      out.appendChild(h("div", { class: "cr-g" }, img("gem", 48), h("b", { text: "+" + g })));
      if (it)
        out.appendChild(
          h(
            "div",
            { class: "cr-i r-" + it.r },
            look(it, true),
            h("span", { class: "rar", text: P.RARITY[it.r][0] }),
            h("b", { text: it.name }),
            h("p", { text: dup ? "You already had it, so here's " + dup + " more gems." : it.note }),
          ),
        );
      live.textContent = "You got " + g + " gems" + (it ? " and " + it.name + ", " + it.r : "") + ".";
      tap.remove();
      d.appendChild(
        h(
          "div",
          { class: "cr-n" },
          it && !dup && !/emotes|beats/.test(it.kind)
            ? btn("btn", it.kind === "tag" ? "USE THIS TAG" : "PUT IT ON", function () {
                wear(it, true);
                end();
              })
            : null,
          btn("btn ghost", S.drops.length ? "NEXT ONE" : "DONE", function () {
            end();
            if (S.drops.length) openCoffin(0);
          }),
        ),
      );
      d.querySelector(".cr-n .btn").focus();
    }
    function go() {
      step++;
      if (step === 1 && !CALM) {
        pic.textContent = "";
        pic.className = "cr-c crack";
        pic.appendChild(coffinPic(t, 1, 192));
        tap.textContent = "once more";
      } else reveal();
    }
    function end() {
      d.close();
      d.remove();
      N.render(true);
    }
    tap.addEventListener("click", go);
    pic.addEventListener("click", function () {
      if (tap.isConnected) go();
    });
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      if (tap.isConnected) reveal();
      else end();
    });
  }

  // =====================================================================
  //  UNDER EVERY POST: react, comment, give, save the moment
  // =====================================================================
  var REACT = ["fire", "heart", "spark", "note", "ex"];
  function keyOf(it) {
    return it.p ? "p:" + it.p.id : "u:" + it.u.id;
  }
  function reacts(key) {
    var o = {},
      s = (SEED.react && SEED.react[key]) || {},
      k;
    for (k in s) o[k] = s[k];
    if (S.react[key]) o[S.react[key]] = (o[S.react[key]] || 0) + 1;
    return o;
  }
  function commentsOf(key) {
    return S.comments.filter(function (c) {
      return c.on === key;
    });
  }
  function clock(s) {
    s = Math.max(0, Math.round(s));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  function ago(t) {
    var m = (Date.now() - t) / 60000;
    return m < 1
      ? "now"
      : m < 60
        ? Math.floor(m) + "m"
        : m < 1440
          ? Math.floor(m / 60) + "h"
          : Math.floor(m / 1440) + "d";
  }
  function under(it) {
    if (!ON) return null;
    var key = keyOf(it),
      box = h("div", { class: "un" }),
      row = h("div", { class: "un-r" }),
      list = h("div", { class: "un-c", hidden: true }),
      owner = it.p ? it.p.profile_id : it.u.profile_id;
    function draw() {
      row.textContent = "";
      var c = reacts(key);
      REACT.forEach(function (r) {
        var b = h(
          "button",
          {
            class: "rx",
            type: "button",
            "aria-pressed": S.react[key] === r ? "true" : "false",
            "aria-label": r + ", " + (c[r] || 0),
          },
          icon(r, 24),
          c[r] ? h("span", { text: String(c[r]) }) : null,
        );
        b.addEventListener("click", function () {
          if (needName()) return;
          if (r === "heart") like(key);
          else {
            if (liked(key)) like(key, false);
            S.react[key] = S.react[key] === r ? null : r;
            save();
            if (S.react[key]) count("react", key);
          }
          draw();
          row.querySelectorAll(".rx")[REACT.indexOf(r)].focus();
        });
        row.appendChild(b);
      });
      var n = commentsOf(key).length,
        cb = h(
          "button",
          { class: "rx tx", type: "button", "aria-expanded": list.hidden ? "false" : "true" },
          svg("chat"),
          h("span", { text: n + (n === 1 ? " comment" : " comments") }),
        );
      cb.addEventListener("click", function () {
        list.hidden = !list.hidden;
        cb.setAttribute("aria-expanded", list.hidden ? "false" : "true");
        if (!list.hidden) talk();
      });
      row.appendChild(cb);
      if (owner) {
        var gave = it.u
            ? giftsOf(it.u.id).reduce(function (a, g) {
                return a + (g.kind === "gems" ? g.n : 0);
              }, 0)
            : 0,
          gb = h(
            "button",
            { class: "rx tx", type: "button" },
            img("gem", 20),
            h("span", { text: gave ? "give · " + gave : "give" }),
          );
        gb.addEventListener("click", function () {
          give(owner, it.u ? it.u.id : null);
        });
        row.appendChild(gb);
      }
    }
    function talk() {
      list.textContent = "";
      var l = commentsOf(key).sort(function (a, b) {
          return (a.at == null ? 1e9 : a.at) - (b.at == null ? 1e9 : b.at);
        }),
        song = it.u;
      if (
        song &&
        l.some(function (c) {
          return c.at != null;
        })
      ) {
        var len =
          Number(song.duration_seconds) ||
          lenOf(song.id) ||
          Math.max.apply(
            null,
            l.map(function (c) {
              return c.at || 0;
            }),
          ) * 1.15;
        list.appendChild(
          h(
            "div",
            { class: "pins", "aria-hidden": "true" },
            l
              .filter(function (c) {
                return c.at != null;
              })
              .map(function (c) {
                var i = h("i");
                i.style.left = Math.min(98, (c.at / len) * 100) + "%";
                return i;
              }),
          ),
        );
      }
      var ul = h("ul");
      l.forEach(function (c) {
        var p = c.who === "me" ? null : person(c.who);
        ul.appendChild(
          h(
            "li",
            null,
            p ? face(p, "s") : c.who === "me" ? face("me", "s") : N.avatarFor(c.name, null),
            h(
              "div",
              null,
              h(
                "span",
                { class: "un-n" },
                c.who === "me"
                  ? meTag()
                  : p
                    ? h("a", { href: lk("p-" + p.id), text: p.display_name })
                    : h("b", { text: c.name }),
                c.at != null && song
                  ? btn(
                      "at",
                      clock(c.at),
                      function () {
                        N.playAt(song, c.at);
                      },
                      "Play from " + clock(c.at),
                    )
                  : null,
                h("small", { text: ago(c.t) }),
              ),
              h("p", { text: c.text }),
            ),
          ),
        );
      });
      list.appendChild(ul);
      var now = song ? N.now(song.id) : null,
        at = now && now.t > 0 ? now.t : null,
        inp = h("input", {
          type: "text",
          maxlength: 180,
          placeholder: at != null ? "say something at " + clock(at) : "say something",
          "aria-label": "Your comment",
        }),
        f = h("form", { class: "un-f" }, inp, h("button", { class: "btn", type: "submit", text: "SEND" }));
      inp.addEventListener("focus", function () {
        var n = song ? N.now(song.id) : null;
        at = n && n.t > 0 ? n.t : null;
        if (at != null) inp.placeholder = "say something at " + clock(at);
      });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = inp.value.trim();
        if (!v || needName()) return;
        comment(key, v, at);
        draw();
        talk();
        list.querySelector("input").focus();
        if (at != null && song) bubble({ who: "me", text: v }, "right", song.id);
      });
      list.appendChild(f);
    }
    box.dataset.key = key;
    box.again = draw;
    draw();
    box.appendChild(row);
    box.appendChild(list);
    return box;
  }
  function comment(key, text, at) {
    S.comments.push({ on: key, who: "me", text: text, at: at == null ? null : at, t: Date.now() });
    save();
    count("comment", key);
  }
  // a heart is a like, and what you like goes in your crate
  function liked(key) {
    return S.react[key] === "heart";
  }
  function like(key, v) {
    if (needName()) return false;
    if (v == null) v = !liked(key);
    S.react[key] = v ? "heart" : null;
    S.lib = S.lib || {};
    S.lib.liked = S.lib.liked || {};
    if (v) S.lib.liked[key] = Date.now();
    else delete S.lib.liked[key];
    save();
    if (v) count("react", key);
    redrawUnder(key);
    window.dispatchEvent(new CustomEvent("vamp:like", { detail: { key: key, on: v } }));
    return v;
  }
  function redrawUnder(key) {
    document.querySelectorAll(".un").forEach(function (b) {
      if (b.dataset.key === key && b.again) b.again();
    });
  }
  function needName() {
    if (S.me) return false;
    welcome();
    return true;
  }
  function lenOf(id) {
    var n = N.now(id);
    return (n && n.d) || 0;
  }

  // ---------- giving: gems now, cash when payments are hooked up ----------
  function hand(pid, song, kind, n, text) {
    if (kind === "gems") gems(-n);
    var np = song && N.playing(),
      g = {
        to: pid,
        song: song,
        who: "me",
        kind: kind,
        n: n,
        text: text || "",
        at: np && np.u.id === song ? np.t : null,
        t: Date.now(),
      };
    S.gifts.push(g);
    save();
    badge("patron");
    xp(5);
    if (kind === "gems") side("give-gem");
    return g;
  }
  function give(pid, song) {
    if (needName()) return;
    var p = person(pid),
      n = 10,
      kind = "gems",
      note = h("input", {
        type: "text",
        maxlength: 60,
        placeholder: "say something with it (optional)",
        "aria-label": "Message with your gift",
      }),
      body = h("div", { class: "givb" });
    function draw() {
      body.textContent = "";
      var opts = kind === "gems" ? [5, 10, 25, 100] : [1, 3, 5, 20];
      if (opts.indexOf(n) < 0) n = opts[1];
      body.appendChild(
        N.seg(
          "Gift",
          [
            ["gems", "gems"],
            ["cash", "cash"],
          ],
          kind,
          function (k) {
            kind = k;
            n = k === "gems" ? 10 : 3;
            draw();
          },
        ),
      );
      body.appendChild(
        h(
          "div",
          { class: "amts", role: "group", "aria-label": "How much" },
          opts.map(function (o) {
            var b = btn("amtb", (kind === "cash" ? "$" : "") + o, function () {
              n = o;
              draw();
              body.querySelector("[aria-pressed=true].amtb").focus();
            });
            b.setAttribute("aria-pressed", n === o ? "true" : "false");
            return b;
          }),
        ),
      );
      body.appendChild(note);
      if (kind === "cash")
        body.appendChild(
          h("p", {
            class: "dim",
            text: "Preview only. No card, no charge. Real cash gifts start once payments are set up.",
          }),
        );
      else
        body.appendChild(
          h("p", { class: "dim", text: "You have " + S.gems + ". " + p.display_name + " gets all of it." }),
        );
      body.appendChild(
        btn("btn", "GIVE " + (kind === "cash" ? "$" + n : n + " GEMS"), function () {
          if (kind === "gems" && S.gems < n) {
            toast("sweat", "Not enough gems", "You have " + S.gems);
            return;
          }
          var g = hand(pid, song, kind, n, note.value.trim());
          N.closeDlg();
          if (song) {
            redrawUnder("u:" + song);
            setTimeout(function () {
              bubble(g, "left", song);
            }, 250);
          }
          if (!song)
            toast(
              "gem",
              (kind === "cash" ? "$" + n + " (pretend)" : n + " gems") + " to " + p.display_name,
              "It's in their account",
            );
        }),
      );
    }
    draw();
    N.shell("give to " + p.display_name, [
      h(
        "div",
        { class: "row2" },
        face(p, "l"),
        h("p", {
          text: song
            ? "It pops up on the song at this second, with your name on it."
            : "Straight to them. To put your name on a song, give from the song.",
        }),
      ),
      body,
    ]);
  }

  // ---------- message bubbles on the song that's playing: gifts pop out on the left, comments on the right ----------
  // Each one belongs to a second in ONE song. It pops when the song gets there, once a play, and it's gone a few seconds later.
  var fl = h("div", { class: "fl", "aria-hidden": "true" }),
    left = h("div", { class: "fl-l" }),
    right = h("div", { class: "fl-r" }),
    floats = { u: null, last: 0 },
    LIFE = 4600;
  fl.appendChild(left);
  fl.appendChild(right);
  document.body.appendChild(fl);
  function whoOf(w, name) {
    var p = w === "me" ? null : person(w);
    return {
      name: w === "me" ? meName() : p ? p.display_name : name || "somebody",
      pic: p ? face(p, "s") : w === "me" ? face("me", "s") : N.avatarFor(name, null),
    };
  }
  function waveOf(id) {
    return [].filter.call(document.querySelectorAll(".wv"), function (w) {
      return w.wave && w.wave.id === id;
    })[0];
  }
  function giftAt(g, d) {
    if (g.at != null) return g.at;
    var x = 0,
      k = String(g.who) + g.n + g.t;
    for (var i = 0; i < k.length; i++) x = (x * 31 + k.charCodeAt(i)) >>> 0;
    return 3 + ((x % 100) / 100) * Math.max(1, d - 10);
  } // given while it wasn't playing: it picks a spot and keeps it
  function giftsOf(id) {
    return S.gifts.filter(function (g) {
      return g.song === id;
    });
  }
  function pin(w) {
    // the bubbles hang off the song. If you scroll past it, they go with it
    var r = w.querySelector(".wv-pad").getBoundingClientRect(),
      wide = r.left > 190 && innerWidth - r.right > 60 && innerWidth > 1180,
      seen = r.top > 60 && r.top < innerHeight - 40;
    fl.classList.toggle("wide", wide);
    fl.classList.toggle("off", !seen);
    left.style.transform =
      "translate(" + Math.round(r.left) + "px," + Math.round(wide ? r.top + r.height * 0.5 : r.top - 52) + "px)";
    right.style.transform =
      "translate(" + Math.round(r.right) + "px," + Math.round(wide ? r.top + r.height * 0.5 : r.bottom + 56) + "px)";
  }
  function follow_() {
    if (!left.children.length && !right.children.length) return;
    var w = floats.on && waveOf(floats.on);
    if (!w) {
      left.textContent = right.textContent = "";
      return;
    }
    pin(w);
    requestAnimationFrame(follow_);
  }
  function bubble(c, side, song) {
    if (window.VAMPREEL && VAMPREEL.pop && VAMPREEL.pop(c, whoOf(c.who, c.name), song)) return; // full screen feed has its own
    var w = waveOf(song);
    if (!w) return;
    var o = whoOf(c.who, c.name),
      L = side === "right" ? right : left,
      idle = !left.children.length && !right.children.length,
      money = c.n ? h("span", { class: "gv" }, c.kind === "cash" ? "$" + c.n : [img("gem", 16), String(c.n)]) : null;
    var b = h(
      "div",
      { class: "pb " + (c.n ? "gift" : "say") },
      o.pic,
      h(
        "div",
        null,
        h("span", { class: "pb-n" }, h("b", { text: o.name }), money),
        c.text ? h("p", { text: c.text }) : null,
      ),
    );
    floats.on = song;
    while (L.children.length > (innerWidth < 700 ? 0 : 1)) L.firstChild.remove();
    L.appendChild(b);
    pin(w);
    if (idle) requestAnimationFrame(follow_);
    setTimeout(function () {
      b.classList.add("bye");
      setTimeout(function () {
        b.remove();
      }, 220);
    }, LIFE);
  }
  function once(x) {
    if (floats.shown.indexOf(x) > -1) return false;
    floats.shown.push(x);
    return true;
  }
  if (ON)
    setInterval(function () {
      var n = N.playing();
      if (!n || document.visibilityState !== "visible" || document.querySelector("dialog[open]")) return;
      var t = n.t,
        id = n.u.id,
        d = n.d || Number(n.u.duration_seconds) || 120;
      if (floats.u !== id) {
        left.textContent = right.textContent = "";
        floats.u = id;
        floats.last = t;
        floats.shown = [];
      }
      if (t < 1 && floats.last > 5) floats.shown = [];
      if (t < floats.last || t - floats.last > 3) floats.last = t - 0.3;
      var a = floats.last;
      floats.last = t;
      commentsOf("u:" + id).forEach(function (c) {
        if (c.at != null && c.at > a && c.at <= t && !(c.who === "me" && Date.now() - c.t < 3000) && once(c))
          bubble(c, "right", id);
      });
      giftsOf(id).forEach(function (g) {
        var x = giftAt(g, d);
        if (x > a && x <= t && !(g.who === "me" && Date.now() - g.t < 3000) && once(g)) bubble(g, "left", id);
      });
    }, 250);

  // =====================================================================
  //  EXPLORE AND SEARCH
  // =====================================================================
  var watch = null;
  function stopWatch() {
    if (watch) {
      watch.disconnect();
      watch = null;
    }
  }
  function shuffle(l, seed) {
    l = l.slice();
    for (var i = l.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      var j = Math.floor((seed / 233280) * (i + 1)),
        t = l[i];
      l[i] = l[j];
      l[j] = t;
    }
    return l;
  }
  function endless(host, items, make, per) {
    // keeps adding while you scroll. When it runs out it goes round again in a new order
    stopWatch();
    var end = h("div", { class: "more", "aria-hidden": "true" }),
      pool = items.slice(),
      seed = 7,
      seen = 0;
    host.after ? 0 : 0;
    function grow() {
      for (var i = 0; i < per; i++) {
        if (!pool.length) {
          if (!items.length) return;
          seed += 13;
          pool = shuffle(items, seed);
        }
        var it = pool.shift();
        host.appendChild(make(it, seen++));
      }
    }
    grow();
    setTimeout(function () {
      if (!host.parentNode) return;
      host.parentNode.appendChild(end);
      watch = new IntersectionObserver(
        function (x) {
          if (x[0].isIntersecting && seen < 400) grow();
        },
        { rootMargin: "900px" },
      );
      watch.observe(end);
    }, 0);
  }
  function all() {
    return N.items();
  }
  function tile(it, n) {
    var x = it.p || it.u,
      pic = it.p && N.picOf(x),
      inner = it.u ? N.cover(x) : pic ? h("img", { src: pic, alt: "", loading: "lazy" }) : h("p", { text: x.body }),
      c = reacts(keyOf(it)),
      tot = Object.keys(c).reduce(function (a, k) {
        return a + c[k];
      }, 0);
    var a = h(
      "a",
      {
        class: "ex" + (n % 10 === 2 || n % 10 === 5 ? " tall" : "") + (it.p && !pic ? " txt" : ""),
        href: lk("explore-" + keyOf(it).replace(":", "-")),
        "aria-label": it.u ? x.title + " by " + x.creator_name : "Post by " + x.author_name,
      },
      inner,
      h(
        "span",
        { class: "ex-h", "aria-hidden": "true" },
        icon("fire", 24),
        String(tot),
        svg("chat"),
        String(commentsOf(keyOf(it)).length),
      ),
    );
    return a;
  }
  function viewExplore(start) {
    if (!start) {
      var g = h("div", { class: "exg" });
      endless(g, shuffle(all(), Math.floor(Date.now() / 864e5) + 3), tile, 15);
      return [h("h1", { class: "sr", text: "explore" }), g];
    }
    var l = all(),
      first = l.filter(function (i) {
        return keyOf(i).replace(":", "-") === start;
      })[0];
    if (!first)
      return [
        h("p", { class: "empty", text: "That post is gone." }),
        h("a", { class: "btn ghost", href: lk("explore"), text: "BACK TO EXPLORE" }),
      ];
    // same kind and same person first, then everything else
    var rest = shuffle(
      l.filter(function (i) {
        return i !== first;
      }),
      start.length + 5,
    ).sort(function (a, b) {
      function s(i) {
        var x = i.p || i.u,
          y = first.p || first.u;
        return (i.k === first.k ? 1 : 0) + (x.profile_id && x.profile_id === y.profile_id ? 1 : 0);
      }
      return s(b) - s(a);
    });
    var host = h("div", { class: "flist" });
    endless(
      host,
      [first].concat(rest),
      function (i) {
        return N.feedCard(i);
      },
      5,
    );
    return [
      h(
        "div",
        { class: "exb" },
        h("a", { class: "bk", href: lk("explore"), "aria-label": "Back to explore" }, svg("back")),
        h("h1", { text: "explore" }),
      ),
      host,
    ];
  }
  var ST = "top";
  function hit(x, s) {
    return x && String(x).toLowerCase().indexOf(s) > -1;
  }
  function find(q) {
    var s = q.toLowerCase().replace(/^[@#]/, "");
    return {
      people: D.profiles.filter(function (p) {
        return (
          hit(p.display_name, s) ||
          hit(p.ig_handle, s) ||
          hit(p.city, s) ||
          hit(p.role, s) ||
          (s === "work" && works(p))
        );
      }),
      songs: D.uploads.filter(function (u) {
        return hit(u.title, s) || hit(u.creator_name, s) || hit(u.ig_handle, s);
      }),
      posts: D.posts.filter(function (p) {
        return hit(p.body, s) || hit(p.author_name, s);
      }),
      missions: D.missions.filter(function (m) {
        return hit(m.title, s);
      }),
      places: uniq(
        D.profiles
          .concat(D.uploads)
          .map(function (x) {
            return x.city;
          })
          .filter(function (c) {
            return hit(c, s);
          }),
      ),
    };
  }
  function uniq(a) {
    return a.filter(function (x, i) {
      return x && a.indexOf(x) === i;
    });
  }
  function pRow(p, onGo) {
    var f = S.follows[p.id];
    return h(
      "li",
      { class: "pr" },
      h(
        "a",
        {
          href: lk("p-" + p.id),
          on: {
            click: function () {
              remember({ k: "p", id: p.id });
              if (onGo) onGo();
            },
          },
        },
        face(p, "m"),
        h(
          "span",
          null,
          h("b", null, p.display_name, N.badge(p)),
          h("small", {
            text: [p.ig_handle ? "@" + p.ig_handle : p.role, p.city, f ? "following" : null]
              .filter(Boolean)
              .join(" · "),
          }),
        ),
      ),
    );
  }
  function remember(r) {
    S.recent = [r]
      .concat(
        S.recent.filter(function (x) {
          return JSON.stringify(x) !== JSON.stringify(r);
        }),
      )
      .slice(0, 8);
    save();
  }
  function viewSearch(q) {
    remember({ k: "q", q: q });
    var r = find(q),
      T = [
        ["top", "top"],
        ["people", "accounts"],
        ["songs", "songs"],
        ["posts", "posts"],
        ["places", "places"],
        ["missions", "championships"],
      ],
      out = [
        h("h1", { class: "sr", text: "Results for " + q }),
        h(
          "div",
          { class: "ftabs", role: "group", "aria-label": "Search results" },
          T.map(function (t) {
            var b = btn("", t[1], function () {
              ST = t[0];
              N.render(true);
            });
            b.setAttribute("aria-pressed", ST === t[0] ? "true" : "false");
            return b;
          }),
        ),
      ];
    var show = function (k) {
        return ST === k || ST === "top";
      },
      any = false,
      posts = r.songs.map(function (u) {
        return { k: u.type_slug === "beat" ? "beat" : "song", t: u.created_at, u: u };
      }),
      ps = r.posts.map(function (p) {
        return { k: "post", t: p.created_at, p: p };
      });
    if (show("people") && r.people.length) {
      any = true;
      out.push(
        h(
          "ul",
          { class: "prs" },
          (ST === "top" ? r.people.slice(0, 5) : r.people).map(function (p) {
            return pRow(p);
          }),
        ),
      );
    }
    if (show("places") && r.places.length) {
      any = true;
      out.push(
        h(
          "ul",
          { class: "prs" },
          r.places.map(function (c) {
            return h(
              "li",
              { class: "pr" },
              h(
                "a",
                { href: lk("search-" + encodeURIComponent(c)) },
                h("span", { class: "pinm", "aria-hidden": "true" }),
                h(
                  "span",
                  null,
                  h("b", { text: c }),
                  h("small", {
                    text:
                      D.profiles.filter(function (p) {
                        return p.city === c;
                      }).length + " people here",
                  }),
                ),
              ),
            );
          }),
        ),
      );
    }
    if (show("missions") && r.missions.length) {
      any = true;
      out.push(N.missionList(r.missions));
    }
    var tiles = (show("songs") ? posts : []).concat(show("posts") ? ps : []);
    if (tiles.length) {
      any = true;
      out.push(
        h(
          "div",
          { class: "exg" },
          tiles.map(function (t) {
            return tile(t, 1);
          }),
        ),
      );
    }
    if (!any)
      out.push(
        h(
          "div",
          { class: "row2" },
          K.pic({ who: "fang", anim: "look", fx: "dots", size: 96 }),
          h("p", { text: 'Nothing for "' + q + '". Try a name, a city or a song.' }),
        ),
      );
    return out;
  }
  // the panel that drops down when you tap the search box
  var sp = h("div", { class: "sp-p", id: "sp", hidden: true, role: "region", "aria-label": "Search" });
  function openSearch() {
    if (!ON || !D.loaded) return;
    var q = $("q").value.trim(),
      top = document.querySelector(".top").getBoundingClientRect(),
      r = $("q").getBoundingClientRect();
    sp.textContent = "";
    sp.style.top = Math.round(innerWidth < 769 ? top.bottom : r.bottom + 6) + "px";
    sp.style.left = Math.round(innerWidth < 769 ? 0 : r.left) + "px";
    sp.style.width = Math.round(innerWidth < 769 ? innerWidth : Math.max(360, r.width)) + "px";
    if (!q) {
      var rec = S.recent.filter(function (x) {
        return x.k === "q" || person(x.id);
      });
      if (rec.length) {
        sp.appendChild(
          h(
            "div",
            { class: "sp-h" },
            h("b", { text: "Recent" }),
            btn("lnk", "clear all", function () {
              S.recent = [];
              save();
              openSearch();
              $("q").focus();
            }),
          ),
        );
        sp.appendChild(
          h(
            "ul",
            { class: "prs" },
            rec.map(function (x) {
              var li =
                x.k === "p"
                  ? pRow(person(x.id), shut)
                  : h(
                      "li",
                      { class: "pr" },
                      h(
                        "a",
                        {
                          href: lk("search-" + encodeURIComponent(x.q)),
                          on: {
                            click: function () {
                              $("q").value = x.q;
                              shut();
                            },
                          },
                        },
                        h("span", { class: "mag", "aria-hidden": "true" }),
                        h("span", null, h("b", { text: x.q })),
                      ),
                    );
              li.appendChild(
                btn(
                  "prx",
                  "",
                  function () {
                    S.recent = S.recent.filter(function (y) {
                      return y !== x;
                    });
                    save();
                    openSearch();
                    $("q").focus();
                  },
                  "Remove from recent",
                ),
              );
              li.lastChild.appendChild(svg("x", 16));
              return li;
            }),
          ),
        );
      }
      sp.appendChild(h("div", { class: "sp-h" }, h("b", { text: "People to know" })));
      sp.appendChild(
        h(
          "ul",
          { class: "prs" },
          D.profiles
            .filter(function (p) {
              return !S.follows[p.id];
            })
            .slice(0, 4)
            .map(function (p) {
              return pRow(p, shut);
            }),
        ),
      );
    } else {
      var f = find(q),
        l = f.people.slice(0, 5);
      sp.appendChild(
        h(
          "ul",
          { class: "prs" },
          h(
            "li",
            { class: "pr" },
            h(
              "a",
              { href: lk("search-" + encodeURIComponent(q)), on: { click: shut } },
              h("span", { class: "mag", "aria-hidden": "true" }),
              h("span", null, h("b", { text: q }), h("small", { text: "see everything" })),
            ),
          ),
          l.map(function (p) {
            return pRow(p, shut);
          }),
          f.songs.slice(0, 4).map(function (u) {
            return h(
              "li",
              { class: "pr" },
              h(
                "a",
                { href: lk("explore-u-" + u.id), on: { click: shut } },
                h("span", { class: "sq", "aria-hidden": "true" }, N.cover(u)),
                h(
                  "span",
                  null,
                  h("b", { text: u.title }),
                  h("small", { text: (u.type_slug === "beat" ? "beat" : "song") + " · " + u.creator_name }),
                ),
              ),
            );
          }),
        ),
      );
    }
    sp.hidden = false;
  }
  function shut() {
    sp.hidden = true;
  }
  if (ON) {
    document.body.appendChild(sp);
    var qi = $("q");
    qi.placeholder = "search";
    qi.setAttribute("aria-controls", "sp");
    qi.addEventListener("focus", openSearch);
    qi.addEventListener("input", openSearch);
    document.addEventListener("pointerdown", function (e) {
      if (!sp.contains(e.target) && e.target !== qi) shut();
    });
    document.addEventListener("focusin", function (e) {
      if (!sp.hidden && !sp.contains(e.target) && e.target !== qi) shut();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sp.hidden) {
        shut();
        qi.focus();
        shut();
      }
    });
    qi.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && qi.value.trim()) {
        location.hash = "#search-" + encodeURIComponent(qi.value.trim());
        shut();
      }
      if (e.key === "ArrowDown") {
        var a = sp.querySelector("a");
        if (a) {
          e.preventDefault();
          a.focus();
        }
      }
    });
  }

  // =====================================================================
  //  PROFILES
  // =====================================================================
  function follow(p, b) {
    if (needName()) return;
    if (S.follows[p.id]) delete S.follows[p.id];
    else {
      S.follows[p.id] = Date.now();
      count("follow", p.id);
      if (Object.keys(S.follows).length === 5) badge("connected");
    }
    save();
    if (b) {
      b.textContent = S.follows[p.id] ? "FOLLOWING" : "FOLLOW";
      b.setAttribute("aria-pressed", S.follows[p.id] ? "true" : "false");
    }
  }
  function badgeRow(ids) {
    return h(
      "ul",
      { class: "bdg", "aria-label": "Badges" },
      ids.map(function (id) {
        var b = by(P.BADGES, id);
        return b
          ? h(
              "li",
              { title: b.name + ". " + b.how, class: b.hidden ? "hid" : b.special ? "spc" : "" },
              icon(b.icon, 32),
              h("span", { class: "sr", text: b.name + ". " + b.how }),
            )
          : null;
      }),
    );
  }
  function rankTag(n) {
    return h("span", { class: "rank rk" + n }, h("i", { "aria-hidden": "true" }, String(n + 1)), P.RANKS[n][1]);
  }
  function profile(p) {
    // added under the name on somebody's page
    if (!ON) return null;
    var f = btn("btn", S.follows[p.id] ? "FOLLOWING" : "FOLLOW", function () {
        follow(p, f);
      }),
      r = theirRank(p),
      won = D.missions.filter(function (m) {
        return m.winner_profile_id === p.id;
      });
    f.setAttribute("aria-pressed", S.follows[p.id] ? "true" : "false");
    return h(
      "div",
      { class: "pfx" },
      won.length
        ? h(
            "p",
            { class: "won" },
            img("crown", 28),
            "Champion of " +
              won
                .map(function (m) {
                  return m.title;
                })
                .join(", "),
          )
        : null,
      r != null ? rankTag(r) : null,
      SEED.badges && SEED.badges[p.id] ? badgeRow(SEED.badges[p.id]) : null,
      h(
        "div",
        { class: "rowbtns" },
        f,
        btn("btn ghost", "MESSAGE", function () {
          openThread(p.id);
        }),
        works(p) || /artist|producer/.test(p.role)
          ? btn(
              "btn ghost",
              "WORK WITH ME",
              function () {
                askWork(p.id);
              },
              "Tell " + p.display_name + " you want to work",
            )
          : null,
        btn("btn ghost", "GIVE GEMS", function () {
          give(p.id);
        }),
      ),
    );
  }
  function viewMe() {
    if (!S.me)
      return [
        h("h1", { text: "your page" }),
        h("p", { class: "lead", text: "You're not on the list yet." }),
        btn("btn", "SIGN IN AT THE FRONT DESK", welcome),
      ];
    var n = rankOf(S.xp),
      a = P.RANKS[n],
      b = P.RANKS[n + 1],
      ROLE = { artist: "ARTIST", producer: "PRODUCER", both: "ARTIST AND PRODUCER", fan: "MEMBER" },
      DOES = {
        artist: "ARTIST",
        producer: "PRODUCER",
        writer: "SONGWRITER",
        engineer: "ENGINEER",
        dj: "DJ",
        manager: "MANAGER",
        visual: "VIDEO AND ART",
        fan: "FAN",
      },
      pct = b ? ((S.xp - a[0]) / (b[0] - a[0])) * 100 : 100;
    var bar = h(
      "div",
      { class: "rkb", role: "img", "aria-label": S.xp + " points" + (b ? ", " + (b[0] - S.xp) + " to " + b[1] : "") },
      h("i"),
    );
    bar.firstChild.style.width = pct + "%";
    var grid = h(
      "ul",
      { class: "bdgs" },
      P.BADGES.map(function (x) {
        var got = S.badges[x.id],
          sh = S.show.indexOf(x.id) > -1,
          li = h("li", { class: (got ? "got" : "") + (x.hidden ? " hid" : "") }),
          t = h(
            "button",
            { type: "button", "aria-pressed": sh ? "true" : "false", disabled: !got },
            got || !x.hidden ? icon(x.icon, 48) : h("i", { class: "unk", "aria-hidden": "true", text: "?" }),
            h("b", { text: got || !x.hidden ? x.name : "Hidden" }),
            h("small", { text: got || !x.hidden ? x.how : "You'll know." }),
          );
        t.addEventListener("click", function () {
          if (sh)
            S.show = S.show.filter(function (z) {
              return z !== x.id;
            });
          else {
            if (S.show.length >= 3) S.show.shift();
            S.show.push(x.id);
          }
          save();
          N.render(true);
        });
        li.appendChild(t);
        return li;
      }),
    );
    var own = P.ITEMS.filter(function (i) {
      return owns(i.id);
    });
    return [
      window.VAMPBAN ? VAMPBAN.make() : null,
      h(
        "div",
        { class: "prof mep" },
        face("me", "xl"),
        h(
          "div",
          { class: "info" },
          h("div", { class: "role", text: does(ROLE, DOES) + (S.me.city ? " · " + S.me.city : "") }),
          h(
            "h1",
            null,
            meTag(),
            S.badges.champion ? crown() : null,
            S.me.work ? h("span", { class: "work", text: "looking for work" }) : null,
          ),
          rankTag(n),
          bar,
          h("small", { class: "dim", text: b ? b[0] - S.xp + " points to " + b[1] : "Top of the list." }),
          badgeRow(S.show),
          h(
            "div",
            { class: "rowbtns" },
            btn("btn", "EDIT YOUR PAGE", editMe),
            h("a", { class: "btn ghost", href: lk("studio"), text: "YOUR STUDIO" }),
            btn("btn ghost", "SETTINGS", N.openSettings),
          ),
        ),
      ),
      h("h2", { class: "sech", text: "Badges" }),
      h("p", { class: "dim", text: "Pick three to show next to your name." }),
      grid,
      h("h2", { class: "sech", text: "Your stuff" }),
      own.length
        ? h("ul", { class: "its" }, own.map(shelf))
        : h("p", { class: "empty" }, "Nothing yet. ", h("a", { href: lk("shop"), text: "Go look in the shop" }), "."),
      h("h2", { class: "sech", text: "Following" }),
      Object.keys(S.follows).length
        ? h(
            "ul",
            { class: "prs" },
            Object.keys(S.follows)
              .map(person)
              .filter(Boolean)
              .map(function (p) {
                return pRow(p);
              }),
          )
        : h("p", { class: "empty", text: "Nobody yet. Find somebody you'd play twice." }),
    ];
  }
  function editMe() {
    var f = function (id, l, v, m) {
      return h(
        "div",
        { class: "fld" },
        h("label", { for: id, text: l }),
        h("input", { id: id, type: "text", value: v || "", maxlength: m }),
      );
    };
    var role = S.me.role;
    N.shell("your page", [
      f("m-n", "name", S.me.name, 24),
      f("m-c", "city", S.me.city, 40),
      h(
        "div",
        { class: "fld" },
        h("label", { text: "what you do" }),
        N.seg(
          "What you do",
          [
            ["artist", "songs"],
            ["producer", "beats"],
            ["both", "both"],
            ["fan", "listen"],
          ],
          role,
          function (r) {
            role = r;
          },
        ),
      ),
      btn("btn", "SAVE", function () {
        S.me.name = $("m-n").value.trim() || S.me.name;
        S.me.city = $("m-c").value.trim();
        if (S.me.role !== role) S.me.does = [];
        S.me.role = role;
        save();
        N.closeDlg();
        N.render(true);
        marks();
      }),
    ]);
  }
  function work(on) {
    if (needName()) return;
    S.me.work = on;
    save();
    if (on) {
      badge("for-hire");
      toast("fire", "Looking for work", "People can see it next to your name");
    }
    N.render(true);
  }

  // =====================================================================
  //  MESSAGES
  // =====================================================================
  var dock = h("div", { class: "dock" }),
    blip = h("button", { class: "blip", type: "button", "aria-expanded": "false", "aria-controls": "dmp" }),
    note = h("button", { class: "dnote", type: "button", hidden: true }),
    panel = h("section", { class: "dmp", id: "dmp", hidden: true, "aria-label": "Messages" }),
    cur = null,
    noteT = 0;
  dock.appendChild(note);
  dock.appendChild(blip);
  function emote(id, size) {
    var q = id.split("-");
    return K.pic({
      who: q[0],
      fx: q[1],
      anim: P.POSE[q[1]] || "idle",
      size: size || 76,
      label: K.real(q[0]).toLowerCase() + ", " + q[1],
    });
  }
  function myEmotes() {
    var l = P.EMOTES.free.slice();
    P.ITEMS.forEach(function (i) {
      if (i.kind === "emotes" && owns(i.id)) l = l.concat(i.gives);
    });
    return l;
  }
  function newest() {
    return Object.keys(S.dms)
      .filter(person)
      .sort(function (a, b) {
        return last(b).t - last(a).t;
      });
  }
  function last(id) {
    var l = S.dms[id] || [];
    return l[l.length - 1] || { t: 0, text: "" };
  }
  function brief(m) {
    return (
      (m.from === "me" ? "You: " : "") +
      (m.emote ? "sent a face" : m.req ? "wants to work" : m.song ? "shared a song" : m.text)
    );
  }
  function unread() {
    return Object.keys(S.unread).filter(function (k) {
      return S.unread[k];
    }).length;
  }
  function marks() {
    // the corner circle, and the counters in the sidebar
    if (!ON) return;
    var n = unread(),
      id = newest()[0],
      p = id && person(id);
    blip.textContent = "";
    var fa = p && N.avatarFor(p.display_name, p);
    if (fa) fa.classList.add("fc-d");
    blip.appendChild(fa || svg("chat", 24));
    if (n) blip.appendChild(h("i", { class: "dot" }, String(n)));
    blip.setAttribute("aria-label", "Messages" + (n ? ", " + n + " unread" : ""));
    dock.dataset.side = S.dock.side;
    dock.hidden = !D.loaded;
    window.dispatchEvent(new CustomEvent("vamp:marks"));
    document.querySelectorAll("[data-n=dm]").forEach(function (e) {
      e.textContent = n || "";
      e.hidden = !n;
    });
    var jobs = open_();
    document.querySelectorAll("[data-n=jobs]").forEach(function (e) {
      e.textContent = jobs || "";
      e.hidden = !jobs;
    });
    document.querySelectorAll("[data-n=drops]").forEach(function (e) {
      e.textContent = S.drops.length || "";
      e.hidden = !S.drops.length;
    });
  }
  function got(id, m) {
    m.from = id;
    m.t = Date.now();
    (S.dms[id] = S.dms[id] || []).push(m);
    var open = !panel.hidden && cur === id;
    if (!open) S.unread[id] = (S.unread[id] || 0) + 1;
    save();
    marks();
    if (open) {
      var oi = panel.querySelector(".dm-f input"),
        ot = panel.querySelector(".tray"),
        v = oi && oi.value,
        tr = ot && !ot.hidden,
        fo = document.activeElement === oi;
      thread(id);
      oi = panel.querySelector(".dm-f input");
      oi.value = v || "";
      panel.querySelector(".tray").hidden = !tr;
      if (fo) oi.focus();
      else if (document.activeElement === oi && !fo) oi.blur();
    } else {
      if (!panel.hidden && !cur) list();
      peekNote(id, m);
    }
  }
  function peekNote(id, m) {
    if (!panel.hidden || S.dock.quiet) return;
    var p = person(id);
    clearTimeout(noteT);
    note.textContent = "";
    note.appendChild(h("b", { text: p.display_name }));
    note.appendChild(m.emote ? emote(m.emote, 56) : h("span", { text: brief(m) }));
    note.hidden = false;
    note.onclick = function () {
      openThread(id);
    };
    noteT = setTimeout(function () {
      note.hidden = true;
    }, 7000);
  }
  function show(on) {
    panel.hidden = !on;
    blip.setAttribute("aria-expanded", on ? "true" : "false");
    document.documentElement.classList.toggle("dm-open", on);
    if (on) note.hidden = true;
    panel.dataset.side = S.dock.side;
  }
  function head(l, r) {
    return h(
      "header",
      { class: "dm-h" },
      l,
      h("span", { class: "gr" }),
      r,
      (function () {
        var b = btn(
          "icb",
          "",
          function () {
            show(false);
            blip.focus();
          },
          "Close messages",
        );
        b.appendChild(svg("x"));
        return b;
      })(),
    );
  }
  function list() {
    cur = null;
    panel.textContent = "";
    var gear = btn("icb", "", prefs, "Message settings");
    gear.appendChild(svg("gear"));
    panel.appendChild(head(h("h2", { text: S.me ? S.me.name : "messages" }), gear));
    if (!S.me) {
      panel.appendChild(
        h(
          "div",
          { class: "dm-e" },
          K.pic({ who: "girl", anim: "talk", fx: "q", size: 110 }),
          h("p", { text: "Get on the list and you can write anybody here." }),
          btn("btn", "SIGN IN", function () {
            show(false);
            welcome();
          }),
        ),
      );
      return;
    }
    var ul = h("ul", { class: "dm-l" }),
      ids = newest().concat(
        Object.keys(S.follows).filter(function (i) {
          return !S.dms[i] && person(i);
        }),
      );
    if (window.VAMPTHREAD) ul.appendChild(h("li", null, VAMPTHREAD.row()));
    ids.forEach(function (id) {
      var p = person(id),
        m = last(id),
        un = S.unread[id],
        b = h(
          "button",
          { type: "button", class: un ? "un" : "" },
          face(p, "m"),
          h(
            "span",
            null,
            h("b", null, p.display_name, N.badge(p)),
            h("small", { text: m.t ? brief(m) + " · " + ago(m.t) : "say hi" }),
          ),
          un ? h("i", { class: "dot", "aria-label": "unread" }) : null,
        );
      b.addEventListener("click", function () {
        openThread(id);
      });
      ul.appendChild(h("li", null, b));
    });
    panel.appendChild(ul);
    panel.appendChild(
      h("p", {
        class: "dm-n",
        text: C.preview ? "Preview: these are pretend people with automatic replies." : "Only you two can read these.",
      }),
    );
  }
  function prefs() {
    panel.textContent = "";
    var bk = btn("icb", "", list, "Back");
    bk.appendChild(svg("back"));
    panel.appendChild(head([bk, h("h2", { text: "how you like it" })]));
    var c = [["", "plain"]].concat(
      P.ITEMS.filter(function (i) {
        return i.kind === "chat" && owns(i.id);
      }).map(function (i) {
        return [i.id, i.name.toLowerCase()];
      }),
    );
    panel.appendChild(
      h(
        "div",
        { class: "set dm-p" },
        N.setRow(
          "Which corner",
          "Where the circle sits.",
          N.seg(
            "Corner",
            [
              ["left", "left"],
              ["right", "right"],
            ],
            S.dock.side,
            function (v) {
              S.dock.side = v;
              save();
              marks();
              panel.dataset.side = v;
            },
          ),
        ),
        N.setRow(
          "Pop-ups",
          "Show new messages above the circle.",
          N.seg(
            "Pop-ups",
            [
              ["on", "on"],
              ["off", "off"],
            ],
            S.dock.quiet ? "off" : "on",
            function (v) {
              S.dock.quiet = v === "off";
              save();
            },
          ),
        ),
        N.setRow(
          "Who can write you",
          "People you don't follow land in requests.",
          N.seg(
            "Who",
            [
              ["all", "everybody"],
              ["follow", "people I follow"],
            ],
            S.dock.who,
            function (v) {
              S.dock.who = v;
              save();
            },
          ),
        ),
        N.setRow(
          "Your bubbles",
          c.length > 1 ? "Pick one you own." : "The shop has more.",
          N.seg("Bubbles", c, S.on.chat || "", function (v) {
            S.on.chat = v || null;
            save();
          }),
        ),
      ),
    );
  }
  function openThread(id) {
    if (needName()) return;
    show(true);
    thread(id);
  }
  function thread(id) {
    cur = id;
    delete S.unread[id];
    save();
    marks();
    var p = person(id),
      bk = btn("icb", "", list, "Back to all messages"),
      ct = worn("chat");
    bk.appendChild(svg("back"));
    panel.textContent = "";
    panel.appendChild(
      head([
        bk,
        h(
          "a",
          {
            class: "dm-w",
            href: lk("p-" + id),
            on: {
              click: function () {
                if (innerWidth < 769) show(false);
              },
            },
          },
          face(p, "s"),
          h("b", null, p.display_name, N.badge(p)),
        ),
      ]),
    );
    var log = h("div", {
        class: "dm-log",
        role: "log",
        "aria-live": "polite",
        tabindex: "0",
        "aria-label": "Messages with " + p.display_name,
      }),
      prev = 0;
    (S.dms[id] || []).forEach(function (m, i) {
      if (m.t - prev > 3600000) log.appendChild(h("time", { text: ago(m.t) === "now" ? "now" : ago(m.t) + " ago" }));
      prev = m.t;
      log.appendChild(msg(m, i, id, ct));
    });
    panel.appendChild(log);
    var tray = h(
      "div",
      { class: "tray", hidden: true, role: "group", "aria-label": "Crew faces" },
      myEmotes().map(function (e) {
        var b = h("button", { type: "button", "aria-label": "Send " + e.replace("-", ", ") }, emote(e, 62));
        b.addEventListener("click", function () {
          tray.hidden = true;
          send(id, { emote: e });
        });
        return b;
      }),
      h("a", {
        class: "tray-m",
        href: lk("shop"),
        on: {
          click: function () {
            tab = "emotes";
            show(false);
          },
        },
        text: "more in the shop",
      }),
    );
    panel.appendChild(tray);
    var inp = h("input", {
        type: "text",
        maxlength: 500,
        placeholder: "message",
        "aria-label": "Message " + p.display_name,
      }),
      em = btn(
        "icb",
        "",
        function () {
          tray.hidden = !tray.hidden;
          em.setAttribute("aria-expanded", tray.hidden ? "false" : "true");
        },
        "Crew faces",
      ),
      wk = btn(
        "icb wkb",
        "",
        function () {
          askWork(id);
        },
        "Ask to work together",
      ),
      go = h("button", { class: "icb", type: "submit", "aria-label": "Send" }, svg("send"));
    em.appendChild(svg("smile"));
    em.setAttribute("aria-expanded", "false");
    wk.appendChild(icon("fire", 24));
    var f = h("form", { class: "dm-f" }, em, wk, inp, go);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.trim();
      if (v) send(id, { text: v });
    });
    panel.appendChild(f);
    log.scrollTop = log.scrollHeight;
    if (innerWidth > 768) inp.focus();
  }
  function msg(m, i, id, ct) {
    var mine = m.from === "me",
      w = h("div", { class: "mw" + (mine ? " me" : "") }),
      b;
    if (m.emote) b = h("div", { class: "em" }, emote(m.emote, 96));
    else if (m.req) {
      b = h(
        "div",
        { class: "bub req" + (mine ? " mine" : "") },
        icon("fire", 32),
        h("b", { text: mine ? "You asked to work" : "Wants to work with you" }),
        h("p", { text: m.text }),
        !mine && !m.ans
          ? h(
              "div",
              { class: "rowbtns" },
              btn("btn", "LET'S DO IT", function () {
                m.ans = "yes";
                send(id, { text: "Let's do it. What are you working on?" });
              }),
              btn("btn ghost", "NOT RIGHT NOW", function () {
                m.ans = "no";
                send(id, { text: "Not right now, but keep me in mind." });
              }),
            )
          : m.ans
            ? h("small", { text: m.ans === "yes" ? "you're in" : "passed" })
            : null,
      );
    } else if (m.song && window.VAMPLIB && VAMPLIB.card) b = VAMPLIB.card(m.song);
    else b = h("div", { class: "bub" + (mine ? " mine " + (ct ? ct.css : "") : ""), text: m.text });
    if (!mine) {
      var r = h(
        "button",
        {
          class: "mr",
          type: "button",
          "aria-label": m.heart ? "Take the heart back" : "Heart this message",
          "aria-pressed": m.heart ? "true" : "false",
        },
        icon("heart", 20),
      );
      r.addEventListener("click", function () {
        m.heart = !m.heart;
        save();
        r.setAttribute("aria-pressed", m.heart ? "true" : "false");
      });
      b.addEventListener("dblclick", function () {
        if (!m.heart) r.click();
      });
      w.appendChild(b);
      w.appendChild(r);
    } else {
      w.appendChild(b);
      if (m.heart) w.appendChild(h("i", { class: "mh" }, icon("heart", 20)));
    }
    return w;
  }
  function askWork(id) {
    if (needName()) return;
    var p = person(id),
      L = {
        artist: "I make songs and I like what you do. You taking work?",
        producer: "I make beats. You looking for any?",
        both: "I write and I produce. Want to make something?",
        fan: "I'd like to help out. What do you need?",
      };
    if (
      (S.dms[id] || []).some(function (m) {
        return m.req && m.from === "me" && Date.now() - m.t < 864e5;
      })
    ) {
      openThread(id);
      return;
    }
    show(true);
    cur = id;
    send(id, { req: true, text: L[S.me.role] });
    toast("fire", "Sent to " + p.display_name, "They'll see that you want to work");
  }
  function send(id, m) {
    m.from = "me";
    m.t = Date.now();
    (S.dms[id] = S.dms[id] || []).push(m);
    save();
    thread(id);
    if (!C.preview) return;
    var p = person(id),
      n = S.dms[id].filter(function (x) {
        return x.from === "me";
      }).length,
      B = SEED.replies || {},
      l = m.req ? B.req : m.emote ? null : /\?$/.test(m.text || "") ? B.ask : B[p.role] || B.any;
    setTimeout(function () {
      if (cur === id && !panel.hidden) {
        var log = panel.querySelector(".dm-log");
        if (log) {
          log.appendChild(
            h("div", { class: "typing", "aria-label": p.display_name + " is typing" }, h("i"), h("i"), h("i")),
          );
          log.scrollTop = log.scrollHeight;
        }
      }
    }, 700);
    setTimeout(
      function () {
        if (n % 3 === 0 && !m.emote) m.heart = true;
        got(id, m.emote ? { emote: pick(P.EMOTES.free) } : { text: (l || ["Say less."])[n % (l || [1]).length] });
      },
      2300 + Math.random() * 1400,
    );
  }
  function hello() {
    // somebody writes you first
    if (!ON || !S.me || S.day.hello || !SEED.hello || !D.loaded) return;
    if ((window.VAMPY && VAMPY.busy()) || document.querySelector("dialog[open]")) {
      setTimeout(hello, 6000);
      return;
    }
    var g = SEED.hello[S.me.role === "producer" ? "producer" : "artist"];
    if (!g || !person(g.from)) return;
    S.day.hello = 1;
    got(g.from, JSON.parse(JSON.stringify(g.msg)));
  }
  blip.addEventListener("click", function () {
    if (!panel.hidden) {
      show(false);
      return;
    }
    show(true);
    var n = Object.keys(S.unread).filter(function (k) {
      return S.unread[k] && person(k);
    });
    if (n.length === 1 && S.me) thread(n[0]);
    else list();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden && !document.querySelector("dialog[open]")) {
      show(false);
      blip.focus();
    }
  });
  if (ON) {
    document.body.appendChild(dock);
    document.body.appendChild(panel);
  }

  // =====================================================================
  //  GROUPS: text rooms, voice rooms, and a board for finding people
  // =====================================================================
  var room = "lfg",
    inVoice = null,
    muted = false;
  function rooms() {
    return SEED.roomList || [];
  }
  function people3(n) {
    return h("span", { class: "p3" }, svg("three", 22), String(n));
  }
  function viewGroups(id) {
    if (id && by(rooms(), id)) room = id;
    var r = by(rooms(), room) || rooms()[0];
    if (!r) return [h("h1", { text: "groups" }), h("p", { class: "empty", text: "No rooms yet." })];
    if (r.kind === "voice") r = by(rooms(), "lfg");
    var side = h("nav", { class: "gr-s", "aria-label": "Rooms" });
    [
      ["text", "TEXT"],
      ["voice", "VOICE"],
    ].forEach(function (k) {
      side.appendChild(h("h2", { text: k[1] }));
      side.appendChild(
        h(
          "ul",
          null,
          rooms()
            .filter(function (x) {
              return (x.kind === "voice") === (k[0] === "voice");
            })
            .map(function (x) {
              var v = x.kind === "voice",
                inside = v ? x.in.concat(inVoice === x.id ? ["me"] : []) : null,
                b = v
                  ? h(
                      "button",
                      {
                        type: "button",
                        class: inVoice === x.id ? "on" : "",
                        "aria-label":
                          x.name +
                          ", voice, " +
                          inside.length +
                          " inside" +
                          (inVoice === x.id ? ". You're in here" : ". Join"),
                      },
                      svg("voice", 18),
                      h("span", { text: x.name }),
                      people3(inside.length + (x.max ? "/" + x.max : "")),
                    )
                  : h(
                      "a",
                      { href: lk("groups-" + x.id), "aria-current": x.id === r.id ? "page" : null },
                      h("span", { class: "hh", "aria-hidden": "true", text: x.kind === "lfg" ? "+" : "#" }),
                      h("span", { text: x.name }),
                      x.kind === "lfg" ? people3(S.lfg.length) : null,
                    );
              if (v)
                b.addEventListener("click", function () {
                  if (needName()) return;
                  if (inVoice === x.id) return leaveV();
                  if (x.max && x.in.length >= x.max) {
                    toast("sweat", "Full house", x.name + " holds " + x.max);
                    return;
                  }
                  inVoice = x.id;
                  count("group");
                  N.render(true);
                });
              var li = h("li", null, b);
              if (v && inside.length)
                li.appendChild(
                  h(
                    "ul",
                    { class: "gr-v" },
                    inside.map(function (w) {
                      var p = w === "me" ? null : person(w);
                      return h(
                        "li",
                        null,
                        w === "me" ? face("me", "s") : face(p, "s"),
                        h("span", { text: w === "me" ? meName() : p.display_name }),
                        w === "me" && muted ? svg("off", 16) : null,
                      );
                    }),
                  ),
                );
              return li;
            }),
        ),
      );
    });
    if (inVoice) {
      var vr = by(rooms(), inVoice),
        mb = btn(
          "icb",
          "",
          function () {
            muted = !muted;
            N.render(true);
          },
          muted ? "Unmute" : "Mute",
        );
      mb.appendChild(svg(muted ? "off" : "mic"));
      mb.setAttribute("aria-pressed", muted ? "true" : "false");
      side.appendChild(
        h(
          "div",
          { class: "gr-m" },
          h(
            "div",
            null,
            h("b", { text: "In " + vr.name }),
            h("small", { text: C.preview ? "preview: no sound yet" : "connected" }),
          ),
          mb,
          btn("btn ghost", "LEAVE", leaveV),
        ),
      );
    }
    var mid = h(
      "section",
      { class: "gr-c", "aria-label": r.name },
      h(
        "header",
        null,
        h("a", { class: "gr-bk", href: lk("groups") }, svg("back"), "rooms"),
        h("b", { text: (r.kind === "lfg" ? "" : "# ") + r.name }),
        h("span", { class: "dim", text: r.about }),
      ),
    );
    if (r.kind === "lfg") board(mid);
    else chat(mid, r);
    return [h("h1", { class: "sr", text: "groups" }), h("div", { class: "gr" + (id ? " in" : "") }, side, mid)];
  }
  function leaveV() {
    inVoice = null;
    N.render(true);
  }
  function board(mid) {
    mid.appendChild(h("div", { class: "rowbtns" }, btn("btn", "+ LOOKING FOR PEOPLE", newGroup)));
    mid.appendChild(
      h(
        "ul",
        { class: "lfg" },
        S.lfg
          .slice()
          .sort(function (a, b) {
            return b.t - a.t;
          })
          .map(function (g) {
            var p = g.who === "me" ? "me" : person(g.who),
              n = g.in.length + 1,
              me = g.in.indexOf("me") > -1,
              full = n >= g.need,
              slots = h("span", { class: "slots", role: "img", "aria-label": n + " of " + g.need + " spots taken" });
            for (var i = 0; i < g.need; i++)
              slots.appendChild(
                i < n
                  ? (function () {
                      var w = i === 0 ? g.who : g.in[i - 1];
                      return w === "me" ? face("me", "s") : face(person(w), "s");
                    })()
                  : h("i"),
              );
            return h(
              "li",
              { class: full ? "full" : "" },
              h("div", { class: "lf-h" }, h("h3", { text: g.title }), h("span", { class: "work", text: g.tag })),
              h("p", { text: g.text }),
              h(
                "div",
                { class: "lf-f" },
                slots,
                h("small", { text: (g.who === "me" ? "you" : p.display_name) + " · " + ago(g.t) }),
                h("span", { class: "gr" }),
                g.who === "me"
                  ? btn("btn ghost", "CLOSE IT", function () {
                      S.lfg = S.lfg.filter(function (x) {
                        return x !== g;
                      });
                      save();
                      N.render(true);
                    })
                  : btn("btn" + (me ? " ghost" : ""), me ? "LEAVE" : full ? "FULL" : "I'M IN", function () {
                      if (needName() || (full && !me)) return;
                      if (me) g.in.splice(g.in.indexOf("me"), 1);
                      else {
                        g.in.push("me");
                        count("group");
                        toast("ex", "You're in", g.title);
                      }
                      save();
                      N.render(true);
                    }),
              ),
            );
          }),
      ),
    );
  }
  function newGroup() {
    if (needName()) return;
    var need = "3",
      tag = "song";
    N.shell("looking for people", [
      h(
        "div",
        { class: "fld" },
        h("label", { for: "g-t", text: "what are you making" }),
        h("input", { id: "g-t", type: "text", maxlength: 50, placeholder: "hook for a slow one" }),
      ),
      h(
        "div",
        { class: "fld" },
        h("label", { for: "g-x", text: "who do you need" }),
        h("textarea", { id: "g-x", maxlength: 240 }),
      ),
      h(
        "div",
        { class: "fld" },
        h("label", { text: "for" }),
        N.seg(
          "For",
          [
            ["song", "a song"],
            ["mission", "a championship"],
            ["studio", "studio time"],
            ["hang", "just talking"],
          ],
          tag,
          function (v) {
            tag = v;
          },
        ),
      ),
      h(
        "div",
        { class: "fld" },
        h("label", { text: "spots, with you" }),
        N.seg(
          "Spots",
          [
            ["2", "2"],
            ["3", "3"],
            ["4", "4"],
            ["5", "5"],
          ],
          need,
          function (v) {
            need = v;
          },
        ),
      ),
      btn("btn", "POST IT", function () {
        var t = $("g-t").value.trim();
        if (!t) {
          $("g-t").focus();
          return;
        }
        S.lfg.push({
          who: "me",
          title: t,
          text: $("g-x").value.trim(),
          need: Number(need),
          in: [],
          tag: tag,
          t: Date.now(),
        });
        save();
        count("group");
        N.closeDlg();
        N.render(true);
      }),
    ]);
  }
  function chat(mid, r) {
    var log = h("div", { class: "gr-log", role: "log", tabindex: "0", "aria-label": "Messages in " + r.name }),
      L = (S.rooms[r.id] = S.rooms[r.id] || []),
      prev = null;
    L.forEach(function (m) {
      var me = m.who === "me",
        c = m.crew && K.CAST[m.crew],
        p = me || c ? null : person(m.who),
        same = prev && prev.who === m.who && prev.crew === m.crew && m.t - prev.t < 300000;
      prev = m;
      if (!me && !c && !p) return;
      log.appendChild(
        h(
          "div",
          { class: "gm" + (same ? " same" : "") },
          same
            ? h("span", { class: "gm-s" })
            : c
              ? h("span", { class: "fa fc-m" }, K.pic({ who: m.crew, size: 40 }))
              : face(me ? "me" : p, "m"),
          h(
            "div",
            null,
            same
              ? null
              : h(
                  "span",
                  { class: "un-n" },
                  me
                    ? meTag()
                    : c
                      ? h("b", { class: "nm-blood", text: c.name })
                      : h("a", { href: lk("p-" + p.id), text: p.display_name }),
                  c ? h("span", { class: "work", text: c.role }) : p ? N.badge(p) : null,
                  h("small", { text: ago(m.t) }),
                ),
            m.emote ? emote(m.emote, 84) : h("p", { text: m.text }),
          ),
        ),
      );
    });
    mid.appendChild(log);
    var inp = h("input", {
        type: "text",
        maxlength: 400,
        class: "room-in",
        placeholder: "message #" + r.name,
        "aria-label": "Message " + r.name,
      }),
      tray = h(
        "div",
        { class: "tray", hidden: true },
        myEmotes().map(function (e) {
          var b = h("button", { type: "button", "aria-label": "Send " + e.replace("-", ", ") }, emote(e, 62));
          b.addEventListener("click", function () {
            say({ emote: e });
          });
          return b;
        }),
      ),
      em = btn(
        "icb",
        "",
        function () {
          tray.hidden = !tray.hidden;
        },
        "Crew faces",
      );
    em.appendChild(svg("smile"));
    function say(m) {
      if (needName()) return;
      m.who = "me";
      m.t = Date.now();
      L.push(m);
      save();
      count("group");
      N.render(true);
      var i = document.querySelector(".room-in");
      if (i) i.focus();
      if (C.preview && SEED.roomTalk)
        setTimeout(function () {
          var q = pick(SEED.roomTalk);
          L.push(q.crew ? { crew: q.crew, text: q.text, t: Date.now() } : { who: q.who, text: q.text, t: Date.now() });
          save();
          if (location.hash === "#groups-" + r.id) {
            var i2 = document.querySelector(".room-in"),
              v = i2 && i2.value,
              f = document.activeElement === i2;
            N.render(true);
            i2 = document.querySelector(".room-in");
            if (i2) {
              i2.value = v || "";
              if (f) i2.focus();
            }
          }
        }, 2600);
    }
    var f = h(
      "form",
      { class: "dm-f" },
      em,
      inp,
      h("button", { class: "icb", type: "submit", "aria-label": "Send" }, svg("send")),
    );
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.trim();
      if (v) say({ text: v });
    });
    mid.appendChild(tray);
    mid.appendChild(f);
    setTimeout(function () {
      log.scrollTop = log.scrollHeight;
    }, 0);
  }

  // =====================================================================
  //  THE CROWNING: what a mission is, played out
  // =====================================================================
  function crowning(m, state) {
    var won = m.winner_profile_id && person(m.winner_profile_id),
      who = pick(["fang", "girl", "silver", "dreads"]),
      s = h("div", { class: "cwn" + (won ? " won" : "") }),
      k = K && K.pic;
    if (!k) return null;
    s.appendChild(h("div", { class: "cwn-l", "aria-hidden": "true" }));
    s.appendChild(
      h("div", { class: "cwn-k", "aria-hidden": "true" }, k({ who: "king", anim: "actA", full: true, size: 168 })),
    );
    s.appendChild(
      h(
        "div",
        { class: "cwn-m", "aria-hidden": "true" },
        h("div", { class: "cwn-c" }, img("crown", 56)),
        won
          ? h("div", { class: "cwn-f" }, face(won, "xl"))
          : k({ who: who, anim: "idle", full: true, size: 168, shadow: "#07050a" }),
        won ? null : h("b", { class: "cwn-q", text: "?" }),
      ),
    );
    s.appendChild(
      h(
        "p",
        { class: "cwn-t" },
        won
          ? [h("b", { text: won.display_name }), " is the champion. King Vamp put the crown on personally."]
          : state === "closed"
            ? "Entries are in. King Vamp is deciding whose head this goes on."
            : "Somebody's getting this crown. Nobody knows who yet.",
      ),
    );
    return h(
      "section",
      { class: "cwnw", "aria-label": "How this championship works" },
      s,
      h(
        "ol",
        { class: "how" },
        (m.kind === "beat_off"
          ? [
              ["Get the pack", "Same sounds for everybody."],
              ["Make the beat", "Your way, before the clock runs out."],
            ]
          : [
              ["Get the beat", "Same beat for everybody."],
              ["Record your song", "Write it, cut it, upload it before the clock runs out."],
            ]
        )
          .concat([
            ["Judges listen", "They pick on the music. Votes on the wave don't decide it."],
            ["One gets crowned", N.money(m.payout_cents) + " and a crown next to their name for good."],
          ])
          .map(function (x) {
            return h("li", null, h("b", { text: x[0] }), h("span", { text: x[1] }));
          }),
      ),
    );
  }

  // =====================================================================
  //  BEEN ON HERE TOO LONG
  // =====================================================================
  var active = 0,
    told = 0;
  if (ON) {
    var lastMove = Date.now();
    ["pointermove", "keydown", "scroll", "touchstart"].forEach(function (e) {
      window.addEventListener(
        e,
        function () {
          lastMove = Date.now();
        },
        { passive: true, capture: true },
      );
    });
    setInterval(function () {
      if (document.visibilityState !== "visible" || Date.now() - lastMove > 180000) return;
      active += 15;
      if (active >= (told ? 7200 : 2700) && told < 2 && K && K.moment) {
        told++;
        tooLong();
      }
      if (S.me) {
        var hr = VAMPT.hour();
        if (hr >= 3 && hr < 5) badge("night-owl");
        if (hr >= 23 || hr < 5) side("late");
      }
    }, 15000);
  }
  function tooLong() {
    badge("long-one");
    K.moment("toolong", {});
  }

  // =====================================================================
  //  PLUGS INTO THE REST OF THE SITE
  // =====================================================================
  function navRow(href, ic, text, n, cur) {
    return h(
      "li",
      null,
      h(
        "a",
        { href: lk(href), "aria-current": cur ? "page" : null, on: { click: N.closeMenu } },
        ic,
        text,
        n ? h("i", { class: "dot", "data-n": n, hidden: true }) : null,
      ),
    );
  }
  window.VAMPS = {
    on: ON,
    pending: ON && !S.me && !S.day.skipped,
    mark: mark,
    works: works,
    under: under,
    profile: profile,
    crowning: crowning,
    quests: function () {
      return ON
        ? [jobBox(), window.VAMPSHOOT && S.me ? VAMPSHOOT.box() : null, sideBox(), mainBox(), trainBox(), quests()]
        : null;
    },
    offer: offer,
    wants: wants,
    job: function () {
      return S.me ? { n: jobNo(), title: job(), top: JB.length - 1 } : null;
    },
    task: taskOf,
    goTask: goTask,
    knows: function (w, id) {
      return (S.knows || {})[w + "/" + id];
    },
    dust: dust,
    met: function (w) {
      side("met", w);
    },
    tempoBack: tempoBack,
    claimFor: claimFor,
    promote: promote,
    svg: svg,
    like: like,
    liked: liked,
    comment: comment,
    commentsOf: commentsOf,
    giftsOf: giftsOf,
    reacts: reacts,
    keyOf: keyOf,
    give: give,
    hand: hand,
    follow: follow,
    face: face,
    person: person,
    send: send,
    thread: openThread,
    newest: newest,
    unread: unread,
    jobs: open_,
    count: count,
    dm: {
      panel: panel,
      head: head,
      list: list,
      show: function (v) {
        show(v);
        if (v) list();
      },
      open: function () {
        return !panel.hidden;
      },
      clear: function () {
        cur = null;
      },
    },
    offerOf: function (id) {
      return offerTree(by(SQ, id));
    },
    leadTap: leadTap,
    fetch: fetch_,
    tempo: tempo,
    star: star,
    starPlan: starPlan,
    caughtOrb: function () {
      side("tempo");
      badge("sky");
    },
    toast: toast,
    redraw: redraw,
    gems: gems,
    badge: badge,
    save: save,
    needName: needName,
    S: S,
    img: img,
    icon: icon,
    work: function (v) {
      if (v === undefined) return !!(S.me && S.me.work);
      work(v);
    },
    near: near,
    side: side,
    take: takeSide,
    side: function (route) {
      if (!ON) return null;
      var f = route.folder || "",
        ul = h(
          "ul",
          { class: "mains" },
          navRow("home", svg("house"), "home", null, f === "home"),
          navRow("library", svg("crate"), "library", null, /^library/.test(f)),
          navRow("explore", svg("grid"), "explore", null, /^explore/.test(f)),
          navRow("groups", svg("three", 22), "groups", null, /^groups/.test(f)),
          h(
            "li",
            null,
            (function () {
              var b = h(
                "button",
                { type: "button" },
                svg("chat"),
                "messages",
                h("i", { class: "dot", "data-n": "dm", hidden: true }),
              );
              b.addEventListener("click", function () {
                N.closeMenu();
                show(true);
                list();
              });
              return b;
            })(),
          ),
          navRow("shop", img("gem", 22), "shop", "drops", f === "shop"),
          navRow("studio", svg("home"), "your studio", null, f === "studio"),
          navRow("staff", svg("heart"), "staff", null, f === "staff"),
          navRow(
            "me",
            S.me ? face("me", "s") : svg("me"),
            S.me
              ? h("span", { class: "nv-me" }, S.me.name, h("small", { "data-jobname": "1", text: job() }))
              : "your page",
            null,
            f === "me",
          ),
        );
      setTimeout(marks, 0);
      return ul;
    },
    view: function (raw) {
      stopWatch();
      if (!ON) return null;
      if (raw === "shop") return { path: ["shop"], out: viewShop() };
      if (raw === "me") return { path: ["you"], out: viewMe() };
      if (raw === "staff" && window.VAMPB) return { path: ["staff"], out: VAMPB.view(N) };
      if (raw === "studio" && window.VAMPROOM) return { path: ["your-studio"], out: VAMPROOM.view(N) };
      if (/^explore/.test(raw)) return { path: ["explore"], out: viewExplore(raw.slice(8)), keep: true };
      if (/^groups/.test(raw)) return { path: ["groups"], out: viewGroups(raw.slice(7)) };
      if (/^dm-/.test(raw)) {
        setTimeout(function () {
          openThread(raw.slice(3));
        }, 0);
        return { path: ["feed"], out: viewExplore("") };
      }
      if (raw === "write" && window.VAMPWRITE) return { path: ["write"], out: VAMPWRITE.view(N) };
      if (raw === "dialogue" && window.VAMPD) return { path: ["dialogue"], out: VAMPD.view(N) };
      return null;
    },
    search: function (q) {
      return ON ? viewSearch(q) : null;
    },
    onlyWork: false,
    facts: function () {
      var f = {};
      if (!ON) return f;
      if (!S.me) f.new = 1;
      else {
        if (/artist|both/.test(S.me.role)) f.artist = 1;
        if (/producer|both/.test(S.me.role)) f.producer = 1;
        if (S.me.role === "fan") f.fan = 1;
        f[S.me.work ? "work" : "nowork"] = 1;
        if (Date.now() - S.me.since < 864e5) f.new = 1;
        if (S.gems >= 250) f.rich = 1;
        if (S.gems < 50) f.broke = 1;
      }
      return f;
    },
    told: function (tree, node, ans) {
      count("crew", tree.indexOf("side-") ? tree : "side");
      if (tree === "eat" && ans === "I'll go eat") badge("good-kid");
      if (tree === "judge-me" && ans === "Congratulations") badge("polite");
    },
    act: function (d) {
      if (d === "work:on") {
        if (!needName()) work(true);
      } else if (d === "beats") {
        window.VAMPS.onlyWork = true;
        location.hash = "#producers";
        N.render(true);
      } else if (/^side:/.test(d)) takeSide(d.slice(5));
      else if (/^shoot:/.test(d))
        setTimeout(function () {
          if (!needName()) VAMPSHOOT.open(d.slice(6));
        }, 1100);
      else if (d === "dm") {
        show(true);
        list();
      } else if (d === "gems:5") {
        if (S.day.free !== today() && S.me) {
          S.day.free = today();
          gems(5, "From the crew");
        } else toast("sweat", "Already got yours today", "");
      } else if (/^role:/.test(d) && S.me) {
        S.me.role = S.me.role === "fan" ? d.slice(5) : S.me.role;
        save();
      } else if (d === "break") {
        if (window.VAMPB) VAMPB.ev("break");
        document.querySelectorAll("audio").forEach(function (a) {
          a.pause();
        });
        toast("moon", "Go on then", "Your spot's saved");
      }
    },
    front: function (items) {
      return items;
    },
    welcome: welcome,
    test: {
      S: S,
      save: save,
      coffin: coffin,
      open: openCoffin,
      tooLong: tooLong,
      hello: hello,
      bubble: bubble,
      got: got,
      thread: openThread,
      gems: gems,
      xp: xp,
    },
  };
  function start() {
    if (!ON) return;
    if (S.on.skins && K.skin) for (var w in S.on.skins) K.skin(w, S.on.skins[w]);
    marks();
    if (S.me) setTimeout(hello, 26000);
    else if (!S.day.skipped)
      (function go() {
        if (window.VAMPY && VAMPY.loading()) setTimeout(go, 150);
        else {
          welcome();
          window.VAMPS.pending = false;
        }
      })();
  }
  if (D.loaded) {
    N.render(true);
    start();
  } else
    window.addEventListener(
      "vampnet:ready",
      function () {
        N.render(true);
        start();
      },
      { once: true },
    );
})();
