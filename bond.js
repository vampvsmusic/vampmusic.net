// HOW THE CREW FEELS ABOUT YOU, the working part. The words, tastes and points are all in bond-lines.js.
// A number from 0 to 100 for each of them. Things you do move it. It never drops just because you were gone, and it never falls out of a level you reached.
// Saved on this device until accounts are on. Only runs when VAMPNET.social is on.
(function () {
  "use strict";
  var K = window.VAMPCREW,
    C = window.VAMPNET || {};
  if (!K || !K.RULES || !C.social) return;
  var ALL = Object.keys(K.START),
    KEY = "vamp-bond",
    B = { p: {}, mood: {}, caps: {}, day: "", knows: {}, best: {} },
    CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    var old = JSON.parse(localStorage.getItem(KEY) || "null");
    if (old) for (var k0 in old) B[k0] = old[k0];
  } catch (e) {}
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(B));
    } catch (e) {}
  }
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function pick(a) {
    return a[Math.floor(Math.random() * a.length)];
  }
  function info(w) {
    return K.CAST[w] || K[w.toUpperCase()] || { name: w.toUpperCase(), role: "" };
  }
  function pts(w) {
    return B.p[w] == null ? K.START[w] || 0 : B.p[w];
  }
  function tierN(n) {
    var t = 0;
    K.TIERS.forEach(function (x, i) {
      if (n >= x[0]) t = i;
    });
    return t;
  }
  function tier(w) {
    return K.TIERS[tierN(pts(w))][1];
  }
  function all() {
    return Math.round(
      ALL.reduce(function (s, w) {
        return s + pts(w);
      }, 0) / ALL.length,
    );
  }
  function mood(w) {
    var m = B.mood[w];
    return m && m[1] > Date.now() ? m[0] : K.TASTE[w].base;
  }
  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  // what opens as they like you more
  function opens(w) {
    var l = [];
    (K.TREES2 || []).forEach(function (t) {
      if (t.who === w) l.push([t.min, "a real question"]);
    });
    (K.TALKS || []).forEach(function (t) {
      if (t.who === w && t.min >= 45) l.push([t.min, "a story they don't tell everybody"]);
    });
    (K.SIDE2 || []).forEach(function (q) {
      if (q.needs[0] === w) l.push([q.needs[1], "a side mission: " + q.title]);
    });
    (K.MAIN || []).forEach(function (q) {
      if (q.needs[0] === w) l.push([q.needs[1], "the main story, chapter " + q.ch]);
    });
    (K.ROOM || []).forEach(function (i) {
      if (i.need && i.need[0] === w) l.push([i.need[1], "for your studio: " + i.name]);
    });
    return l
      .filter(function (x, i) {
        return !l.some(function (y, j) {
          return j < i && y[0] === x[0] && y[1] === x[1];
        });
      })
      .sort(function (a, b) {
        return a[0] - b[0];
      });
  }

  // ---------- moving the number ----------
  function add(w, n, feel, md) {
    if (!K.TASTE[w] || B.max) return; // you won. It stays at 100
    var a = pts(w),
      t0 = tierN(a),
      b = Math.max(K.TIERS[t0][0], Math.min(100, a + n));
    if (md) B.mood[w] = [md, Date.now() + 45 * 60000];
    B.p[w] = b;
    save();
    if (b !== a) pulse(w, b - a);
    var on = K.seeing && K.seeing(w);
    if (on) {
      if (feel && !on.say) K.feel(on, feel, 2200);
      if (b !== a) {
        on.see = Date.now();
        on.delta = b - a;
        bump(on.plate, b - a);
      }
    }
    draw();
    if (tierN(b) > t0) up(w, tierN(b));
    if (b !== a) window.dispatchEvent(new CustomEvent("vamp:bond", { detail: { who: w, from: a, to: b } }));
  }
  function up(w, t) {
    var got = opens(w)
      .filter(function (o) {
        return o[0] === K.TIERS[t][0] || (o[0] > K.TIERS[t - 1][0] && o[0] <= K.TIERS[t][0]);
      })
      .map(function (o) {
        return o[1];
      });
    if (window.VAMPS && VAMPS.toast)
      VAMPS.toast(
        "heart",
        info(w).name + ": " + K.TIERS[t][1],
        got.length
          ? "New: " + got[0] + (got.length > 1 ? ", and " + (got.length - 1) + " more" : "")
          : "They like you more now",
      );
  }
  function ev(name, x) {
    x = x || {};
    if (B.day !== today()) {
      B.day = today();
      B.caps = {};
    }
    K.RULES.forEach(function (r) {
      if (r.ev !== name) return;
      var w = r.who === "them" ? x.who : r.who === "giver" ? x.giver : r.who === "payer" ? x.payer : r.who;
      if (w === "lead") w = window.VAMPY ? VAMPY.lead() : "vampy";
      if (!w || !K.TASTE[w] || (r.who === "payer" && x.payer === x.giver)) return;
      if (x.what) {
        var ok = r.id + "/" + x.what,
          seen = B.caps.seen || (B.caps.seen = {});
        if (seen[ok]) return;
        seen[ok] = 1;
      }
      var ck = r.id + "/" + w,
        n = B.caps[ck] || 0;
      if (r.cap && n >= r.cap) return;
      B.caps[ck] = n + 1;
      add(w, r.pts, r.feel, r.mood);
    });
  }
  // answering somebody: the right thing is worth 2, a normal answer nothing, the wrong thing takes 1 back
  function worth(n) {
    return n >= 3 ? 2 : n < 0 ? -1 : 0;
  }
  function answer(t, id, o) {
    var fav = !t.id.indexOf("side-"),
      n = fav ? (/^side:/.test(o[2] || "") ? 1 : 0) : worth(!t.flow && o[3] === 2 ? 3 : o[3]);
    if (n) add(t.who, n, null, n > 1 ? "pleased" : n > 0 ? null : "not thrilled");
    return n;
  }
  function reply(w, key, n) {
    // one answer counts once a day, so you can't just keep saying the nice thing
    if (B.day !== today()) {
      B.day = today();
      B.caps = {};
    }
    var r = B.caps.re || (B.caps.re = {}),
      k = w + "/" + key;
    if (r[k]) return 0;
    r[k] = 1;
    n = worth(n);
    add(w, n, n > 1 ? "heart" : n < 0 ? "vein" : null, n > 1 ? "pleased" : n < 0 ? "not thrilled" : null);
    return n;
  }
  // you won a mission: everybody's all the way in, for good
  function max() {
    if (B.max) return;
    B.max = Date.now();
    ALL.forEach(function (w) {
      B.p[w] = 100;
    });
    save();
    draw();
    if (window.VAMPS && VAMPS.toast) VAMPS.toast("crown", "Everybody: 100%", "You won. You're family now, all of you");
    if (window.VAMPS && VAMPS.redraw) VAMPS.redraw();
    shakes(true);
  }

  // ---------- music: they go by the genre tag ----------
  var lastTaste = 0;
  function taste(song) {
    // true if somebody has something to say about it, so nobody else jumps in
    var g = song && String(song.genre || "").toLowerCase();
    if (!g) return false;
    var on = Object.keys(K.present ? K.present() : {}),
      say = [];
    on.concat([window.VAMPY ? VAMPY.lead() : ""]).forEach(function (w) {
      var T = K.TASTE[w];
      if (!T) return;
      var f = T.love.indexOf(g) > -1 ? "love" : T.like.indexOf(g) > -1 ? "like" : T.hate.indexOf(g) > -1 ? "hate" : "";
      if (!f) return;
      var kn = (B.knows[w] = B.knows[w] || {});
      kn[g] = 1;
      setTimeout(function () {
        var b0 = pts(w);
        ev("genre-" + f, { who: w, what: song.title });
        if (f !== "hate") {
          // they walk a hand over your way
          shakes(false, w);
          var on2 = K.seeing && K.seeing(w);
          if (on2) {
            on2.see = Date.now();
            K.shakeOn && K.shakeOn(on2, pts(w) - b0);
          }
        }
      }, 1200);
      if (K.CAST[w] && T.say[f].length) say.push([w, f]);
    });
    save();
    if (!say.length || Date.now() - lastTaste < 30000 || K.mode() !== "on") return false;
    var rank = { love: 0, hate: 1, like: 2 };
    say.sort(function (a, b) {
      return rank[a[1]] - rank[b[1]] || Math.random() - 0.5;
    });
    var s = say[0],
      l = K.TASTE[s[0]].say[s[1]],
      own = l.filter(function (x) {
        return x.toLowerCase().indexOf(g) > -1;
      }),
      line = pick(
        own.length
          ? own
          : s[1] === "like"
            ? l
            : l
                .filter(function (x) {
                  return !K.GENRES.some(function (z) {
                    return x.toLowerCase().indexOf(z) > -1;
                  });
                })
                .concat(own),
      );
    if (!line) return false;
    lastTaste = Date.now();
    setTimeout(function () {
      K.near(s[0], line, { love: "heart", like: "note", hate: "sweat" }[s[1]]);
    }, 1700);
    return true;
  }

  // ---------- the handshake: how good you two are. It sits next to the number, and shakes when you play their kind of music ----------
  // Your hand is on the left, in your character's skin and sleeve. Theirs is on the right, in the exact colors they're drawn with
  var HAND = [
    ".......kkkk.......",
    "kk....ksssskk...kk",
    "kvkkkksskkktttkkak",
    "kvkssssskttttttkak",
    "kvkssssksskssktkak",
    "kvkssssksskssktkak",
    "kvkkkssksskssktkak",
    "kk..kkttkkkkktkkkk",
    ".....kkkkkkkkk....",
  ];
  var SKIN = {
    girl: ["#d67657", "#1b1926"],
    king: ["#434093", "#1b2140"],
    rex: ["#9440bc", "#15131b"],
    fang: ["#96505e", "#29306c"],
    silver: ["#b06650", "#2b2560"],
    dreads: ["#80493a", "#1e2146"],
    dino: ["#f2a33a", "#e6e0f2"],
    spirit: ["#f8f5ff", "#2b2f63"],
    halo: ["#f4f1ff", "#c9c2da"],
    vampy: ["#c81428", "#17131f"],
  };
  function pixels(rows, pal, cls) {
    // a small picture out of letters, one square each
    var ns = "http://www.w3.org/2000/svg",
      v = document.createElementNS(ns, "svg");
    v.setAttribute("viewBox", "0 0 " + rows[0].length + " " + rows.length);
    v.setAttribute("class", cls);
    v.setAttribute("shape-rendering", "crispEdges");
    v.setAttribute("aria-hidden", "true");
    rows.forEach(function (r, y) {
      for (var x = 0; x < r.length; x++) {
        if (!pal[r[x]]) continue;
        var n = 1;
        while (r[x + n] === r[x]) n++;
        var e = document.createElementNS(ns, "rect");
        e.setAttribute("x", x);
        e.setAttribute("y", y);
        e.setAttribute("width", n);
        e.setAttribute("height", 1);
        e.style.fill = pal[r[x]];
        v.appendChild(e);
        x += n - 1;
      }
    });
    return v;
  }
  function hands(w) {
    var you = window.VAMPROOM && VAMPROOM.look ? VAMPROOM.look() : ["#c07f56", "#8e1230"],
      them = SKIN[w] || SKIN.fang;
    return pixels(HAND, { k: "#0a0a0c", s: you[0], v: you[1], t: them[0], a: them[1] }, "hs");
  }
  // the things you can hand somebody (job-lines.js). Colors for the letters
  var GP = {
    k: "#0a0a0c",
    w: "#fff6f0",
    r: "#e31b23",
    o: "#e0a050",
    y: "#ffcf3a",
    g: "#4fae5a",
    b: "#5aa2ff",
    p: "#ff7ab0",
    n: "#5a2a1a",
    s: "#c9c2da",
    v: "#6a3fc8",
  };
  function gift(id) {
    var g = (K.GIFTS || []).filter(function (q) {
      return q.id === id;
    })[0];
    return g ? pixels(g.art, GP, "gft") : null;
  }
  function shakes(all, w) {
    document.querySelectorAll("[data-hs]").forEach(function (h) {
      if (!all && h.dataset.hs !== w) return;
      h.classList.remove("go");
      void h.offsetWidth;
      h.classList.add("go");
    });
  }
  function hand(w) {
    var s = el("span", "hsw");
    s.dataset.hs = w;
    s.appendChild(hands(w));
    return s;
  }
  function pulse(w, n) {
    // the change floats up off every number that's on screen
    document.querySelectorAll('.cw-r[data-who="' + w + '"]').forEach(function (r) {
      var d = el("span", "pl-d " + (n > 0 ? "up" : "down"), (n > 0 ? "+" : "") + n);
      r.appendChild(d);
      setTimeout(function () {
        d.remove();
      }, 1600);
    });
    if (n > 0) shakes(false, w);
  }

  // ---------- the plate over their head, and the thin bar inside a speech box ----------
  function meter(w) {
    var m = el("i", "bm"),
      u = el("u");
    u.style.width = pts(w) + "%";
    m.appendChild(u);
    m.dataset.bond = w;
    return m;
  }
  function plate(w) {
    var b = el("button", "plate");
    b.type = "button";
    b.tabIndex = -1;
    b.dataset.who = w;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      open(w);
    });
    fresh(b, w);
    return b;
  }
  function fresh(b, w) {
    b.textContent = "";
    var t = el("span", "pl-t");
    t.appendChild(el("b", "", info(w).name));
    t.appendChild(hand(w));
    t.appendChild(el("em", "", pts(w) + "%"));
    b.appendChild(t);
    b.appendChild(meter(w));
    b.appendChild(el("small", "", tier(w) + " · " + mood(w)));
    b.setAttribute(
      "aria-label",
      info(w).name + ", " + tier(w) + ", likes you " + pts(w) + " percent, feeling " + mood(w) + ". Open",
    );
  }
  function bump(b, n) {
    if (!b || !n) return;
    fresh(b, b.dataset.who);
    var d = el("span", "pl-d " + (n > 0 ? "up" : "down"), (n > 0 ? "+" : "") + n);
    b.appendChild(d);
  }
  function line(w) {
    if (!K.TASTE[w]) return null;
    var b = el("button", "cw-r");
    b.type = "button";
    b.setAttribute("aria-label", "Likes you " + pts(w) + " percent. See where you stand");
    b.dataset.who = w;
    b.appendChild(meter(w));
    b.appendChild(hand(w));
    b.appendChild(el("em", "", pts(w) + "%"));
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      open(w);
    });
    return b;
  }
  function draw() {
    document.querySelectorAll("[data-bond]").forEach(function (m) {
      m.firstChild.style.width = pts(m.dataset.bond) + "%";
      var e = m.parentNode.querySelector("em");
      if (e) {
        var hs = e.querySelector(".hsw");
        e.textContent = pts(m.dataset.bond) + "%";
        if (hs) e.insertBefore(hs, e.firstChild);
      }
    });
  }

  // ---------- one person, close up ----------
  function pic(w, s, full) {
    if (K.CAST[w])
      return K.pic({
        who: w,
        anim: pts(w) >= 45 ? "wave" : "idle",
        size: s,
        full: full,
        fx: pts(w) >= 65 ? "heart" : null,
      });
    var h = el("div", "lp");
    h.appendChild(VAMPY.emote("hover", w));
    return h;
  }
  function open(w) {
    var N = window.VAMPN,
      h = N.h,
      n = pts(w),
      T = K.TASTE[w],
      t = tierN(n),
      nx = K.TIERS[t + 1],
      kn = B.knows[w] || {},
      all_ = n >= 25;
    if (document.querySelector("dialog[open]")) N.closeDlg();
    function tags(l) {
      var some = l.map(function (g) {
        return h("span", { class: "gtag" + (all_ || kn[g] ? "" : " un"), text: all_ || kn[g] ? g : "???" });
      });
      return some.length ? some : [h("span", { class: "gt", text: "nothing" })];
    }
    var o = opens(w),
      ul = h(
        "ul",
        { class: "bo" },
        o.map(function (x) {
          return h("li", { class: n >= x[0] ? "got" : "" }, h("b", { text: x[0] + "%" }), h("span", { text: x[1] }));
        }),
      );
    N.shell(info(w).name.toLowerCase(), [
      h(
        "div",
        { class: "bcard" },
        h("div", { class: "bpic" }, pic(w, 168, true)),
        h(
          "div",
          null,
          h("p", { class: "dim", text: info(w).role }),
          h("div", { class: "bbig" }, h("b", { text: tier(w) }), h("span", null, hand(w), n + "%")),
          meter(w),
          h("small", {
            class: "dim",
            text: nx ? nx[0] - n + "% to " + nx[1] : "There's nothing above this. You're in.",
          }),
          h("p", { class: "bm-m" }, "Feeling ", h("b", { text: mood(w) })),
        ),
      ),
      now(w, h, N),
      h(
        "dl",
        { class: "btaste" },
        h("dt", { text: "Loves" }),
        h("dd", null, tags(T.love)),
        h("dt", { text: "Likes" }),
        h("dd", null, tags(T.like)),
        h("dt", { text: "Can't stand" }),
        h("dd", null, tags(T.hate)),
      ),
      all_ ? null : h("p", { class: "dim", text: "Play music around them to find out, or get to 25%." }),
      o.length ? h("h3", { class: "sech", text: "What opens up" }) : null,
      o.length ? ul : null,
      h("a", {
        class: "lnk",
        href: N.lk("staff"),
        on: {
          click: function () {
            N.closeDlg();
          },
        },
        text: "see everybody",
      }),
    ]);
  }
  function now(w, h, N) {
    // their quest, and a way to hand them something
    var V = window.VAMPS,
      t = V && V.task && V.task(w),
      l = [];
    if (!V || !V.S || !V.S.me || !K.CAST[w]) return null;
    function go(text, sub_, fn, cls) {
      var b = h(
        "button",
        { type: "button", class: "bnow " + (cls || "") },
        h("span", null, h("b", { text: text }), h("small", { text: sub_ })),
        h("i", { "aria-hidden": "true" }),
      );
      b.addEventListener("click", function () {
        N.closeDlg();
        fn();
      });
      l.push(b);
    }
    if (t && t.id)
      go(
        t.kind === "pay" ? t.text : t.title,
        t.kind === "pay" ? "For " + t.title + ". Go get it" : t.text.split(" · ")[1] + ". " + t.how,
        function () {
          V.goTask(t.id);
        },
      );
    else if (t)
      go("Needs a favor", "Ask what it is", function () {
        var q = V.offer([w], true);
        if (q) K.askTree(q, K.seeing(w));
      });
    if (K.present()[w] != null)
      if (V.gave(w)) l.push(h("p", { class: "dim", text: "You already gave them something today." }));
      else
        go("Offer something", "Coffee, strings, flowers. They all like different things", function () {
          K.offer(w);
        });
    return l.length ? h("div", { class: "bnows" }, l) : null;
  }
  function view(N) {
    // the staff page
    var h = N.h,
      on = K.present(),
      lead = window.VAMPY ? VAMPY.lead() : "";
    return [
      h("h1", { text: "staff" }),
      h("p", { class: "lead", text: "Everybody who works here, and where you stand with them." }),
      window.VAMPS && VAMPS.job && VAMPS.job()
        ? h(
            "p",
            { class: "ujob" },
            "You're the ",
            h("b", { "data-jobname": "1", text: VAMPS.job().title }),
            ". ",
            h("a", { href: N.lk("missions"), text: "How to move up" }),
          )
        : null,
      h(
        "section",
        { class: "ball" },
        h("div", { class: "bbig" }, h("b", { text: "Your overall VAMP" }), h("span", { text: all() + "%" })),
        (function () {
          var m = el("i", "bm big"),
            u = el("u");
          u.style.width = all() + "%";
          m.appendChild(u);
          return m;
        })(),
        h("small", {
          class: "dim",
          text: "Do their favors, let them finish talking, say the right thing back, and play what they like. Win a championship and everybody goes to 100%.",
        }),
      ),
      h(
        "ul",
        { class: "bl" },
        ALL.slice()
          .sort(function (a, b) {
            return (on[b] != null || b === lead) - (on[a] != null || a === lead) || pts(b) - pts(a);
          })
          .map(function (w) {
            var here = on[w] != null || w === lead,
              b = h(
                "button",
                { type: "button", class: here ? "in" : "" },
                pic(w, 72),
                h(
                  "span",
                  { class: "tx" },
                  h("b", { text: info(w).name }),
                  h("small", { text: info(w).role + (here ? " · here now" : "") }),
                  meter(w),
                  h("small", { text: tier(w) + " · " + mood(w) }),
                ),
                h("em", null, hand(w), pts(w) + "%"),
              );
            b.addEventListener("click", function () {
              open(w);
            });
            return h("li", null, b);
          }),
      ),
    ];
  }
  var hr = window.VAMPT && VAMPT.hour ? VAMPT.hour() : 12;
  setTimeout(function () {
    if (hr >= 5 && hr < 11) ev("morning");
    if (hr >= 23 || hr < 5) ev("late");
  }, 8000);
  window.addEventListener("vamp:moment", function (e) {
    if (e.detail.type === "sent") ev("upload");
  });
  window.addEventListener("vamp:win", max);
  window.addEventListener("hashchange", function () {
    if (/^#studios/.test(location.hash)) ev("studio");
  });
  window.VAMPB = {
    on: true,
    pts: pts,
    tier: tier,
    mood: mood,
    all: all,
    add: add,
    ev: ev,
    answer: answer,
    reply: reply,
    max: max,
    hand: hand,
    gift: gift,
    taste: taste,
    plate: plate,
    fresh: fresh,
    line: line,
    open: open,
    view: view,
    opens: opens,
    B: B,
    save: save,
  };
})();
