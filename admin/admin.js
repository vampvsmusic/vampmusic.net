(function () {
  "use strict";
  if (window.top !== window.self) return; // never runs inside another site
  var C = window.VAMPNET || {}, BASE = C.supabaseUrl, KEY = C.publishableKey, KS = "vampadm";
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, attrs) {
    var el = document.createElement(tag), k, i;
    attrs = attrs || {};
    for (k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") el.textContent = attrs[k];
      else if (k === "on") { for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]); }
      else if (k === "class") el.className = attrs[k];
      else el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) return c.forEach(function (x) { add(el, x); }); el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); }
  function show(nodes) { var v = $("view"); v.textContent = ""; add(v, nodes); }
  function when(d) { return new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
  function handle(s) { return (s || "").replace(/^@+/, "").replace(/[^A-Za-z0-9._]/g, ""); }

  // ---------- session (Supabase email sign-in link) ----------
  function load() { try { return JSON.parse(localStorage.getItem(KS) || "null"); } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(KS, JSON.stringify(s)); } catch (e) {} }
  function signOut() { try { localStorage.removeItem(KS); } catch (e) {} location.reload(); }
  var S = load();
  (function fromHash() {
    var q = new URLSearchParams(location.hash.replace(/^#/, ""));
    if (q.get("access_token")) {
      S = { access_token: q.get("access_token"), refresh_token: q.get("refresh_token"), expires_at: Date.now() / 1000 + Number(q.get("expires_in") || 3600) };
      save(S);
    } else if (q.get("error_description")) {
      S = null; window.__authErr = q.get("error_description");
    }
    if (location.hash) history.replaceState(null, "", location.pathname);
  })();
  function refresh() {
    if (!S || !S.refresh_token) return Promise.reject(new Error("signed out"));
    if (S.expires_at - Date.now() / 1000 > 120) return Promise.resolve();
    return fetch(BASE + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: S.refresh_token }) })
      .then(function (r) { if (!r.ok) throw new Error("Session expired. Sign in again."); return r.json(); })
      .then(function (j) { S = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Date.now() / 1000 + j.expires_in }; save(S); });
  }
  function api(method, path, body, extra) {
    return refresh().then(function () {
      return fetch(BASE + path, { method: method, headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + S.access_token, "Content-Type": "application/json", Prefer: "return=representation" }, extra || {}), body: body ? JSON.stringify(body) : undefined });
    }).then(function (r) {
      return r.text().then(function (t) { var j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && (j.message || j.msg || j.error)) || ("Error " + r.status)); return j; });
    });
  }
  var rest = function (m, p, b) { return api(m, "/rest/v1/" + p, b); };

  function signInView() {
    var email = h("input", { type: "email", id: "em", autocomplete: "email", required: true });
    var msg = h("p", { role: "status", class: "dim", text: window.__authErr || "" });
    var b = h("button", { class: "btn", type: "button", text: "> EMAIL ME A SIGN-IN LINK" });
    b.addEventListener("click", function () {
      var e = email.value.trim(); if (!e) { msg.textContent = "Enter your email."; return; }
      b.disabled = true; msg.textContent = "Sending…";
      fetch(BASE + "/auth/v1/otp?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email: e, create_user: true }) })
        .then(function (r) { if (!r.ok) return r.json().then(function (j) { throw new Error(j.msg || j.message || "Couldn't send it."); }); msg.textContent = "Check " + e + " for the link. Open it on this device."; })
        .catch(function (x) { msg.textContent = x.message; b.disabled = false; });
    });
    show([h("h1", { text: "admin" }), h("p", { class: "lead", text: "Only VAMP admin emails can get in." }),
      h("div", { class: "fld" }, h("label", { for: "em", text: "Email" }), email), b, msg]);
  }

  // ---------- views ----------
  var tab = "queue";
  function nav() {
    return h("div", { class: "ftabs", role: "group", "aria-label": "Admin sections" }, [["queue", "review queue"], ["news", "post news"], ["people", "add person"], ["missions", "championships"], ["rewards", "rewards"]].map(function (t) {
      return h("button", { type: "button", "aria-pressed": tab === t[0] ? "true" : "false", on: { click: function () { tab = t[0]; route(); } }, text: t[1] });
    }), h("span", { class: "sp" }), h("button", { type: "button", on: { click: signOut }, text: "sign out" }));
  }
  function signedUrl(path) {
    return api("POST", "/storage/v1/object/sign/inbox/" + path.split("/").map(encodeURIComponent).join("/"), { expiresIn: 3600 })
      .then(function (j) { return BASE + "/storage/v1" + j.signedURL; });
  }
  function setStatus(table, id, status, note) {
    var body = { status: status }; if (note) body.review_notes = note;
    return rest("PATCH", table + "?id=eq." + encodeURIComponent(id), body);
  }
  function decide(row, table, card) {
    var reason = h("input", { type: "text", "aria-label": "Reason (optional, private)", placeholder: "reason (optional, private)", maxlength: "200" });
    var go = function (st) { return function () { card.style.opacity = ".5"; setStatus(table, row.id, st, reason.value.trim()).then(function () { card.remove(); }).catch(function (e) { card.style.opacity = ""; alertIn(card, e.message); }); }; };
    return h("div", { class: "acts2" },
      h("button", { class: "btn ok", type: "button", on: { click: go("approved") }, text: "✓ APPROVE" }),
      h("button", { class: "btn no", type: "button", on: { click: go("rejected") }, text: "✕ REJECT" }), reason);
  }
  function alertIn(el, t) { el.appendChild(h("p", { class: "fld err", role: "alert", text: t })); }

  function queue() {
    show([nav(), h("p", { class: "dim", text: "loading the queue…" })]);
    Promise.all([
      rest("GET", "uploads?select=id,type_slug,title,creator_name,ig_handle,city,mission_id,extra,file_path,mime,size_bytes,created_at,profile_id&status=eq.pending&order=created_at"),
      rest("GET", "posts?select=id,body,image_path,author_name,ig_handle,created_at&status=eq.pending&order=created_at"),
      rest("GET", "claims?select=id,ig_handle,display_name,role,city,note,code,created_at&status=eq.pending&order=created_at"),
      rest("GET", "missions?select=id,title")
    ]).then(function (r) {
      var ups = r[0], posts = r[1], claims = r[2], ms = {}; r[3].forEach(function (m) { ms[m.id] = m.title; });
      var list = h("div", { class: "adm-q" });
      ups.forEach(function (u) {
        var card = h("article", { class: "adm-item" });
        var player = h("div");
        var listen = h("button", { class: "btn ghost", type: "button", text: "▶ LISTEN" });
        listen.addEventListener("click", function () { listen.disabled = true; signedUrl(u.file_path).then(function (src) { player.textContent = ""; player.appendChild(h("audio", { controls: true, src: src, autoplay: true })); listen.remove(); }).catch(function (e) { alertIn(card, e.message); }); });
        add(card, [h("b", { text: (u.type_slug || "").toUpperCase() + " · " + u.title }),
          h("div", { class: "meta", text: [u.creator_name, u.ig_handle ? "@" + u.ig_handle : null, u.city, u.extra && u.extra.bpm ? u.extra.bpm + " BPM" : null, u.mission_id ? "entry: " + (ms[u.mission_id] || "championship") : null, Math.round((u.size_bytes || 0) / 104857.6) / 10 + " MB", when(u.created_at)].filter(Boolean).join(" · ") }),
          listen, player, decide(u, "uploads", card)]);
        list.appendChild(card);
      });
      posts.forEach(function (p) {
        var card = h("article", { class: "adm-item" });
        add(card, [h("b", { text: "POST · " + p.author_name + (p.ig_handle ? " @" + p.ig_handle : "") }), h("p", { style: "margin:0;white-space:pre-wrap", text: p.body }), h("div", { class: "meta", text: when(p.created_at) })]);
        if (p.image_path) { var slot = h("div"); card.appendChild(slot); signedUrl(p.image_path).then(function (src) { slot.appendChild(h("img", { src: src, alt: "Attached picture" })); }).catch(function () {}); }
        card.appendChild(decide(p, "posts", card));
        list.appendChild(card);
      });
      claims.forEach(function (c) {
        var card = h("article", { class: "adm-item" });
        var verify = h("button", { class: "btn ok", type: "button", text: "✓ VERIFY" });
        verify.addEventListener("click", function () { card.style.opacity = ".5"; verifyClaim(c).then(function () { card.remove(); }).catch(function (e) { card.style.opacity = ""; alertIn(card, e.message); }); });
        var no = h("button", { class: "btn no", type: "button", text: "✕ REJECT" });
        no.addEventListener("click", function () { card.style.opacity = ".5"; rest("PATCH", "claims?id=eq." + c.id, { status: "rejected", reviewed_at: new Date().toISOString() }).then(function () { card.remove(); }); });
        add(card, [h("b", { text: "CLAIM · " + c.display_name + " · @" + c.ig_handle }),
          h("div", { class: "meta", text: [c.role, c.city, when(c.created_at)].filter(Boolean).join(" · ") }),
          h("p", { style: "margin:0" }, "Verify only after @" + c.ig_handle + " DMs ", h("b", { text: c.code }), " to @" + (C.igAccount || "vampmusicnetwork") + "."),
          h("div", { class: "acts2" }, verify, no)]);
        list.appendChild(card);
      });
      var total = ups.length + posts.length + claims.length;
      show([nav(), h("h1", null, "review queue", h("span", { class: "count", text: total + " waiting" })),
        total ? list : h("p", { class: "empty", text: "All clear. Nothing waiting." })]);
    }).catch(fail);
  }
  function verifyClaim(c) {
    var now = new Date().toISOString(), m = /claims profile ([0-9a-f-]{36})/.exec(c.note || "");
    var find = m ? rest("GET", "profiles?select=id&id=eq." + m[1]) : rest("GET", "profiles?select=id&ig_handle=ilike." + encodeURIComponent(handle(c.ig_handle)));
    return find.then(function (rows) {
      if (rows && rows.length) return rest("PATCH", "profiles?id=eq." + rows[0].id, { verified: true, verified_at: now, ig_handle: handle(c.ig_handle) }).then(function (x) { return x[0]; });
      return rest("POST", "profiles", { role: c.role, display_name: c.display_name, ig_handle: handle(c.ig_handle), city: c.city, verified: true, verified_at: now, status: "approved" }).then(function (x) { return x[0]; });
    }).then(function (p) {
      return rest("PATCH", "claims?id=eq." + c.id, { status: "approved", profile_id: p.id, reviewed_at: now });
    });
  }

  function newsView() {
    var folder = h("select", { id: "n-f" }, h("option", { value: "news", text: "#news" }), h("option", { value: "instructions-and-updates", text: "#instructions-and-updates" }));
    var t = h("input", { type: "text", id: "n-t", maxlength: "120" }), b = h("textarea", { id: "n-b", rows: "8" }), pin = h("input", { type: "checkbox", id: "n-p" });
    var msg = h("p", { role: "status", class: "dim" }), go = h("button", { class: "btn", type: "button", text: "> POST IT" });
    go.addEventListener("click", function () {
      if (!t.value.trim() || !b.value.trim()) { msg.textContent = "Add a title and some text."; return; }
      go.disabled = true;
      rest("POST", "announcements", { folder_slug: folder.value, title: t.value.trim(), body_md: b.value.trim(), pinned: pin.checked, published: true })
        .then(function () { msg.textContent = "Posted. It shows on the site within 2 minutes, or right away on reload."; t.value = ""; b.value = ""; go.disabled = false; })
        .catch(function (e) { msg.textContent = e.message; go.disabled = false; });
    });
    show([nav(), h("h1", { text: "post news" }),
      h("div", { class: "fld" }, h("label", { for: "n-f", text: "Channel" }), folder),
      h("div", { class: "fld" }, h("label", { for: "n-t", text: "Title" }), t),
      h("div", { class: "fld" }, h("label", { for: "n-b", text: "Text (blank line = new paragraph, **bold**)" }), b),
      h("label", { class: "chk", for: "n-p" }, pin, "Pin it to the top"), go, msg]);
  }

  function peopleView() {
    var role = h("select", { id: "p-r" }, ["artist", "producer", "studio", "sponsor", "influencer", "member"].map(function (r) { return h("option", { value: r, text: r }); }));
    var f = {};
    ["name", "ig", "city", "bio"].forEach(function (k) { f[k] = k === "bio" ? h("textarea", { id: "p-" + k, rows: "3" }) : h("input", { type: "text", id: "p-" + k }); });
    var feat = h("input", { type: "checkbox", id: "p-feat" }), ver = h("input", { type: "checkbox", id: "p-ver" });
    var msg = h("p", { role: "status", class: "dim" }), go = h("button", { class: "btn", type: "button", text: "> ADD TO THE NETWORK" });
    go.addEventListener("click", function () {
      if (!f.name.value.trim()) { msg.textContent = "Add a name."; return; }
      go.disabled = true;
      rest("POST", "profiles", { role: role.value, display_name: f.name.value.trim(), ig_handle: handle(f.ig.value) || null, city: f.city.value.trim() || null, bio: f.bio.value.trim() || null, featured: feat.checked, verified: ver.checked, verified_at: ver.checked ? new Date().toISOString() : null, status: "approved" })
        .then(function () { msg.textContent = "Added."; Object.keys(f).forEach(function (k) { f[k].value = ""; }); go.disabled = false; })
        .catch(function (e) { msg.textContent = e.message; go.disabled = false; });
    });
    show([nav(), h("h1", { text: "add person" }),
      h("div", { class: "fld" }, h("label", { for: "p-r", text: "Role" }), role),
      h("div", { class: "fld" }, h("label", { for: "p-name", text: "Name" }), f.name),
      h("div", { class: "fld" }, h("label", { for: "p-ig", text: "Instagram handle" }), f.ig),
      h("div", { class: "fld" }, h("label", { for: "p-city", text: "City" }), f.city),
      h("div", { class: "fld" }, h("label", { for: "p-bio", text: "Bio" }), f.bio),
      h("label", { class: "chk", for: "p-feat" }, feat, "Featured"),
      h("label", { class: "chk", for: "p-ver" }, ver, "Verified (only if you know it's really them)"), go, msg]);
  }

  function missionsView() {
    show([nav(), h("p", { class: "dim", text: "loading…" })]);
    rest("GET", "missions?select=id,slug,title,opens_at,closes_at,published&order=closes_at.desc").then(function (ms) {
      show([nav(), h("h1", { text: "championships" }), h("p", { class: "dim", text: "New championships: add a row in Supabase (missions table) for now." }),
        h("div", { class: "adm-q" }, ms.map(function (m) {
          var card = h("article", { class: "adm-item" }), open = Date.now() < Date.parse(m.closes_at);
          var pub = h("button", { class: "btn ghost", type: "button", text: m.published ? "HIDE FROM SITE" : "SHOW ON SITE" });
          pub.addEventListener("click", function () { rest("PATCH", "missions?id=eq." + m.id, { published: !m.published }).then(missionsView).catch(function (e) { alertIn(card, e.message); }); });
          var close = open ? h("button", { class: "btn no", type: "button", text: "CLOSE ENTRIES NOW" }) : null;
          if (close) close.addEventListener("click", function () { rest("PATCH", "missions?id=eq." + m.id, { closes_at: new Date().toISOString() }).then(missionsView).catch(function (e) { alertIn(card, e.message); }); });
          add(card, [h("b", { text: m.title }), h("div", { class: "meta", text: when(m.opens_at) + " → " + when(m.closes_at) + " · " + (m.published ? "on site" : "hidden") }), h("div", { class: "acts2" }, pub, close)]);
          return card;
        }))]);
    }).catch(fail);
  }
  function newCode() { // no 0/O/1/I so it's easy to read out at a front desk
    var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(6));
    return "VAMP-" + Array.from(b, function (x) { return abc[x % abc.length]; }).join("");
  }
  var AGREED = (C.rewardStudios || []).filter(function (s) { return s.agreed; });
  function studioPick() { return h("select", { "aria-label": "Studio" }, AGREED.map(function (s) { return h("option", { value: s.name, text: s.name }); })); }
  function saveCard(c, p, q) {
    var st = (C.rewardStudios || []).filter(function (s) { return s.name === c.studio; })[0] || {};
    return VAMPCARD.draw({ artist: p.display_name, ig: handle(p.ig_handle), reward: q.reward, studio: c.studio, city: st.city, code: c.code, expires: c.expires_at, winner: c.quest_slug === "mission-win" })
      .then(function (cv) { var a = h("a", { href: cv.toDataURL("image/png"), download: c.code + ".png" }); document.body.appendChild(a); a.click(); a.remove(); });
  }
  function rewardsView() {
    show([nav(), h("p", { class: "dim", text: "loading…" })]);
    Promise.all([
      rest("GET", "quests?select=*&enabled=eq.true&reward_kind=eq.studio&order=sort_order"),
      rest("GET", "profiles?select=id,role,display_name,ig_handle,verified&status=eq.approved&role=in.(artist,producer)"),
      rest("GET", "uploads?select=type_slug,creator_name,ig_handle,profile_id,extra,created_at&status=eq.approved&order=created_at.desc&limit=1000"),
      rest("GET", "reward_codes?select=*&order=issued_at.desc")
    ]).then(function (r) {
      var qs = r[0], ps = r[1], codes = r[3], byId = {}, qBy = {}, earned = [];
      ps.forEach(function (p) { byId[p.id] = p; }); qs.forEach(function (q) { qBy[q.slug] = q; });
      ps.forEach(function (p) {
        var s = VAMPQ.stats(p, r[2], []);
        qs.forEach(function (q) { if (q.reward_live && q.role === p.role && VAMPQ.done(q, s) && !codes.some(function (c) { return c.quest_slug === q.slug && c.profile_id === p.id; })) earned.push([p, q]); });
      });
      var used = codes.filter(function (c) { return c.used_at; }).length;
      show([nav(), h("h1", { text: "rewards" }),
        h("p", { class: "lead", text: codes.length + " codes sent, " + used + " used. Send a card only after they DM you from their verified Instagram." }),
        h("h2", { class: "sec", text: "//01 earned, no code yet" }),
        earned.length ? h("div", { class: "adm-q" }, earned.map(function (e) {
          var card = h("article", { class: "adm-item" }), st = studioPick(), b = h("button", { class: "btn ok", type: "button", disabled: !e[0].verified || !AGREED.length, text: !e[0].verified ? "NOT VERIFIED YET" : AGREED.length ? "MAKE CODE" : "NO STUDIO HAS AGREED YET" });
          b.addEventListener("click", function () { b.disabled = true; rest("POST", "reward_codes", { quest_slug: e[1].slug, profile_id: e[0].id, code: newCode(), studio: st.value }).then(rewardsView).catch(function (x) { b.disabled = false; alertIn(card, x.message); }); });
          add(card, [h("b", { text: e[0].display_name + " · @" + (e[0].ig_handle || "?") }), h("div", { class: "meta", text: e[1].title + " · " + e[1].reward }), h("div", { class: "acts2" }, AGREED.length ? st : null, b)]);
          return card;
        })) : h("p", { class: "empty", text: "Nobody waiting." }),
        h("h2", { class: "sec", text: "//02 codes" }),
        codes.length ? h("div", { class: "adm-q" }, codes.map(function (c) {
          var p = byId[c.profile_id] || {}, q = qBy[c.quest_slug] || {}, late = !c.used_at && Date.parse(c.expires_at) < Date.now(), card = h("article", { class: "adm-item" });
          var b = c.used_at || late ? null : h("button", { class: "btn ghost", type: "button", text: "MARK USED" });
          if (b) b.addEventListener("click", function () { b.disabled = true; rest("PATCH", "reward_codes?id=eq." + c.id, { used_at: new Date().toISOString() }).then(rewardsView).catch(function (x) { b.disabled = false; alertIn(card, x.message); }); });
          var sv = c.used_at || late ? null : h("button", { class: "btn", type: "button", on: { click: function () { saveCard(c, p, q).catch(function (x) { alertIn(card, x.message); }); } }, text: "SAVE CARD" });
          add(card, [h("b", { text: c.code }), h("div", { class: "meta", text: [p.display_name, q.reward || c.quest_slug, c.studio, c.used_at ? "used " + when(c.used_at) : late ? "expired" : "good until " + when(c.expires_at)].filter(Boolean).join(" · ") }), b ? h("div", { class: "acts2" }, sv, b) : null]);
          return card;
        })) : h("p", { class: "empty", text: "No codes yet." }),
        winnerBox(ps, qBy["mission-win"]),
        h("h2", { class: "sec", text: "//03 studio rewards" }),
        h("div", { class: "adm-q" }, qs.map(function (q) {
          var card = h("article", { class: "adm-item" }), b = h("button", { class: "btn ghost", type: "button", text: q.reward_live ? "TURN OFF" : "TURN ON" });
          b.addEventListener("click", function () { b.disabled = true; rest("PATCH", "quests?slug=eq." + q.slug, { reward_live: !q.reward_live }).then(rewardsView).catch(function (x) { b.disabled = false; alertIn(card, x.message); }); });
          add(card, [h("b", { text: q.title + " · " + q.reward }), h("div", { class: "meta", text: q.reward_live ? "live: artists can ask for it" : "off: shows as coming soon. Turn on once a studio agrees in writing." }), h("div", { class: "acts2" }, b)]);
          return card;
        }))]);
    }).catch(fail);
  }
  function winnerBox(ps, q) {
    if (!q || !q.reward_live || !AGREED.length) return null;
    var who = h("select", { "aria-label": "Winner" }, ps.filter(function (p) { return p.verified; }).map(function (p) { return h("option", { value: p.id, text: p.display_name }); })), st = studioPick(), box = h("div", { class: "adm-item" });
    var b = h("button", { class: "btn ok", type: "button", disabled: !who.options.length, text: "MAKE WINNER CODE" });
    b.addEventListener("click", function () { b.disabled = true; rest("POST", "reward_codes", { quest_slug: "mission-win", profile_id: who.value, code: newCode(), studio: st.value }).then(rewardsView).catch(function (x) { b.disabled = false; alertIn(box, x.message); }); });
    add(box, [h("b", { text: "Championship winner · " + q.reward }), h("div", { class: "acts2" }, who, st, b)]);
    return box;
  }
  function fail(e) { show([nav(), h("p", { class: "fld err", role: "alert", text: e.message })]); }
  function route() { ({ queue: queue, news: newsView, people: peopleView, missions: missionsView, rewards: rewardsView })[tab](); }

  // ---------- start ----------
  if (!S) return signInView();
  rest("GET", "admins?select=email").then(function (rows) {
    if (!rows || !rows.length) { show([h("h1", { text: "not an admin" }), h("p", { text: "This email isn't on the VAMP admin list." }), h("button", { class: "btn", type: "button", on: { click: signOut }, text: "SIGN OUT" })]); return; }
    $("who").textContent = rows[0] ? "" : "";
    route();
  }).catch(function (e) { if (/expired|signed out|JWT/i.test(e.message)) { try { localStorage.removeItem(KS); } catch (x) {} S = null; signInView(); } else fail(e); });
})();
