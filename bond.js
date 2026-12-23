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
      if (q.needs[0] === w) l.push([q.needs[1], "a side quest: " + q.title]);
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
    if (!K.TASTE[w]) return;
    var a = pts(w),
      t0 = tierN(a),
      b = Math.max(K.TIERS[t0][0], Math.min(100, a + n));
    if (md) B.mood[w] = [md, Date.now() + 45 * 60000];
    B.p[w] = b;
    save();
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
  function answer(t, id, o) {
    if (o[3]) add(t.who, o[3], null, o[3] > 0 ? "pleased" : "not thrilled");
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
        ev("genre-" + f, { who: w, what: song.title });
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
    b.appendChild(meter(w));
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
      if (e) e.textContent = pts(m.dataset.bond) + "%";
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
          h("div", { class: "bbig" }, h("b", { text: tier(w) }), h("span", { text: n + "%" })),
          meter(w),
          h("small", {
            class: "dim",
            text: nx ? nx[0] - n + "% to " + nx[1] : "There's nothing above this. You're in.",
          }),
          h("p", { class: "bm-m" }, "Feeling ", h("b", { text: mood(w) })),
        ),
      ),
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
  function view(N) {
    // the staff page
    var h = N.h,
      on = K.present(),
      lead = window.VAMPY ? VAMPY.lead() : "";
    return [
      h("h1", { text: "staff" }),
      h("p", { class: "lead", text: "Everybody who works here, and where you stand with them." }),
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
          text: "Do their favors, finish the main story, let them finish talking, and play what they like.",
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
                h("em", { text: pts(w) + "%" }),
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
