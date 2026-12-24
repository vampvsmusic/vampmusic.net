// PREVIEW ONLY. The dialogue page: every line anybody says, editable. Saves to the preview's own storage so Claude can read it and put it in the real files.
(function () {
  "use strict";
  var K = window.VAMPCREW,
    Y = window.VAMPY,
    rows = [],
    saved = {},
    db = null,
    who = "all",
    sec = "all",
    q = "",
    st = "opening your saved edits",
    added = [];
  function id(s) {
    var x = 5381;
    for (var i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0;
    return "e" + x.toString(36) + s.length;
  }
  function row(section, w, where, get, set, extra) {
    var t = get();
    rows.push({
      id: id(section + "|" + where + "|" + t),
      section: section,
      who: w,
      where: where,
      was: t,
      get: get,
      set: set,
      extra: extra,
    });
  }
  function f(o, k) {
    return [
      function () {
        return o[k];
      },
      function (v) {
        o[k] = v;
      },
    ];
  }
  function put(section, w, where, o, k, extra) {
    var g = f(o, k);
    row(section, w, where, g[0], g[1], extra);
  }
  Object.keys(K.CAST).forEach(function (w) {
    put("names", w, "name", K.CAST[w], "real");
    put("names", w, "role", K.CAST[w], "job");
  });
  if (K.ABOUT) put("front desk", "girl", "sign on the desk", K, "ABOUT");
  K.WELCOME.forEach(function (n) {
    put("front desk", "girl", n.id, n, "say");
    (n.pick || []).forEach(function (p) {
      put("front desk", "you", n.id + ", your answer", p, 1);
    });
  });
  put("front desk", "girl", "you're in", K, "WELCOMED");
  K.TREES.forEach(function (t) {
    if (t.flow) return; // those live on the "write a talk" page
    Object.keys(t.nodes).forEach(function (k) {
      var n = t.nodes[k];
      put("questions", t.who, t.id + " / " + k, n, "say", { tree: t.id });
      (n.pick || []).forEach(function (p) {
        put("questions", "you", t.id + " / " + k + ", your answer" + (p[1] ? ", goes to " + p[1] : ""), p, 0, {
          tree: t.id,
        });
      });
    });
  });
  K.LINES.forEach(function (l) {
    put("one-liners", l[0], l[1], l, 2);
  });
  K.CHATS.forEach(function (c, i) {
    c.talk.forEach(function (t, j) {
      put("conversations", t[0], c.with.join(" and ") + " #" + (i + 1) + ", line " + (j + 1), t, 1);
    });
  });
  K.STORIES.forEach(function (s) {
    s.parts.forEach(function (p, i) {
      p.forEach(function (t, j) {
        put("stories", t[0], s.id + ", part " + (i + 1) + ", line " + (j + 1), t, 1);
      });
    });
  });
  if (Y) {
    Y.TOUR.forEach(function (t, i) {
      put("tour", "vampy", "stop " + (i + 1), t, "say");
      if (t.day) put("tour", "halo", "stop " + (i + 1), t, "day");
    });
    Y.QUESTS.forEach(function (t, i) {
      put("mission intro", t.who, "part " + (i + 1), t, "say");
      if (t.day) put("mission intro", "halo", "part " + (i + 1), t, "day");
    });
  }
  ["halo", "vampy"].forEach(function (w) {
    put("names", w, "name", K[w.toUpperCase()], "name");
    put("names", w, "role", K[w.toUpperCase()], "role");
    K.LEADS.LOUD[w].forEach(function (s, i) {
      put("too loud", w, "wakes up #" + (i + 1), K.LEADS.LOUD[w], i);
    });
    put("tour", w, "asleep, first visit", K.LEADS.ASLEEP, w);
  });
  K.LEADS.TALKS.forEach(function (t, i) {
    t.talk.forEach(function (l, j) {
      put("the two leads", l[0], t.when + " #" + (i + 1) + ", line " + (j + 1), l, 1);
    });
  });
  function kind(q) {
    return q.arc ? "the training" : q.ch ? "main story" : "side missions";
  }
  function replies(w, where, set) {
    // what you can say back, and what they say to that
    set.forEach(function (o) {
      var n = o[1] > 2 ? "right" : o[1] < 0 ? "wrong" : "normal";
      put("what you say back", "you", where + ", " + n + " answer", o, 0);
      put("what you say back", w, where + ", after the " + n + " answer", o, 2);
    });
  }
  Object.keys(K.BACK || {}).forEach(function (w) {
    K.BACK[w].forEach(function (set, i) {
      replies(w, "after any line, set " + (i + 1), set);
    });
  });
  K.SIDE.forEach(function (q) {
    ["title", "how", "hint"].forEach(function (k) {
      put(kind(q), "notes", q.title + " / " + k, q, k);
    });
    ["offer", "pay", "yes", "no"].forEach(function (k) {
      put(kind(q), q.from, q.title + " / " + k, q, k);
    });
    put(kind(q), q.to, q.title + " / claim", q, "claim");
  });
  (K.TALKS || []).forEach(function (t, i) {
    if (t.re) replies(t.who, "after longer talk #" + (i + 1), t.re);
    t.say.forEach(function (s, j) {
      put("longer talks", t.who, "#" + (i + 1) + (t.min ? ", at " + t.min + "%" : "") + ", line " + (j + 1), t.say, j);
    });
  });
  (K.JOBS || []).forEach(function (j) {
    put("your job", "notes", j.title + " / title", j, "title");
    put("your job", j.who, j.title + " / they tell you", j, "say");
  });
  Object.keys(K.THANKS || {}).forEach(function (w) {
    ["love", "like", "hate"].forEach(function (f3) {
      K.THANKS[w][f3].forEach(function (s, i) {
        put(
          "when you give them something",
          w,
          { love: "loves it", like: "likes it", hate: "doesn't" }[f3] + " #" + (i + 1),
          K.THANKS[w][f3],
          i,
        );
      });
    });
  });
  if (K.SIDES) {
    K.SIDES.ask.forEach(function (s, i) {
      put("picking a side", "notes", "they ask you #" + (i + 1), K.SIDES.ask, i);
    });
    ["won", "lost", "both"].forEach(function (f3) {
      Object.keys(K.SIDES[f3]).forEach(function (w) {
        put("picking a side", w, { won: "you agreed", lost: "you didn't", both: "both wrong" }[f3], K.SIDES[f3], w);
      });
    });
  }
  Object.keys(K.TASTE || {}).forEach(function (w) {
    ["love", "like", "hate"].forEach(function (f2) {
      (K.TASTE[w].say[f2] || []).forEach(function (s, i) {
        put(
          "about the music",
          w,
          { love: "loves it", like: "likes it", hate: "can't stand it" }[f2] + " #" + (i + 1),
          K.TASTE[w].say[f2],
          i,
        );
      });
    });
  });
  if (K.EVENTS) {
    ["up", "back", "held"].forEach(function (e) {
      Object.keys(K.EVENTS[e]).forEach(function (w) {
        K.EVENTS[e][w].forEach(function (s, i) {
          put("events", w, { up: "going up", back: "coming back", held: "being carried" }[e], K.EVENTS[e][w], i);
        });
      });
    });
    Object.keys(K.EVENTS.scoop).forEach(function (w) {
      K.EVENTS.scoop[w].forEach(function (s, i) {
        put("events", w, "taking somebody #" + (i + 1), K.EVENTS.scoop[w], i);
      });
    });
    K.EVENTS.saved.forEach(function (s, i) {
      put("events", "tempo", "you got them back #" + (i + 1), K.EVENTS.saved, i);
    });
  }
  Object.keys(K.TEMPO).forEach(function (k) {
    K.TEMPO[k].forEach(function (s, i) {
      put("tempo", "tempo", k + " #" + (i + 1), K.TEMPO[k], i);
    });
  });
  var ids = {};
  rows.forEach(function (r) {
    while (ids[r.id]) r.id += "x";
    ids[r.id] = r;
  });
  function apply(d) {
    if (d.gone) return;
    if (d.fresh) {
      if (
        !K.CAST[d.who] ||
        added.some(function (a) {
          return a.id === d.id;
        })
      )
        return;
      added.push(d);
      var l = [d.who, d.where, d.now];
      K.LINES.push(l);
      var g = f(l, 2);
      rows.push({
        id: d.id,
        section: "one-liners",
        who: d.who,
        where: d.where,
        was: d.now,
        get: g[0],
        set: g[1],
        fresh: true,
      });
      ids[d.id] = rows[rows.length - 1];
    } else {
      var r = ids[d.id];
      if (r && typeof d.now === "string") r.set(d.now);
    }
    saved[d.id] = d;
  }
  try {
    var l0 = JSON.parse(localStorage.getItem("vamp-dialogue") || "{}");
    Object.keys(l0).forEach(function (k) {
      apply(l0[k]);
    });
  } catch (e) {}
  function local() {
    try {
      localStorage.setItem("vamp-dialogue", JSON.stringify(saved));
    } catch (e) {}
  }
  function tell(t) {
    st = t;
    var e = document.getElementById("dg-st");
    if (e) e.textContent = t;
  }
  (window.claude && window.claude.use ? window.claude.use("db") : Promise.resolve(null))
    .then(function (d) {
      db = d;
      if (!db) {
        tell("Saved on this device. Use COPY MY CHANGES to send them.");
        return;
      }
      return db
        .collection("dialogue")
        .get()
        .then(function (s) {
          s.docs.forEach(function (x) {
            apply(x.data());
          });
          local();
          tell("Edits save by themselves. Claude can read them here.");
          if (location.hash === "#dialogue") window.VAMPN.render(true);
        });
    })
    .catch(function () {
      db = null;
      tell("Saved on this device. Use COPY MY CHANGES to send them.");
    });
  var busy = {};
  function keep(d) {
    saved[d.id] = d;
    local();
    if (!db) {
      tell("saved on this device");
      return;
    }
    if (busy[d.id]) {
      busy[d.id] = d;
      return;
    }
    busy[d.id] = true;
    tell("saving");
    db.doc("dialogue/" + d.id)
      .set(d)
      .then(
        function () {
          var n = busy[d.id];
          busy[d.id] = null;
          if (n && n !== true) keep(n);
          else tell("saved");
        },
        function () {
          busy[d.id] = null;
          tell("Saved on this device only. Use COPY MY CHANGES to send them.");
        },
      );
  }
  function text() {
    return Object.keys(saved)
      .map(function (k) {
        return saved[k];
      })
      .filter(function (d) {
        return d.fresh ? !d.gone : d.now !== d.was;
      })
      .map(function (d) {
        return d.fresh
          ? "NEW [" + d.who + ", " + d.where + "] " + d.now
          : "[" + d.who + ", " + d.where + "]\n  was: " + d.was + "\n  now: " + d.now;
      })
      .join("\n\n");
  }
  function view(N) {
    var h = N.h,
      out = h("div", { class: "dg-l" }),
      cnt = h("span", { class: "dim" }),
      names = {
        you: "YOUR ANSWERS",
        vampy: K.VAMPY.name,
        halo: K.HALO.name,
        lead: "SHIFT LEAD",
        tempo: "TEMPO",
        notes: "ON THE LIST",
      };
    Object.keys(K.CAST).forEach(function (w) {
      names[w] = K.CAST[w].real;
    });
    function draw() {
      out.textContent = "";
      var s = q.toLowerCase(),
        l = rows.filter(function (r) {
          return (
            (who === "all" || r.who === who) &&
            (sec === "all" || r.section === sec) &&
            (!s || (r.get() + r.where).toLowerCase().indexOf(s) > -1) &&
            !(saved[r.id] && saved[r.id].gone)
          );
        });
      cnt.textContent = l.length + " lines";
      var last = "";
      l.slice(0, 160).forEach(function (r) {
        if (r.section !== last) {
          last = r.section;
          out.appendChild(h("h2", { text: r.section }));
        }
        var ta = h("textarea", { rows: 1, "aria-label": (names[r.who] || r.who) + ", " + r.where }),
          ch = function () {
            return r.get() !== r.was;
          },
          rowEl,
          un,
          hear;
        ta.value = r.get();
        function size() {
          ta.style.height = "auto";
          ta.style.height = ta.scrollHeight + 2 + "px";
        }
        un = h("button", { type: "button", class: "lnk", text: r.fresh ? "delete" : "undo" });
        un.addEventListener("click", function () {
          if (r.fresh) {
            keep(Object.assign({}, saved[r.id], { gone: true }));
            K.LINES = K.LINES.filter(function (x) {
              return x[2] !== r.get();
            });
            draw();
            return;
          }
          r.set(r.was);
          ta.value = r.was;
          size();
          mark();
          keep({ id: r.id, who: r.who, where: r.where, section: r.section, was: r.was, now: r.was, t: Date.now() });
        });
        function mark() {
          rowEl.classList.toggle("ch", ch());
          un.hidden = !r.fresh && !ch();
        }
        var tm = 0;
        ta.addEventListener("input", function () {
          size();
          clearTimeout(tm);
          r.set(ta.value);
          mark();
          tm = setTimeout(function () {
            keep({
              id: r.id,
              who: r.who,
              where: r.where,
              section: r.section,
              was: r.was,
              now: ta.value,
              t: Date.now(),
              fresh: !!r.fresh,
            });
          }, 700);
        });
        if (K.CAST[r.who] && r.section !== "names") {
          hear = h("button", { type: "button", class: "lnk", text: "say it" });
          hear.addEventListener("click", function () {
            ta.blur();
            K.say(r.who, r.get().replace(/\{\w+\}/g, "this one"));
          });
        }
        rowEl = h(
          "div",
          { class: "dg-r w-" + r.who },
          h("div", { class: "dg-w" }, h("b", { text: names[r.who] || r.who }), h("small", { text: r.where })),
          ta,
          h("div", { class: "dg-b" }, hear, un),
        );
        mark();
        out.appendChild(rowEl);
        setTimeout(size, 0);
      });
      if (l.length > 160)
        out.appendChild(
          h("p", { class: "dim", text: "Showing the first 160. Pick a person or search to see the rest." }),
        );
      if (!l.length) out.appendChild(h("p", { class: "empty", text: "No lines match." }));
    }
    function sel(label, list, now, fn) {
      var s = h(
        "select",
        { "aria-label": label },
        list.map(function (o) {
          return h("option", { value: o[0], text: o[1] });
        }),
      );
      s.value = now;
      s.addEventListener("change", function () {
        fn(s.value);
      });
      return s;
    }
    var qi = h("input", { type: "search", placeholder: "find a line", "aria-label": "Find a line", value: q });
    qi.addEventListener("input", function () {
      q = qi.value;
      draw();
    });
    var secs = rows
      .map(function (r) {
        return r.section;
      })
      .filter(function (x, i, a) {
        return a.indexOf(x) === i;
      });
    var nw = sel(
        "Who says it",
        Object.keys(K.CAST).map(function (w) {
          return [w, names[w]];
        }),
        "rex",
        function () {},
      ),
      wh = sel(
        "When",
        [
          "idle",
          "poke",
          "caught",
          "called",
          "play",
          "beat",
          "song",
          "end",
          "light",
          "vamp",
          "replay",
          "color",
          "mode",
          "sent",
          "shop",
          "bought",
          "win",
          "studios",
          "people",
          "missions",
          "back",
          "late",
          "morning",
          "day",
          "night",
          "sit",
          "swing",
          "stroll",
          "nap",
          "actA",
          "actB",
        ].map(function (x) {
          return [x, x];
        }),
        "idle",
        function () {},
      ),
      nt = h("input", { type: "text", maxlength: 200, placeholder: "new line", "aria-label": "New line" }),
      nb = h("button", { class: "btn", type: "submit", text: "ADD" });
    var form = h("form", { class: "dg-n" }, nw, wh, nt, nb);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = nt.value.trim();
      if (!v) return;
      var d = {
        id: id("new" + v + Date.now()),
        who: nw.value,
        where: wh.value,
        section: "one-liners",
        was: "",
        now: v,
        fresh: true,
        t: Date.now(),
      };
      apply(d);
      keep(d);
      nt.value = "";
      who = nw.value;
      sec = "one-liners";
      q = v;
      N.render(true);
    });
    var cp = h("button", { class: "btn ghost", type: "button", text: "COPY MY CHANGES" });
    cp.addEventListener("click", function () {
      var t = text() || "No changes yet.";
      function shown() {
        N.shell("your changes", [
          h("textarea", { rows: 14, readonly: true, class: "dg-c", "aria-label": "Your changes" }),
        ]);
        document.querySelector(".dg-c").value = t;
      }
      try {
        navigator.clipboard.writeText(t).then(function () {
          cp.textContent = "COPIED";
          setTimeout(function () {
            cp.textContent = "COPY MY CHANGES";
          }, 1600);
        }, shown);
      } catch (e) {
        shown();
      }
    });
    draw();
    return [
      h("h1", { text: "every line" }),
      h("p", {
        class: "lead",
        text: 'Type over anything. The crew says the new version right away. Hit "say it" to hear it on screen.',
      }),
      h(
        "div",
        { class: "dg-t" },
        sel(
          "Section",
          [["all", "every section"]].concat(
            secs.map(function (s) {
              return [s, s];
            }),
          ),
          sec,
          function (v) {
            sec = v;
            draw();
          },
        ),
        sel(
          "Person",
          [["all", "everybody"]].concat(
            Object.keys(names).map(function (w) {
              return [w, names[w]];
            }),
          ),
          who,
          function (v) {
            who = v;
            draw();
          },
        ),
        qi,
        cp,
      ),
      h("p", { class: "dg-s" }, h("span", { id: "dg-st", role: "status", text: st }), " · ", cnt),
      form,
      out,
    ];
  }
  window.VAMPD = { view: view, rows: rows };
})();

// preview only: the two shortcuts in the orange bar
(function () {
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#try-boom"],a[href="#try-win"]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    if (a.hash === "#try-boom") {
      if (window.VAMPORB) VAMPORB.attack();
      return;
    }
    var keep = ["vamp-bond", "vamp-social"];
    try {
      if (localStorage.getItem("vamp-before-win")) {
        // second tap: put it back how it was
        var old = JSON.parse(localStorage.getItem("vamp-before-win"));
        localStorage.removeItem("vamp-before-win");
        keep.forEach(function (k) {
          if (old[k]) localStorage.setItem(k, old[k]);
          else localStorage.removeItem(k);
        });
        location.reload();
        return;
      }
      var now = {};
      keep.forEach(function (k) {
        now[k] = localStorage.getItem(k);
      });
      localStorage.setItem("vamp-before-win", JSON.stringify(now));
    } catch (x) {}
    if (window.VAMPS) VAMPS.badge("champion");
    a.textContent = "Undo the win";
  });
  if (localStorage.getItem("vamp-before-win"))
    document.querySelectorAll('a[href="#try-win"]').forEach(function (a) {
      a.textContent = "Undo the win";
    });
})();
