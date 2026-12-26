// THE FULL SCREEN FEED: one song or picture at a time. The voting squares sit in the middle, comments and gifts float over the bottom.
// Hold the top half for LIGHT, the bottom half for VAMP. The regular scrolling feed is still in network.js, viewFeed().
(function () {
  "use strict";
  var N = window.VAMPN,
    V = window.VAMPS;
  if (!N || !V || !V.on) {
    window.VAMPREEL = {
      on: function () {
        return false;
      },
    };
    return;
  }
  var h = N.h,
    S = V.S,
    au = N.au,
    CALM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    DEF = {
      view: "full",
      song: true,
      beat: true,
      pics: 1,
      words: true,
      who: "all",
      end: "loop",
      chat: true,
      gifts: true,
      auto: true,
    },
    F = (S.feed = Object.assign({}, DEF, S.feed || {})),
    lent = false, // a mission needed the regular feed. It goes back after
    at = null, // where you were
    R = null; // what's on screen now
  function btn(cls, text, fn, label) {
    var b = h("button", { class: cls, type: "button", "aria-label": label || null, text: text || "" });
    b.addEventListener("click", fn);
    return b;
  }
  function ib(icon, label, fn, cls) {
    var b = btn("rb " + (cls || ""), "", fn, label);
    b.appendChild(V.svg(icon, 26));
    return b;
  }
  function on() {
    return F.view === "full" && !lent;
  }
  function set(v) {
    F.view = v;
    lent = false;
    V.save();
    N.render(true);
  }
  // full screen or scrolling, and what's in it
  function bar(full) {
    return h(
      "div",
      { class: "rl-bar" },
      full
        ? ib(
            "dots",
            "All channels",
            function () {
              document.getElementById("menu").click();
            },
            "rl-m",
          )
        : null,
      N.seg(
        "How the feed looks",
        [
          ["full", "full screen"],
          ["list", "scroll"],
        ],
        full ? "full" : "list",
        set,
      ),
      ib("gear", "What's in your feed", settings, "rl-g"),
    );
  }
  function settings() {
    function redo() {
      V.save();
      if (location.hash === "#feed") N.render(true);
    }
    function sw(k, name, note) {
      return N.setRow(
        name,
        note,
        N.tog(name, F[k], function (v) {
          F[k] = v;
          if (!F.song && !F.beat && !F.pics && !F.words) F.song = true; // an empty feed is just a wall
          redo();
        }),
      );
    }
    function pick(k, name, note, l) {
      return N.setRow(
        name,
        note,
        N.seg(name, l, F[k], function (v) {
          F[k] = v;
          redo();
        }),
      );
    }
    N.shell("your feed", [
      h("p", { class: "dim", text: "This is the full screen feed. The scrolling one always has everything." }),
      h(
        "div",
        { class: "set" },
        sw("song", "Songs", "The ones you vote on."),
        sw("beat", "Beats", "From the producers."),
        pick("pics", "Pictures", "How often one shows up between the music.", [
          [0, "none"],
          [1, "some"],
          [2, "lots"],
        ]),
        sw("words", "Posts", "Just words, no picture."),
        pick("who", "From", "", [
          ["all", "everybody"],
          ["follow", "people I follow"],
        ]),
        pick("end", "When a song ends", "", [
          ["loop", "play it again"],
          ["next", "go to the next one"],
        ]),
        sw("auto", "Play by itself", "Songs start when you land on them."),
        sw("chat", "Comments on the song", "They pop up at the second somebody wrote them."),
        sw("gifts", "Gifts on the song", "Gems people threw in, with their name on it."),
      ),
    ]);
  }
  // ------------------------------------------------------------ what order things come in
  function order() {
    var all = N.items().filter(function (it) {
        var p = (it.u || it.p).profile_id;
        return F.who === "all" || (p && S.follows[p]);
      }),
      music = all.filter(function (it) {
        return it.u && F[it.u.type_slug === "beat" ? "beat" : "song"];
      }),
      pics = all.filter(function (it) {
        return it.p && (N.picOf(it.p) ? F.pics : F.words);
      }),
      every = F.pics === 2 ? 1 : 3,
      out = [];
    if (!music.length) return pics;
    music.forEach(function (m, i) {
      out.push(m);
      if ((i + 1) % every === 0 && pics.length) out.push(pics.shift());
    });
    return out.concat(pics);
  }
  function key(it) {
    return V.keyOf(it);
  }
  // ------------------------------------------------------------ one page
  function page(it) {
    var x = it.u || it.p,
      k = key(it),
      pic = it.p && N.picOf(x),
      who = it.u ? x.creator_name : x.author_name,
      prof = N.profileById(x.profile_id),
      e = h("section", {
        class: "rl" + (it.u ? "" : pic ? " pic" : " words"),
        tabindex: "-1",
        "aria-label": it.u ? x.title + " by " + who : "Post by " + who,
      }),
      bg = h("div", { class: "rl-bg" }),
      name = prof ? h("a", { href: "#p-" + prof.id, text: who }) : h("span", { text: who }),
      flood = h("i", { class: "rl-fl", "aria-hidden": "true" }),
      stamp = h("b", { class: "rl-st", "aria-hidden": "true" }),
      acts = h("div", { class: "rl-a" }),
      chat = h("div", { class: "rl-c", "aria-hidden": "true" }),
      mid = h("div", { class: "rl-w" }),
      o = { it: it, key: k, e: e, song: it.u ? x : null };
    if (it.u) bg.style.backgroundImage = VAMPCOVER.art(x, 44, 92);
    else if (pic) bg.appendChild(h("img", { src: pic, alt: "Picture posted by " + who, loading: "lazy" }));
    else bg.style.backgroundImage = VAMPCOVER.art({ id: x.id, title: "" }, 44, 92);
    var ti = h(
      "header",
      { class: "rl-t" },
      it.u ? h("h2", { text: x.title }) : pic ? null : h("p", { class: "rl-q", text: x.body }),
      h(
        "div",
        { class: "rl-n" },
        prof ? V.face(prof, "s") : N.avatarFor(who, null),
        h("b", null, name, N.badge(prof)),
        prof && !(S.me && S.me.pid === prof.id) && !S.follows[prof.id]
          ? btn("chipb", "Follow", function (ev) {
              if (V.needName()) return;
              V.follow(prof);
              ev.currentTarget.remove();
              V.toast("heart", "Following " + prof.display_name, "");
            })
          : null,
      ),
      it.u
        ? h("p", {
            class: "rl-i",
            text: [
              x.type_slug === "beat" ? "beat" : "song",
              x.extra && x.extra.genre,
              x.extra && x.extra.bpm ? x.extra.bpm + " bpm" : null,
            ]
              .filter(Boolean)
              .join(" · "),
          })
        : null,
      pic ? h("p", { class: "rl-cap", text: x.body }) : null,
    );
    function count(n) {
      return n ? h("span", { text: String(n) }) : null;
    }
    o.acts = function () {
      acts.textContent = "";
      var c = V.reacts(k),
        likes = c.heart || 0,
        lk = ib("heart", (V.liked(k) ? "Take back your like, " : "Like, ") + likes, function () {
          like(o);
        }),
        n = V.commentsOf(k).length,
        gave = o.song
          ? V.giftsOf(x.id).reduce(function (a, g) {
              return a + (g.kind === "gems" ? g.n : 0);
            }, 0)
          : 0,
        g = btn(
          "rb",
          "",
          function () {
            strip(o);
          },
          "Give gems" + (gave ? ", " + gave + " so far" : ""),
        );
      lk.setAttribute("aria-pressed", V.liked(k) ? "true" : "false");
      add(lk, count(likes));
      var cb = ib("chat", n + (n === 1 ? " comment" : " comments"), function () {
        sheet(o);
      });
      add(cb, count(n));
      g.appendChild(V.img("gem", 26));
      add(g, count(gave));
      [
        lk,
        cb,
        x.profile_id ? g : null,
        o.song
          ? ib("plus", "Put it in a playlist", function () {
              VAMPLIB.put(x);
            })
          : null,
        o.song
          ? ib("dots", "More", function () {
              VAMPLIB.menu(x);
            })
          : ib("share", "Share", function () {
              N.share({ title: who + " on VAMP", text: who + " on VAMP:", hash: "explore-p-" + x.id });
            }),
      ].forEach(function (b) {
        if (b) acts.appendChild(b);
      });
    };
    function add(b, c) {
      if (c) b.appendChild(c);
    }
    o.acts();
    var inp = h("input", { type: "text", maxlength: 180, placeholder: "say something", "aria-label": "Your comment" }),
      f = h(
        "form",
        { class: "rl-f" },
        inp,
        ib("send", "Send", function () {}, "go"),
      );
    f.lastChild.type = "submit";
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = inp.value.trim();
      if (!v || V.needName()) return;
      var n = o.song && N.now(x.id),
        s = n && n.t > 0 ? n.t : null;
      V.comment(k, v, s);
      inp.value = "";
      inp.blur();
      float(o, { who: "me", text: v }, { name: S.me.name, pic: V.face("me", "s") });
      o.acts();
    });
    [bg, h("div", { class: "rl-sh" }), flood, stamp, ti, mid, acts, chat, f].forEach(function (y) {
      e.appendChild(y);
    });
    o.chat = chat;
    o.mid = mid;
    o.flood = flood;
    o.stamp = stamp;
    if (!it.u) mid.hidden = true;
    touch(o);
    return o;
  }
  function like(o, only) {
    if (only && V.liked(o.key)) return burst(o);
    if (V.like(o.key)) burst(o);
    o.acts();
  }
  function burst(o) {
    var b = h("i", { class: "rl-hb", "aria-hidden": "true" }, V.icon("heart", 96));
    o.e.appendChild(b);
    setTimeout(function () {
      b.remove();
    }, 800);
  }
  // ------------------------------------------------------------ things floating up over the song
  function float(o, c, who) {
    if (!o || !o.chat.isConnected) return;
    var money = c.n
        ? h("span", { class: "rl-gm" }, c.kind === "cash" ? "$" + c.n : [V.img("gem", 18), String(c.n)])
        : null,
      b = h(
        "div",
        { class: "rl-b" + (c.n ? " gift" : "") },
        who.pic,
        h("p", null, h("b", { text: who.name + " " }), money, c.text ? " " + c.text : null),
      );
    o.chat.appendChild(b);
    while (o.chat.children.length > 4) o.chat.firstChild.remove();
    setTimeout(
      function () {
        b.classList.add("bye");
        setTimeout(function () {
          b.remove();
        }, 400);
      },
      c.n ? 9000 : 7000,
    );
  }
  function pop(c, who, song) {
    if (!R || !on() || !R.box.isConnected) return false;
    if (c.n ? !F.gifts : !F.chat) return true;
    if (R.cur && R.cur.song && R.cur.song.id === song) float(R.cur, c, who);
    return true;
  }
  // gems, without leaving the song
  function strip(o) {
    var old = o.e.querySelector(".rl-s"),
      x = o.it.u || o.it.p;
    if (old) return old.remove();
    if (V.needName()) return;
    var s = h("div", {
      class: "rl-s",
      role: "group",
      "aria-label": "Give gems to " + V.person(x.profile_id).display_name,
    });
    [5, 10, 25, 100].forEach(function (n) {
      var b = btn(
        "rs",
        "",
        function () {
          if (S.gems < n) {
            V.toast("sweat", "Not enough gems", "You have " + S.gems);
            return;
          }
          s.remove();
          var g = V.hand(x.profile_id, o.song ? x.id : null, "gems", n);
          float(o, g, { name: S.me.name, pic: V.face("me", "s") });
          o.acts();
        },
        "Give " + n + " gems",
      );
      b.appendChild(V.img("gem", 20));
      b.appendChild(document.createTextNode(n));
      s.appendChild(b);
    });
    s.appendChild(
      btn("rs more", "cash, or a note", function () {
        s.remove();
        V.give(x.profile_id, o.song ? x.id : null);
      }),
    );
    o.e.querySelector(".rl-a").after(s);
    s.firstChild.focus({ preventScroll: true });
    s.addEventListener("keydown", function (e) {
      if (e.key === "Escape") s.remove();
    });
  }
  // every comment, over the bottom half. The song keeps going
  function sheet(o) {
    var from = document.activeElement,
      u = V.under(o.it),
      s = h("div", { class: "rl-sheet", role: "dialog", "aria-label": "Comments" }),
      grab = h("div", { class: "rl-gr" }, h("i")),
      x = ib("x", "Close comments", shut);
    grab.appendChild(x);
    s.appendChild(grab);
    s.appendChild(h("div", { class: "fcard" }, u));
    o.e.appendChild(s);
    var c = u.querySelector(".rx.tx");
    if (c) c.click();
    x.focus({ preventScroll: true });
    function shut() {
      s.classList.add("bye");
      setTimeout(
        function () {
          s.remove();
        },
        CALM ? 0 : 200,
      );
      o.acts();
      if (from && from.isConnected) from.focus({ preventScroll: true });
      R.sheet = null;
    }
    R.sheet = shut;
    s.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        shut();
      }
    });
    var y0 = null;
    grab.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      y0 = e.clientY;
      grab.setPointerCapture(e.pointerId);
    });
    grab.addEventListener("pointermove", function (e) {
      if (y0 != null) s.style.transform = "translateY(" + Math.max(0, e.clientY - y0) + "px)";
    });
    ["pointerup", "pointercancel"].forEach(function (k) {
      grab.addEventListener(k, function (e) {
        var d = y0 == null ? 0 : e.clientY - y0;
        y0 = null;
        if (d > 90) shut();
        else s.style.transform = "";
      });
    });
  }
  // ------------------------------------------------------------ tap to pause, twice to like, hold to vote
  function touch(o) {
    var hold = 0,
      grow = 0,
      full = false,
      start = null,
      tap = 0,
      lastTap = 0;
    function quit() {
      clearTimeout(hold);
      if (grow || full) {
        cancelAnimationFrame(grow);
        grow = 0;
        full = false;
        o.flood.classList.add("back");
        o.flood.style.transform = "scale(0)";
        o.stamp.style.opacity = 0;
      }
    }
    o.e.addEventListener("pointerdown", function (e) {
      if (e.button || e.target.closest("a,button,input,.wv,.rl-sheet,.rl-s")) return;
      var r = o.e.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top,
        up = y < r.height / 2;
      start = { x: e.clientX, y: e.clientY, voted: false };
      if (!o.song) return;
      hold = setTimeout(function () {
        var t0 = performance.now(),
          big = Math.hypot(r.width, r.height) / 10,
          p = part(o),
          mine = p > -1 && o.wave.mine[p],
          again = mine && mine > 0 === up;
        o.flood.className = "rl-fl " + (up ? "l" : "v");
        o.flood.style.left = x + "px";
        o.flood.style.top = y + "px";
        o.stamp.className = "rl-st " + (up ? "l" : "v");
        o.stamp.textContent = again ? "TAKE IT BACK" : up ? "LIGHT" : "VAMP";
        (function step(t) {
          var q = Math.min(1, Math.max(0, (t - t0) / 620));
          o.flood.style.transform = "scale(" + (CALM ? (q === 1 ? big : 0) : q * q * big) + ")";
          o.stamp.style.opacity = q;
          if (q < 1) {
            grow = requestAnimationFrame(step);
            return;
          }
          grow = 0;
          full = true;
          start.voted = true;
          if (navigator.vibrate)
            try {
              navigator.vibrate([16, 26, 34]);
            } catch (er) {}
          var z = o.e.querySelector(up ? ".wv-go.l" : ".wv-go.v");
          if (z) z.click();
          setTimeout(quit, CALM ? 900 : 480);
        })(performance.now());
      }, 230);
    });
    o.e.addEventListener("pointermove", function (e) {
      if (start && !start.voted && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
        start = null;
        quit();
      }
    });
    o.e.addEventListener("pointerup", function (e) {
      if (!start) return;
      var held = !!grow || start.voted;
      if (!start.voted) quit();
      start = null;
      if (held || e.target.closest("a,button,input,.wv")) return;
      var n = Date.now();
      if (n - lastTap < 300) {
        clearTimeout(tap);
        lastTap = 0;
        like(o, true);
        return;
      }
      lastTap = n;
      if (!o.song) return;
      tap = setTimeout(function () {
        play(o, true);
      }, 260);
    });
    o.e.addEventListener("pointercancel", function () {
      start = null;
      quit();
    });
    o.e.addEventListener("contextmenu", function (e) {
      if (!e.target.closest("a,input")) e.preventDefault();
    });
  }
  function part(o) {
    var p = o.mid.querySelector(".wv-pad");
    return p && o.wave ? Number(p.getAttribute("aria-valuenow")) - 1 : -1;
  }
  function play(o, flip) {
    var n = N.now(o.song.id);
    if (n.on) {
      if (flip) au.pause();
      return;
    }
    N.start(o.song).then(
      function () {
        if (R) R.box.classList.remove("ask");
      },
      function (e) {
        // the phone won't play sound until you've touched something
        if (R && e && e.name === "NotAllowedError") R.box.classList.add("ask");
      },
    );
  }
  // ------------------------------------------------------------ the whole thing
  function view() {
    var l = order(),
      box = h("div", { class: "reels", tabindex: "0", "aria-label": "Feed. Up and down for the next one" }),
      pages = [],
      made = 0,
      seen = null,
      go = btn("rl-go", "", function () {
        if (R.cur && R.cur.song) play(R.cur);
      });
    go.appendChild(V.svg("play", 40));
    go.appendChild(document.createTextNode("Tap to hear it"));
    document.documentElement.classList.add("reeling");
    var wrap = h("div", { class: "rlw" }, h("h1", { class: "sr", text: "feed" }), bar(true), box, go);
    if (!l.length) {
      box.appendChild(
        h(
          "div",
          { class: "rl-e" },
          window.VAMPCREW ? VAMPCREW.pic({ who: "king", anim: "look", fx: "dots", size: 120 }) : null,
          h("p", {
            text:
              F.who === "follow"
                ? "The people you follow haven't posted yet. Follow a few more."
                : "Nothing up yet. Go first.",
          }),
          btn("btn", F.who === "follow" ? "SHOW ME EVERYBODY" : "POST", function () {
            if (F.who === "follow") {
              F.who = "all";
              V.save();
              N.render(true);
            } else N.openPost();
          }),
        ),
      );
      R = { box: wrap, cur: null };
      return wrap;
    }
    // go round again in the same order, starting where you left off
    var from = Math.max(
      0,
      l.findIndex(function (it) {
        return key(it) === at;
      }),
    );
    function grow() {
      for (var i = 0; i < 5 && made < 200; i++) {
        var o = page(l[(from + made) % l.length]);
        o.n = made++;
        o.e.dataset.n = o.n;
        pages.push(o);
        box.appendChild(o.e);
        seen.observe(o.e);
      }
    }
    seen = new IntersectionObserver(
      function (x) {
        x.forEach(function (q) {
          if (q.isIntersecting) land(pages[Number(q.target.dataset.n)]);
        });
      },
      { root: box, threshold: 0.62 },
    );
    function land(o) {
      if (!R || R.cur === o) return;
      if (R.sheet) R.sheet();
      R.cur = o;
      at = o.key;
      if (o.n > made - 3) grow();
      pages.forEach(function (p) {
        // only the one you're on and its neighbors keep a live waveform
        var near = Math.abs(p.n - o.n) < 2;
        if (p.song && near && !p.wave) {
          var w = N.wave(p.song);
          p.wave = w.wave;
          p.mid.appendChild(w);
        } else if (!near && p.wave) {
          p.wave = null;
          p.mid.textContent = "";
        }
        p.e.inert = p !== o;
      });
      wrap.classList.remove("ask");
      if (o.song) {
        if (F.auto) play(o);
        else if (!N.now(o.song.id).on) au.pause();
      }
      V.count("open", o.key.replace(":", "-"));
    }
    R = {
      box: wrap,
      cur: null,
      step: function (d) {
        var o = pages[(R.cur ? R.cur.n : 0) + d];
        if (o) box.scrollTo({ top: o.e.offsetTop, behavior: CALM ? "auto" : "smooth" });
      },
    };
    box.addEventListener("keydown", function (e) {
      if (e.target.closest("input,.wv,.rl-sheet")) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") R.step(1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") R.step(-1);
      else if (e.key === " " && e.target === box && R.cur.song) play(R.cur, true);
      else return;
      e.preventDefault();
    });
    grow();
    return wrap;
  }
  window.addEventListener("vamp:like", function (e) {
    if (R && R.cur && R.cur.key === e.detail.key) R.cur.acts();
  });
  window.addEventListener("hashchange", function () {
    if (location.hash !== "#feed") lent = false;
  });
  window.VAMPREEL = {
    on: on,
    view: view,
    bar: bar,
    settings: settings,
    pop: pop,
    F: F,
    // missions point at buttons on the regular feed. Borrow it until you leave the page
    list: function () {
      lent = true;
      N.render(true);
    },
    set: set,
    step: function (d) {
      if (R && R.step) R.step(d);
    },
    cur: function () {
      return R && R.cur;
    },
    ended: function () {
      if (!R || !on() || !R.box.isConnected || !R.cur || !R.cur.song || R.cur.song !== N.track()) return false;
      if (F.end === "next") R.step(1);
      else {
        au.currentTime = 0;
        au.play().catch(function () {});
      }
      return true;
    },
  };
})();
