// =====================================================================
//  POSTING, one step at a time: what is it, the picture or file, the words, your name, last look.
//  network.js still does the sending. What you typed waits here until you post it, even if you close it halfway.
// =====================================================================
(function () {
  "use strict";
  var P = null, // the post being made
    WHO = "vamp-post-who",
    I = {
      song: '<path d="M16 34V10l20-4v24M16 16l20-4"/><circle cx="11" cy="34" r="5"/><circle cx="31" cy="30" r="5"/>',
      beat: '<rect x="6" y="8" width="32" height="28"/><path d="M6 17h32M6 26h32M17 8v28M27 8v28"/>',
      picture:
        '<rect x="5" y="8" width="34" height="28"/><circle cx="15" cy="17" r="3"/><path d="M5 32l11-10 8 7 6-5 9 8"/>',
      words: '<path d="M6 8h32v22H20l-8 8v-8H6zM13 16h18M13 23h12"/>',
    };
  function svg(k) {
    var s = document.createElement("span");
    s.innerHTML =
      '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">' +
      I[k] +
      "</svg>";
    return s.firstChild;
  }
  function saved() {
    try {
      return JSON.parse(localStorage.getItem(WHO) || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function fresh() {
    var w = saved(),
      me = window.VAMPS && VAMPS.S && VAMPS.S.me;
    return {
      kind: "",
      at: 0,
      file: null,
      body: "",
      title: "",
      x: {},
      name: w.name || (me && me.name) || "",
      ig: w.ig || "",
      city: w.city || "",
    };
  }
  function music() {
    return P.kind === "song" || P.kind === "beat";
  }
  function steps() {
    if (!P.kind) return ["kind"];
    if (music()) return ["kind", "file", "title", "more", "who", "look"];
    return P.kind === "picture" ? ["kind", "pic", "words", "who", "look"] : ["kind", "words", "who", "look"];
  }

  function open(o) {
    var N = window.VAMPN,
      h = N.h,
      T = N.send,
      D = N.D;
    if (!D.loaded) return;
    if (!D.terms) {
      N.shell("post", [h("p", { text: "Posting opens as soon as the terms are published. Check #news." })]);
      return;
    }
    o = o || {};
    if (o.kind || o.file || !P) P = fresh();
    if (o.who) {
      P.name = o.who.display_name;
      P.ig = o.who.ig_handle || "";
      P.city = o.who.city || "";
    }
    P.mission = o.mission ? o.mission.id : P.mission || "";
    P.file = o.file || P.file;
    if (o.kind) {
      P.kind = o.kind;
      P.at = 1;
    }
    var type = function () {
      return (
        D.types.filter(function (t) {
          return t.slug === P.kind;
        })[0] || { slug: P.kind, fields: [], max_mb: 50 }
      );
    };
    var head = h("h2", { id: "dlgT" }),
      back = h("button", { type: "button", class: "pw-x" }),
      next = h("button", { type: "button", class: "pw-n", text: "NEXT" }),
      dots = h("div", { class: "pw-p", "aria-hidden": "true" }),
      body = h("div", { class: "pw-b" }),
      err = null,
      can = null,
      url = "",
      sending = false;
    N.frame(h("div", { class: "pw" }, h("div", { class: "pw-h" }, back, head, next), dots, body));

    function pic() {
      if (url) URL.revokeObjectURL(url);
      url = P.file ? URL.createObjectURL(P.file) : "";
      return url;
    }
    function check() {
      next.disabled = !can || !can();
    }
    function go(d) {
      if (sending) return;
      if (d > 0 && can && !can()) return;
      if (P.at + d < 0) return N.closeDlg();
      P.at += d;
      draw(d);
    }
    back.addEventListener("click", function () {
      go(-1);
    });
    next.addEventListener("click", function () {
      go(1);
    });
    function big(id, label, val, max, key, extra) {
      var i = h(
        "input",
        Object.assign(
          {
            class: "pw-big",
            id: id,
            type: "text",
            maxlength: max,
            value: val || "",
            autocomplete: "off",
            enterkeyhint: "next",
          },
          extra || {},
        ),
      );
      i.addEventListener("input", function () {
        P[key] = i.value;
        check();
      });
      i.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          go(1);
        }
      });
      return i;
    }
    function drop(sound) {
      var i = h("input", {
          type: "file",
          "aria-label": sound ? "Pick your file" : "Pick a picture",
          accept: sound
            ? "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,.mp3,.wav,.m4a"
            : "image/jpeg,image/png,image/webp",
        }),
        box = h("label", { class: "pw-drop" });
      function fill() {
        box.textContent = "";
        if (P.file && !sound) {
          N.add(box, [
            h("img", { src: pic(), alt: "The picture you picked" }),
            h("span", { class: "pw-ch", text: "Change it" }),
          ]);
        } else
          N.add(box, [
            svg(sound ? P.kind : "picture"),
            h("span", { text: P.file ? P.file.name : sound ? "Tap to pick your file" : "Tap to pick a picture" }),
            h("small", {
              text: P.file
                ? (P.file.size / 1048576).toFixed(1) + " MB. Tap to change it"
                : sound
                  ? "MP3, WAV or M4A, up to " + type().max_mb + " MB"
                  : "JPG, PNG or WEBP, up to 10 MB",
            }),
          ]);
        box.appendChild(i);
      }
      i.addEventListener("change", function () {
        var f = i.files[0],
          mb = sound ? type().max_mb : 10;
        if (!f) return;
        if (f.size > mb * 1048576) {
          err.textContent = "That one's too big. It can be up to " + mb + " MB.";
          return;
        }
        if (!sound && !/^image\/(jpeg|png|webp)$/.test(f.type)) {
          err.textContent = "Pictures can be JPG, PNG or WEBP.";
          return;
        }
        err.textContent = "";
        P.file = f;
        fill();
        check();
      });
      fill();
      return box;
    }

    var V = {
      kind: function () {
        head.textContent = "new post";
        N.add(body, [
          h("p", { class: "pw-q", text: "What do you want to post?" }),
          h(
            "div",
            { class: "pw-k" },
            [
              ["song", "Song", "you're on it", "#d4142a", "#fff"],
              ["beat", "Beat", "you made it", "#ffb37a", "#1a0a04"],
              ["picture", "Picture", "with a few words", "#f4efe8", "#150c14"],
              ["words", "Words", "just say it", "#4a2a86", "#fff"],
            ].map(function (k) {
              var b = h(
                "button",
                {
                  type: "button",
                  style: "--c:" + k[3] + ";--i:" + k[4],
                  "aria-pressed": P.kind === k[0] ? "true" : "false",
                },
                svg(k[0]),
                h("span", null, k[1], h("small", { text: k[2] })),
              );
              b.addEventListener("click", function () {
                if (P.kind !== k[0]) {
                  var sound = P.file && /^audio/.test(P.file.type);
                  if (P.file && sound !== (k[0] === "song" || k[0] === "beat")) P.file = null;
                }
                P.kind = k[0];
                go(1);
              });
              return b;
            }),
          ),
        ]);
        return null;
      },
      pic: function () {
        head.textContent = "picture";
        body.classList.add("pic");
        N.add(body, [drop(false)]);
        return function () {
          return !!P.file;
        };
      },
      file: function () {
        head.textContent = P.kind;
        body.classList.add("pic");
        N.add(body, [drop(true)]);
        return function () {
          return !!P.file;
        };
      },
      words: function () {
        head.textContent = P.kind === "picture" ? "description" : "words";
        body.classList.add("words");
        var t = h("textarea", {
            maxlength: "500",
            "aria-label": P.kind === "picture" ? "Description" : "Your post",
            placeholder: P.kind === "picture" ? "Say something about it" : "What's up?",
          }),
          c = h("span", { class: "pw-c", text: P.body.length + " / 500" });
        t.value = P.body;
        t.addEventListener("input", function () {
          P.body = t.value;
          c.textContent = P.body.length + " / 500";
          check();
        });
        N.add(body, [
          P.kind === "picture" ? h("div", { class: "pw-w" }, h("img", { src: pic(), alt: "" })) : null,
          t,
          c,
        ]);
        return function () {
          return !!P.body.trim();
        };
      },
      title: function () {
        head.textContent = P.kind;
        N.add(body, [
          h("label", { class: "pw-q", for: "pw-t", text: "What's it called?" }),
          big("pw-t", "", P.title, 120, "title"),
        ]);
        return function () {
          return !!P.title.trim();
        };
      },
      more: function () {
        head.textContent = "details";
        var open = D.missions.filter(function (m) {
          var n = Date.now();
          return n >= Date.parse(m.opens_at) && n < Date.parse(m.closes_at);
        });
        var keep = function (i, k) {
          i.addEventListener("input", function () {
            if (k) P.x[k] = i.value;
            else P.mission = i.value;
          });
          return i;
        };
        N.add(body, [
          h("p", { class: "pw-q", text: "A little more about it" }),
          h("p", { class: "dim", style: "margin:0", text: "Skip anything you don't know." }),
          (type().fields || []).map(function (f) {
            var i =
              f.type === "select"
                ? h(
                    "select",
                    null,
                    h("option", { value: "", text: "pick one" }),
                    (f.options || []).map(function (v) {
                      return h("option", { value: v, selected: P.x[f.key] === v, text: v });
                    }),
                  )
                : h("input", {
                    type: f.type === "number" ? "number" : "text",
                    inputmode: f.type === "number" ? "numeric" : null,
                    value: P.x[f.key] || "",
                  });
            return N.field("pw-" + f.key, f.label, keep(i, f.key));
          }),
          open.length
            ? N.field(
                "pw-m",
                "Entering a championship?",
                keep(
                  h(
                    "select",
                    null,
                    h("option", { value: "", text: "Not for a championship" }),
                    open.map(function (m) {
                      return h("option", { value: m.id, selected: P.mission === m.id, text: m.title });
                    }),
                  ),
                ),
              )
            : null,
        ]);
        return function () {
          return true;
        };
      },
      who: function () {
        head.textContent = "you";
        N.add(body, [
          h("label", { class: "pw-q", for: "pw-w", text: "Who's it from?" }),
          big("pw-w", "", P.name, 80, "name", { placeholder: "your name", autocomplete: "nickname" }),
          N.field(
            "pw-ig",
            "Instagram, if you want people to find you",
            big("", "", P.ig ? "@" + P.ig.replace(/^@/, "") : "", 31, "ig", {
              class: "",
              placeholder: "@yourhandle",
              autocapitalize: "off",
              spellcheck: "false",
            }),
          ),
          music()
            ? N.field("pw-c", "City", big("", "", P.city, 60, "city", { class: "", autocomplete: "address-level2" }))
            : null,
        ]);
        return function () {
          return !!P.name.trim();
        };
      },
      look: function () {
        head.textContent = "last look";
        next.hidden = true;
        var bar = h("i"),
          prog = h("div", { class: "prog", hidden: true }, bar),
          ts = h("div"),
          send = h(
            "button",
            { class: "btn pw-go", type: "button", disabled: true },
            h("i", { class: "plus", "aria-hidden": "true" }),
            "POST",
          ),
          t = T.terms(ready);
        function ready() {
          send.disabled = sending || !(t.ok() && T.token());
        }
        N.add(body, [
          h(
            "div",
            { class: "pw-card" },
            P.kind === "picture" ? h("img", { src: pic(), alt: "" }) : null,
            h(
              "div",
              null,
              h("b", { text: P.name }),
              h("p", { text: music() ? P.title + "\n" + P.kind + " · " + P.file.name : P.body }),
            ),
          ),
          h("p", { class: "dim", style: "margin:0", text: "Somebody here checks every post before it goes up." }),
          t.el,
          h("div", { class: "fld" }, h("span", { class: "hint", text: "Spam check" }), ts),
          prog,
          send,
        ]);
        T.spam(ts, music() ? "upload" : "post", ready);
        send.addEventListener("click", function () {
          var f = P.file,
            m = music(),
            x = {};
          sending = true;
          ready();
          back.disabled = true;
          err.textContent = "";
          prog.hidden = !f;
          bar.style.width = "2%";
          (type().fields || []).forEach(function (q) {
            var v = String(P.x[q.key] || "").trim();
            if (v) x[q.key] = q.type === "number" ? Number(v) : v;
          });
          (m ? T.peaks(f) : Promise.resolve())
            .then(function (pk) {
              if (pk) x.peaks = pk;
              var fi = f ? { name: f.name, size: f.size, type: f.type } : null;
              return T.call(
                m
                  ? {
                      kind: "upload",
                      token: T.token(),
                      terms_version: D.terms.version,
                      type_slug: P.kind,
                      title: P.title.trim(),
                      creator_name: P.name.trim(),
                      ig_handle: P.ig.trim(),
                      city: P.city.trim(),
                      mission_id: P.mission || null,
                      extra: x,
                      file: fi,
                    }
                  : {
                      kind: "post",
                      token: T.token(),
                      terms_version: D.terms.version,
                      body: P.body.trim(),
                      author_name: P.name.trim(),
                      ig_handle: P.ig.trim(),
                      image: fi,
                    },
              );
            })
            .then(function (r) {
              if (f && r.upload_url) return T.put(r.upload_url, f, bar);
            })
            .then(function () {
              try {
                localStorage.setItem(
                  WHO,
                  JSON.stringify({ name: P.name.trim(), ig: P.ig.trim(), city: P.city.trim() }),
                );
              } catch (e) {}
              P = null;
              window.dispatchEvent(new CustomEvent("vamp:feel", { detail: "good" }));
              T.done(
                "It's in. It goes up once somebody here has checked it" + (m ? ", usually within a day." : "."),
                m,
              );
            })
            .catch(function (e) {
              sending = false;
              back.disabled = false;
              prog.hidden = true;
              err.textContent = e.message;
              window.dispatchEvent(new CustomEvent("vamp:feel", { detail: "bad" }));
              T.again();
              ready();
            });
        });
        return null;
      },
    };
    function draw(d) {
      T.drop(); // the spam check belongs to the last step only
      var L = steps(),
        all = P.kind ? L.length : 5;
      P.at = Math.min(P.at, L.length - 1);
      body.textContent = "";
      body.className = "pw-b" + (d ? (d > 0 ? " fwd" : " bck") : "");
      void body.offsetWidth;
      back.textContent = P.at ? "‹ BACK" : "✕";
      back.setAttribute("aria-label", P.at ? "Back" : "Close");
      dots.textContent = "";
      for (var i = 0; i < all; i++) dots.appendChild(h("i", { class: i <= P.at ? "on" : "" }));
      next.hidden = false;
      err = h("p", { class: "err", role: "alert" });
      can = V[L[P.at]]();
      if (!can) next.hidden = true;
      body.appendChild(err);
      if (L[P.at] === "look") body.insertBefore(err, body.querySelector(".pw-go"));
      check();
      body.scrollTop = 0;
      var f = d && body.querySelector("textarea,.pw-big");
      if (f) f.focus({ preventScroll: true });
      else if (d) body.querySelector(".pw-k button,.pw-drop input,select,.btn") && back.focus({ preventScroll: true });
    }
    draw(0);
  }
  window.VAMPPOST = { open: open };
})();
