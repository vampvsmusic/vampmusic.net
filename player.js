// THE CRATE AND THE PLAYER: your likes, what you've played, your playlists, what's up next, and the little bar that follows you around.
// Everything's kept in S.lib. VAMPLIB.view() is the page, VAMPLIB.menu(song) is the three dots.
(function () {
  "use strict";
  var N = window.VAMPN,
    V = window.VAMPS;
  if (!N || !V || !V.on) {
    window.VAMPLIB = { on: false };
    return;
  }
  var h = N.h,
    S = V.S,
    au = N.au,
    CALM = matchMedia("(prefers-reduced-motion: reduce)").matches,
    L = (S.lib = Object.assign(
      { liked: {}, lists: [], played: {}, recent: [], shuffle: false, repeat: 0, auto: true },
      S.lib || {},
    )),
    Q = { ids: [], i: -1, name: "", next: [], from: "" }, // next: what you lined up yourself. It goes first
    sleepAt = 0,
    sleepT = 0;
  L.liked = L.liked || {};
  L.lists = L.lists || [];
  function save() {
    V.save();
  }
  function song(id) {
    return N.song(id);
  }
  function real(ids) {
    return ids.filter(song);
  }
  function btn(cls, text, fn, label) {
    var b = h("button", { class: cls, type: "button", "aria-label": label || null, text: text || "" });
    b.addEventListener("click", fn);
    return b;
  }
  function ib(icon, label, fn, cls, size) {
    var b = btn("ib " + (cls || ""), "", fn, label);
    b.appendChild(V.svg(icon, size || 24));
    return b;
  }
  function art(u, cls) {
    var e = h("i", { class: "ca " + (cls || ""), "aria-hidden": "true" });
    e.style.backgroundImage = VAMPCOVER.art(u);
    return e;
  }
  // ------------------------------------------------------------ what's in the crate
  function likes() {
    // hearts from before the crate existed count too
    return N.D.uploads
      .filter(function (u) {
        return V.liked("u:" + u.id);
      })
      .sort(function (a, b) {
        return (L.liked["u:" + b.id] || 0) - (L.liked["u:" + a.id] || 0);
      })
      .map(function (u) {
        return String(u.id);
      });
  }
  function mine() {
    return N.D.uploads
      .filter(function (u) {
        return S.me && u.profile_id && u.profile_id === S.me.pid;
      })
      .map(function (u) {
        return String(u.id);
      });
  }
  function everything() {
    return N.D.uploads
      .slice()
      .sort(function (a, b) {
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      })
      .map(function (u) {
        return String(u.id);
      });
  }
  function list(id) {
    return L.lists.filter(function (l) {
      return l.id === id;
    })[0];
  }
  function box(id) {
    if (id === "liked")
      return {
        id: id,
        name: "Liked",
        ids: likes(),
        empty: "Nothing liked yet. Hit the heart on a song and it lands in here.",
      };
    if (id === "played")
      return { id: id, name: "Played", ids: real(L.recent), empty: "Nothing played yet. Go press play on something." };
    if (id === "mine") return { id: id, name: "Your uploads", ids: mine(), empty: "You haven't put anything up yet." };
    var l = list(id);
    if (l)
      return {
        id: id,
        name: l.name,
        ids: real(l.ids),
        list: l,
        empty: "Empty. Tap the three dots on any song to put it in here.",
      };
    return { id: "all", name: "Everything on VAMP", ids: everything(), empty: "Nobody's uploaded anything yet." };
  }
  function make(name, ids) {
    var l = {
      id: "l" + Date.now().toString(36),
      name: (name || "").trim().slice(0, 40) || "New playlist",
      ids: ids || [],
      t: Date.now(),
    };
    L.lists.unshift(l);
    save();
    return l;
  }
  // ------------------------------------------------------------ what plays next
  function mix(l) {
    l = l.slice();
    for (var i = l.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        t = l[i];
      l[i] = l[j];
      l[j] = t;
    }
    return l;
  }
  function go(id) {
    var u = song(id);
    if (!u) return next();
    ours = true;
    N.start(u).catch(function (e) {
      if (e && e.name === "NotAllowedError") V.toast("note", "Tap play to start", u.title);
    });
    ours = false;
    draw();
  }
  var ours = false;
  function playList(ids, i, name, from) {
    ids = real(ids);
    if (!ids.length) return;
    var first = ids[i || 0];
    Q.base = ids.slice();
    if (L.shuffle)
      ids = [first].concat(
        mix(
          ids.filter(function (x) {
            return x !== first;
          }),
        ),
      );
    Q.ids = ids;
    Q.i = L.shuffle ? 0 : i || 0;
    Q.name = name || "";
    Q.from = from || "";
    go(first);
  }
  // when the list runs out and autoplay is on: something close to what you just heard
  function radio() {
    var now = N.track() || {},
      g = (now.extra && now.extra.genre) || "",
      l = N.D.uploads.filter(function (u) {
        return u.id !== now.id && real(Q.ids).slice(-6).indexOf(String(u.id)) < 0;
      });
    if (!l.length) l = N.D.uploads.slice();
    var same = l.filter(function (u) {
      return (g && u.extra && u.extra.genre === g) || u.type_slug === now.type_slug;
    });
    var p = mix(same.length ? same : l)[0];
    return p ? String(p.id) : null;
  }
  function next(auto) {
    if (auto && L.repeat === 2) {
      au.currentTime = 0;
      au.play().catch(function () {});
      return;
    }
    if (Q.next.length) {
      var n = Q.next.shift();
      Q.ids.splice(Q.i + 1, 0, n);
      Q.i++;
      return go(n);
    }
    if (Q.i + 1 < Q.ids.length) return go(Q.ids[++Q.i]);
    if (L.repeat === 1 && Q.ids.length) {
      Q.i = 0;
      return go(Q.ids[0]);
    }
    if (auto && !L.auto) return draw();
    var r = radio();
    if (r) {
      Q.ids.push(r);
      Q.i = Q.ids.length - 1;
      go(r);
    }
  }
  function prev() {
    if (au.currentTime > 4 || Q.i < 1) {
      au.currentTime = 0;
      return;
    }
    go(Q.ids[--Q.i]);
  }
  function toggle() {
    if (!N.track()) return;
    if (au.paused) au.play().catch(function () {});
    else au.pause();
  }
  function add(id, first) {
    if (first) Q.next.unshift(String(id));
    else Q.next.push(String(id));
    if (!N.track()) next();
    V.toast("note", first ? "Plays next" : "Added to the line", song(id).title);
    draw();
  }
  function shuffle() {
    L.shuffle = !L.shuffle;
    save();
    var now = Q.ids[Q.i],
      rest = Q.ids.filter(function (x, k) {
        return k !== Q.i;
      });
    if (L.shuffle) {
      Q.ids = now ? [now].concat(mix(rest)) : mix(rest);
      Q.i = now ? 0 : -1;
    } else if (Q.base) {
      Q.ids = Q.base.slice();
      Q.i = Math.max(0, Q.ids.indexOf(now));
    }
    draw();
  }
  function sleep(min) {
    clearTimeout(sleepT);
    sleepAt = min ? Date.now() + min * 60000 : 0;
    if (min)
      sleepT = setTimeout(function () {
        au.pause();
        sleepAt = 0;
        V.toast("moon", "Good night", "The music stopped itself");
        draw();
      }, min * 60000);
    draw();
  }
  au.addEventListener("ended", function () {
    if (window.VAMPREEL && VAMPREEL.ended && VAMPREEL.ended()) return;
    if (document.querySelector("[data-u^='beat-']") && /^beat-/.test((N.track() || {}).id)) return;
    next(true);
  });
  window.addEventListener("vamp:track", function (e) {
    var u = e.detail,
      id = String(u.id);
    if (!song(id)) return draw(); // a championship beat, not something you'd keep
    L.recent = [id]
      .concat(
        L.recent.filter(function (x) {
          return x !== id;
        }),
      )
      .slice(0, 60);
    L.played[id] = (L.played[id] || 0) + 1;
    save();
    if (!ours) {
      // somebody pressed play out on a page. The line starts over from there
      Q.ids = [id];
      Q.base = [id];
      Q.i = 0;
      Q.name = "";
      Q.from = "";
    }
    draw();
  });
  ["play", "pause", "waiting", "playing"].forEach(function (k) {
    au.addEventListener(k, function () {
      draw();
    });
  });
  // ------------------------------------------------------------ the little bar
  var bar = h("section", { class: "mini", id: "mini", hidden: true, "aria-label": "Now playing" }),
    line = h("i", { class: "mini-l", "aria-hidden": "true" }),
    open_ = btn("mini-o", "", full, "Open the player"),
    mt = h("b"),
    ms = h("span"),
    mp = ib("play", "Play", toggle),
    mn = ib("next", "Next song", function () {
      next();
    }),
    ml = ib("heart", "Like", function () {
      var u = N.track();
      if (u) V.like("u:" + u.id);
      draw();
    }),
    cv = h("i", { class: "ca" });
  open_.appendChild(cv);
  open_.appendChild(h("span", { class: "mini-t" }, mt, ms));
  [line, open_, ml, mp, mn].forEach(function (e) {
    bar.appendChild(e);
  });
  document.body.appendChild(bar);
  // flick it sideways to skip
  (function () {
    var x0 = null;
    open_.addEventListener("pointerdown", function (e) {
      x0 = e.clientX;
    });
    open_.addEventListener("pointermove", function (e) {
      if (x0 != null && e.buttons) open_.style.transform = "translateX(" + (e.clientX - x0) * 0.6 + "px)";
    });
    function up(e) {
      var d = x0 == null ? 0 : e.clientX - x0;
      x0 = null;
      open_.style.transform = "";
      if (Math.abs(d) > 60) {
        open_.dataset.moved = "1";
        setTimeout(function () {
          delete open_.dataset.moved;
        }, 60);
        if (d < 0) next();
        else prev();
      }
    }
    open_.addEventListener("pointerup", up);
    open_.addEventListener("pointercancel", up);
  })();
  function setIcon(b, name, label) {
    if (b.dataset.i !== name) {
      b.dataset.i = name;
      b.textContent = "";
      b.appendChild(V.svg(name, 24));
    }
    if (label) b.setAttribute("aria-label", label);
  }
  function draw() {
    var u = N.track(),
      show = !!u && !!song(u.id),
      key = show && "u:" + u.id;
    bar.hidden = !show;
    document.documentElement.classList.toggle("has-mini", show);
    if (show) {
      cv.style.backgroundImage = VAMPCOVER.art(u);
      mt.textContent = u.title;
      ms.textContent = u.creator_name;
      setIcon(mp, au.paused ? "play" : "pause", au.paused ? "Play" : "Pause");
      ml.setAttribute("aria-pressed", V.liked(key) ? "true" : "false");
    }
    if (np) np.again();
    document.querySelectorAll(".trow").forEach(function (r) {
      r.classList.toggle("on", show && r.dataset.id === String(u.id));
    });
    if (crate) crate.now();
  }
  au.addEventListener("timeupdate", function () {
    var f = au.duration ? au.currentTime / au.duration : 0;
    line.style.transform = "scaleX(" + f + ")";
    if (np) np.time(f);
  });
  window.addEventListener("vamp:like", function () {
    draw();
  });
  // ------------------------------------------------------------ the big one
  var np = null;
  function clock(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  function full() {
    if (open_.dataset.moved || np) return;
    var d = h("dialog", { class: "np", "aria-label": "Player" }),
      from = document.activeElement,
      last = null,
      pic = h("i", { class: "np-c", "aria-hidden": "true" }),
      t = h("h2"),
      a = h("p"),
      like = ib("heart", "Like", function () {
        V.like("u:" + N.track().id);
        draw();
      }),
      seek = h("input", {
        type: "range",
        min: 0,
        max: 1000,
        value: 0,
        class: "np-s",
        "aria-label": "Skip through the song",
      }),
      t0 = h("span"),
      t1 = h("span"),
      play = ib("play", "Play", toggle, "big", 30),
      sh = ib("shuffle", "Shuffle", shuffle),
      rp = ib("repeat", "Repeat", function () {
        L.repeat = (L.repeat + 1) % 3;
        save();
        draw();
      }),
      wv = h("div", { class: "np-w" }),
      up = h("div", { class: "np-q" }),
      name = h("span"),
      hold = false;
    d.appendChild(
      h(
        "div",
        { class: "np-in" },
        h(
          "header",
          null,
          ib("down", "Close the player", shut),
          name,
          ib("dots", "More", function () {
            menu(N.track());
          }),
        ),
        pic,
        h("div", { class: "np-t" }, h("div", null, t, a), like),
        seek,
        h("div", { class: "np-tm" }, t0, t1),
        h(
          "div",
          { class: "np-b" },
          sh,
          ib("prev", "Back", prev, "", 28),
          play,
          ib(
            "next",
            "Next song",
            function () {
              next();
            },
            "",
            28,
          ),
          rp,
        ),
        wv,
        up,
      ),
    );
    seek.addEventListener("input", function () {
      hold = true;
      t0.textContent = clock((seek.value / 1000) * (au.duration || 0));
      seek.style.setProperty("--p", seek.value / 10 + "%");
    });
    seek.addEventListener("change", function () {
      hold = false;
      if (au.duration) au.currentTime = (seek.value / 1000) * au.duration;
    });
    np = {
      again: function () {
        var u = N.track();
        if (!u) return shut();
        if (last !== u.id) {
          last = u.id;
          pic.style.backgroundImage = VAMPCOVER.art(u);
          t.textContent = u.title;
          a.textContent = u.creator_name;
          wv.textContent = "";
          wv.appendChild(N.wave(u));
        }
        name.textContent = Q.name || (u.type_slug === "beat" ? "Beat" : "Song");
        like.setAttribute("aria-pressed", V.liked("u:" + u.id) ? "true" : "false");
        setIcon(play, au.paused ? "play" : "pause", au.paused ? "Play" : "Pause");
        sh.setAttribute("aria-pressed", L.shuffle ? "true" : "false");
        rp.setAttribute("aria-pressed", L.repeat ? "true" : "false");
        rp.setAttribute("aria-label", ["Repeat is off", "Repeating the list", "Repeating this song"][L.repeat]);
        rp.dataset.one = L.repeat === 2 ? "1" : "";
        queue();
      },
      time: function (f) {
        if (hold) return;
        seek.value = f * 1000;
        seek.style.setProperty("--p", f * 100 + "%");
        seek.setAttribute("aria-valuetext", clock(au.currentTime));
        t0.textContent = clock(au.currentTime);
        t1.textContent = au.duration ? clock(au.duration) : "-:--";
      },
    };
    function queue() {
      up.textContent = "";
      var l = Q.next
        .map(function (id, k) {
          return [id, "next", k];
        })
        .concat(
          Q.ids.slice(Q.i + 1, Q.i + 21).map(function (id, k) {
            return [id, "ids", Q.i + 1 + k];
          }),
        );
      up.appendChild(
        h(
          "div",
          { class: "np-h" },
          h("h3", { text: "Up next" }),
          h(
            "button",
            {
              type: "button",
              class: "chipb",
              "aria-pressed": L.auto ? "true" : "false",
              on: {
                click: function () {
                  L.auto = !L.auto;
                  save();
                  draw();
                },
              },
            },
            "Autoplay",
          ),
          h(
            "button",
            {
              type: "button",
              class: "chipb",
              "aria-pressed": sleepAt ? "true" : "false",
              on: {
                click: function () {
                  var left = sleepAt ? (sleepAt - Date.now()) / 60000 : 0;
                  sleep(!left ? 15 : left <= 15 ? 30 : left <= 30 ? 60 : 0);
                },
              },
            },
            sleepAt ? "Stops in " + Math.max(1, Math.round((sleepAt - Date.now()) / 60000)) + "m" : "Sleep timer",
          ),
        ),
      );
      if (!l.length) {
        up.appendChild(
          h("p", {
            class: "dim",
            text: L.auto ? "Nothing lined up. We'll find something close to this one." : "Nothing lined up.",
          }),
        );
        return;
      }
      up.appendChild(
        h(
          "ol",
          null,
          l.map(function (q, k) {
            var u = song(q[0]);
            if (!u) return null;
            return h(
              "li",
              null,
              art(u),
              btn(
                "np-n",
                "",
                function () {
                  if (q[1] === "next") {
                    Q.next.splice(q[2], 1);
                    Q.ids.splice(++Q.i, 0, q[0]);
                  } else Q.i = q[2];
                  go(q[0]);
                },
                "Play " + u.title,
              ),
              h("span", null, h("b", { text: u.title }), h("small", { text: u.creator_name })),
              k
                ? ib(
                    "back",
                    "Move " + u.title + " up",
                    function () {
                      move(q, l[k - 1]);
                    },
                    "turn",
                  )
                : null,
              ib("x", "Take " + u.title + " out", function () {
                Q[q[1]].splice(q[2], 1);
                draw();
              }),
            );
          }),
        ),
      );
    }
    function move(q, above) {
      Q[q[1]].splice(q[2], 1);
      Q[above[1]].splice(above[2], 0, q[0]);
      draw();
    }
    function shut() {
      if (!np) return;
      np = null;
      d.close();
      d.remove();
      if (from && from.isConnected) from.focus({ preventScroll: true });
    }
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      shut();
    });
    // pull it down to close
    var y0 = null;
    pic.addEventListener("pointerdown", function (e) {
      y0 = e.clientY;
      pic.setPointerCapture(e.pointerId);
    });
    pic.addEventListener("pointermove", function (e) {
      if (y0 != null) d.firstChild.style.transform = "translateY(" + Math.max(0, e.clientY - y0) + "px)";
    });
    ["pointerup", "pointercancel"].forEach(function (k) {
      pic.addEventListener(k, function (e) {
        var dy = y0 == null ? 0 : e.clientY - y0;
        y0 = null;
        if (dy > 110) shut();
        else d.firstChild.style.transform = "";
      });
    });
    window.addEventListener("hashchange", shut, { once: true });
    document.body.appendChild(d);
    d.showModal();
    np.again();
    np.time(au.duration ? au.currentTime / au.duration : 0);
  }
  // ------------------------------------------------------------ the three dots
  function row(icon, text, fn) {
    var b = btn("mrow", "", fn);
    b.appendChild(V.svg(icon, 22));
    b.appendChild(document.createTextNode(text));
    return h("li", null, b);
  }
  function menu(u, l) {
    if (!u) return;
    var id = String(u.id),
      key = "u:" + id;
    function off(f) {
      return function () {
        N.closeDlg();
        f();
      };
    }
    N.shell(u.title, [
      h("div", { class: "row2" }, art(u, "m"), h("p", { text: u.creator_name })),
      h(
        "ul",
        { class: "mlist" },
        row(
          "heart",
          V.liked(key) ? "Take it out of your likes" : "Like it",
          off(function () {
            V.like(key);
            redo();
          }),
        ),
        row("plus", "Put it in a playlist", function () {
          put(u);
        }),
        row(
          "next",
          "Play it next",
          off(function () {
            add(id, true);
          }),
        ),
        row(
          "queue",
          "Add it to the line",
          off(function () {
            add(id);
          }),
        ),
        row("send", "Send it to somebody", function () {
          sendTo(u);
        }),
        row(
          "share",
          "Share",
          off(function () {
            N.share({
              title: u.title + " by " + u.creator_name,
              text: 'Vote on "' + u.title + '" by ' + u.creator_name + ":",
              hash: "explore-u-" + id,
            });
          }),
        ),
        u.profile_id && V.person(u.profile_id)
          ? row(
              "me",
              "Go to " + V.person(u.profile_id).display_name,
              off(function () {
                leave();
                location.hash = "#p-" + u.profile_id;
              }),
            )
          : null,
        l
          ? row(
              "x",
              "Take it out of " + l.name,
              off(function () {
                l.ids = l.ids.filter(function (x) {
                  return x !== id;
                });
                save();
                redo();
              }),
            )
          : null,
      ),
    ]);
  }
  function leave() {
    var d = document.querySelector("dialog.np");
    if (d) d.dispatchEvent(new Event("cancel", { cancelable: true }));
  }
  function put(u) {
    if (V.needName()) return;
    var id = String(u.id),
      inp = h("input", {
        type: "text",
        maxlength: 40,
        placeholder: "name a new one",
        "aria-label": "New playlist name",
      }),
      f = h("form", { class: "un-f" }, inp, h("button", { class: "btn", type: "submit", text: "MAKE IT" }));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!inp.value.trim()) return inp.focus();
      var l = make(inp.value, [id]);
      N.closeDlg();
      V.toast("note", "In " + l.name, u.title);
      redo();
    });
    N.shell("put it where?", [
      f,
      L.lists.length
        ? h(
            "ul",
            { class: "mlist" },
            L.lists.map(function (l) {
              var in_ = l.ids.indexOf(id) > -1,
                b = btn("mrow", l.name, function () {
                  if (in_)
                    l.ids = l.ids.filter(function (x) {
                      return x !== id;
                    });
                  else l.ids.unshift(id);
                  save();
                  N.closeDlg();
                  V.toast("note", in_ ? "Out of " + l.name : "In " + l.name, u.title);
                  redo();
                });
              b.setAttribute("aria-pressed", in_ ? "true" : "false");
              b.appendChild(
                h("small", {
                  text: in_
                    ? "it's in there, tap to take it out"
                    : l.ids.length + (l.ids.length === 1 ? " song" : " songs"),
                }),
              );
              return h("li", null, b);
            }),
          )
        : null,
    ]);
  }
  function sendTo(u) {
    if (V.needName()) return;
    var ids = V.newest().concat(
      Object.keys(S.follows).filter(function (i) {
        return !S.dms[i] && V.person(i);
      }),
    );
    N.shell("send it to", [
      ids.length
        ? h(
            "ul",
            { class: "mlist" },
            ids.map(function (i) {
              var p = V.person(i),
                b = btn("mrow", "", function () {
                  N.closeDlg();
                  leave();
                  V.send(i, { song: String(u.id) });
                  V.toast("note", "Sent to " + p.display_name, u.title);
                });
              b.appendChild(V.face(p, "s"));
              b.appendChild(document.createTextNode(p.display_name));
              return h("li", null, b);
            }),
          )
        : h("p", { text: "Follow somebody first, then you can send them songs." }),
    ]);
  }
  // a song inside a message
  function card(id) {
    var u = song(id);
    if (!u) return h("div", { class: "bub", text: "a song that's gone now" });
    var b = btn(
      "scard",
      "",
      function () {
        if (N.track() && String(N.track().id) === String(id)) toggle();
        else playList([id], 0, "From a message");
      },
      "Play " + u.title + " by " + u.creator_name,
    );
    b.appendChild(art(u, "m"));
    b.appendChild(h("span", null, h("b", { text: u.title }), h("small", { text: u.creator_name })));
    b.appendChild(V.svg("play", 22));
    return b;
  }
  // ------------------------------------------------------------ the page
  var crate = null,
    here = "",
    sort = "new",
    find = "";
  function redo() {
    if (/^#library/.test(location.hash)) N.render(true);
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function view(raw) {
    if (raw !== here) {
      here = raw;
      find = "";
    }
    var b = box(raw || (likes().length ? "liked" : "all")),
      ids = b.ids.slice(),
      chips = [
        ["liked", "Liked", likes().length],
        ["played", "Played", real(L.recent).length],
      ]
        .concat(mine().length ? [["mine", "Yours", mine().length]] : [])
        .concat([["all", "Everything", N.D.uploads.length]]);
    if (sort === "name")
      ids.sort(function (x, y) {
        return song(x).title.localeCompare(song(y).title);
      });
    if (sort === "who")
      ids.sort(function (x, y) {
        return song(x).creator_name.localeCompare(song(y).creator_name);
      });
    var rows = h("ol", { class: "trows" });
    function fill() {
      rows.textContent = "";
      var q = find.toLowerCase(),
        l = ids.filter(function (id) {
          var u = song(id);
          return !q || (u.title + " " + u.creator_name).toLowerCase().indexOf(q) > -1;
        });
      l.forEach(function (id) {
        rows.appendChild(trow(id, ids, b));
      });
      if (!l.length && q) rows.appendChild(h("li", { class: "dim", text: "Nothing in here called that." }));
      draw();
    }
    function trow(id, all, bx) {
      var u = song(id),
        play = btn(
          "trow-p",
          "",
          function () {
            if (N.track() && String(N.track().id) === id) toggle();
            else playList(all, all.indexOf(id), bx.name, bx.id);
          },
          "Play " + u.title + " by " + u.creator_name,
        );
      play.appendChild(art(u));
      play.appendChild(
        h(
          "span",
          null,
          h("b", { text: u.title }),
          h("small", { text: u.creator_name + (u.type_slug === "beat" ? " · beat" : "") }),
        ),
      );
      return h(
        "li",
        { class: "trow", "data-id": id },
        play,
        ib("dots", "More for " + u.title, function () {
          menu(u, bx.list);
        }),
      );
    }
    crate = null;
    var stage = ids.length
      ? digger(ids, b)
      : h(
          "div",
          { class: "cr-e" },
          window.VAMPCREW ? VAMPCREW.pic({ who: "dino", anim: "look", fx: "q", size: 110 }) : null,
          h("p", { text: b.empty }),
          b.id === "all" ? null : h("a", { class: "btn", href: "#library-all", text: "DIG THROUGH EVERYTHING" }),
        );
    fill();
    var search = h("input", {
      type: "search",
      value: find,
      placeholder: "find in here",
      "aria-label": "Find a song in " + b.name,
    });
    search.addEventListener("input", function () {
      find = search.value.trim();
      fill();
    });
    return h(
      "div",
      { class: "lib" },
      h("h1", { class: "sr", text: "your crate" }),
      h(
        "nav",
        { class: "lib-n", "aria-label": "What's in the crate" },
        h(
          "ul",
          null,
          chips.map(function (c) {
            return h(
              "li",
              null,
              h(
                "a",
                { class: "lchip", href: "#library-" + c[0], "aria-current": b.id === c[0] ? "page" : null },
                c[1],
                h("small", { text: String(c[2]) }),
              ),
            );
          }),
        ),
      ),
      h(
        "nav",
        { class: "lib-l", "aria-label": "Playlists" },
        h(
          "ul",
          null,
          h(
            "li",
            null,
            btn("lnew", "New playlist", function () {
              if (V.needName()) return;
              rename(null);
            }),
          ),
          L.lists.map(function (l) {
            var c = real(l.ids).slice(0, 4),
              t = h(
                "span",
                { class: "quad", "aria-hidden": "true" },
                (c.length < 4 ? c.slice(0, 1) : c).map(function (i) {
                  return art(song(i));
                }),
              );
            return h(
              "li",
              null,
              h(
                "a",
                { class: "lcard", href: "#library-" + l.id, "aria-current": b.id === l.id ? "page" : null },
                t,
                h("b", { text: l.name }),
                h("small", { text: l.ids.length + (l.ids.length === 1 ? " song" : " songs") }),
              ),
            );
          }),
        ),
      ),
      stage,
      h(
        "div",
        { class: "lib-h" },
        h("h2", { text: b.name }),
        h("p", { class: "dim", text: ids.length + (ids.length === 1 ? " song" : " songs") }),
        ids.length
          ? h(
              "div",
              { class: "rowbtns" },
              btn("btn", "PLAY", function () {
                L.shuffle = false;
                playList(ids, 0, b.name, b.id);
                save();
              }),
              btn("btn ghost", "SHUFFLE", function () {
                L.shuffle = true;
                playList(ids, Math.floor(Math.random() * ids.length), b.name, b.id);
                save();
              }),
              b.list
                ? btn("btn ghost", "EDIT", function () {
                    rename(b.list);
                  })
                : b.id === "liked"
                  ? btn("btn ghost", "MAKE IT A PLAYLIST", function () {
                      var l = make(
                        "Liked, " + new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                        ids.slice(),
                      );
                      location.hash = "#library-" + l.id;
                    })
                  : null,
            )
          : null,
        ids.length > 5
          ? h(
              "div",
              { class: "lib-f" },
              search,
              N.seg(
                "Sort",
                [
                  ["new", "latest"],
                  ["name", "title"],
                  ["who", "artist"],
                ],
                sort,
                function (v) {
                  sort = v;
                  N.render(true);
                },
              ),
            )
          : null,
      ),
      rows,
    );
  }
  function rename(l) {
    var inp = h("input", {
        type: "text",
        maxlength: 40,
        value: l ? l.name : "",
        placeholder: "songs for the drive home",
        "aria-label": "Playlist name",
      }),
      f = h(
        "form",
        { class: "un-f" },
        inp,
        h("button", { class: "btn", type: "submit", text: l ? "SAVE" : "MAKE IT" }),
      );
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!inp.value.trim()) return inp.focus();
      N.closeDlg();
      if (l) {
        l.name = inp.value.trim().slice(0, 40);
        save();
        redo();
      } else {
        var n = make(inp.value);
        if (location.hash === "#library-" + n.id) redo();
        location.hash = "#library-" + n.id;
      }
    });
    N.shell(l ? "edit playlist" : "new playlist", [
      f,
      l && l.ids.length
        ? h(
            "ol",
            { class: "elist" },
            real(l.ids).map(function (id, k, all) {
              var u = song(id);
              return h(
                "li",
                null,
                art(u),
                h("b", { text: u.title }),
                k
                  ? ib(
                      "back",
                      "Move " + u.title + " up",
                      function () {
                        l.ids = all.slice();
                        l.ids.splice(k - 1, 0, l.ids.splice(k, 1)[0]);
                        save();
                        rename(l);
                        redo();
                      },
                      "turn",
                    )
                  : null,
                ib("x", "Take " + u.title + " out", function () {
                  l.ids = all.filter(function (x) {
                    return x !== id;
                  });
                  save();
                  rename(l);
                  redo();
                }),
              );
            }),
          )
        : null,
      l
        ? btn("btn ghost", "THROW THE PLAYLIST OUT", function (e) {
            var b = e.currentTarget;
            if (!b.dataset.sure) {
              b.dataset.sure = 1;
              b.textContent = "SURE? TAP AGAIN";
              return;
            }
            L.lists = L.lists.filter(function (x) {
              return x !== l;
            });
            save();
            N.closeDlg();
            location.hash = "#library";
          })
        : null,
    ]);
    setTimeout(function () {
      inp.focus();
    }, 60);
  }
  // ------------------------------------------------------------ digging: flip through the records, pull one out
  function digger(ids, b) {
    var st = h("div", {
        class: "crate",
        tabindex: "0",
        role: "slider",
        "aria-label": "The crate. Up and down flips through, Enter pulls one out and plays it",
        "aria-valuemin": 1,
        "aria-valuemax": ids.length,
      }),
      disc = h("i", { class: "cr-d", "aria-hidden": "true" }),
      front = h("div", { class: "cr-f" }),
      nm = h("b"),
      by = h("span"),
      pool = {},
      pos = 0,
      up = 0,
      upTo = 0,
      last = -1,
      v = 0,
      to = null,
      raf = 0,
      ang = 0,
      t0 = 0;
    front.appendChild(h("div", null, nm, by));
    front.appendChild(
      ib("dots", "More", function () {
        menu(song(ids[cur()]), b.list);
      }),
    );
    st.appendChild(disc);
    var wrap = h("div", { class: "cr-w" }, st, front);
    function cur() {
      return clamp(Math.round(pos), 0, ids.length - 1);
    }
    function tick() {
      if (navigator.vibrate)
        try {
          navigator.vibrate(5);
        } catch (e) {}
    }
    function paint() {
      var c = cur();
      if (c !== last) {
        if (last > -1) tick();
        last = c;
        var u = song(ids[c]);
        nm.textContent = u.title;
        by.textContent = u.creator_name;
        st.setAttribute("aria-valuenow", c + 1);
        st.setAttribute("aria-valuetext", u.title + " by " + u.creator_name);
      }
      for (var k in pool)
        if (k < c - 2 || k > c + 9) {
          pool[k].remove();
          delete pool[k];
        }
      for (k = Math.max(0, c - 2); k <= Math.min(ids.length - 1, c + 9); k++) {
        var e = pool[k];
        if (!e) {
          var u2 = song(ids[k]);
          e = pool[k] = h("div", { class: "cr-s", "aria-hidden": "true" }, h("i", { text: u2.creator_name }));
          e.style.backgroundImage = VAMPCOVER.art(u2);
          st.appendChild(e);
        }
        var d = k - pos;
        e.style.transform =
          d < 0
            ? "translate3d(0," +
              clamp(-d, 0, 1) * 62 +
              "%," +
              clamp(-d, 0, 1) * 90 +
              "px) rotateX(" +
              clamp(d, -1, 0) * -68 +
              "deg)"
            : "translate3d(0," +
              (-d * 8 - (k === c ? up * 58 : 0)) +
              "%," +
              -d * 44 +
              "px) rotateX(" +
              (-4 - d * 1.5) +
              "deg)";
        e.style.zIndex = 100 + c - k;
        e.style.opacity = d < -1 ? 0 : 1;
        e.style.filter = d > 0.4 ? "brightness(" + clamp(1 - d * 0.1, 0.35, 1) + ")" : "";
      }
      disc.style.opacity = clamp(up * 2 - 0.6, 0, 1);
      disc.style.transform = "translateY(" + -up * 78 + "%) rotate(" + ang + "deg)";
    }
    function loop(t) {
      raf = 0;
      if (!st.isConnected) return;
      var dt = t0 ? Math.min(0.04, (t - t0) / 1000) : 0.016,
        busy = false;
      t0 = t;
      if (to != null) {
        if (CALM) {
          pos = to;
          v = 0;
        } else {
          v += (-170 * (pos - to) - 22 * v) * dt;
          pos += v * dt;
        }
        if (Math.abs(pos - to) < 0.002 && Math.abs(v) < 0.02) {
          pos = to;
          to = null;
          v = 0;
        } else busy = true;
      }
      if (Math.abs(up - upTo) > 0.002) {
        up = CALM ? upTo : up + (upTo - up) * (1 - Math.exp(-dt * 11));
        busy = true;
      } else up = upTo;
      if (up > 0.4 && !au.paused && !CALM) {
        ang = (ang + dt * 120) % 360;
        busy = true;
      }
      paint();
      if (busy) kick();
      else t0 = 0;
    }
    function kick() {
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function flip(n, vel) {
      to = clamp(n, 0, ids.length - 1);
      v = vel || 0;
      if (to !== cur() || Math.abs(pos - to) > 0.3) upTo = 0;
      kick();
    }
    function pull() {
      var id = ids[cur()];
      if (upTo) {
        upTo = 0;
        kick();
        return;
      }
      upTo = 1;
      if (!(N.track() && String(N.track().id) === id && !au.paused)) playList(ids, cur(), b.name, b.id);
      kick();
    }
    var p0 = null;
    st.addEventListener("pointerdown", function (e) {
      if (e.button || e.target.closest("button")) return;
      p0 = { y: e.clientY, x: e.clientX, p: pos, m: 0, l: [[e.timeStamp, e.clientY]], sc: 0 };
      to = null;
      v = 0;
      st.setPointerCapture(e.pointerId);
    });
    st.addEventListener("pointermove", function (e) {
      if (!p0) return;
      var dy = e.clientY - p0.y;
      if (Math.abs(dy) > 6 || Math.abs(e.clientX - p0.x) > 6) p0.m = 1;
      if (!p0.m) return;
      p0.l.push([e.timeStamp, e.clientY]);
      if (p0.l.length > 6) p0.l.shift();
      upTo = 0;
      var want = p0.p + dy / 95,
        ok = clamp(want, -0.4, ids.length - 0.6);
      // at the end of the crate the page moves instead, so your thumb never gets stuck on it
      if (want !== ok) {
        var extra = (want - ok) * 95;
        window.scrollBy(0, -(extra - p0.sc));
        p0.sc = extra;
      }
      pos = ok;
      kick();
      paint();
    });
    function drop(e) {
      if (!p0) return;
      var a = p0.l[0],
        z = p0.l[p0.l.length - 1],
        vel = e.timeStamp - z[0] > 90 ? 0 : (z[1] - a[1]) / Math.max(8, z[0] - a[0]) / 0.095;
      if (!p0.m) {
        if (e.type === "pointerup") pull();
      } else flip(Math.round(pos + vel * 0.22), vel);
      p0 = null;
    }
    st.addEventListener("pointerup", drop);
    st.addEventListener("pointercancel", drop);
    st.addEventListener(
      "wheel",
      function (e) {
        if (Math.abs(e.deltaY) < 4) return;
        var n = cur() + (e.deltaY > 0 ? 1 : -1);
        if (n < 0 || n > ids.length - 1) return;
        e.preventDefault();
        if (st.w && Date.now() - st.w < 130) return;
        st.w = Date.now();
        flip(n);
      },
      { passive: false },
    );
    st.addEventListener("keydown", function (e) {
      if (e.target !== st) return;
      var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 5, PageUp: -5 }[e.key];
      if (k) flip(Math.round(to == null ? pos : to) + k);
      else if (e.key === "Home") flip(0);
      else if (e.key === "End") flip(ids.length - 1);
      else if (e.key === "Enter" || e.key === " ") pull();
      else return;
      e.preventDefault();
    });
    crate = {
      now: function () {
        // it follows the music: a new song from this crate flips itself up
        var u = N.track(),
          k = u && Q.from === b.id ? ids.indexOf(String(u.id)) : -1;
        if (k > -1 && !p0 && !au.paused) {
          if (k !== cur()) flip(k);
          upTo = 1;
        }
        kick();
      },
    };
    paint();
    return wrap;
  }
  window.VAMPLIB = {
    on: true,
    view: view,
    menu: menu,
    put: put,
    sendTo: sendTo,
    card: card,
    art: art,
    play: playList,
    next: next,
    prev: prev,
    toggle: toggle,
    add: add,
    full: full,
    likes: likes,
    draw: draw,
    make: make,
    Q: Q,
    L: L,
  };
  draw();
})();
