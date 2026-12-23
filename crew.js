// THE VAMP CREW: who pops in, when, and when two of them start talking. Words live in crew-lines.js.
// Rules borrowed from games: the line that fits the moment best wins, nobody repeats until their deck runs out,
// one voice at a time, and if you do something the chat just drops.
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K || !window.VAMPY) return;
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // every character has one spot on the screen that's theirs
  var SPOT = { girl: "b r", humpy: "b l", silver: "b m", dino: "b n", rex: "l", fang: "r", dreads: "t", spirit: "f" };
  var GAP = 70000, FIRST = 9000, STAY = 5200, JOIN = 6500, CHATAT = 4500, MAX = 10; // ms between surprise visits, first visit, how long they hang, second person, chat, visits per page load
  var CHANCE = { play: .75, end: .6, light: .8, vamp: .8, replay: .9, color: .55, sent: 1, studios: .7, people: .5, missions: .6, back: 1 };
  var BIG = { sent: 1 }; // rare moments that matter: whoever is on screen steps out, no waiting, and they show on chill too
  var stage = document.createElement("div"); stage.className = "crew"; document.body.appendChild(stage);
  var here = [], state = {}, lastAt = 0, visits = 0, chat = null, song = null, tick = 0, quietTo = 0, mode = store("vamp-crew") || "on";
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------- picking a line ----------
  var used = {}; try { used = JSON.parse(store("vamp-crew-said") || "{}"); } catch (e) {}
  function facts() { var f = {}, k; for (k in state) f[k] = state[k]; var h = new Date().getHours(); if (h >= 23 || h < 5) f.night = 1; if (song && song.bpm) f.bpm = 1; if (song && song.key) f.key = 1; if (song && song.type) f[song.type] = 1; return f; }
  function fill(s, extra) { // returns null when we don't actually know the fact
    var v = { title: song && song.title, name: song && song.name, bpm: song && song.bpm && song.bpm + " BPM", key: song && song.key, spot: extra && extra.spot, color: extra && extra.color }, ok = true;
    var out = s.replace(/\{(\w+)\}/g, function (_, k) { if (!v[k]) ok = false; return v[k]; }); return ok ? out : null;
  }
  function fits(when, f) { return !when || when.split("+").every(function (w) { return f[w]; }); }
  function deck(list, id) { // unused ones first; when they're all used, start the deck over
    var fresh = list.filter(function (x) { return !used[id(x)]; });
    if (!fresh.length) { list.forEach(function (x) { delete used[id(x)]; }); fresh = list; }
    var x = pick(fresh); used[id(x)] = 1; store("vamp-crew-said", JSON.stringify(used)); return x;
  }
  function inWay(who) { // how much of a waveform on screen this person and their bubble would cover
    var pads = document.querySelectorAll(".wv-pad"), n = 0; if (!pads.length) return 0;
    var d = el("div", "cw ghost at-" + SPOT[who].split(" ").join(" at-")), a = el("div", "cw-pic"), b = el("div", "cw-say"); b.appendChild(el("b", "", "NAME")); b.appendChild(el("p", "", "Something about this long, give or take a word or two here."));
    d.appendChild(a); d.appendChild(b); stage.appendChild(d); var rs = [a.getBoundingClientRect(), b.getBoundingClientRect()]; d.remove();
    pads.forEach(function (p) { var q = p.getBoundingClientRect(); rs.forEach(function (r) { n += Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * Math.max(0, Math.min(r.bottom, q.bottom, innerHeight) - Math.max(r.top, q.top)); }); });
    return n;
  }
  function lineFor(moment, extra, who) {
    var f = facts(); f[moment] = 1;
    var l = K.LINES.filter(function (x) { return (!who || x[0] === who) && x[1].split("+").indexOf(moment) > -1 && fits(x[1], f) && fill(x[2], extra) && !here.some(function (p) { return p.who === x[0] && p.who !== who; }); });
    if (!who && l.length) { // whoever's spot is out of the way of the song gets to go
      var cost = {}; l.forEach(function (x) { if (!(x[0] in cost)) cost[x[0]] = inWay(x[0]); }); var low = Math.min.apply(null, Object.keys(cost).map(function (k) { return cost[k]; }));
      l = l.filter(function (x) { return cost[x[0]] <= low + 1500; });
    }
    var fresh = l.filter(function (x) { return !used[x[2]]; }); if (fresh.length) l = fresh;
    var top = Math.max.apply(null, l.map(function (x) { return x[1].split("+").length; }).concat([0]));
    if (Math.random() < .7) l = l.filter(function (x) { return x[1].split("+").length === top; }); // the closest fit usually wins
    return l.length ? deck(l, function (x) { return x[2]; }) : null;
  }

  // ---------- beat: heads drop on the beat when we know the tempo ----------
  function beat() { var b = window.VAMPBEAT && window.VAMPBEAT(); if (b) return b; return { phase: performance.now() / 750, on: false }; }

  // ---------- one person on screen ----------
  function Person(who) {
    var c = K.CAST[who], spot = SPOT[who].split(" "), box = el("div", "cw at-" + spot.join(" at-")), pic = el("button", "cw-pic"), cv = el("canvas"), say = el("div", "cw-say"), nm = el("b", "", c.name), tx = el("p"), x = el("button", "cw-x", "✕"), g = cv.getContext("2d");
    box.dataset.who = who; cv.width = cv.height = 72; cv.setAttribute("aria-hidden", "true"); pic.type = x.type = "button";
    pic.setAttribute("aria-label", c.name + ". Tap to talk"); x.setAttribute("aria-label", "Send them off"); say.hidden = true;
    pic.appendChild(cv); say.appendChild(nm); say.appendChild(tx); say.appendChild(x); box.appendChild(pic); box.appendChild(say); stage.appendChild(box);
    var p = { who: who, box: box, born: Date.now(), mood: "idle", talking: false, leaveAt: Infinity, emote: 0, emoteTo: 0, blink: 0, typing: 0, said: 0 };
    var s = window.VAMPY.sheet(), row = window.VAMPY.rows[who] * window.VAMPY.cols, last = -1;
    p.frame = function (now) {
      var b = beat(), n, q = b.phase - Math.floor(b.phase);
      if (CALM) n = p.talking ? 3 : 0;
      else if (p.emote && now < p.emoteTo) n = 7 + (p.emote - 1) * 4 + Math.floor(b.phase * 2) % 4;
      else if (p.talking) n = [3, 0, 4, 1][Math.floor(now / 105) % 4];
      else { if (now > p.blink) p.blink = now + 2600 + Math.random() * 3200; n = p.blink - now > 5600 ? 0 : p.blink - now < 130 ? 2 : q < .45 ? 1 : 0; }
      if (n === last || !s.ok) return; last = n; g.clearRect(0, 0, 72, 72); g.drawImage(s.img, n * 72, window.VAMPY.rows[who] * 72, 72, 72, 0, 0, 72, 72);
    };
    p.say = function (text, em, done) {
      clearInterval(p.typing); p.leaveAt = Infinity; p.said++;
      if (em) { p.emote = em; p.emoteTo = performance.now() + 99999; }
      if (text === "...") { say.hidden = false; tx.textContent = "..."; p.talking = false; later(function () { if (done) done(); }, 1500); return; }
      say.hidden = false; tx.textContent = ""; tell(c.name + ": " + text); p.talking = !em || em === 0; var n = 0;
      function over() { clearInterval(p.typing); p.talking = false; tx.textContent = text; p.emoteTo = performance.now() + 2600; later(function () { if (done) done(); }, 1300 + text.length * 34); }
      if (CALM) { over(); return; }
      p.typing = setInterval(function () { tx.textContent = text.slice(0, ++n); if (n >= text.length) over(); }, c.speed);
    };
    p.hush = function () { say.hidden = true; clearInterval(p.typing); p.talking = false; };
    p.go = function () { if (p.gone) return; p.gone = true; clearInterval(p.typing); say.hidden = true; box.classList.add("out"); here = here.filter(function (q) { return q !== p; }); if (chat && chat.with.indexOf(who) > -1) chat = null; setTimeout(function () { box.remove(); }, 260); };
    pic.addEventListener("click", function () { if (chat || p.typing && p.talking) { return; } var l = lineFor("poke", null, who); p.say(l ? l[2] : "Hm?", 1 + Math.floor(Math.random() * 3), function () { p.leaveAt = Date.now() + 2500; }); });
    x.addEventListener("click", function () { here.slice().forEach(function (q) { q.go(); }); quietTo = Date.now() + 180000; });
    var bar = document.querySelector(".top"); stage.style.setProperty("--bar", Math.max(0, bar ? Math.round(bar.getBoundingClientRect().bottom) : 0) + "px"); // hang under the bar, never over it
    here.push(p);
    if (here.length === 2 && innerWidth < 700) { // two bottom people on a phone: scoot to the corners so nobody's on top of anybody
      var o = ["humpy", "silver", "dino", "girl"], d = here.filter(function (q) { return o.indexOf(q.who) > -1; }).sort(function (a, b) { return o.indexOf(a.who) - o.indexOf(b.who); });
      here.forEach(function (q) { if (q.who === "fang" && here.some(function (z) { return z.who === "spirit"; })) q.box.classList.add("duo-low"); });
      if (d.length === 2) { d[0].box.classList.add("duo-l"); d[1].box.classList.add("duo-r"); }
    }
    lastAt = Date.now(); visits++; loop(); return p;
  }
  var timers = [];
  function later(f, ms) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); f(); }, ms); timers.push(t); }
  var live = el("div", "sr"); live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
  function tell(t) { live.textContent = t; }

  // ---------- when it's okay to show up ----------
  function ok() {
    var a = document.activeElement, pal = document.getElementById("colors");
    return mode !== "off" && document.visibilityState === "visible" && !window.VAMPY.busy() && !document.querySelector("dialog[open]") && (!pal || pal.hidden) && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && Date.now() > quietTo;
  }
  function visit(moment, extra) {
    if (!ok() || here.length || visits >= MAX) return false;
    var l = lineFor(moment, extra); if (!l) return false;
    var p = Person(l[0]); later(function () { if (!p.gone) p.say(fill(l[2], extra) || "...", l[3] || 0, function () { p.leaveAt = Date.now() + STAY + (song && song.on ? 6000 : 0); maybeJoin(p, extra); }); }, 420);
    return true;
  }
  function chatFor(a, b, extra) {
    var f = facts(), l = K.CHATS.filter(function (c) { return c.with.indexOf(a) > -1 && (!b || c.with.indexOf(b) > -1) && fits(c.when, f) && c.talk.every(function (t) { return fill(t[1], extra); }); });
    var fresh = l.filter(function (c) { return !used[c.talk[0][1]]; }); if (fresh.length) l = fresh; else if (!b) return null;
    var tight = l.filter(function (c) { return c.when; }); if (tight.length && Math.random() < .7) l = tight;
    return l.length ? deck(l, function (c) { return c.talk[0][1]; }) : null;
  }
  function maybeJoin(p, extra) { // somebody else walks in, and after a moment they get to talking
    if (mode !== "on" || Math.random() > .6) return;
    var c = chatFor(p.who, null, extra); if (!c) return;
    var other = c.with[0] === p.who ? c.with[1] : c.with[0]; p.leaveAt = Infinity;
    later(function () {
      if (p.gone) return; if (!ok()) { p.leaveAt = Date.now() + 1500; return; }
      p.hush(); if (Math.random() < .5) { p.emote = 1 + Math.floor(Math.random() * 3); p.emoteTo = performance.now() + 3500; }
      var q = Person(other); q.emote = 1 + Math.floor(Math.random() * 3); q.emoteTo = performance.now() + 3200;
      stage.classList.add("two");
      later(function () { if (p.gone || q.gone) { [p, q].forEach(function (z) { if (!z.gone) z.leaveAt = Date.now() + 1200; }); return; } talk(c, p, q, extra); }, CHATAT);
    }, JOIN - 3500);
  }
  function talk(c, p, q, extra) {
    chat = c; var by = {}; by[p.who] = p; by[q.who] = q; var i = 0;
    (function next() {
      if (chat !== c) { [p, q].forEach(function (z) { z.leaveAt = Date.now() + 900; }); return; }
      if (i >= c.talk.length) { chat = null; p.leaveAt = Date.now() + 2600; q.leaveAt = Date.now() + 3600; return; }
      var t = c.talk[i++], a = by[t[0]], b = a === p ? q : p; b.hush(); b.box.classList.remove("on"); a.box.classList.add("on");
      a.say(fill(t[1], extra), 0, function () { later(next, t[2] === "cut" || (c.talk[i] && c.talk[i][2] === "cut") ? 60 : 380 + Math.random() * 500); });
    })();
  }

  // ---------- the clock ----------
  function loop() { if (tick) return; (function f(now) { tick = here.length ? requestAnimationFrame(f) : 0; here.forEach(function (p) { p.frame(now); if (Date.now() > p.leaveAt) p.go(); }); if (here.length < 2) stage.classList.remove("two"); })(performance.now()); }
  function moment(type, d) { // something just happened
    d = d || {};
    if (type === "play" && d.song) { song = d.song; song.on = true; } if (type === "end" || type === "stop") { if (song) song.on = false; }
    if (type === "stop") return;
    if (type === "vote") { if (chat) quiet(); return; } // a chat drops when you vote. one person hanging out can stay
    state = {}; state[type] = 1; if (song && song.on) state.play = 1; setTimeout(function () { delete state[type]; }, 20000);
    if (BIG[type]) { later(function () { when(type, d, Date.now() + 90000); }, 700); return; }
    if (here.length) return;
    var soon = Date.now() - lastAt < (type === "replay" ? 6000 : 22000); if (soon || mode === "chill") return;
    if (Math.random() < (CHANCE[type] || .5)) later(function () { when(type, d, Date.now() + 90000); }, type === "play" ? 2600 : 700);
  }
  function when(type, d, until) { // sending something leaves a "got it" box open, so hold that one until it's closed
    if (BIG[type] && document.querySelector("dialog[open]")) { if (Date.now() < until) setTimeout(function () { when(type, d, until); }, 500); return; }
    if (!BIG[type]) { visit(type, d); return; }
    state[type] = 1; var wait = here.length ? 1000 : 0; if (wait) quiet();
    later(function () { visits = Math.min(visits, MAX - 1); visit(type, d); }, wait);
  }
  function quiet() { chat = null; here.forEach(function (p) { p.hush(); p.leaveAt = Date.now() + 700; }); }
  window.addEventListener("vamp:moment", function (e) { moment(e.detail.type, e.detail); });
  window.addEventListener("hashchange", function () { if (here.length) quiet(); var h = location.hash.slice(1); var m = { studios: "studios", missions: "missions", artists: "people", producers: "people", members: "people" }[h]; if (m) moment(m); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && here.length) quiet(); });
  new MutationObserver(function () { if (here.length && document.querySelector("dialog[open]")) quiet(); }).observe(document.body, { childList: true });
  setInterval(function () { // a slow heartbeat for the times nothing is going on
    if (here.length || Date.now() - lastAt < (mode === "chill" ? GAP * 2.5 : GAP) || Math.random() > .55) return;
    var f = facts(); visit(song && song.on ? pick(["play", song.type === "beat" ? "beat" : "song"]) : f.night && Math.random() < .5 ? "night" : "idle");
  }, 7000);
  var been = Number(store("vamp-last") || 0); store("vamp-last", String(Date.now())); lastAt = Date.now() - GAP + FIRST + 20000;
  window.addEventListener("vampnet:ready", function () { if (been && Date.now() - been > 3600000) setTimeout(function () { visit("back"); }, FIRST); });

  // ---------- crew switch: on, chill (rarely, no chats), off (nobody, and Vampy lies still) ----------
  function setMode(m) { mode = m; store("vamp-crew", m); if (m === "off") quiet(); window.VAMPY.rest(m === "off"); }
  if (mode === "off") setTimeout(function () { window.VAMPY.rest(true); }, 1200);
  window.VAMPCREW.mode = function (m) { if (m) setMode(m); return mode; };
  window.VAMPCREW.test = { visit: visit, chat: function (a, b) { var c = K.CHATS.filter(function (x) { return x.with.indexOf(a) > -1 && x.with.indexOf(b) > -1 && !x.when; })[0], p = Person(a), q = Person(b); stage.classList.add("two"); setTimeout(function () { talk(c, p, q); }, 500); }, here: function () { return here.map(function (p) { return p.who; }); }, person: Person, chatting: function () { return !!chat; } };
})();
