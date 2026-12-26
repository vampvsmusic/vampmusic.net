// PREVIEW ONLY. The page for writing talks: who still needs one, a box to type in, a map of where every answer goes, and a button to watch it.
// Saves to the preview's own storage so Claude can read it and put it in flow-lines.js.
(function () {
  "use strict";
  var K = window.VAMPCREW,
    KEY = "vamp-flows",
    COLS = [
      ["first time", 0, "First time you meet"],
      ["", 0, "1. Stranger"],
      ["", 25, "2. Cool"],
      ["", 50, "3. Friend"],
      ["", 75, "4. Family"],
    ],
    built = {},
    D = {},
    db = null,
    cur = "",
    st = "Saves by itself as you type.";
  if (!K || !K.readFlows) return;
  function jump(t, f) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = t;
    b.addEventListener("click", f);
    return b;
  }
  function nice(w) {
    return K.CAST[w].real.toLowerCase().replace(/(^|\s)\w/g, function (c) {
      return c.toUpperCase();
    });
  }
  (K.FLOWS || "").split(/\n(?=TALK:)/).forEach(function (b, i) {
    if (!/^\s*TALK:/.test(b)) return;
    built["b" + i] = { id: "b" + i, text: b.trim() + "\n" };
  });
  try {
    D = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch (e) {}
  function all() {
    var l = Object.keys(built).map(function (k) {
      return D[k] || built[k];
    });
    Object.keys(D).forEach(function (k) {
      if (!built[k] && !D[k].gone) l.push(D[k]);
    });
    return l;
  }
  function use(d) {
    if (!d.gone && !K.readFlows(d.text).errors.length) K.addFlows(d.text, d.id);
  }
  Object.keys(D).forEach(function (k) {
    use(D[k]);
  });
  function tell(t) {
    st = t;
    var e = document.getElementById("wr-st");
    if (e) e.textContent = t;
  }
  (window.claude && window.claude.use ? window.claude.use("db") : Promise.resolve(null))
    .then(function (d) {
      db = d;
      return (
        db &&
        db
          .collection("flows")
          .get()
          .then(function (s) {
            s.docs.forEach(function (x) {
              var v = x.data();
              if (!D[v.id] || D[v.id].t < v.t) D[v.id] = v;
              use(D[v.id]);
            });
            tell("Saves by itself as you type. Claude can read it here.");
            if (location.hash === "#write" && !/TEXTAREA/.test((document.activeElement || {}).tagName))
              window.VAMPN.render(true);
          })
      );
    })
    .catch(function () {
      db = null;
    });
  var tm = 0;
  function keep(d) {
    d.t = Date.now();
    D[d.id] = d;
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch (e) {}
    if (!db) return tell("Saved on this device. Hit COPY and paste it to Claude.");
    clearTimeout(tm);
    tell("saving");
    tm = setTimeout(function () {
      db.doc("flows/" + d.id)
        .set(d)
        .then(
          function () {
            tell("saved, Claude can read it");
          },
          function () {
            tell("Saved on this device only. Hit COPY and paste it to Claude.");
          },
        );
    }, 500);
  }
  function blank(w, col) {
    var n = nice(w);
    return (
      "TALK: Untitled\nWHO: " +
      n +
      "\nWHEN: " +
      (col[0] || "anytime") +
      "\n" +
      (col[1] ? "LEVEL: " + (col[1] / 25 + 1) + "\n" : "") +
      "\nSTART\n" +
      n +
      ": What they say first.\nA right: Something you say back.\nB wrong: The other thing you say back.\n\nA\n" +
      n +
      ": What they say if you picked A.\n\nB\n" +
      n +
      ": What they say if you picked B.\n"
    );
  }
  var CSS =
    ".wr-g{overflow-x:auto;margin:0 0 2rem}.wr-g table{border-collapse:collapse;width:100%;min-width:44rem}.wr-g th,.wr-g td{border:1px solid var(--line);padding:.4rem;text-align:left;vertical-align:top;font-size:.8125rem}.wr-g thead th{color:var(--ash);font-weight:400}.wr-g tbody th{color:var(--hi);white-space:nowrap}" +
    ".wr-g button{display:block;width:100%;min-height:44px;padding:.3rem .5rem;border:0;background:none;color:var(--ash);font:inherit;text-align:left;cursor:pointer}.wr-g button.has{background:var(--panel);color:var(--hi);font-weight:700}.wr-g button.on{background:var(--blood);color:var(--on)}.wr-g button:hover{text-decoration:underline;text-underline-offset:3px}" +
    ".wr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.25rem;align-items:start}.wr textarea{width:100%;min-height:34rem;padding:.75rem;background:var(--panel);border:1px solid var(--line);color:var(--ink);font:inherit;font-size:.875rem;line-height:1.5;resize:vertical}" +
    ".wr-e{margin:0 0 1rem;padding:.6rem .8rem;list-style:none;border:1px solid var(--ember);font-size:.8125rem}.wr-e:empty{display:none}.wr-e li{padding:.15rem 0}" +
    ".wr-m,.wr-m ul{list-style:none;margin:0;padding:0}.wr-m ul{margin-left:.6rem;padding-left:.9rem;border-left:2px solid var(--line)}.wr-m li{padding:.35rem 0;font-size:.8125rem;line-height:1.45}.wr-m p{margin:0;color:var(--ink)}.wr-m p.nm{color:var(--ember);font-weight:700}.wr-m .y{display:block;color:var(--hi);font-weight:700}.wr-m .y i{font-style:normal;font-weight:400;color:var(--ash)}.wr-m .end{color:var(--ash)}" +
    ".wr h2{margin:0 0 .5rem;font-size:1rem}@media(max-width:899px){.wr{grid-template-columns:minmax(0,1fr)}.wr textarea{min-height:22rem;font-size:1rem}}";
  function map(h, t) {
    function step(k) {
      var s = t.steps[k],
        o = [];
      if (!s) return [h("p", { class: "end", text: "nothing written yet" })];
      s.say.forEach(function (q) {
        o.push(h("p", { class: q.name ? "nm" : "", text: q.t + (q.name ? "  (you learn the name)" : "") }));
      });
      if (s.pick.A || s.pick.B)
        o.push(
          h(
            "ul",
            null,
            ["A", "B"].map(function (x) {
              var p = s.pick[x];
              if (!p) return null;
              var to = (k === "START" ? "" : k) + x;
              return h(
                "li",
                null,
                h(
                  "span",
                  { class: "y" },
                  "you: " + p.say + " ",
                  h("i", { text: to + (p.pts > 0 ? ", +2" : p.pts < 0 ? ", -1" : "") }),
                ),
                step(to),
              );
            }),
          ),
        );
      else if (s.go) o.push(h("p", { class: "end", text: "goes to " + s.go }));
      else
        o.push(
          h("p", {
            class: "end",
            text:
              t.when === "first time" &&
              !s.say.some(function (q) {
                return q.name;
              })
                ? "the end, still ???"
                : "the end",
          }),
        );
      return o;
    }
    return h("ul", { class: "wr-m" }, h("li", null, step("START")));
  }
  function view(N) {
    var h = N.h,
      grid = h("div", { class: "wr-g", tabindex: "0", role: "region", "aria-label": "Who has talks" }),
      ta = h("textarea", { id: "wr-t", spellcheck: "true", "aria-label": "The talk" }),
      err = h("ul", { class: "wr-e", role: "status" }),
      mp = h("div"),
      say = h("button", { class: "btn", type: "button", text: "WATCH IT" }),
      cp = h("button", { class: "btn ghost", type: "button", text: "COPY" }),
      rm = h("button", { class: "btn ghost", type: "button" });
    function get() {
      return D[cur] || built[cur] || all()[0];
    }
    function table() {
      var l = all().map(function (d) {
        return { d: d, t: K.readFlows(d.text).talks[0] || {} };
      });
      grid.textContent = "";
      grid.appendChild(
        h(
          "table",
          null,
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              h("th", { scope: "col", text: "Who" }),
              COLS.map(function (c) {
                return h("th", { scope: "col", text: c[2] });
              }),
            ),
          ),
          h(
            "tbody",
            null,
            Object.keys(K.CAST).map(function (w) {
              return h(
                "tr",
                null,
                h("th", { scope: "row", text: nice(w) }),
                COLS.map(function (c) {
                  var mine = l.filter(function (x) {
                    var m = x.t.min || 0;
                    return (
                      x.t.who === w && (c[0] ? x.t.when === "first time" : x.t.when !== "first time" && m === c[1])
                    );
                  });
                  return h(
                    "td",
                    null,
                    mine.map(function (x) {
                      return h("button", {
                        type: "button",
                        class: "has" + (x.d.id === cur ? " on" : ""),
                        text: x.t.title,
                        on: {
                          click: function () {
                            open(x.d.id);
                            go();
                          },
                        },
                      });
                    }),
                    c[0] && mine.length
                      ? null
                      : h("button", {
                          type: "button",
                          text: "+ write",
                          "aria-label": "Write one for " + nice(w) + ", " + c[2],
                          on: {
                            click: function () {
                              var d = { id: "n" + Date.now().toString(36), text: blank(w, c) };
                              keep(d);
                              open(d.id);
                              go();
                              ta.focus({ preventScroll: true });
                            },
                          },
                        }),
                  );
                }),
              );
            }),
          ),
        ),
      );
    }
    function check() {
      var r = K.readFlows(ta.value);
      err.textContent = "";
      r.errors.slice(0, 6).forEach(function (e) {
        err.appendChild(h("li", { text: "Line " + e.line + ": " + e.say }));
      });
      mp.textContent = "";
      if (r.talks[0] && r.talks[0].steps.START) mp.appendChild(map(h, r.talks[0]));
      say.disabled = !!r.errors.length;
      rm.textContent = built[cur] ? "PUT IT BACK" : "DELETE";
      rm.hidden = !!built[cur] && !D[cur];
      return r;
    }
    function go() {
      var r = document.getElementById("wr-st").getBoundingClientRect();
      window.scrollBy(0, r.top - document.querySelector("header").getBoundingClientRect().height - 16);
    }
    function open(id) {
      cur = id;
      ta.value = get().text;
      check();
      table();
    }
    var ti = 0;
    ta.addEventListener("input", function () {
      clearTimeout(ti);
      var id = cur;
      ti = setTimeout(function () {
        var d = { id: id, text: ta.value };
        keep(d);
        if (!check().errors.length) use(d);
        table();
      }, 500);
    });
    say.addEventListener("click", function () {
      var t = K.readFlows(ta.value).talks[0];
      if (!t) return;
      if (t.when === "first time") K.meet(t.who, true);
      if (K.watch) K.watch(K.flowTree(t, "watch"));
    });
    cp.addEventListener("click", function () {
      function done(x) {
        cp.textContent = x;
        setTimeout(function () {
          cp.textContent = "COPY";
        }, 1600);
      }
      try {
        navigator.clipboard.writeText(ta.value).then(
          function () {
            done("COPIED");
          },
          function () {
            ta.select();
            done("SELECTED, NOW COPY");
          },
        );
      } catch (e) {
        ta.select();
      }
    });
    rm.addEventListener("click", function () {
      if (built[cur]) {
        keep({ id: cur, text: built[cur].text });
        use(D[cur]);
        open(cur);
      } else {
        keep(Object.assign({}, D[cur], { gone: true }));
        K.TREES = K.TREES.filter(function (q) {
          return q.id.indexOf(cur + "-") !== 0;
        });
        open(all()[0].id);
      }
    });
    if (!get() || (D[cur] && D[cur].gone)) cur = "";
    open(cur || get().id);
    return [
      h("style", { text: CSS }),
      h("h1", { text: "write a talk" }),
      h("p", {
        class: "lead",
        text: "Pick a square to open a talk or start one. Type on the left, see where every answer goes on the right, then watch it.",
      }),
      h(
        "div",
        { class: "rowbtns" },
        jump("DON'S SIDE MISSION", function () {
          K.meet("silver", true);
          K.watch(VAMPS.offerOf("press-record"));
        }),
        jump("STRAIGHT TO THE STUDIO", function () {
          VAMPSESSION.open({});
        }),
      ),
      grid,
      h("p", { class: "dg-s", id: "wr-st", role: "status", text: st }),
      h(
        "div",
        { class: "wr" },
        h("div", null, h("div", { class: "rowbtns" }, say, cp, rm), err, ta),
        h("div", null, h("h2", { text: "Where it goes" }), mp),
      ),
      h(
        "details",
        { class: "how" },
        h("summary", { text: "How to write one" }),
        h(
          "ul",
          null,
          [
            "Every step has a name. The first one is START. After that it's the letters you picked to get there: pick A, then B, and you're at AB.",
            'Each step is what they say, then two answers. "A right:" is worth +2, "B wrong:" takes 1 away. Either letter can be the right one.',
            "A step with no answers is the end.",
            '"Don name:" is the line where he tells you his name. Skip it on the wrong path and he stays ???.',
            '"Don: ..." is him going quiet for a second.',
            '"GO TO: AA" sends that step to another one, so two answers can meet back up.',
            "WHEN can be: first time, anytime, tapped, late, morning, shop, studios, people, missions.",
          ].map(function (x) {
            return h("li", { text: x });
          }),
        ),
      ),
    ];
  }
  window.VAMPWRITE = { view: view, all: all };
  // the link at the top of the preview: plays Don's mission from the start
  function trySession() {
    if (location.hash !== "#try-session") return;
    location.hash = "#news";
    setTimeout(function () {
      K.meet("silver", true);
      if (window.VAMPS && VAMPS.offerOf) K.watch(VAMPS.offerOf("press-record"));
    }, 700);
  }
  // and the photo job: whichever one you're on, no waiting. They all count, so you can play them in a row
  function tryPhoto() {
    if (location.hash !== "#try-photo") return;
    location.hash = "#missions";
    setTimeout(function () {
      if (!window.VAMPS || VAMPS.needName()) return;
      var q = VAMPSHOOT.current();
      if (q && VAMPS.S.shoot[q.id]) VAMPS.S.shoot[q.id].until = 0;
      VAMPSHOOT.open(q ? q.id : K.SHOOTS[0].id, q ? {} : { test: 1 });
    }, 700);
  }
  addEventListener("hashchange", tryPhoto);
  setTimeout(tryPhoto, 2500);
  addEventListener("hashchange", trySession);
  setTimeout(trySession, 2500);
})();
