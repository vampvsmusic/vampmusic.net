(function () {
  "use strict";
  if (window.top !== window.self) {
    window.top.location = window.self.location;
    return;
  }
  var C = window.VAMPNET || {};
  var API = C.supabaseUrl + "/rest/v1/";
  var MEDIA = C.supabaseUrl + "/storage/v1/object/public/media/";
  var FN = C.supabaseUrl + "/functions/v1/";
  var $ = function (id) {
    return document.getElementById(id);
  };

  // ---------- tiny DOM helper: text is always set as text, never as HTML ----------
  function h(tag, attrs) {
    var el = document.createElement(tag),
      i,
      k;
    attrs = attrs || {};
    for (k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") el.textContent = attrs[k];
      else if (k === "on") {
        for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]);
      } else if (k === "class") el.className = attrs[k];
      else el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) {
      c.forEach(function (x) {
        add(el, x);
      });
      return;
    }
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function check(p) {
    return p && p.verified
      ? h(
          "span",
          { class: "vbadge", title: "Verified on VAMP" },
          ariaHide("✓"),
          h("span", { class: "sr", text: " (verified)" }),
        )
      : null;
  }
  function badge(p) {
    return window.VAMPS && p ? [check(p), VAMPS.mark(p)] : check(p);
  }
  function ariaHide(t) {
    return h("span", { "aria-hidden": "true", text: t });
  }
  function lk(x) {
    return location.pathname + location.search + "#" + x;
  } // full in-page link
  function handle(s) {
    return (s || "").replace(/^@+/, "").replace(/[^A-Za-z0-9._]/g, "");
  }
  function igUrl(s) {
    s = handle(s);
    return s ? "https://instagram.com/" + encodeURIComponent(s) : null;
  }
  function media(p) {
    return p ? (/^(https?:\/\/|\/)/.test(p) ? p : MEDIA + p.split("/").map(encodeURIComponent).join("/")) : null;
  }
  function fmtDate(d) {
    return new Date(d).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }
  function fmtDay(d) {
    return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }
  function money(c) {
    return "$" + Math.round((c || 0) / 100).toLocaleString();
  }
  // Very small markdown: paragraphs, line breaks and **bold**. Text stays text.
  function md(src) {
    var box = h("div", { class: "md" });
    String(src || "")
      .split(/\n{2,}/)
      .forEach(function (para) {
        var p = h("p");
        para.split("\n").forEach(function (line, i) {
          if (i) p.appendChild(h("br"));
          line.split(/(\*\*[^*]+\*\*)/).forEach(function (bit) {
            if (/^\*\*[^*]+\*\*$/.test(bit)) p.appendChild(h("b", { text: bit.slice(2, -2) }));
            else if (bit) p.appendChild(document.createTextNode(bit));
          });
        });
        box.appendChild(p);
      });
    return box;
  }

  // ---------- data ----------
  var D = {
    folders: [],
    profiles: [],
    missions: [],
    uploads: [],
    posts: [],
    news: [],
    terms: null,
    types: [],
    loaded: false,
    error: null,
  };
  var COLS = {
    folders: "id,slug,name,section,sort_order",
    profiles: "id,role,display_name,ig_handle,city,bio,avatar_path,featured,sort_order,verified",
    missions:
      "id,slug,title,kind,prize_text,payout_cents,opens_at,closes_at,winner_announced_at,beat_path,beat_preview_path,sponsor_profile_id,rules_md",
    uploads:
      "id,type_slug,title,creator_name,ig_handle,city,profile_id,mission_id,extra,file_path,preview_path,mime,size_bytes,duration_seconds,created_at",
    posts: "id,body,image_path,author_name,ig_handle,profile_id,created_at",
    announcements: "id,folder_slug,title,body_md,pinned,published_at",
    terms_versions: "version,body_md,is_current",
    upload_types: "slug,label,accepted_mime,max_mb,fields,sort_order",
    quests: "slug,role,title,how,metric,goal,reward,reward_kind,reward_live,sort_order",
  };
  function soft(p, old) {
    return p.catch(function () {
      return old;
    });
  } // one slow table shouldn't take the whole site down: keep what we had
  function get(table, query) {
    var stop = window.AbortController ? new AbortController() : null,
      tm = setTimeout(function () {
        if (stop) stop.abort();
      }, 15000);
    return fetch(API + table + "?select=" + COLS[table] + (query ? "&" + query : ""), {
      headers: { apikey: C.publishableKey, Accept: "application/json" },
      signal: stop ? stop.signal : undefined,
    }).then(function (r) {
      clearTimeout(tm);
      if (!r.ok) throw new Error(table + " " + r.status);
      return r.json();
    });
  }
  function profiles() {
    // the ✓ column is newer than the first database version: load without it if it's missing
    var q = "order=featured.desc,sort_order,display_name";
    return get("profiles", q).catch(function (e) {
      if (!/ 400$/.test(e.message) || !/,verified$/.test(COLS.profiles)) throw e;
      COLS.profiles = COLS.profiles.replace(/,verified$/, "");
      return get("profiles", q);
    });
  }
  var noQuests = false;
  function quests() {
    if (noQuests) return Promise.resolve(null);
    return get("quests", "enabled=eq.true&order=sort_order").catch(function () {
      noQuests = true;
      return null;
    });
  }
  function load() {
    return Promise.all([
      get("folders", "order=sort_order"),
      profiles(),
      get("missions", "order=closes_at.desc"),
      soft(get("uploads", "order=created_at.desc&limit=500"), D.uploads),
      soft(get("posts", "order=created_at.desc&limit=200"), D.posts),
      soft(get("announcements", "order=pinned.desc,published_at.desc&limit=100"), D.news),
      soft(get("terms_versions", "is_current=eq.true&limit=1"), D.terms ? [D.terms] : []),
      soft(get("upload_types", "order=sort_order"), D.types),
      quests(),
    ])
      .then(function (r) {
        D.folders = r[0];
        D.profiles = r[1];
        D.missions = r[2];
        D.uploads = r[3];
        D.posts = r[4];
        D.news = r[5];
        D.terms = r[6][0] || null;
        D.types = r[7];
        D.quests = r[8] && r[8].length ? r[8] : VAMPQ.DEFAULTS;
        D.loaded = true;
        D.error = null;
        var sig = JSON.stringify(r),
          changed = sig !== D.sig;
        D.sig = sig;
        return changed;
      })
      .catch(function (e) {
        D.error = e;
        return !D.loaded;
      });
  }

  function missionState(m, now) {
    now = now || Date.now();
    var o = Date.parse(m.opens_at),
      c = Date.parse(m.closes_at);
    return now < o ? "soon" : now < c ? "open" : "closed";
  }
  function profileById(id) {
    return D.profiles.filter(function (p) {
      return p.id === id;
    })[0];
  }

  // ---------- sidebar ----------
  var MERGED = { quests: "missions", championships: "missions", "instructions-and-updates": "news" }; // old channels and where they live now
  function renderSide(route) {
    var side = $("side");
    side.textContent = "";
    var groups = {},
      open = D.missions.filter(function (m) {
        return missionState(m) === "open";
      });
    if (D.loaded)
      side.appendChild(
        h(
          "a",
          {
            class: "next",
            href: lk("championships"),
            "aria-current": route.folder === "missions" && route.raw !== "missions" ? "page" : null,
            on: { click: closeMenu },
          },
          h("b", { text: "CHAMPIONSHIPS" }),
          open.length ? h("span", { class: "live", text: "● live" }) : null,
          h("small", {
            text: open.length
              ? money(
                  open.reduce(function (n, m) {
                    return n + m.payout_cents;
                  }, 0),
                ) + " up for grabs"
              : "win cash",
          }),
        ),
      );
    if (D.loaded)
      side.appendChild(
        h(
          "a",
          {
            class: "next nx2",
            href: lk("missions"),
            "aria-current": route.folder === "missions" && route.raw === "missions" ? "page" : null,
            on: { click: closeMenu },
          },
          h("b", { text: "MISSIONS" }),
          h("i", { class: "dot", "data-n": "jobs", hidden: true }),
          h("small", { text: "get paid in gems" }),
        ),
      );
    if (D.loaded && window.VAMPS) add(side, VAMPS.side(route));
    D.folders.forEach(function (f) {
      if (!MERGED[f.slug] && f.slug !== "missions") (groups[f.section] = groups[f.section] || []).push(f);
    });
    Object.keys(groups).forEach(function (sec) {
      var shut = foldState()[sec] === 1,
        id = "fold-" + sec.replace(/\W+/g, "-");
      side.appendChild(
        h(
          "h2",
          null,
          h("button", {
            class: "fold",
            type: "button",
            "aria-expanded": shut ? "false" : "true",
            "aria-controls": id,
            on: {
              click: function () {
                var st = foldState(),
                  on = this.getAttribute("aria-expanded") === "true";
                this.setAttribute("aria-expanded", on ? "false" : "true");
                $(id).hidden = on;
                st[sec] = on ? 1 : 0;
                try {
                  localStorage.setItem("vamp-folds", JSON.stringify(st));
                } catch (e) {}
              },
            },
            text: sec,
          }),
        ),
      );
      var ul = h("ul", { id: id, hidden: shut });
      groups[sec].forEach(function (f) {
        var cur = route.folder === f.slug;
        ul.appendChild(
          h(
            "li",
            null,
            h(
              "a",
              { href: lk(f.slug), "aria-current": cur ? "page" : null, on: { click: closeMenu } },
              h("span", { class: "h", "aria-hidden": "true", text: "#" }),
              f.name,
            ),
          ),
        );
      });
      side.appendChild(ul);
    });
    side.appendChild(h("div", { class: "sp" }));
    if (window.VAMPCREW && VAMPCREW.panel) side.appendChild(VAMPCREW.panel());
    side.appendChild(
      h(
        "button",
        {
          class: "setb",
          type: "button",
          on: {
            click: function () {
              closeMenu();
              openSettings();
            },
          },
        },
        h("i", { "aria-hidden": "true" }),
        "settings",
      ),
    );
  }
  function foldState() {
    try {
      return JSON.parse(localStorage.getItem("vamp-folds") || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function seg(label, list, now, pick) {
    // a row of choices, one on at a time
    return h(
      "div",
      { class: "seg", role: "group", "aria-label": label },
      list.map(function (o) {
        return h("button", {
          type: "button",
          "aria-pressed": o[0] === now ? "true" : "false",
          on: {
            click: function () {
              pick(o[0]);
              this.parentNode.querySelectorAll("button").forEach(function (q) {
                q.setAttribute("aria-pressed", "false");
              });
              this.setAttribute("aria-pressed", "true");
            },
          },
          text: o[1],
        });
      }),
    );
  }
  function setRow(name, note, control) {
    return h("div", null, h("div", { class: "tx" }, h("b", { text: name }), h("small", { text: note })), control);
  }
  function tog(label, on, fn) {
    var b = h(
      "button",
      { class: "tog", type: "button", role: "switch", "aria-checked": on ? "true" : "false", "aria-label": label },
      h("i"),
      h("span", { text: on ? "on" : "off" }),
    );
    b.addEventListener("click", function () {
      on = !on;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.lastChild.textContent = on ? "on" : "off";
      fn(on);
    });
    return b;
  }
  function openSettings() {
    var K = window.VAMPCREW,
      O = window.VAMPORB;
    shell("settings", [
      h(
        "div",
        { class: "set" },
        window.VAMPS && VAMPS.on && VAMPS.S.me
          ? setRow(
              "Taking work",
              "Puts a tag next to your name so people can find you for features, hooks, mixing, whatever you do.",
              tog("Taking work", VAMPS.work(), function (v) {
                VAMPS.work(v);
              }),
            )
          : null,
        window.VAMPS && VAMPS.on && VAMPS.S.me
          ? setRow(
              "Your page",
              "Your name, your city, what you do, and how you look.",
              h("a", { class: "btn ghost", href: lk("me"), on: { click: closeDlg }, text: "OPEN IT" }),
            )
          : null,
        setRow(
          "Mode",
          "Auto follows the shift: light by day with HALO, vamp by night with VAMPY.",
          seg(
            "Mode",
            [
              ["light", "light"],
              ["vamp", "vamp"],
              ["auto", "auto"],
            ],
            VAMPT.mode(),
            function (m) {
              VAMPT.mode(m);
            },
          ),
        ),
        K
          ? setRow(
              "Staff",
              "Chill means fewer visits and no conversations. Off means nobody.",
              seg(
                "The crew",
                [
                  ["on", "on"],
                  ["chill", "chill"],
                  ["off", "off"],
                ],
                K.mode(),
                function (m) {
                  K.mode(m);
                },
              ),
            )
          : null,
        O
          ? setRow(
              O.name,
              "The planet in the corner. Tap it to let it out, tap again to put it back.",
              seg(
                O.name,
                [
                  ["on", "on"],
                  ["off", "off"],
                ],
                O.on() ? "on" : "off",
                function (m) {
                  O.on(m === "on");
                },
              ),
            )
          : null,
        window.VAMPSKY
          ? setRow(
              "Shooting stars",
              "Catch one and there's something in it. Turn them off and the day's prize waits in the shop.",
              tog("Shooting stars", VAMPSKY.on(), function (v) {
                VAMPSKY.on(v);
              }),
            )
          : null,
        setRow(
          "Colors",
          "Pick a set or make your own.",
          h("button", {
            class: "btn ghost",
            type: "button",
            on: {
              click: function () {
                closeDlg();
                showPal(true);
              },
            },
            text: "OPEN COLORS",
          }),
        ),
        window.VAMPY
          ? setRow(
              "Tour",
              "About a minute, and you get to vote in it.",
              h("button", {
                class: "btn ghost",
                type: "button",
                on: {
                  click: function () {
                    closeDlg();
                    var b = document.querySelector(".vampy");
                    if (b) b.click();
                  },
                },
                text: "START TOUR",
              }),
            )
          : null,
      ),
    ]);
  }
  function closeMenu() {
    if (!window.matchMedia("(max-width:48rem)").matches) return;
    $("side").classList.remove("open");
    $("menu").setAttribute("aria-expanded", "false");
  }

  // ---------- views ----------
  function setPath(parts) {
    var p = $("path");
    p.textContent = "";
    p.appendChild(h("b", { text: "vamp@network" }));
    p.appendChild(document.createTextNode(":~/vamp/" + parts.join("/") + " $ ls"));
  }
  function title(text, lead) {
    return [h("h1", { text: text }), lead ? h("p", { class: "lead", text: lead }) : null];
  }

  function viewAnnouncements(slug, label) {
    var items = D.news.filter(function (n) {
      return (MERGED[n.folder_slug] || n.folder_slug) === slug;
    });
    var leads = { news: "Put your songs up, vote on the good parts, and win cash. Free to join." };
    var hero =
      slug === "news" && window.VAMPY
        ? h(
            "header",
            { class: "front" },
            window.VAMPBAN ? VAMPBAN.make(true) : null,
            h(
              "div",
              { class: "front-r" },
              h(
                "button",
                {
                  class: "front-p",
                  type: "button",
                  "aria-label": "Play the VAMP MUSIC intro",
                  on: {
                    click: function () {
                      VAMPY.sting();
                    },
                  },
                },
                h("img", { src: "art/mark.png?v=20261237", alt: "", width: 136, height: 136 }),
                h("i", { class: "shine", "aria-hidden": "true" }),
                h("i", { class: "glint", "aria-hidden": "true" }),
              ),
              h("div", null, h("b", { class: "h-w", text: "VAMP MUSIC" }), h("p", { text: leads.news })),
            ),
          )
        : null;
    return [
      hero,
      title(label, hero ? null : leads[slug]),
      items.length
        ? items.map(function (n) {
            return h(
              "article",
              { class: "card" },
              h("h2", { class: "sr", text: n.title }),
              h(
                "h3",
                { "aria-hidden": "true" },
                n.title,
                n.pinned ? h("span", { class: "pin", text: "pinned" }) : null,
                n.folder_slug === "instructions-and-updates" ? h("span", { class: "pin", text: "how-to" }) : null,
              ),
              h("div", { class: "by", text: fmtDay(n.published_at) }),
              md(n.body_md),
            );
          })
        : h("p", { class: "empty", text: "Nothing posted here yet." }),
    ];
  }

  // ---------- feed: picture-first cards, tabs, list or grid ----------
  var feedTab = "all",
    feedGrid = false;
  function hue(str) {
    var x = 0;
    for (var i = 0; i < str.length; i++) x = (x * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(x);
  }
  function songMeta(u) {
    return [
      u.type_slug === "beat" ? "BEAT" : "SONG",
      u.extra && u.extra.bpm ? u.extra.bpm + " BPM" : null,
      u.extra && u.extra.key ? u.extra.key : null,
      u.extra && u.extra.genre ? u.extra.genre : null,
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function cover(u, wave) {
    // generated cover art for a song or beat, in VAMP colours
    var n = hue(u.id + u.title),
      ang = n % 360,
      tones = [
        "var(--vamp)",
        "var(--light)",
        "color-mix(in srgb,var(--vamp) 60%,var(--light))",
        "color-mix(in srgb,var(--vamp) 55%,#000)",
      ];
    var c1 = tones[n % 4],
      c2 = tones[(n >> 3) % 4];
    if (wave)
      return h(
        "div",
        {
          class: "sv",
          style:
            "background:radial-gradient(90% 120% at " +
            (n % 100) +
            "% 0%,color-mix(in srgb," +
            c1 +
            " 42%,transparent) 0%,transparent 65%)",
        },
        h(
          "div",
          { class: "sv-t" },
          h(
            "div",
            null,
            h("span", { class: "cv-type", text: songMeta(u) }),
            h("span", { class: "cv-title", text: u.title }),
          ),
          playButton(u, "fp"),
        ),
        waveFor(u),
      );
    var bars = h("div", { class: "cv-bars", "aria-hidden": "true" });
    for (var i = 0; i < 28; i++)
      bars.appendChild(h("i", { style: "height:" + (18 + (((n >> (i % 16)) * (i + 7)) % 80)) + "%" }));
    var meta = songMeta(u);
    return h(
      "div",
      {
        class: "cv",
        style:
          "background:radial-gradient(120% 90% at " +
          (n % 100) +
          "% 0%," +
          c1 +
          " 0%,transparent 60%),linear-gradient(" +
          ang +
          "deg,color-mix(in srgb," +
          c2 +
          " 20%,transparent),var(--bg) 70%)",
      },
      h("span", { class: "cv-type", text: meta }),
      bars,
      h("span", { class: "cv-title", text: u.title }),
    );
  }
  function avatarFor(name, profile) {
    var src = profile && profile.avatar_path ? media(profile.avatar_path) : null;
    return h(
      "span",
      { class: "fa", "aria-hidden": "true" },
      src ? h("img", { src: src, alt: "" }) : (name || "?").charAt(0).toUpperCase(),
    );
  }
  function picOf(x) {
    return x.image_url || (x.image_path ? FN + "file?t=p&id=" + encodeURIComponent(x.id) : null);
  }
  function feedItems(any) {
    var items = D.posts
      .map(function (p) {
        return { k: "post", t: p.created_at, p: p };
      })
      .concat(
        D.uploads.map(function (u) {
          return { k: u.type_slug === "beat" ? "beat" : "song", t: u.created_at, u: u };
        }),
      );
    items.sort(function (a, b) {
      return Date.parse(b.t) - Date.parse(a.t);
    });
    return items.filter(function (it) {
      if (any || feedTab === "all") return true;
      if (feedTab === "pictures") return it.k === "post" && (it.p.image_path || it.p.image_url);
      if (feedTab === "posts") return it.k === "post";
      return it.k === feedTab.replace(/s$/, "");
    });
  }
  function share(o) {
    VAMPSHARE.open({ head: o.head, title: o.title, text: o.text, url: VAMPSHARE.link(o.hash) });
  }
  function shareBtn(o, cls) {
    return h("button", {
      class: cls || "btn ghost",
      type: "button",
      "aria-label": "Share " + o.title,
      text: cls ? "share" : "SHARE",
      on: {
        click: function () {
          share(o);
        },
      },
    });
  }
  function feedCard(it) {
    var x = it.p || it.u,
      name = it.p ? x.author_name : x.creator_name,
      prof = profileById(x.profile_id);
    var ig = igUrl(x.ig_handle),
      who = prof ? h("a", { href: lk("p-" + prof.id), text: name }) : h("span", { text: name });
    var head = h(
      "header",
      { class: "fh" },
      avatarFor(name, prof),
      h(
        "div",
        { class: "fw" },
        h("b", null, who, badge(prof)),
        h("span", { text: [x.ig_handle ? "@" + handle(x.ig_handle) : null, x.city].filter(Boolean).join(" · ") }),
      ),
      h("time", { datetime: it.t, text: fmtDay(it.t) }),
    );
    var body,
      actions = h("div", { class: "fx" });
    if (it.p) {
      var img = x.image_url || (x.image_path ? FN + "file?t=p&id=" + encodeURIComponent(x.id) : null);
      body = img
        ? h("div", { class: "fm" }, h("img", { src: img, alt: "Picture posted by " + name, loading: "lazy" }))
        : h("div", { class: "fm txt" }, h("p", { text: x.body }));
    } else {
      body = h("div", { class: "fm song" }, cover(x, true));
      add(
        actions,
        h(
          "a",
          { class: "fb", href: dlSrc(x), download: "", "aria-label": "Download " + x.title },
          "download ",
          ariaHide("↓"),
        ),
      );
      add(
        actions,
        storyButton(
          {
            kicker: (x.type_slug === "beat" ? "NEW BEAT" : "NEW SONG") + " ON VAMP",
            title: x.title,
            sub: x.creator_name + (x.ig_handle ? " · @" + handle(x.ig_handle) : ""),
            seed: x.id + x.title,
          },
          "fb",
        ),
      );
      var ms =
        x.mission_id &&
        D.missions.filter(function (m) {
          return m.id === x.mission_id;
        })[0];
      if (ms) add(actions, h("a", { class: "fb", href: lk("m-" + ms.slug), text: "entry · " + ms.title }));
    }
    if (ig)
      add(
        actions,
        h(
          "a",
          { class: "fb", href: ig, target: "_blank", rel: "noopener" },
          "instagram ",
          ariaHide("↗"),
          h("span", { class: "sr", text: "(opens in a new tab)" }),
        ),
      );
    var sb = shareBtn(
      {
        title: it.p ? name + " on VAMP" : x.title + " by " + name,
        text: it.p ? name + " on VAMP:" : 'Vote on "' + x.title + '" by ' + name + ":",
        hash: window.VAMPS ? "explore-" + (it.p ? "p-" : "u-") + x.id : prof ? "p-" + prof.id : "feed",
      },
      "fb",
    );
    add(actions, sb);
    var cap = it.p
      ? x.image_url || x.image_path
        ? h("p", { class: "fc" }, h("b", { text: name }), " ", x.body)
        : null
      : h("p", { class: "fc" }, h("b", { text: name }), " ", x.title);
    return h("article", { class: "fcard" }, head, body, window.VAMPS ? VAMPS.under(it) : null, cap, actions);
  }
  function gridTile(it) {
    var x = it.p || it.u,
      img = it.p && (x.image_url || (x.image_path ? FN + "file?t=p&id=" + encodeURIComponent(x.id) : null));
    var inner = it.u
      ? cover(x)
      : img
        ? h("img", { src: img, alt: "Picture posted by " + x.author_name, loading: "lazy" })
        : h("p", { text: x.body });
    var t = h(
      "button",
      {
        class: "gt" + (it.p && !img ? " txt" : ""),
        type: "button",
        "aria-label": (it.u ? x.title + " by " + x.creator_name : "Post by " + x.author_name) + ". Open in list view",
      },
      inner,
    );
    t.addEventListener("click", function () {
      feedGrid = false;
      render(true);
    });
    return t;
  }
  function viewFeed() {
    var tabs = [
      ["all", "all"],
      ["pictures", "pictures"],
      ["songs", "songs"],
      ["beats", "beats"],
      ["posts", "posts"],
    ];
    var bar = h(
      "div",
      { class: "ftabs", role: "group", "aria-label": "Feed sections" },
      tabs.map(function (t) {
        var b = h("button", { type: "button", "aria-pressed": feedTab === t[0] ? "true" : "false", text: t[1] });
        b.addEventListener("click", function () {
          feedTab = t[0];
          render(true);
        });
        return b;
      }),
      h("span", { class: "sp" }),
      ["list", "grid"].map(function (m) {
        var b = h("button", {
          type: "button",
          class: "vm",
          "aria-pressed": (m === "grid") === feedGrid ? "true" : "false",
          "aria-label": m + " view",
          text: m === "grid" ? "▦" : "☰",
        });
        b.addEventListener("click", function () {
          feedGrid = m === "grid";
          render(true);
        });
        return b;
      }),
    );
    var feat = D.profiles.filter(function (p) {
      return p.featured;
    });
    var ring = feat.length
      ? h(
          "ul",
          { class: "ring", "aria-label": "Featured on the network" },
          feat.map(function (p) {
            return h(
              "li",
              null,
              h("a", { href: lk("p-" + p.id) }, avatarFor(p.display_name, p), h("span", { text: p.display_name })),
            );
          }),
        )
      : null;
    var items = feedItems();
    return [
      h("h1", { class: "sr", text: "feed" }),
      ring,
      h(
        "div",
        { class: "fpost" },
        h("span", { class: "dim", "aria-hidden": "true", text: "> " }),
        h("button", {
          class: "fake-in",
          type: "button",
          on: {
            click: function () {
              openPost();
            },
          },
          text: "what's good? post to the network…",
        }),
      ),
      bar,
      items.length
        ? feedGrid
          ? h("div", { class: "fgrid" }, items.map(gridTile))
          : h("div", { class: "flist" }, items.map(feedCard))
        : h("p", {
            class: "empty",
            text:
              feedTab === "all" ? "Nothing on the feed yet. Be the first to post." : "Nothing in " + feedTab + " yet.",
          }),
    ];
  }

  function viewDirectory(slug, label) {
    var role = (C.roleFolders || {})[slug];
    var people = D.profiles.filter(function (p) {
        return p.role === role;
      }),
      S = window.VAMPS && VAMPS.on ? VAMPS : null,
      only = S && S.onlyWork && /artist|producer/.test(role),
      some = people.filter(function (p) {
        return S && S.works(p);
      });
    if (only) people = some;
    var wb =
      S && /artist|producer/.test(role)
        ? h("button", {
            class: "btn" + (only ? "" : " ghost"),
            type: "button",
            "aria-pressed": only ? "true" : "false",
            on: {
              click: function () {
                S.onlyWork = !S.onlyWork;
                render(true);
              },
            },
            text: "LOOKING FOR WORK (" + some.length + ")",
          })
        : null;
    return [
      title(label, people.length + " in ~/vamp/" + slug),
      h(
        "div",
        { class: "rowbtns" },
        wb,
        h("button", {
          class: "btn ghost",
          type: "button",
          on: {
            click: function () {
              openClaim(null, role);
            },
          },
          text: "+ CLAIM YOUR PAGE",
        }),
      ),
      people.length
        ? h(
            "ul",
            { class: "ls" },
            people.map(function (p) {
              return h(
                "li",
                null,
                h(
                  "a",
                  { href: lk("p-" + p.id) },
                  h("span", { class: "perm", "aria-hidden": "true", text: "drwxr-x" }),
                  h(
                    "span",
                    { class: "nm" },
                    p.display_name,
                    badge(p),
                    p.city ? h("small", { text: p.city }) : null,
                    p.featured ? h("span", { class: "tagx feat", text: "featured" }) : null,
                  ),
                  h("span", { class: "meta", text: p.ig_handle ? "@" + handle(p.ig_handle) : "" }),
                ),
              );
            }),
          )
        : h("p", { class: "empty", text: "Nobody here yet." }),
    ];
  }

  function viewProfile(id) {
    var p = profileById(id);
    if (!p) return [title("not found"), h("p", { class: "empty", text: "That profile isn't on the network." })];
    var ig = igUrl(p.ig_handle);
    var mine = D.uploads.filter(function (u) {
      return (
        u.profile_id === p.id ||
        (p.ig_handle && handle(u.ig_handle).toLowerCase() === handle(p.ig_handle).toLowerCase())
      );
    });
    var sponsored = D.missions.filter(function (m) {
      return m.sponsor_profile_id === p.id;
    });
    var entered = D.missions.filter(function (m) {
      return mine.some(function (u) {
        return u.mission_id === m.id;
      });
    });
    var missions = sponsored.concat(
      entered.filter(function (m) {
        return sponsored.indexOf(m) < 0;
      }),
    );
    var avatar = h(
      "div",
      { class: "av", "aria-hidden": "true" },
      p.avatar_path ? h("img", { src: media(p.avatar_path), alt: "" }) : (p.display_name || "?").charAt(0),
    );
    return [
      window.VAMPBAN ? VAMPBAN.make() : null,
      h(
        "div",
        { class: "prof" },
        avatar,
        h(
          "div",
          { class: "info" },
          h("div", { class: "role", text: p.role.toUpperCase() + (p.city ? " · " + p.city : "") }),
          h("h1", null, p.display_name, badge(p)),
          p.bio ? h("p", { class: "lead", text: p.bio }) : null,
          p.role === "artist" || p.role === "producer"
            ? h(
                "div",
                { class: "plv" },
                window.VAMPS && VAMPS.on ? h("small", { class: "dim", text: "making music" }) : null,
                xpBar(VAMPQ.stats(p, D.uploads, D.posts)),
                h("a", {
                  href: lk("missions"),
                  on: {
                    click: function () {
                      setMe(p.id);
                    },
                  },
                  text: "see missions",
                }),
              )
            : null,
          window.VAMPS ? VAMPS.profile(p) : null,
          h(
            "div",
            { class: "rowbtns" },
            ig
              ? h(
                  "a",
                  {
                    class: "btn" + (window.VAMPS && VAMPS.on ? " ghost" : ""),
                    href: ig,
                    target: "_blank",
                    rel: "noopener",
                  },
                  "OPEN INSTAGRAM ",
                  ariaHide("↗"),
                  h("span", { class: "sr", text: "(opens in a new tab)" }),
                )
              : null,
            storyButton({
              kicker: p.role.toUpperCase() + (p.city ? " · " + p.city.toUpperCase() : ""),
              title: p.display_name,
              sub: p.ig_handle ? "@" + handle(p.ig_handle) : "on THE VAMP NETWORK",
              seed: p.id,
            }),
            shareBtn({ title: p.display_name + " on VAMP", text: p.display_name + " on VAMP:", hash: "p-" + p.id }),
            !p.verified
              ? h("button", {
                  class: "btn ghost",
                  type: "button",
                  on: {
                    click: function () {
                      openClaim(p);
                    },
                  },
                  text: "IS THIS YOU? CLAIM IT",
                })
              : null,
          ),
        ),
      ),
      h("h2", { class: "sec", text: "//01 uploads" }),
      tracks(mine, "No uploads yet."),
      missions.length ? [h("h2", { class: "sec", text: "//02 championships" }), missionList(missions)] : null,
    ];
  }

  function missionList(list) {
    return h(
      "ul",
      { class: "ls" },
      list.map(function (m) {
        var st = missionState(m);
        return h(
          "li",
          null,
          h(
            "a",
            { href: lk("m-" + m.slug) },
            h("span", { class: "perm", "aria-hidden": "true", text: m.kind === "beat_off" ? "beatoff" : "verse" }),
            h(
              "span",
              { class: "nm" },
              m.title,
              h("span", {
                class: "tagx" + (st === "open" ? " open" : ""),
                text: st === "open" ? "open" : st === "soon" ? "opens " + fmtDay(m.opens_at) : "closed",
              }),
            ),
            h("span", { class: "meta", text: money(m.payout_cents) }),
          ),
        );
      }),
    );
  }

  function viewMissions() {
    var open = D.missions.filter(function (m) {
      return missionState(m) !== "closed";
    });
    var past = D.missions.filter(function (m) {
      return missionState(m) === "closed";
    });
    return [
      title("championships", "Win cash in an Open Verse or Beat-Off. Free to enter."),
      h("h2", { class: "sec", text: "//01 win cash" }),
      open.length
        ? missionList(open)
        : h("p", { class: "empty", text: "No championship open right now. Next one drops soon, check #news." }),
      past.length ? [h("h2", { class: "sec", text: "//02 past championships" }), missionList(past)] : null,
      h("h2", { class: "ttl2", id: "missions-top", text: "missions" }),
      h("p", { class: "lead", text: "Things to do between championships. They pay gems and move you up." }),
      window.VAMPS ? VAMPS.quests() : null,
      viewQuests(),
    ];
  }

  var timers = [];
  function viewMission(slug) {
    var m = D.missions.filter(function (x) {
      return x.slug === slug;
    })[0];
    if (!m) return [title("not found"), h("p", { class: "empty", text: "That championship isn't on the network." })];
    var st = missionState(m),
      sponsor = profileById(m.sponsor_profile_id);
    var entries = D.uploads.filter(function (u) {
      return u.mission_id === m.id;
    });
    var cd = h("span", { class: "cdown" });
    function tick() {
      var now = Date.now(),
        target = st === "soon" ? Date.parse(m.opens_at) : Date.parse(m.closes_at),
        ms = target - now;
      if (st === "closed" || ms <= 0) {
        cd.textContent = st === "soon" ? "opening now" : "entries closed";
        return;
      }
      var t = Math.floor(ms / 1000);
      cd.textContent =
        (st === "soon" ? "opens in " : "closes in ") +
        Math.floor(t / 86400) +
        "d " +
        Math.floor((t % 86400) / 3600) +
        "h " +
        Math.floor((t % 3600) / 60) +
        "m";
    }
    tick();
    timers.push(setInterval(tick, 30000));
    var beat = m.beat_preview_path || m.beat_path;
    var submit =
      st === "open"
        ? h("button", {
            class: "btn",
            type: "button",
            on: {
              click: function () {
                openUpload(null, m);
              },
            },
            text: "> SUBMIT YOUR ENTRY",
          })
        : h("button", {
            class: "btn",
            type: "button",
            "aria-disabled": "true",
            text: st === "soon" ? "> ENTRIES NOT OPEN YET" : "> ENTRIES CLOSED",
          });
    return [
      h("div", { class: "role", text: (m.kind === "beat_off" ? "BEAT-OFF" : "OPEN VERSE") + " · " + st.toUpperCase() }),
      h("h1", { text: m.title }),
      window.VAMPS ? VAMPS.crowning(m, st) : null,
      h(
        "div",
        { class: "mbox" },
        h("div", { class: "amt" }, h("span", { text: "$" }), String(Math.round(m.payout_cents / 100))),
        h("div", { class: "dim", text: m.prize_text }),
        h(
          "dl",
          { class: "facts" },
          h("div", null, h("dt", { text: "opens" }), h("dd", { text: fmtDate(m.opens_at) })),
          h("div", null, h("dt", { text: "closes" }), h("dd", { text: fmtDate(m.closes_at) })),
          m.winner_announced_at
            ? h("div", null, h("dt", { text: "winner announced" }), h("dd", { text: fmtDay(m.winner_announced_at) }))
            : null,
          sponsor
            ? h(
                "div",
                null,
                h("dt", { text: "prize sponsor" }),
                h("dd", null, h("a", { href: lk("p-" + sponsor.id), text: sponsor.display_name })),
              )
            : null,
          h("div", null, h("dt", { text: "status" }), h("dd", null, cd)),
        ),
      ),
      h(
        "div",
        { class: "rowbtns" },
        submit,
        storyButton({
          kicker: (m.kind === "beat_off" ? "BEAT-OFF" : "OPEN VERSE") + " · " + money(m.payout_cents) + " PRIZE",
          title: m.title,
          sub:
            st === "open"
              ? "free to enter · closes " + fmtDay(m.closes_at)
              : st === "soon"
                ? "opens " + fmtDay(m.opens_at)
                : "entries closed",
          seed: m.id,
        }),
        shareBtn({ title: m.title, text: m.title + " on VAMP. Free to enter:", hash: "m-" + (m.slug || m.id) }),
        m.slug === "tournament-1"
          ? h("a", { class: "btn ghost", href: "/missions/tournament-1/", text: "> OPEN THE ORIGINAL PAGE" })
          : null,
      ),
      beat
        ? [
            h("h2", { class: "sec", text: "//01 the beat" }),
            tracks(
              [
                {
                  id: "beat-" + m.id,
                  title: "Official beat",
                  creator_name: m.title,
                  file_path: m.beat_path || beat,
                  preview_path: beat,
                  type_slug: "beat",
                  direct: true,
                },
              ],
              "",
            ),
          ]
        : null,
      h("h2", { class: "sec", text: "//02 entries" }),
      tracks(entries, st === "closed" ? "No approved entries posted here." : "No approved entries yet."),
      m.rules_md ? [h("h2", { class: "sec", text: "//03 rules" }), md(m.rules_md)] : null,
    ];
  }

  // ---------- audio: one shared player ----------
  var au = new Audio();
  au.preload = "none";
  au.setAttribute("playsinline", "");
  var curBtn = null,
    curId = null,
    curU = null,
    toldId = null;
  function moment(d) {
    window.dispatchEvent(new CustomEvent("vamp:moment", { detail: d }));
  } // the crew listens for these
  window.VAMPBEAT = function () {
    // where we are in the beat, only when the song's tempo is known
    var b = curU && curU.extra && Number(curU.extra.bpm);
    if (!b || au.paused) return null;
    return { phase: (au.currentTime * (b > 115 ? b / 2 : b)) / 60, on: true };
  };
  au.addEventListener("ended", function () {
    moment({ type: "end" });
  });
  au.addEventListener("pause", function () {
    if (!au.ended) moment({ type: "stop" });
  });
  function waveFor(u) {
    return VAMPW.make({
      id: u.id,
      title: u.title,
      extra: u.extra,
      len: u.duration_seconds,
      now: function () {
        var me = curId === u.id && !!au.src;
        return { on: me && !au.paused, t: me ? au.currentTime : 0, d: me && isFinite(au.duration) ? au.duration : 0 };
      },
      play: function (frac) {
        startAt(u, frac);
      },
    });
  }
  function startAt(u, frac) {
    var b = document.querySelector('[data-u="' + String(u.id).replace(/[^\w-]/g, "") + '"]');
    if (!b) return;
    var go = function () {
      au.currentTime = frac * au.duration;
    };
    if (curId === u.id && isFinite(au.duration) && au.duration) {
      go();
      if (au.paused) b.click();
      return;
    }
    au.addEventListener("loadedmetadata", go, { once: true });
    if (curId !== u.id || au.paused) b.click();
  }
  function setBtn(b, txt, label, busy) {
    if (!b) return;
    b.textContent = txt;
    b.setAttribute("aria-label", label);
    if (busy) b.setAttribute("aria-busy", "true");
    else b.removeAttribute("aria-busy");
  }
  au.addEventListener("playing", function () {
    if (curU && toldId !== curId) {
      toldId = curId;
      moment({
        type: "play",
        song: {
          genre: (curU.extra && curU.extra.genre) || "",
          title: curU.title,
          name: curU.creator_name,
          type: curU.type_slug === "beat" ? "beat" : "song",
          bpm: (curU.extra && Number(curU.extra.bpm)) || 0,
          key: (curU.extra && curU.extra.key) || "",
        },
      });
    }
    VAMPW.kick();
    if (curBtn && curBtn.dataset.src) VAMPW.learn(curId, curBtn.dataset.src);
    setBtn(curBtn, "❚❚ STOP", "Pause " + (curBtn && curBtn.dataset.t), false);
  });
  au.addEventListener("waiting", function () {
    if (!au.paused) setBtn(curBtn, "… LOADING", "Loading", true);
  });
  au.addEventListener("pause", function () {
    setBtn(curBtn, "▶ PLAY", "Play " + (curBtn && curBtn.dataset.t), false);
  });
  au.addEventListener("error", function () {
    setBtn(curBtn, "▶ RETRY", "Retry " + (curBtn && curBtn.dataset.t), false);
  });
  function audioSrc(u) {
    return u.direct ? media(u.preview_path || u.file_path) : FN + "file?t=u&id=" + encodeURIComponent(u.id);
  }
  function dlSrc(u) {
    return u.direct ? media(u.file_path) : audioSrc(u) + "&dl=1";
  }
  function playButton(u, cls) {
    var label = u.title + " by " + u.creator_name,
      src = audioSrc(u);
    var b = h("button", { class: cls || "pb", type: "button", "aria-label": "Play " + label, text: "▶ PLAY" });
    b.dataset.t = label;
    b.dataset.u = u.id;
    if (!/^beat-/.test(u.id)) b.dataset.src = src;
    if (curId === u.id && !au.paused) {
      curBtn = b;
      setBtn(b, "❚❚ STOP", "Pause " + label, false);
    } // keep playing through a refresh
    b.addEventListener("click", function () {
      if (curBtn === b && !au.paused) {
        au.pause();
        return;
      }
      if (curBtn && curBtn !== b) setBtn(curBtn, "▶ PLAY", "Play " + curBtn.dataset.t, false);
      if (curId !== u.id) {
        au.src = src;
      }
      curBtn = b;
      curId = u.id;
      curU = u;
      setBtn(b, "… LOADING", "Loading " + label, true);
      var p = au.play();
      if (p && p.catch)
        p.catch(function (e) {
          if (e && e.name !== "AbortError") setBtn(b, "▶ RETRY", "Retry " + label, false);
        });
    });
    return b;
  }
  function tracks(list, emptyText) {
    if (!list.length) return emptyText ? h("p", { class: "empty", text: emptyText }) : null;
    return h(
      "div",
      null,
      list.map(function (u) {
        var dl = dlSrc(u),
          label = u.title + " by " + u.creator_name;
        var b = !u.mime || /^audio\//.test(u.mime) ? playButton(u) : null;
        var bits = [
          u.type_slug ? u.type_slug.toUpperCase() : null,
          u.extra && u.extra.bpm ? u.extra.bpm + " BPM" : null,
          u.extra && u.extra.key ? u.extra.key : null,
          u.created_at ? fmtDay(u.created_at) : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return h(
          "div",
          { class: "trk" },
          b,
          h(
            "div",
            { class: "t" },
            h("b", { text: u.title }),
            h("span", { text: u.creator_name + (bits ? " · " + bits : "") }),
          ),
          b && !/^beat-/.test(u.id) ? waveFor(u) : null,
          dl
            ? h(
                "a",
                { class: "dl", href: dl, download: "", "aria-label": "Download " + label },
                "download ",
                ariaHide("↓"),
              )
            : null,
        );
      }),
    );
  }

  function viewSearch(q) {
    var s = q.toLowerCase();
    var hit = function (x) {
      return x && String(x).toLowerCase().indexOf(s) > -1;
    };
    var people = D.profiles.filter(function (p) {
      return hit(p.display_name) || hit(p.ig_handle) || hit(p.city);
    });
    var ups = D.uploads.filter(function (u) {
      return hit(u.title) || hit(u.creator_name) || hit(u.ig_handle);
    });
    var ms = D.missions.filter(function (m) {
      return hit(m.title);
    });
    return [
      title("search: " + q, people.length + ups.length + ms.length + " results"),
      people.length
        ? [
            h("h2", { class: "sec", text: "//people" }),
            h(
              "ul",
              { class: "ls" },
              people.map(function (p) {
                return h(
                  "li",
                  null,
                  h(
                    "a",
                    { href: lk("p-" + p.id) },
                    h("span", { class: "perm", "aria-hidden": "true", text: p.role }),
                    h("span", { class: "nm", text: p.display_name }),
                    h("span", { class: "meta", text: p.city || "" }),
                  ),
                );
              }),
            ),
          ]
        : null,
      ms.length ? [h("h2", { class: "sec", text: "//missions" }), missionList(ms)] : null,
      ups.length ? [h("h2", { class: "sec", text: "//uploads" }), tracks(ups, "")] : null,
      !(people.length + ups.length + ms.length)
        ? h("p", { class: "empty", text: "Nothing matches. Try an artist name, a city or a song." })
        : null,
    ];
  }

  // ---------- quests: making music as a game ----------
  var questRole = "artist",
    me = null;
  try {
    me = localStorage.getItem("vamp-me");
  } catch (e) {}
  function setMe(id) {
    me = id || null;
    try {
      if (me) localStorage.setItem("vamp-me", me);
      else localStorage.removeItem("vamp-me");
    } catch (e) {}
  }
  function xpBar(s) {
    var pct = s.next ? Math.round(((s.xp - s.from) / (s.next - s.from)) * 100) : 100;
    return h(
      "div",
      { class: "xp" },
      h(
        "div",
        { class: "xp-t" },
        h("b", { text: "LVL " + s.level + " " + s.levelName }),
        h("span", { text: s.next ? s.xp + " / " + s.next + " XP" : s.xp + " XP · max level" }),
      ),
      h(
        "div",
        {
          class: "xp-b",
          role: "progressbar",
          "aria-label": "XP to next level",
          "aria-valuemin": "0",
          "aria-valuemax": "100",
          "aria-valuenow": String(pct),
        },
        h("i", { style: "width:" + pct + "%" }),
      ),
    );
  }
  function questCard(q, s, p, n) {
    var have = s ? Math.min(s[q.metric] || 0, q.goal) : 0,
      ok = !!s && VAMPQ.done(q, s);
    var pips = h("span", { class: "pips", "aria-hidden": "true" });
    for (var i = 0; i < q.goal; i++) pips.appendChild(h("i", { class: i < have ? "on" : "" }));
    var studio = q.reward_kind === "studio",
      act = null;
    if (ok && studio && q.reward_live)
      act = h("button", {
        class: "btn",
        type: "button",
        on: {
          click: function () {
            openReward(q, p);
          },
        },
        text: "> GET MY REWARD",
      });
    return h(
      "li",
      { class: "q" + (ok ? " ok" : "") },
      h("div", { class: "q-n", "aria-hidden": "true", text: ok ? "✓" : String(n) }),
      h(
        "div",
        { class: "q-m" },
        h("h3", null, q.title, ok ? h("span", { class: "sr", text: " (complete)" }) : null),
        h("p", { text: q.how }),
        h("div", { class: "q-p" }, pips, h("span", { text: have + " of " + q.goal })),
      ),
      h(
        "div",
        { class: "q-r" + (studio ? " studio" : "") },
        h("span", { text: studio ? (q.reward_live ? "studio reward" : "studio reward · coming soon") : "reward" }),
        h("b", { text: q.reward }),
        act,
      ),
    );
  }
  function openReward(q, p) {
    if (!p.verified) {
      openClaim(p);
      return;
    }
    var acct = C.igAccount || "vampmusicnetwork",
      word = "REWARD " + q.slug.toUpperCase();
    shell("mission complete", [
      h("p", { text: q.title + ": " + q.reward + "." }),
      h("p", { text: "DM this to @" + acct + " from @" + handle(p.ig_handle) + ":" }),
      h("p", { class: "code", text: word }),
      h("p", {
        class: "dim",
        text: "Say which studio you want. We check your mission and send back your reward card with a one-time code. Screenshot it and send it to the studio when you book.",
      }),
      cardSample(q, p),
      h(
        "a",
        { class: "btn", href: "https://ig.me/m/" + encodeURIComponent(acct), target: "_blank", rel: "noopener" },
        "OPEN INSTAGRAM DMs ",
        ariaHide("↗"),
        h("span", { class: "sr", text: "(opens in a new tab)" }),
      ),
    ]);
  }
  // preview only: shows what the card looks like. Real cards are made in /admin > rewards.
  function cardSample(q, p) {
    if (!C.previewCards) return null;
    var st = (C.rewardStudios || [])[0] || {},
      img = h("img", { class: "storyimg", alt: "Sample reward card" });
    VAMPCARD.draw({
      artist: p.display_name.replace(" (sample)", ""),
      ig: handle(p.ig_handle),
      reward: q.reward.replace(" (sample)", ""),
      studio: st.name,
      city: st.city,
      code: "VAMP-SAMPLE",
      expires: Date.now() + 60 * 86400000,
      sample: true,
    }).then(function (c) {
      img.src = c.toDataURL("image/png");
    });
    return img;
  }
  function useIt() {
    var list = (C.rewardStudios || []).filter(function (s) {
      return s.agreed || C.previewCards;
    });
    return [
      h("h2", { class: "sec", text: "//04 where to use it" }),
      h(
        "ol",
        { class: "steps" },
        [
          ["Finish the mission", "Get your reward card with a one-time code."],
          ["Screenshot the card", "Your name, the deal and the date it runs out are on it."],
          ["Send it to the studio", "Send the screenshot when you book, and they knock the price down."],
        ].map(function (x) {
          return h("li", null, h("b", { text: x[0] }), h("span", { text: x[1] }));
        }),
      ),
      list.length
        ? h(
            "ul",
            { class: "studios" },
            list.map(function (s) {
              return h(
                "li",
                null,
                h("b", { text: s.name }),
                h("span", { text: s.city }),
                h("small", { text: s.agreed ? "taking VAMP cards" : "preview only · hidden until they agree" }),
              );
            }),
          )
        : h("p", { class: "empty", text: "Studio discounts are coming soon." }),
      h(
        "p",
        { class: "win" },
        h("b", { text: "Win a championship, get more." }),
        " Missions get you a discount. Championship winners get free studio time on top of the cash. ",
        h("span", { class: "dim", text: "Coming soon." }),
      ),
    ];
  }
  function viewQuests() {
    var players = D.profiles.filter(function (p) {
      return p.role === "artist" || p.role === "producer";
    });
    var p =
      players.filter(function (x) {
        return x.id === me;
      })[0] || null;
    var role = p ? p.role : questRole,
      s = p ? VAMPQ.stats(p, D.uploads, D.posts) : null,
      prod = role === "producer";
    var pick = h(
      "select",
      { id: "q-me" },
      h("option", { value: "", text: "pick your page" }),
      players.map(function (x) {
        return h("option", { value: x.id, selected: !!p && x.id === p.id, text: x.display_name + " · " + x.role });
      }),
    );
    pick.addEventListener("change", function () {
      setMe(pick.value);
      render(true);
      var n = $("q-me");
      if (n) n.focus();
    });
    var hud = h(
      "section",
      { class: "hud", "aria-label": "Your progress" },
      h(
        "div",
        { class: "hud-w" },
        h("div", { class: "fld" }, h("label", { for: "q-me", text: "PLAYING AS" }), pick),
        p
          ? null
          : h("button", {
              class: "btn ghost",
              type: "button",
              on: {
                click: function () {
                  openClaim(null, questRole);
                },
              },
              text: "+ NEW PLAYER",
            }),
      ),
      s
        ? xpBar(s)
        : h("p", {
            class: "dim",
            text: "No account needed. Claim your page, post your work, and it counts by itself once it's approved.",
          }),
    );
    var names = ["M", "T", "W", "T", "F", "S", "S"],
      full = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    var daily = h(
      "section",
      { class: "daily" + (s && s.doneToday ? " ok" : "") },
      h(
        "div",
        null,
        h("h2", { text: prod ? "Today: cook one beat" : "Today: show your work" }),
        h("p", {
          text:
            s && s.doneToday
              ? "Done for today. Go outside."
              : prod
                ? "One beat a day counts. Rough ones too. 5 days in a week clears Night Shift, so you get 2 days off."
                : "Post a song, a snippet or a studio pic. One a day counts.",
        }),
      ),
      s
        ? h(
            "ul",
            { class: "wk", "aria-label": "This week" },
            s.week.map(function (d, i) {
              return h(
                "li",
                { class: (d.on ? "on" : "") + (d.d === s.today ? " now" : "") },
                h("span", { "aria-hidden": "true", text: d.on ? "✓" : names[i] }),
                h("span", {
                  class: "sr",
                  text: full[i] + (d.on ? ": done" : d.future ? ": not yet" : ": nothing posted"),
                }),
              );
            }),
          )
        : null,
      h("button", {
        class: "btn" + (s && s.doneToday ? " ghost" : ""),
        type: "button",
        on: {
          click: function () {
            openUpload(null, null, prod ? "beat" : "song", p);
          },
        },
        text: prod ? "> UPLOAD A BEAT" : "> UPLOAD A SONG",
      }),
    );
    var tabs = p
      ? null
      : h(
          "div",
          { class: "ftabs", role: "group", "aria-label": "Mission line" },
          ["artist", "producer"].map(function (r) {
            return h("button", {
              type: "button",
              "aria-pressed": questRole === r ? "true" : "false",
              on: {
                click: function () {
                  questRole = r;
                  render(true);
                },
              },
              text: r + "s",
            });
          }),
        );
    var qs = D.quests.filter(function (q) {
      return q.role === role && q.metric !== "win";
    });
    var board = players
      .map(function (x) {
        return { p: x, s: VAMPQ.stats(x, D.uploads, D.posts) };
      })
      .filter(function (x) {
        return x.s.weekXp > 0;
      })
      .sort(function (a, b) {
        return b.s.weekXp - a.s.weekXp;
      })
      .slice(0, 10);
    return [
      h("h2", {
        class: "sec",
        id: "quests-start",
        text: "//03 level up · " + (prod ? "producer" : "artist") + " missions",
      }),
      h("p", { class: "lead", text: "Post music, clear missions, get studio time for less." }),
      window.VAMPY
        ? h(
            "div",
            { class: "rowbtns" },
            h("button", {
              class: "btn ghost",
              type: "button",
              on: {
                click: function () {
                  VAMPY.cutscene();
                },
              },
              text: "▶ HOW MISSIONS WORK",
            }),
          )
        : null,
      hud,
      daily,
      tabs,
      h(
        "ol",
        { class: "qs" },
        qs.map(function (q, i) {
          return questCard(q, s, p, i + 1);
        }),
      ),
      useIt(),
      h("h2", { class: "sec", text: "//05 this week's board" }),
      board.length
        ? h(
            "ol",
            { class: "ls board" },
            board.map(function (x, i) {
              return h(
                "li",
                null,
                h(
                  "a",
                  { href: lk("p-" + x.p.id) },
                  h("span", { class: "perm", text: "#" + (i + 1) }),
                  h("span", { class: "nm" }, x.p.display_name, badge(x.p), h("small", { text: "lvl " + x.s.level })),
                  h("span", { class: "meta", text: x.s.weekXp + " XP" }),
                ),
              );
            }),
          )
        : h("p", { class: "empty", text: "Nobody's on the board yet this week. First post takes it." }),
      h(
        "details",
        { class: "how" },
        h("summary", { text: "How it counts" }),
        h(
          "ul",
          null,
          [
            "Song " +
              VAMPQ.XP.song +
              " XP, collab +" +
              VAMPQ.XP.collab +
              ", beat " +
              VAMPQ.XP.beat +
              ", a post " +
              VAMPQ.XP.post +
              ". An artist using your beat: " +
              VAMPQ.XP.placed +
              ".",
            "One song and one beat count per day. Everything else still shows on your page.",
            "It has to be yours and it has to be approved. It counts for the day you sent it, not the day we got to it.",
            "Free to play. No random prizes: finish the mission and you earn what it says.",
            "Studio rewards need a verified page, work once, and depend on the studio's open hours.",
          ].map(function (t) {
            return h("li", { text: t });
          }),
        ),
      ),
    ];
  }

  // ---------- story share card: 1080x1920 picture artists post to their IG story ----------
  function storyButton(o, cls) {
    var b = h("button", { class: cls || "btn ghost", type: "button", text: cls ? "story card" : "SHARE TO STORY" });
    b.addEventListener("click", function () {
      makeStory(o).then(function (blob) {
        shareStory(blob, o);
      });
    });
    return b;
  }
  function makeStory(o) {
    var c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1920;
    var x = c.getContext("2d"),
      n = hue(o.seed || o.title),
      tones = ["#D4142A", "#FF3D8B", "#FF8A3D", "#7A0F1E"];
    return (
      document.fonts && document.fonts.load
        ? Promise.all([document.fonts.load('700 96px "JB"'), document.fonts.load('400 40px "JB"')]).catch(
            function () {},
          )
        : Promise.resolve()
    ).then(function () {
      x.fillStyle = "#0A0A0C";
      x.fillRect(0, 0, 1080, 1920);
      var g = x.createRadialGradient(200 + (n % 680), 380, 40, 540, 700, 1300);
      g.addColorStop(0, tones[n % 4]);
      g.addColorStop(0.45, tones[(n >> 3) % 4] + "88");
      g.addColorStop(1, "#0A0A0C00");
      x.fillStyle = g;
      x.fillRect(0, 0, 1080, 1920);
      x.fillStyle = "rgba(255,255,255,.04)";
      for (var y = 0; y < 1920; y += 6) x.fillRect(0, y, 1080, 2);
      x.fillStyle = "rgba(255,255,255,.85)";
      for (var i = 0; i < 40; i++) {
        var bh = 60 + (((n >> (i % 16)) * (i + 7)) % 300);
        x.fillRect(90 + i * 23, 1040 - bh / 2, 14, bh);
      }
      x.fillStyle = "#FF5468";
      x.font = '700 44px "JB", monospace';
      x.fillText("> VAMP_NETWORK", 90, 170);
      x.fillStyle = "#FFFFFF";
      x.font = '400 38px "JB", monospace';
      x.fillText(o.kicker || "", 90, 1330);
      x.font = '700 104px "JB", monospace';
      var words = String(o.title || "")
          .toUpperCase()
          .split(/\s+/),
        line = "",
        yy = 1460,
        lines = 0;
      words.forEach(function (w) {
        var t = line ? line + " " + w : w;
        if (x.measureText(t).width > 900 && line) {
          if (lines < 3) x.fillText(line, 90, yy);
          yy += 116;
          lines++;
          line = w;
        } else line = t;
      });
      if (lines < 3) x.fillText(line, 90, yy);
      x.fillStyle = "#A8999E";
      x.font = '400 40px "JB", monospace';
      x.fillText(o.sub || "", 90, 1780);
      x.fillStyle = "#FFFFFF";
      x.font = '700 40px "JB", monospace';
      x.fillText("vampmusic.net", 90, 1850);
      return new Promise(function (res) {
        c.toBlob(res, "image/png");
      });
    });
  }
  function shareStory(blob, o) {
    if (!blob) return;
    var file = new File(
      [blob],
      "vamp-" +
        String(o.title || "story")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .slice(0, 40) +
        ".png",
      { type: "image/png" },
    );
    var url = URL.createObjectURL(blob),
      send = { title: o.title, text: "vampmusic.net", files: [file] };
    function card() {
      shell("story card", [
        h("p", {
          class: "dim",
          text: "Press and hold the picture to save it, then post it to your story. Add a link sticker to vampmusic.net.",
        }),
        h("img", { class: "storyimg", src: url, alt: "Story card for " + o.title }),
        h(
          "div",
          { class: "rowbtns" },
          h("a", { class: "btn", href: url, download: file.name, text: "> SAVE PICTURE" }),
          h("a", {
            class: "btn ghost",
            href: "https://www.instagram.com/",
            target: "_blank",
            rel: "noopener",
            text: "OPEN INSTAGRAM",
          }),
        ),
      ]);
    }
    VAMPSHARE.open(send, null, card);
  }

  // ---------- claim your page: DM a code from your IG, Javi verifies ----------
  function openClaim(prof, role) {
    if (!D.loaded) return;
    var err = h("p", { class: "fld err", role: "alert" });
    var roleSel = h(
      "select",
      null,
      [
        ["artist", "Artist"],
        ["producer", "Producer"],
        ["studio", "Studio"],
        ["influencer", "Influencer"],
        ["member", "Member"],
      ].map(function (r) {
        return h("option", { value: r[0], selected: (prof ? prof.role : role) === r[0], text: r[1] });
      }),
    );
    var priv = h("input", { type: "checkbox", id: "c-priv" }),
      ts = h("div");
    var send = h("button", { class: "btn", type: "button", disabled: true, text: "> GET MY CODE" });
    function ready() {
      send.disabled = !(priv.checked && tsToken);
    }
    priv.addEventListener("change", ready);
    send.addEventListener("click", function () {
      err.textContent = "";
      var ig = handle($("c-ig").value),
        name = $("c-name").value.trim();
      if (!ig || !name) {
        err.textContent = "Add your Instagram handle and name.";
        return;
      }
      send.disabled = true;
      call({
        kind: "claim",
        token: tsToken,
        ig_handle: ig,
        display_name: name,
        role: roleSel.value,
        city: $("c-city").value.trim(),
        note: prof ? "claims profile " + prof.id : "",
      })
        .then(function (r) {
          var acct = C.igAccount || "vampmusicnetwork";
          shell("one more step", [
            h("p", { text: "DM this code to @" + acct + " on Instagram from @" + ig + ":" }),
            h("p", { class: "code", text: r.code }),
            h("p", {
              class: "dim",
              text: "That proves the account is yours. Once we see it, your page gets the ✓ and your uploads link to it. Usually within a day.",
            }),
            h(
              "a",
              { class: "btn", href: "https://ig.me/m/" + encodeURIComponent(acct), target: "_blank", rel: "noopener" },
              "OPEN INSTAGRAM DMs ",
              ariaHide("↗"),
              h("span", { class: "sr", text: "(opens in a new tab)" }),
            ),
            h("button", { class: "btn ghost", type: "button", on: { click: closeDlg }, text: "DONE" }),
          ]);
        })
        .catch(function (e) {
          err.textContent = e.message;
          if (tsWidget != null && window.turnstile) window.turnstile.reset(tsWidget);
          tsToken = "";
          ready();
        });
    });
    shell(prof ? "claim " + prof.display_name : "claim your page", [
      h("p", {
        class: "dim",
        text: "Get your own page on the network with a ✓. You'll DM us a code from your Instagram to prove it's you.",
      }),
      field(
        "c-ig",
        "Your Instagram handle",
        h("input", {
          type: "text",
          maxlength: "31",
          placeholder: "@yourhandle",
          autocapitalize: "off",
          spellcheck: "false",
          value: prof && prof.ig_handle ? "@" + handle(prof.ig_handle) : null,
        }),
      ),
      field(
        "c-name",
        "Name on your page",
        h("input", { type: "text", maxlength: "80", value: prof ? prof.display_name : null }),
      ),
      field("c-role", "You are a", roleSel),
      field(
        "c-city",
        "City",
        h("input", { type: "text", maxlength: "60", value: prof && prof.city ? prof.city : null }),
      ),
      h("label", { class: "chk", for: "c-priv" }, priv, "I agree to the Privacy Policy"),
      h("div", { class: "fld" }, h("span", { class: "hint", text: "SPAM CHECK" }), ts),
      err,
      send,
    ]);
    turnstileInto(ts, "claim", ready);
  }

  // ---------- router ----------
  function parse() {
    // plain hashes: #news, #p-<id>, #m-<slug>, #search-<q> (old #/x/y links still work)
    var raw = decodeURIComponent((location.hash || "#news").replace(/^#\/?/, ""));
    var old = raw.split("/");
    if (old.length > 1)
      raw =
        old[0] === "p"
          ? "p-" + old[1]
          : old[0] === "m"
            ? "m-" + old[1]
            : old[0] === "search"
              ? "search-" + old.slice(1).join("/")
              : old[0];
    if (/^p-/.test(raw)) {
      var id = raw.slice(2),
        pr = profileById(id);
      return {
        folder: pr
          ? Object.keys(C.roleFolders).filter(function (k) {
              return C.roleFolders[k] === pr.role;
            })[0]
          : "",
        view: "profile",
        id: id,
      };
    }
    if (/^m-/.test(raw)) return { folder: "missions", view: "mission", id: raw.slice(2) };
    if (/^search-/.test(raw)) return { folder: "", view: "search", id: raw.slice(7) };
    return { folder: MERGED[raw] || raw || "news", view: "folder", raw: raw === "quests" ? "missions" : raw };
  }
  var lastKey = "";
  function render(force) {
    var r = parse(),
      key = location.hash + "|" + ($("q").value || "");
    renderSide(r);
    if (!force && key === lastKey) return;
    var keepScroll = key === lastKey;
    lastKey = key;
    timers.forEach(clearInterval);
    timers = [];
    var v = $("view"),
      out,
      sv;
    if (D.error && !D.loaded)
      out = [
        title("offline"),
        h("p", { class: "empty", text: "Couldn't reach the network. Check your connection and reload." }),
      ];
    else if (!D.loaded) out = h("p", { class: "dim", text: "loading ~/vamp …" });
    else if (r.view === "profile") {
      out = viewProfile(r.id);
      setPath([r.folder || "people", (profileById(r.id) || {}).display_name || r.id]);
    } else if (r.view === "mission") {
      out = viewMission(r.id);
      setPath(["championships", r.id]);
    } else if (r.view === "search") {
      out = (window.VAMPS && VAMPS.search(r.id)) || viewSearch(r.id);
      setPath(["search"]);
    } else if (window.VAMPS && (sv = VAMPS.view(r.folder))) {
      out = sv.out;
      setPath(sv.path);
    } else {
      var f = D.folders.filter(function (x) {
        return x.slug === r.folder;
      })[0];
      setPath([r.raw === "championships" ? r.raw : r.folder]);
      if (!f)
        out = [title("not found"), emote("shock"), h("p", { class: "empty", text: "That channel doesn't exist." })];
      else if (r.folder === "missions") out = viewMissions();
      else if (r.folder === "feed") out = viewFeed();
      else if (C.roleFolders[r.folder]) out = viewDirectory(r.folder, f.name);
      else out = viewAnnouncements(r.folder, f.name);
    }
    v.textContent = "";
    add(v, out);
    var t = document.querySelector("main h1");
    document.title = (t ? t.textContent + " · " : "") + "THE VAMP NETWORK";
    if (!keepScroll && !force) {
      window.scrollTo(0, 0);
      // championships sit at the top of the page, missions start under them
      var ms = r.raw === "missions" && $("missions-top");
      if (ms)
        window.scrollTo(
          0,
          ms.getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().height - 20,
        );
    }
  }
  window.addEventListener("hashchange", function () {
    render(false);
    var m = $("main");
    if (m) m.focus({ preventScroll: true });
  });
  var qt;
  $("q").addEventListener("input", function () {
    clearTimeout(qt);
    if (window.VAMPS && VAMPS.on) return; // it has its own search panel
    var q = this.value.trim();
    qt = setTimeout(function () {
      location.hash = q ? "#search-" + encodeURIComponent(q) : "#news";
    }, 250);
  });
  // desktop sidebar: drag the edge to size it, drag it shut or tap the edge to tuck it away
  var root = document.documentElement,
    grip = $("grip"),
    wide = 240,
    folded = false,
    SK = "vamp-side";
  try {
    var sv = (localStorage.getItem(SK) || "").split(",");
    if (sv[0]) {
      wide = Math.max(170, Math.min(420, Number(sv[0]) || 240));
      folded = sv[1] === "1";
    }
  } catch (e) {}
  function setSide(save) {
    root.style.setProperty("--side", (folded ? 0 : wide) + "px");
    root.classList.toggle("folded", folded);
    grip.setAttribute("aria-valuenow", folded ? 0 : wide);
    grip.setAttribute("aria-valuetext", folded ? "hidden" : wide + " pixels");
    if (!small()) $("menu").setAttribute("aria-expanded", folded ? "false" : "true");
    if (save)
      try {
        localStorage.setItem(SK, wide + "," + (folded ? 1 : 0));
      } catch (e) {}
  }
  function small() {
    return window.matchMedia("(max-width:48rem)").matches;
  }
  setSide();
  grip.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    e.preventDefault();
    grip.focus({ preventScroll: true });
    var x0 = e.clientX,
      w0 = folded ? 0 : wide,
      moved = false;
    grip.setPointerCapture(e.pointerId);
    function mv(ev) {
      var w = w0 + ev.clientX - x0;
      if (Math.abs(ev.clientX - x0) > 4) moved = true;
      if (!moved) return;
      root.classList.add("sizing");
      folded = w < 110;
      wide = folded ? w0 || wide : Math.round(Math.max(170, Math.min(420, w)));
      setSide();
    }
    function up() {
      grip.removeEventListener("pointermove", mv);
      grip.removeEventListener("pointerup", up);
      grip.removeEventListener("pointercancel", up);
      root.classList.remove("sizing");
      if (!moved) folded = !folded;
      setSide(true);
    }
    grip.addEventListener("pointermove", mv);
    grip.addEventListener("pointerup", up);
    grip.addEventListener("pointercancel", up);
  });
  grip.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") folded = !folded;
    else if (e.key === "ArrowLeft") {
      if (wide <= 170) folded = true;
      else wide = Math.max(170, wide - 20);
    } else if (e.key === "ArrowRight") {
      if (folded) folded = false;
      else wide = Math.min(420, wide + 20);
    } else return;
    e.preventDefault();
    setSide(true);
  });
  window.addEventListener("resize", function () {
    if (small()) $("menu").setAttribute("aria-expanded", $("side").classList.contains("open") ? "true" : "false");
  });

  $("mode").addEventListener("click", function () {
    var m = VAMPT.isLight() ? "vamp" : "light";
    VAMPT.mode(m);
    moment({ type: "mode", mode: m });
  });
  // colourway picker
  var pal = $("colors"),
    palBtn = $("color");
  function swatch(t) {
    return h("i", {
      class: "sw",
      "aria-hidden": "true",
      style: "background:linear-gradient(180deg," + t.light + " 50%," + t.vamp + " 50%)",
    });
  }
  function drawPal() {
    var now = VAMPT.get();
    pal.textContent = "";
    var a = h("input", { type: "color", value: now.light, "aria-label": "Your LIGHT color" }),
      b = h("input", { type: "color", value: now.vamp, "aria-label": "Your VAMP color" });
    var own = function () {
      VAMPT.set({ id: "custom", name: "Yours", light: a.value, vamp: b.value });
      mark();
    };
    a.addEventListener("input", own);
    b.addEventListener("input", own);
    add(pal, [
      h("p", { text: "pick your colors" }),
      h(
        "div",
        { class: "sws" },
        VAMPT.LIST.map(function (t) {
          return h(
            "button",
            {
              type: "button",
              "data-t": t.id,
              on: {
                click: function () {
                  VAMPT.set(t);
                  moment({ type: "color", color: t.name });
                  a.value = t.light;
                  b.value = t.vamp;
                  mark();
                },
              },
            },
            swatch(t),
            h("span", { text: t.name }),
          );
        }),
      ),
      h("div", { class: "own" }, h("span", { text: "make your own" }), a, b),
    ]);
    mark();
  }
  function mark() {
    var id = VAMPT.get().id;
    pal.querySelectorAll("[data-t]").forEach(function (x) {
      x.setAttribute("aria-pressed", x.dataset.t === id ? "true" : "false");
    });
  }
  function showPal(on) {
    pal.hidden = !on;
    palBtn.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) {
      if (!small()) pal.style.top = document.querySelector(".top").getBoundingClientRect().bottom + 6 + "px";
      else pal.style.top = "";
      drawPal();
      var f = pal.querySelector('[aria-pressed="true"]') || pal.querySelector("button");
      f.focus({ preventScroll: true });
    }
  }
  palBtn.addEventListener("click", function () {
    showPal(pal.hidden);
  });
  document.addEventListener("pointerdown", function (e) {
    if (!pal.hidden && !pal.contains(e.target) && !palBtn.contains(e.target)) showPal(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !pal.hidden) {
      showPal(false);
      palBtn.focus();
    }
  });

  $("menu").addEventListener("click", function () {
    if (!small()) {
      folded = !folded;
      setSide(true);
      return;
    }
    var open = $("side").classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var a = $("side").querySelector("a");
      if (a) a.focus();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  // ---------- upload + post dialogs ----------
  var dlg = $("dlg");
  function closeDlg() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener("close", function () {
    if (tsWidget != null && window.turnstile) {
      try {
        window.turnstile.remove(tsWidget);
      } catch (e) {}
    }
    dlg.textContent = "";
    tsWidget = null;
    tsToken = "";
  });
  function shell(heading, body) {
    dlg.textContent = "";
    add(
      dlg,
      h(
        "div",
        { class: "in" },
        h("button", { class: "x-close", type: "button", "aria-label": "Close", on: { click: closeDlg }, text: "✕" }),
        h("h2", { id: "dlgT", text: heading }),
        body,
      ),
    );
    if (!dlg.open) dlg.showModal();
  }
  function field(id, label, input, hint) {
    input.id = id;
    return h(
      "div",
      { class: "fld" },
      h("label", { for: id, text: label }),
      input,
      hint ? h("span", { class: "hint", id: id + "-h", text: hint }) : null,
    );
  }
  function termsBlock(onReady) {
    var box = h("div", {
      class: "terms",
      tabindex: "0",
      role: "region",
      "aria-label": "Terms of Use and Privacy Policy",
    });
    if (D.terms) add(box, md(D.terms.body_md));
    else add(box, h("p", { text: "Terms are being finalized. Uploads open once they're published." }));
    var c1 = h("input", { type: "checkbox", id: "acc" }),
      c2 = h("input", { type: "checkbox", id: "acc2" });
    c1.addEventListener("change", onReady);
    c2.addEventListener("change", onReady);
    return {
      el: [
        h("div", { class: "fld" }, h("span", { class: "hint", text: "TERMS OF USE + PRIVACY POLICY" }), box),
        h("label", { class: "chk", for: "acc" }, c1, "I agree to the Terms of Use"),
        h("label", { class: "chk", for: "acc2" }, c2, "I've read and agree to the Privacy Policy"),
      ],
      ok: function () {
        return c1.checked && c2.checked;
      },
    };
  }
  var tsWidget = null,
    tsToken = "";
  function turnstileInto(slot, action, onToken) {
    function go() {
      tsWidget = window.turnstile.render(slot, {
        sitekey: C.turnstileSiteKey,
        action: action,
        theme: VAMPT.isLight() ? "light" : "dark",
        callback: function (t) {
          tsToken = t;
          onToken();
        },
        "expired-callback": function () {
          tsToken = "";
          onToken();
        },
        "error-callback": function () {
          tsToken = "";
          onToken();
        },
      });
    }
    tsToken = "";
    if (window.turnstile) return go();
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = go;
    s.onerror = function () {
      slot.textContent = "Couldn't load the spam check. Turn off blockers or try another browser.";
    };
    document.head.appendChild(s);
  }
  function call(body) {
    return fetch(FN + "submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: C.publishableKey },
      body: JSON.stringify(body),
    }).then(function (r) {
      return r
        .json()
        .catch(function () {
          return {};
        })
        .then(function (j) {
          if (!r.ok) throw new Error(j.error || "Something went wrong. Try again.");
          return j;
        });
    });
  }
  function putFile(url, file, bar) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open("PUT", url);
      x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      x.upload.onprogress = function (e) {
        if (e.lengthComputable) bar.style.width = Math.round((e.loaded / e.total) * 100) + "%";
      };
      x.onload = function () {
        x.status < 300 ? res() : rej(new Error("Upload failed (" + x.status + "). Try again."));
      };
      x.onerror = function () {
        rej(new Error("Upload failed. Check your connection and try again."));
      };
      x.send(file);
    });
  }
  function emote(m) {
    return window.VAMPY ? VAMPY.emote(m) : null;
  }
  function done(msg, music) {
    if (music) moment({ type: "sent" });
    shell("got it", [
      emote(Math.random() < 0.5 ? "hype" : "money"),
      h("p", { text: msg }),
      h("button", { class: "btn", type: "button", on: { click: closeDlg }, text: "> BACK TO THE NETWORK" }),
    ]);
  }

  function openUpload(file, mission, kind, who) {
    if (!D.loaded) return;
    var types = D.types.length
      ? D.types
      : [
          { slug: "beat", label: "Beat", accepted_mime: [], max_mb: 50, fields: [] },
          { slug: "song", label: "Song", accepted_mime: [], max_mb: 50, fields: [] },
        ];
    var openMissions = D.missions.filter(function (m) {
      return missionState(m) === "open";
    });
    var state = { type: null, file: file || null };
    var err = h("p", { class: "fld err", role: "alert" });
    var step2 = h("div", { hidden: true, style: "display:flex;flex-direction:column;gap:1rem" });
    var choice = h(
      "fieldset",
      { class: "choice" },
      h("legend", { class: "sr", text: "What are you uploading?" }),
      types.map(function (t) {
        return h(
          "label",
          null,
          h("input", {
            type: "radio",
            name: "kind",
            value: t.slug,
            on: {
              change: function () {
                state.type = t;
                build();
              },
            },
          }),
          t.label.toUpperCase(),
        );
      }),
    );
    var fileIn = h("input", {
      type: "file",
      accept: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,.mp3,.wav,.m4a",
    });
    fileIn.addEventListener("change", function () {
      state.file = fileIn.files[0] || null;
      fileNote();
    });
    var fnote = h("p", { class: "file" });
    function fileNote() {
      fnote.textContent = state.file
        ? "> " + state.file.name + " · " + (state.file.size / 1048576).toFixed(1) + " MB"
        : "No file yet. Drag one in or choose it below.";
    }
    fileNote();
    var sendBtn = h("button", { class: "btn", type: "button", disabled: true, text: "> SEND FOR REVIEW" });
    var bar = h("i"),
      prog = h("div", { class: "prog", hidden: true }, bar);
    var t = termsBlock(ready),
      ts = h("div");
    function ready() {
      sendBtn.disabled = !(t.ok() && tsToken && state.type && state.file);
    }
    function build() {
      step2.hidden = false;
      step2.textContent = "";
      var who = state.type.slug === "beat" ? "Producer name" : "Artist name";
      var extra = (state.type.fields || []).map(function (f) {
        if (f.type === "select")
          return field(
            "x-" + f.key,
            f.label,
            h(
              "select",
              { name: f.key },
              [h("option", { value: "", text: "pick one" })].concat(
                (f.options || []).map(function (o) {
                  return h("option", { value: o, text: o });
                }),
              ),
            ),
          );
        return field(
          "x-" + f.key,
          f.label,
          h("input", {
            type: f.type === "number" ? "number" : "text",
            name: f.key,
            inputmode: f.type === "number" ? "numeric" : null,
          }),
        );
      });
      var mSel = h(
        "select",
        null,
        h("option", { value: "", text: "Not for a championship" }),
        openMissions.map(function (m) {
          return h("option", { value: m.id, selected: mission && mission.id === m.id, text: m.title });
        }),
      );
      add(step2, [
        h(
          "div",
          { class: "fld" },
          fnote,
          h("label", { class: "sr", for: "fi", text: "Choose a file" }),
          ((fileIn.id = "fi"), fileIn),
        ),
        field("u-name", who, h("input", { type: "text", required: true, autocomplete: "nickname", maxlength: "80" })),
        field(
          "u-title",
          state.type.slug === "beat" ? "Beat name" : "Song name",
          h("input", { type: "text", required: true, maxlength: "120" }),
        ),
        field(
          "u-ig",
          "Instagram handle",
          h("input", {
            type: "text",
            maxlength: "31",
            placeholder: "@yourhandle",
            autocapitalize: "off",
            spellcheck: "false",
          }),
          "So people can find you. Optional.",
        ),
        field("u-city", "City", h("input", { type: "text", maxlength: "60", autocomplete: "address-level2" })),
        extra,
        openMissions.length ? field("u-mission", "Entering a championship?", mSel) : null,
        t.el,
        h("div", { class: "fld" }, h("span", { class: "hint", text: "SPAM CHECK" }), ts),
        prog,
        err,
        sendBtn,
      ]);
      if (!tsWidget) turnstileInto(ts, "upload", ready);
      ready();
      var first = step2.querySelector("#u-name");
      if (first) first.focus();
    }
    sendBtn.addEventListener("click", function () {
      err.textContent = "";
      var val = function (id) {
        var e = $(id);
        return e ? e.value.trim() : "";
      };
      if (!val("u-name") || !val("u-title")) {
        err.textContent = "Add your name and the " + (state.type.slug === "beat" ? "beat" : "song") + " name.";
        return;
      }
      var extra = {};
      (state.type.fields || []).forEach(function (f) {
        var v = val("x-" + f.key);
        if (v) extra[f.key] = f.type === "number" ? Number(v) : v;
      });
      sendBtn.disabled = true;
      prog.hidden = false;
      bar.style.width = "2%";
      Promise.race([
        VAMPW.peaksOf(state.file),
        new Promise(function (ok) {
          setTimeout(ok, 8000);
        }),
      ])
        .catch(function () {})
        .then(function (pk) {
          if (pk) extra.peaks = pk;
          return call({
            kind: "upload",
            token: tsToken,
            terms_version: D.terms && D.terms.version,
            type_slug: state.type.slug,
            title: val("u-title"),
            creator_name: val("u-name"),
            ig_handle: val("u-ig"),
            city: val("u-city"),
            mission_id: val("u-mission") || null,
            extra: extra,
            file: { name: state.file.name, size: state.file.size, type: state.file.type },
          });
        })
        .then(function (r) {
          return putFile(r.upload_url, state.file, bar);
        })
        .then(function () {
          done("Your upload is in. It shows up on the network once it's reviewed, usually within a day.", true);
        })
        .catch(function (e) {
          err.textContent = e.message;
          prog.hidden = true;
          if (tsWidget != null && window.turnstile) window.turnstile.reset(tsWidget);
          tsToken = "";
          ready();
        });
    });
    if (!D.terms) {
      shell("upload to ~/vamp", [h("p", { text: "Uploads open as soon as the terms are published. Check #news." })]);
      return;
    }
    shell("upload to ~/vamp", [
      h("p", { class: "dim", text: "Everything is reviewed before it goes up. Pick what it is:" }),
      choice,
      step2,
    ]);
    if (mission && !kind) kind = mission.kind === "beat_off" ? "beat" : "song";
    if (kind) {
      var r = choice.querySelector('input[value="' + kind + '"]');
      if (r) {
        r.checked = true;
        state.type = types.filter(function (x) {
          return x.slug === kind;
        })[0];
        build();
      }
    }
    if (kind && who && $("u-name")) {
      $("u-name").value = who.display_name;
      $("u-ig").value = who.ig_handle ? "@" + handle(who.ig_handle) : "";
      $("u-city").value = who.city || "";
    }
  }

  function openPost() {
    if (!D.loaded) return;
    if (!D.terms) {
      shell("post to the vamp network", [
        h("p", { text: "Posting opens as soon as the terms are published. Check #news." }),
      ]);
      return;
    }
    var err = h("p", { class: "fld err", role: "alert" });
    var body = h("textarea", { maxlength: "500", required: true });
    var count = h("span", { class: "hint", "aria-live": "polite", text: "0 / 500" });
    body.addEventListener("input", function () {
      count.textContent = body.value.length + " / 500";
      ready();
    });
    var pic = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp" });
    var sendBtn = h("button", { class: "btn", type: "button", disabled: true, text: "> POST FOR REVIEW" });
    var bar = h("i"),
      prog = h("div", { class: "prog", hidden: true }, bar);
    var t = termsBlock(ready),
      ts = h("div");
    function ready() {
      sendBtn.disabled = !(t.ok() && tsToken && body.value.trim());
    }
    sendBtn.addEventListener("click", function () {
      err.textContent = "";
      var name = $("p-name").value.trim();
      if (!name) {
        err.textContent = "Add your name.";
        return;
      }
      var f = pic.files[0] || null;
      sendBtn.disabled = true;
      call({
        kind: "post",
        token: tsToken,
        terms_version: D.terms.version,
        body: body.value.trim(),
        author_name: name,
        ig_handle: $("p-ig").value.trim(),
        image: f ? { name: f.name, size: f.size, type: f.type } : null,
      })
        .then(function (r) {
          if (f && r.upload_url) {
            prog.hidden = false;
            return putFile(r.upload_url, f, bar);
          }
        })
        .then(function () {
          done("Posted for review. It shows up in #feed once it's approved.");
        })
        .catch(function (e) {
          err.textContent = e.message;
          prog.hidden = true;
          if (tsWidget != null && window.turnstile) window.turnstile.reset(tsWidget);
          tsToken = "";
          ready();
        });
    });
    shell("post to the vamp network", [
      h("p", { class: "dim", text: "Posts are reviewed before they go live." }),
      field("p-body", "What's up?", body),
      count,
      field("p-pic", "Picture (optional)", pic, "JPG, PNG or WEBP, up to 10 MB."),
      field("p-name", "Your name", h("input", { type: "text", maxlength: "80", autocomplete: "nickname" })),
      field(
        "p-ig",
        "Instagram handle",
        h("input", {
          type: "text",
          maxlength: "31",
          placeholder: "@yourhandle",
          autocapitalize: "off",
          spellcheck: "false",
        }),
        "Optional.",
      ),
      t.el,
      h("div", { class: "fld" }, h("span", { class: "hint", text: "SPAM CHECK" }), ts),
      prog,
      err,
      sendBtn,
    ]);
    turnstileInto(ts, "post", ready);
    body.focus();
  }
  $("up").addEventListener("click", function () {
    openUpload();
  });
  $("post").addEventListener("click", function () {
    openPost();
  });

  // drag a file anywhere
  var dragDepth = 0,
    drop = $("drop");
  window.addEventListener("dragenter", function (e) {
    if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") > -1) {
      dragDepth++;
      drop.hidden = false;
    }
  });
  window.addEventListener("dragleave", function () {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) drop.hidden = true;
  });
  window.addEventListener("dragover", function (e) {
    e.preventDefault();
  });
  window.addEventListener("drop", function (e) {
    e.preventDefault();
    dragDepth = 0;
    drop.hidden = true;
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f && !dlg.open) openUpload(f);
  });

  // ---------- what the other files can use ----------
  window.VAMPN = {
    h: h,
    add: add,
    lk: lk,
    D: D,
    badge: badge,
    avatarFor: avatarFor,
    cover: cover,
    feedCard: feedCard,
    missionList: missionList,
    shell: shell,
    seg: seg,
    setRow: setRow,
    closeDlg: closeDlg,
    closeMenu: closeMenu,
    render: render,
    money: money,
    profileById: profileById,
    picOf: picOf,
    items: function () {
      return feedItems(true);
    },
    openSettings: openSettings,
    tog: tog,
    openPost: openPost,
    openUpload: openUpload,
    now: function (id) {
      return curId === id && au.src
        ? { on: !au.paused, t: au.currentTime, d: isFinite(au.duration) ? au.duration : 0 }
        : { on: false, t: 0, d: 0 };
    },
    hush: function () {
      au.pause();
    },
    playing: function () {
      return curU && !au.paused && !au.ended ? { u: curU, t: au.currentTime, d: au.duration } : null;
    },
    playAt: function (u, sec) {
      var n = this.now(u.id),
        len = n.d || Number(u.duration_seconds) || 0;
      if (len) startAt(u, sec / len);
      else {
        au.addEventListener(
          "loadedmetadata",
          function () {
            au.currentTime = Math.min(sec, au.duration - 1);
          },
          { once: true },
        );
        var b = document.querySelector('[data-u="' + String(u.id).replace(/[^\w-]/g, "") + '"]');
        if (b) b.click();
      }
    },
  };
  // ---------- start ----------
  VAMPW.init(API, C.publishableKey);
  render(true);
  load().then(function () {
    render(true);
    VAMPW.pull();
    window.dispatchEvent(
      new CustomEvent("vampnet:ready", {
        detail: {
          studio: (D.quests || []).some(function (q) {
            return q.reward_kind === "studio" && q.reward_live;
          }),
        },
      }),
    );
  });
  function refresh() {
    if (document.visibilityState === "visible" && !dlg.open) {
      load().then(function (changed) {
        if (changed) render(true);
      });
      VAMPW.pull();
    }
  }
  setInterval(refresh, C.refreshMs || 120000);
  document.addEventListener("visibilitychange", refresh);
})();
