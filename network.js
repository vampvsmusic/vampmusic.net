(function () {
  "use strict";
  if (window.top !== window.self) { window.top.location = window.self.location; return; }
  var C = window.VAMPNET || {};
  var API = C.supabaseUrl + "/rest/v1/";
  var MEDIA = C.supabaseUrl + "/storage/v1/object/public/media/";
  var FN = C.supabaseUrl + "/functions/v1/";
  var $ = function (id) { return document.getElementById(id); };

  // ---------- tiny DOM helper: text is always set as text, never as HTML ----------
  function h(tag, attrs) {
    var el = document.createElement(tag), i, k;
    attrs = attrs || {};
    for (k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") el.textContent = attrs[k];
      else if (k === "on") { for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]); }
      else if (k === "class") el.className = attrs[k];
      else el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function ariaHide(t) { return h("span", { "aria-hidden": "true", text: t }); }
  function lk(x) { return location.pathname + location.search + "#" + x; } // full in-page link
  function handle(s) { return (s || "").replace(/^@+/, "").replace(/[^A-Za-z0-9._]/g, ""); }
  function igUrl(s) { s = handle(s); return s ? "https://instagram.com/" + encodeURIComponent(s) : null; }
  function media(p) { return p ? (/^(https?:\/\/|\/)/.test(p) ? p : MEDIA + p.split("/").map(encodeURIComponent).join("/")) : null; }
  function fmtDate(d) { return new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
  function fmtDay(d) { return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
  function money(c) { return "$" + Math.round((c || 0) / 100).toLocaleString(); }
  // Very small markdown: paragraphs, line breaks and **bold**. Text stays text.
  function md(src) {
    var box = h("div", { class: "md" });
    String(src || "").split(/\n{2,}/).forEach(function (para) {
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
  var D = { folders: [], profiles: [], missions: [], uploads: [], posts: [], news: [], terms: null, types: [], loaded: false, error: null };
  var COLS = {
    folders: "id,slug,name,section,sort_order",
    profiles: "id,role,display_name,ig_handle,city,bio,avatar_path,featured,sort_order",
    missions: "id,slug,title,kind,prize_text,payout_cents,opens_at,closes_at,winner_announced_at,beat_path,beat_preview_path,sponsor_profile_id,rules_md",
    uploads: "id,type_slug,title,creator_name,ig_handle,city,profile_id,mission_id,extra,file_path,preview_path,mime,size_bytes,duration_seconds,created_at",
    posts: "id,body,image_path,author_name,ig_handle,profile_id,created_at",
    announcements: "id,folder_slug,title,body_md,pinned,published_at",
    terms_versions: "version,body_md,is_current",
    upload_types: "slug,label,accepted_mime,max_mb,fields,sort_order"
  };
  function get(table, query) {
    return fetch(API + table + "?select=" + COLS[table] + (query ? "&" + query : ""), {
      headers: { apikey: C.publishableKey, Accept: "application/json" }
    }).then(function (r) { if (!r.ok) throw new Error(table + " " + r.status); return r.json(); });
  }
  function load() {
    return Promise.all([
      get("folders", "order=sort_order"),
      get("profiles", "order=featured.desc,sort_order,display_name"),
      get("missions", "order=closes_at.desc"),
      get("uploads", "order=created_at.desc&limit=500"),
      get("posts", "order=created_at.desc&limit=200"),
      get("announcements", "order=pinned.desc,published_at.desc&limit=100"),
      get("terms_versions", "is_current=eq.true&limit=1"),
      get("upload_types", "order=sort_order")
    ]).then(function (r) {
      D.folders = r[0]; D.profiles = r[1]; D.missions = r[2]; D.uploads = r[3]; D.posts = r[4];
      D.news = r[5]; D.terms = r[6][0] || null; D.types = r[7]; D.loaded = true; D.error = null;
      var sig = JSON.stringify(r), changed = sig !== D.sig; D.sig = sig; return changed;
    }).catch(function (e) { D.error = e; return !D.loaded; });
  }

  function missionState(m, now) {
    now = now || Date.now();
    var o = Date.parse(m.opens_at), c = Date.parse(m.closes_at);
    return now < o ? "soon" : now < c ? "open" : "closed";
  }
  function profileById(id) { return D.profiles.filter(function (p) { return p.id === id; })[0]; }

  // ---------- sidebar ----------
  function renderSide(route) {
    var side = $("side"); side.textContent = "";
    var groups = {};
    D.folders.forEach(function (f) { (groups[f.section] = groups[f.section] || []).push(f); });
    Object.keys(groups).forEach(function (sec) {
      side.appendChild(h("h2", { text: sec }));
      var ul = h("ul");
      groups[sec].forEach(function (f) {
        var cur = route.folder === f.slug;
        var live = f.slug === "missions" && D.missions.some(function (m) { return missionState(m) === "open"; });
        ul.appendChild(h("li", null, h("a", { href: lk(f.slug), "aria-current": cur ? "page" : null, on: { click: closeMenu } },
          h("span", { class: "h", "aria-hidden": "true", text: "#" }), f.name,
          live ? h("span", { class: "live", text: "● live" }) : null)));
      });
      side.appendChild(ul);
    });
  }
  function closeMenu() { $("side").classList.remove("open"); $("menu").setAttribute("aria-expanded", "false"); }

  // ---------- views ----------
  function setPath(parts) {
    var p = $("path"); p.textContent = "";
    p.appendChild(h("b", { text: "vamp@network" }));
    p.appendChild(document.createTextNode(":~/vamp/" + parts.join("/") + " $ ls"));
  }
  function title(text, lead) { return [h("h1", { text: text }), lead ? h("p", { class: "lead", text: lead }) : null]; }

  function viewAnnouncements(slug, label) {
    var items = D.news.filter(function (n) { return n.folder_slug === slug; });
    var leads = { news: "What's happening on the network.", "instructions-and-updates": "How VAMP works, how to enter, and what changed." };
    return [title(label, leads[slug]),
      items.length ? items.map(function (n) {
        return h("article", { class: "card" },
          h("h2", { class: "sr", text: n.title }),
          h("h3", { "aria-hidden": "true" }, n.title, n.pinned ? h("span", { class: "pin", text: "pinned" }) : null),
          h("div", { class: "by", text: fmtDay(n.published_at) }), md(n.body_md));
      }) : h("p", { class: "empty", text: "Nothing posted here yet." })];
  }

  function viewFeed() {
    return [title("feed", "Posts from the network. Everything is reviewed before it shows up."),
      h("div", { class: "rowbtns" }, h("button", { class: "btn", type: "button", on: { click: function () { openPost(); } }, text: "POST TO THE VAMP NETWORK" })),
      D.posts.length ? D.posts.map(function (p) {
        var ig = igUrl(p.ig_handle);
        return h("article", { class: "card" },
          h("div", { class: "by" }, h("b", { text: p.author_name }), ig ? [" · ", h("a", { href: ig, rel: "noopener", target: "_blank", text: "@" + handle(p.ig_handle) })] : null, " · ", fmtDate(p.created_at)),
          h("p", { text: p.body }),
          p.image_path ? h("img", { src: FN + "file?t=p&id=" + encodeURIComponent(p.id), alt: "Picture posted by " + p.author_name, loading: "lazy" }) : null);
      }) : h("p", { class: "empty", text: "No posts yet. Be the first." })];
  }

  function viewDirectory(slug, label) {
    var role = (C.roleFolders || {})[slug];
    var people = D.profiles.filter(function (p) { return p.role === role; });
    return [title(label, people.length + " in ~/vamp/" + slug),
      people.length ? h("ul", { class: "ls" }, people.map(function (p) {
        return h("li", null, h("a", { href: lk("p-" + p.id) },
          h("span", { class: "perm", "aria-hidden": "true", text: "drwxr-x" }),
          h("span", { class: "nm" }, p.display_name, p.city ? h("small", { text: p.city }) : null, p.featured ? h("span", { class: "tagx feat", text: "featured" }) : null),
          h("span", { class: "meta", text: p.ig_handle ? "@" + handle(p.ig_handle) : "" })));
      })) : h("p", { class: "empty", text: "Nobody here yet." })];
  }

  function viewProfile(id) {
    var p = profileById(id);
    if (!p) return [title("not found"), h("p", { class: "empty", text: "That profile isn't on the network." })];
    var ig = igUrl(p.ig_handle);
    var mine = D.uploads.filter(function (u) { return u.profile_id === p.id || (p.ig_handle && handle(u.ig_handle).toLowerCase() === handle(p.ig_handle).toLowerCase()); });
    var sponsored = D.missions.filter(function (m) { return m.sponsor_profile_id === p.id; });
    var entered = D.missions.filter(function (m) { return mine.some(function (u) { return u.mission_id === m.id; }); });
    var missions = sponsored.concat(entered.filter(function (m) { return sponsored.indexOf(m) < 0; }));
    var avatar = h("div", { class: "av", "aria-hidden": "true" }, p.avatar_path ? h("img", { src: media(p.avatar_path), alt: "" }) : (p.display_name || "?").charAt(0));
    return [
      h("div", { class: "prof" }, avatar, h("div", { class: "info" },
        h("div", { class: "role", text: p.role.toUpperCase() + (p.city ? " · " + p.city : "") }),
        h("h1", { text: p.display_name }),
        p.bio ? h("p", { class: "lead", text: p.bio }) : null,
        ig ? h("a", { class: "btn", href: ig, target: "_blank", rel: "noopener" }, "OPEN INSTAGRAM ", ariaHide("↗"), h("span", { class: "sr", text: "(opens in a new tab)" })) : h("p", { class: "dim", text: "No Instagram listed yet." }))),
      h("h2", { class: "sec", text: "//01 uploads" }), tracks(mine, "No uploads yet."),
      missions.length ? [h("h2", { class: "sec", text: "//02 missions" }), missionList(missions)] : null
    ];
  }

  function missionList(list) {
    return h("ul", { class: "ls" }, list.map(function (m) {
      var st = missionState(m);
      return h("li", null, h("a", { href: lk("m-" + m.slug) },
        h("span", { class: "perm", "aria-hidden": "true", text: m.kind === "beat_off" ? "beatoff" : "verse" }),
        h("span", { class: "nm" }, m.title, h("span", { class: "tagx" + (st === "open" ? " open" : ""), text: st === "open" ? "open" : st === "soon" ? "opens " + fmtDay(m.opens_at) : "closed" })),
        h("span", { class: "meta", text: money(m.payout_cents) })));
    }));
  }

  function viewMissions() {
    var open = D.missions.filter(function (m) { return missionState(m) !== "closed"; });
    var past = D.missions.filter(function (m) { return missionState(m) === "closed"; });
    return [title("missions", "Open Verses for artists. Beat-Offs for producers. Free to enter, real cash on the line."),
      h("h2", { class: "sec", text: "//01 open + coming up" }),
      open.length ? missionList(open) : h("p", { class: "empty", text: "No mission open right now. Next one drops soon, check #news." }),
      past.length ? [h("h2", { class: "sec", text: "//02 past" }), missionList(past)] : null];
  }

  var timers = [];
  function viewMission(slug) {
    var m = D.missions.filter(function (x) { return x.slug === slug; })[0];
    if (!m) return [title("not found"), h("p", { class: "empty", text: "That mission isn't on the network." })];
    var st = missionState(m), sponsor = profileById(m.sponsor_profile_id);
    var entries = D.uploads.filter(function (u) { return u.mission_id === m.id; });
    var cd = h("span", { class: "cdown" });
    function tick() {
      var now = Date.now(), target = st === "soon" ? Date.parse(m.opens_at) : Date.parse(m.closes_at), ms = target - now;
      if (st === "closed" || ms <= 0) { cd.textContent = st === "soon" ? "opening now" : "entries closed"; return; }
      var t = Math.floor(ms / 1000);
      cd.textContent = (st === "soon" ? "opens in " : "closes in ") + Math.floor(t / 86400) + "d " + Math.floor(t % 86400 / 3600) + "h " + Math.floor(t % 3600 / 60) + "m";
    }
    tick(); timers.push(setInterval(tick, 30000));
    var beat = m.beat_preview_path || m.beat_path;
    var submit = st === "open"
      ? h("button", { class: "btn", type: "button", on: { click: function () { openUpload(null, m); } }, text: "> SUBMIT YOUR ENTRY" })
      : h("button", { class: "btn", type: "button", "aria-disabled": "true", text: st === "soon" ? "> ENTRIES NOT OPEN YET" : "> ENTRIES CLOSED" });
    return [
      h("div", { class: "role", text: (m.kind === "beat_off" ? "BEAT-OFF" : "OPEN VERSE") + " · " + st.toUpperCase() }),
      h("h1", { text: m.title }),
      h("div", { class: "mbox" },
        h("div", { class: "amt" }, h("span", { text: "$" }), String(Math.round(m.payout_cents / 100))),
        h("div", { class: "dim", text: m.prize_text }),
        h("dl", { class: "facts" },
          h("div", null, h("dt", { text: "opens" }), h("dd", { text: fmtDate(m.opens_at) })),
          h("div", null, h("dt", { text: "closes" }), h("dd", { text: fmtDate(m.closes_at) })),
          m.winner_announced_at ? h("div", null, h("dt", { text: "winner announced" }), h("dd", { text: fmtDay(m.winner_announced_at) })) : null,
          sponsor ? h("div", null, h("dt", { text: "prize sponsor" }), h("dd", null, h("a", { href: lk("p-" + sponsor.id), text: sponsor.display_name }))) : null,
          h("div", null, h("dt", { text: "status" }), h("dd", null, cd)))),
      h("div", { class: "rowbtns" }, submit,
        m.slug === "tournament-1" ? h("a", { class: "btn ghost", href: "/missions/tournament-1/", text: "> OPEN THE ORIGINAL PAGE" }) : null),
      beat ? [h("h2", { class: "sec", text: "//01 the beat" }), tracks([{ id: "beat-" + m.id, title: "Official beat", creator_name: m.title, file_path: m.beat_path || beat, preview_path: beat, type_slug: "beat", direct: true }], "")] : null,
      h("h2", { class: "sec", text: "//02 entries" }), tracks(entries, st === "closed" ? "No approved entries posted here." : "No approved entries yet."),
      m.rules_md ? [h("h2", { class: "sec", text: "//03 rules" }), md(m.rules_md)] : null
    ];
  }

  // ---------- audio: one shared player ----------
  var au = new Audio(); au.preload = "none"; au.setAttribute("playsinline", "");
  var curBtn = null;
  function setBtn(b, txt, label, busy) { if (!b) return; b.textContent = txt; b.setAttribute("aria-label", label); if (busy) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy"); }
  au.addEventListener("playing", function () { setBtn(curBtn, "❚❚ STOP", "Pause " + (curBtn && curBtn.dataset.t), false); });
  au.addEventListener("waiting", function () { if (!au.paused) setBtn(curBtn, "… LOADING", "Loading", true); });
  au.addEventListener("pause", function () { setBtn(curBtn, "▶ PLAY", "Play " + (curBtn && curBtn.dataset.t), false); });
  au.addEventListener("error", function () { setBtn(curBtn, "▶ RETRY", "Retry " + (curBtn && curBtn.dataset.t), false); });
  function tracks(list, emptyText) {
    if (!list.length) return emptyText ? h("p", { class: "empty", text: emptyText }) : null;
    return h("div", null, list.map(function (u) {
      // community uploads stream through the 'file' function, which only serves approved files
      var src = u.direct ? media(u.preview_path || u.file_path) : FN + "file?t=u&id=" + encodeURIComponent(u.id);
      var dl = u.direct ? media(u.file_path) : src + "&dl=1";
      var isAudio = !u.mime || /^audio\//.test(u.mime);
      var label = u.title + " by " + u.creator_name;
      var b = isAudio ? h("button", { class: "pb", type: "button", "aria-label": "Play " + label, text: "▶ PLAY" }) : null;
      if (b) {
        b.dataset.t = label;
        b.addEventListener("click", function () {
          if (curBtn === b && !au.paused) { au.pause(); return; }
          if (curBtn && curBtn !== b) setBtn(curBtn, "▶ PLAY", "Play " + curBtn.dataset.t, false);
          if (curBtn !== b) { curBtn = b; au.src = src; }
          setBtn(b, "… LOADING", "Loading " + label, true);
          var p = au.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name !== "AbortError") setBtn(b, "▶ RETRY", "Retry " + label, false); });
        });
      }
      var bits = [u.type_slug ? u.type_slug.toUpperCase() : null, u.extra && u.extra.bpm ? u.extra.bpm + " BPM" : null, u.extra && u.extra.key ? u.extra.key : null, u.created_at ? fmtDay(u.created_at) : null].filter(Boolean).join(" · ");
      return h("div", { class: "trk" }, b,
        h("div", { class: "t" }, h("b", { text: u.title }), h("span", { text: u.creator_name + (bits ? " · " + bits : "") })),
        dl ? h("a", { class: "dl", href: dl, download: "", "aria-label": "Download " + label }, "download ", ariaHide("↓")) : null);
    }));
  }

  function viewSearch(q) {
    var s = q.toLowerCase();
    var hit = function (x) { return x && String(x).toLowerCase().indexOf(s) > -1; };
    var people = D.profiles.filter(function (p) { return hit(p.display_name) || hit(p.ig_handle) || hit(p.city); });
    var ups = D.uploads.filter(function (u) { return hit(u.title) || hit(u.creator_name) || hit(u.ig_handle); });
    var ms = D.missions.filter(function (m) { return hit(m.title); });
    return [title("search: " + q, (people.length + ups.length + ms.length) + " results"),
      people.length ? [h("h2", { class: "sec", text: "//people" }), h("ul", { class: "ls" }, people.map(function (p) {
        return h("li", null, h("a", { href: lk("p-" + p.id) }, h("span", { class: "perm", "aria-hidden": "true", text: p.role }), h("span", { class: "nm", text: p.display_name }), h("span", { class: "meta", text: p.city || "" })));
      }))] : null,
      ms.length ? [h("h2", { class: "sec", text: "//missions" }), missionList(ms)] : null,
      ups.length ? [h("h2", { class: "sec", text: "//uploads" }), tracks(ups, "")] : null,
      !(people.length + ups.length + ms.length) ? h("p", { class: "empty", text: "Nothing matches. Try an artist name, a city or a song." }) : null];
  }

  // ---------- router ----------
  function parse() {
    // plain hashes: #news, #p-<id>, #m-<slug>, #search-<q> (old #/x/y links still work)
    var raw = decodeURIComponent((location.hash || "#news").replace(/^#\/?/, ""));
    var old = raw.split("/");
    if (old.length > 1) raw = old[0] === "p" ? "p-" + old[1] : old[0] === "m" ? "m-" + old[1] : old[0] === "search" ? "search-" + old.slice(1).join("/") : old[0];
    if (/^p-/.test(raw)) { var id = raw.slice(2), pr = profileById(id); return { folder: pr ? Object.keys(C.roleFolders).filter(function (k) { return C.roleFolders[k] === pr.role; })[0] : "", view: "profile", id: id }; }
    if (/^m-/.test(raw)) return { folder: "missions", view: "mission", id: raw.slice(2) };
    if (/^search-/.test(raw)) return { folder: "", view: "search", id: raw.slice(7) };
    return { folder: raw || "news", view: "folder" };
  }
  var lastKey = "";
  function render(force) {
    var r = parse(), key = location.hash + "|" + ($("q").value || "");
    renderSide(r);
    if (!force && key === lastKey) return;
    var keepScroll = key === lastKey;
    lastKey = key;
    timers.forEach(clearInterval); timers = [];
    var v = $("view"), out;
    if (D.error && !D.loaded) out = [title("offline"), h("p", { class: "empty", text: "Couldn't reach the network. Check your connection and reload." })];
    else if (!D.loaded) out = h("p", { class: "dim", text: "loading ~/vamp …" });
    else if (r.view === "profile") { out = viewProfile(r.id); setPath([r.folder || "people", (profileById(r.id) || {}).display_name || r.id]); }
    else if (r.view === "mission") { out = viewMission(r.id); setPath(["missions", r.id]); }
    else if (r.view === "search") { out = viewSearch(r.id); setPath(["search"]); }
    else {
      var f = D.folders.filter(function (x) { return x.slug === r.folder; })[0];
      setPath([r.folder]);
      if (!f) out = [title("not found"), h("p", { class: "empty", text: "That channel doesn't exist." })];
      else if (r.folder === "missions") out = viewMissions();
      else if (r.folder === "feed") out = viewFeed();
      else if (C.roleFolders[r.folder]) out = viewDirectory(r.folder, f.name);
      else out = viewAnnouncements(r.folder, f.name);
    }
    v.textContent = ""; add(v, out);
    var t = document.querySelector("main h1");
    document.title = (t ? t.textContent + " · " : "") + "THE VAMP NETWORK";
    if (!keepScroll && !force) { window.scrollTo(0, 0); }
  }
  window.addEventListener("hashchange", function () { render(false); var m = $("main"); if (m) m.focus({ preventScroll: true }); });
  var qt;
  $("q").addEventListener("input", function () {
    clearTimeout(qt);
    var q = this.value.trim();
    qt = setTimeout(function () { location.hash = q ? "#search-" + encodeURIComponent(q) : "#news"; }, 250);
  });
  $("menu").addEventListener("click", function () {
    var open = $("side").classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { var a = $("side").querySelector("a"); if (a) a.focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  // ---------- upload + post dialogs ----------
  var dlg = $("dlg");
  function closeDlg() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () { if (tsWidget != null && window.turnstile) { try { window.turnstile.remove(tsWidget); } catch (e) {} } dlg.textContent = ""; tsWidget = null; tsToken = ""; });
  function shell(heading, body) {
    dlg.textContent = "";
    add(dlg, h("div", { class: "in" },
      h("button", { class: "x-close", type: "button", "aria-label": "Close", on: { click: closeDlg }, text: "✕" }),
      h("h2", { id: "dlgT", text: heading }), body));
    if (!dlg.open) dlg.showModal();
  }
  function field(id, label, input, hint) {
    input.id = id;
    return h("div", { class: "fld" }, h("label", { for: id, text: label }), input, hint ? h("span", { class: "hint", id: id + "-h", text: hint }) : null);
  }
  function termsBlock(onReady) {
    var box = h("div", { class: "terms", tabindex: "0", role: "region", "aria-label": "Terms and privacy" });
    if (D.terms) add(box, md(D.terms.body_md)); else add(box, h("p", { text: "Terms are being finalized. Uploads open once they're published." }));
    var cb = h("input", { type: "checkbox", id: "acc", disabled: true });
    var note = h("span", { class: "hint", text: "Scroll to the bottom of the terms to unlock this." });
    function check() { if (box.scrollTop + box.clientHeight >= box.scrollHeight - 8) { cb.disabled = false; note.textContent = ""; } }
    box.addEventListener("scroll", check);
    setTimeout(check, 50);
    cb.addEventListener("change", onReady);
    return { el: [h("div", { class: "fld" }, h("span", { class: "hint", text: "TERMS AND PRIVACY" }), box), h("label", { class: "chk", for: "acc" }, cb, "I've read and accept the terms"), note], cb: cb };
  }
  var tsWidget = null, tsToken = "";
  function turnstileInto(slot, action, onToken) {
    function go() {
      tsWidget = window.turnstile.render(slot, { sitekey: C.turnstileSiteKey, action: action, theme: "dark",
        callback: function (t) { tsToken = t; onToken(); }, "expired-callback": function () { tsToken = ""; onToken(); }, "error-callback": function () { tsToken = ""; onToken(); } });
    }
    tsToken = "";
    if (window.turnstile) return go();
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = go;
    s.onerror = function () { slot.textContent = "Couldn't load the spam check. Turn off blockers or try another browser."; };
    document.head.appendChild(s);
  }
  function call(body) {
    return fetch(FN + "submit", { method: "POST", headers: { "Content-Type": "application/json", apikey: C.publishableKey }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Something went wrong. Try again."); return j; }); });
  }
  function putFile(url, file, bar) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open("PUT", url); x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      x.upload.onprogress = function (e) { if (e.lengthComputable) bar.style.width = Math.round(e.loaded / e.total * 100) + "%"; };
      x.onload = function () { x.status < 300 ? res() : rej(new Error("Upload failed (" + x.status + "). Try again.")); };
      x.onerror = function () { rej(new Error("Upload failed. Check your connection and try again.")); };
      x.send(file);
    });
  }
  function done(msg) { shell("got it", [h("p", { text: msg }), h("button", { class: "btn", type: "button", on: { click: closeDlg }, text: "> BACK TO THE NETWORK" })]); }

  function openUpload(file, mission) {
    if (!D.loaded) return;
    var types = D.types.length ? D.types : [{ slug: "beat", label: "Beat", accepted_mime: [], max_mb: 50, fields: [] }, { slug: "song", label: "Song", accepted_mime: [], max_mb: 50, fields: [] }];
    var openMissions = D.missions.filter(function (m) { return missionState(m) === "open"; });
    var state = { type: null, file: file || null };
    var err = h("p", { class: "fld err", role: "alert" });
    var step2 = h("div", { hidden: true, style: "display:flex;flex-direction:column;gap:1rem" });
    var choice = h("fieldset", { class: "choice" }, h("legend", { class: "sr", text: "What are you uploading?" }),
      types.map(function (t) {
        return h("label", null, h("input", { type: "radio", name: "kind", value: t.slug, on: { change: function () { state.type = t; build(); } } }), t.label.toUpperCase());
      }));
    var fileIn = h("input", { type: "file", accept: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,.mp3,.wav,.m4a" });
    fileIn.addEventListener("change", function () { state.file = fileIn.files[0] || null; fileNote(); });
    var fnote = h("p", { class: "file" });
    function fileNote() { fnote.textContent = state.file ? "> " + state.file.name + " · " + (state.file.size / 1048576).toFixed(1) + " MB" : "No file yet. Drag one in or choose it below."; }
    fileNote();
    var sendBtn = h("button", { class: "btn", type: "button", disabled: true, text: "> SEND FOR REVIEW" });
    var bar = h("i"), prog = h("div", { class: "prog", hidden: true }, bar);
    var t = termsBlock(ready), ts = h("div");
    function ready() { sendBtn.disabled = !(t.cb.checked && tsToken && state.type && state.file); }
    function build() {
      step2.hidden = false; step2.textContent = "";
      var who = state.type.slug === "beat" ? "Producer name" : "Artist name";
      var extra = (state.type.fields || []).map(function (f) { return field("x-" + f.key, f.label, h("input", { type: f.type === "number" ? "number" : "text", name: f.key, inputmode: f.type === "number" ? "numeric" : null })); });
      var mSel = h("select", null, h("option", { value: "", text: "Not for a mission" }), openMissions.map(function (m) { return h("option", { value: m.id, selected: mission && mission.id === m.id, text: m.title }); }));
      add(step2, [
        h("div", { class: "fld" }, fnote, h("label", { class: "sr", for: "fi", text: "Choose a file" }), (fileIn.id = "fi", fileIn)),
        field("u-name", who, h("input", { type: "text", required: true, autocomplete: "nickname", maxlength: "80" })),
        field("u-title", state.type.slug === "beat" ? "Beat name" : "Song name", h("input", { type: "text", required: true, maxlength: "120" })),
        field("u-ig", "Instagram handle", h("input", { type: "text", maxlength: "31", placeholder: "@yourhandle", autocapitalize: "off", spellcheck: "false" }), "So people can find you. Optional."),
        field("u-city", "City", h("input", { type: "text", maxlength: "60", autocomplete: "address-level2" })),
        extra,
        openMissions.length ? field("u-mission", "Entering a mission?", mSel) : null,
        t.el, h("div", { class: "fld" }, h("span", { class: "hint", text: "SPAM CHECK" }), ts), prog, err, sendBtn
      ]);
      if (!tsWidget) turnstileInto(ts, "upload", ready);
      ready();
      var first = step2.querySelector("#u-name"); if (first) first.focus();
    }
    sendBtn.addEventListener("click", function () {
      err.textContent = "";
      var val = function (id) { var e = $(id); return e ? e.value.trim() : ""; };
      if (!val("u-name") || !val("u-title")) { err.textContent = "Add your name and the " + (state.type.slug === "beat" ? "beat" : "song") + " name."; return; }
      var extra = {}; (state.type.fields || []).forEach(function (f) { var v = val("x-" + f.key); if (v) extra[f.key] = f.type === "number" ? Number(v) : v; });
      sendBtn.disabled = true; prog.hidden = false; bar.style.width = "2%";
      call({ kind: "upload", token: tsToken, terms_version: D.terms && D.terms.version, type_slug: state.type.slug,
        title: val("u-title"), creator_name: val("u-name"), ig_handle: val("u-ig"), city: val("u-city"),
        mission_id: val("u-mission") || null, extra: extra,
        file: { name: state.file.name, size: state.file.size, type: state.file.type } })
        .then(function (r) { return putFile(r.upload_url, state.file, bar); })
        .then(function () { done("Your upload is in. It shows up on the network once it's reviewed, usually within a day."); })
        .catch(function (e) { err.textContent = e.message; prog.hidden = true; if (tsWidget != null && window.turnstile) window.turnstile.reset(tsWidget); tsToken = ""; ready(); });
    });
    if (!D.terms) { shell("upload to ~/vamp", [h("p", { text: "Uploads open as soon as the terms are published. Check #news." })]); return; }
    shell("upload to ~/vamp", [h("p", { class: "dim", text: "Everything is reviewed before it goes up. Pick what it is:" }), choice, step2]);
    if (mission) { var r = choice.querySelector('input[value="song"]'); if (r) { r.checked = true; state.type = types.filter(function (x) { return x.slug === "song"; })[0]; build(); } }
  }

  function openPost() {
    if (!D.loaded) return;
    if (!D.terms) { shell("post to the vamp network", [h("p", { text: "Posting opens as soon as the terms are published. Check #news." })]); return; }
    var err = h("p", { class: "fld err", role: "alert" });
    var body = h("textarea", { maxlength: "500", required: true });
    var count = h("span", { class: "hint", "aria-live": "polite", text: "0 / 500" });
    body.addEventListener("input", function () { count.textContent = body.value.length + " / 500"; ready(); });
    var pic = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp" });
    var sendBtn = h("button", { class: "btn", type: "button", disabled: true, text: "> POST FOR REVIEW" });
    var bar = h("i"), prog = h("div", { class: "prog", hidden: true }, bar);
    var t = termsBlock(ready), ts = h("div");
    function ready() { sendBtn.disabled = !(t.cb.checked && tsToken && body.value.trim()); }
    sendBtn.addEventListener("click", function () {
      err.textContent = "";
      var name = $("p-name").value.trim(); if (!name) { err.textContent = "Add your name."; return; }
      var f = pic.files[0] || null;
      sendBtn.disabled = true;
      call({ kind: "post", token: tsToken, terms_version: D.terms.version, body: body.value.trim(), author_name: name, ig_handle: $("p-ig").value.trim(),
        image: f ? { name: f.name, size: f.size, type: f.type } : null })
        .then(function (r) { if (f && r.upload_url) { prog.hidden = false; return putFile(r.upload_url, f, bar); } })
        .then(function () { done("Posted for review. It shows up in #feed once it's approved."); })
        .catch(function (e) { err.textContent = e.message; prog.hidden = true; if (tsWidget != null && window.turnstile) window.turnstile.reset(tsWidget); tsToken = ""; ready(); });
    });
    shell("post to the vamp network", [
      h("p", { class: "dim", text: "Posts are reviewed before they go live." }),
      field("p-body", "What's up?", body), count,
      field("p-pic", "Picture (optional)", pic, "JPG, PNG or WEBP, up to 10 MB."),
      field("p-name", "Your name", h("input", { type: "text", maxlength: "80", autocomplete: "nickname" })),
      field("p-ig", "Instagram handle", h("input", { type: "text", maxlength: "31", placeholder: "@yourhandle", autocapitalize: "off", spellcheck: "false" }), "Optional."),
      t.el, h("div", { class: "fld" }, h("span", { class: "hint", text: "SPAM CHECK" }), ts), prog, err, sendBtn]);
    turnstileInto(ts, "post", ready);
    body.focus();
  }
  $("up").addEventListener("click", function () { openUpload(); });
  $("post").addEventListener("click", function () { openPost(); });

  // drag a file anywhere
  var dragDepth = 0, drop = $("drop");
  window.addEventListener("dragenter", function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") > -1) { dragDepth++; drop.hidden = false; } });
  window.addEventListener("dragleave", function () { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) drop.hidden = true; });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) {
    e.preventDefault(); dragDepth = 0; drop.hidden = true;
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f && !dlg.open) openUpload(f);
  });

  // ---------- start ----------
  render(true);
  load().then(function () { render(true); });
  function refresh() { if (document.visibilityState === "visible" && !dlg.open) load().then(function (changed) { if (changed) render(true); }); }
  setInterval(refresh, C.refreshMs || 30000);
  document.addEventListener("visibilitychange", refresh);
})();
