// =====================================================================
//  VAMPY and the cast: loading screen, tour guide, quest cutscene, logo intro.
//  To change what anybody says, edit TOUR and QUESTS below.
//  The art is in /art, and /tools holds the scripts that draw it.
// =====================================================================
(function () {
  "use strict";
  // say = his line. go = channel he opens. hit = what he flies to and points at (first one on screen). mood = how he acts
  var TOUR = [
    { say: "Yo. You woke me up. I'm Vampy, I run the night shift here. Want the quick tour?", mood: "wave" },
    { go: "missions", hit: [".side .next", "#menu"], say: "Missions is where the money's at. Win cash in an Open Verse or a Beat-Off, and run quests in between." },
    { go: "feed", hit: [".wv-pad"], say: "Tap any spot on the wave and the song jumps there. Top half is LIGHT, bottom half is VAMP. Spam the part you love." },
    { go: "feed", hit: ["#up"], say: "Got something? Upload your song or beat right here. We check every one before it goes up." },
    { hit: ["#color"], say: "Not your colors? Switch the whole site up. You can make your own too." },
    { hit: ["#grip"], say: "Drag this to move the sidebar out the way. Tap it and it's gone." },
    { go: "news", say: "That's the whole crib. Tap me if you get lost. I'm going back to sleep.", mood: "hype" }
  ];
  var QUESTS = [
    { who: "vampy", mood: "wave", name: "VAMPY", say: "Yo. This is how quests work. Takes like 20 seconds." },
    { who: "girl", name: "VAMP GIRL", say: "First, claim your page. You get a code, you DM it to us from your Instagram. That's how you get your check.", demo: "claim" },
    { who: "rex", name: "CHIEF REX", say: "Artists. Drop your first song, then 3, then 5. Get one collab in there. One song counts a day, so don't dump them all at once.", demo: "songs" },
    { who: "humpy", name: "KING HUMPY", say: "Producers. One beat a day counts. Five days in a week clears Night Shift. You get two days off. King's orders.", demo: "week" },
    { who: "fang", name: "FANGS", say: "Clear a studio quest and you get a reward card with a one-time code. Screenshot it and send it when you book.", demo: "card" },
    { who: "vampy", mood: "money", name: "VAMPY", say: "Win a mission and you take the cash. That's it. Now go cook." }
  ];
  // each frame is [picture number, milliseconds]
  var OLD = {"bar":[[0,90],[1,90],[2,90],[3,90],[4,90],[5,90],[6,90],[7,90],[8,90],[9,90],[10,90],[11,90],[12,90],[13,90],[14,90],[15,90],[16,90],[17,90],[18,90],[19,90],[20,90],[21,160],[22,160],[23,160],[24,160],[25,160]],"fly":[[26,70],[27,70],[28,70],[29,70],[30,70],[31,70],[32,70],[33,70],[34,70],[35,70],[36,70],[37,70]],"burst":[[38,90],[39,90],[40,90],[41,90],[42,90],[38,90],[43,70],[44,260],[45,100],[46,160],[47,100],[48,160],[49,110],[50,110],[49,110],[50,110],[51,480],[52,500],[53,80],[54,80],[55,80]],"sleep":[[56,130],[57,130],[58,130],[59,130],[60,130],[61,130],[62,130],[63,130],[64,130],[65,130],[66,130],[67,130],[68,130],[69,130],[70,130],[71,130]],"wake":[[72,260],[73,200],[74,160],[75,180],[76,90],[77,90],[78,90],[79,120],[43,70],[44,260],[45,100],[46,160],[47,100],[48,160],[49,110],[50,110],[49,110],[50,110],[51,480],[80,120],[81,120],[82,300],[83,240]],"idle":[[84,140],[85,140],[86,140],[87,140],[86,140],[85,140],[83,140],[88,140],[89,140],[90,140],[91,140],[92,140]],"talk":[[93,110],[94,110],[95,110],[96,110],[97,110],[98,110],[93,110],[99,110]],"point":[[100,130],[101,130],[102,130],[103,130],[104,130],[103,130]],"nod":[[105,160],[106,220],[107,200],[108,240],[109,200],[38,260]]};
  var NEW = {"side_jab":[[0,90],[1,110],[2,90],[3,110],[4,150],[5,150],[6,150],[7,150]],"side_tap":[[8,90],[9,90],[10,90],[9,90],[11,200],[12,220],[13,160],[14,120]],"side_sweep":[[15,110],[16,110],[17,110],[18,110],[19,110],[20,110],[21,110],[22,110]],"up_jab":[[23,90],[24,110],[25,90],[26,110],[27,150],[28,150],[29,150],[30,150]],"up_tap":[[31,90],[32,90],[33,90],[32,90],[34,200],[35,220],[36,160],[37,120]],"up_sweep":[[38,110],[39,110],[40,110],[41,110],[42,110],[43,110],[44,110],[45,110]],"down_jab":[[46,90],[47,110],[48,90],[49,110],[50,150],[51,150],[52,150],[53,150]],"down_tap":[[54,90],[55,90],[56,90],[55,90],[57,200],[58,220],[59,160],[60,120]],"down_sweep":[[61,110],[62,110],[63,110],[64,110],[65,110],[66,110],[67,110],[68,110]],"hover_a":[[69,100],[70,100],[71,100],[70,100],[69,100],[70,100],[71,100],[70,100],[69,100],[72,100],[71,100],[70,100]],"hover_b":[[73,110],[74,110],[75,110],[74,110],[69,110],[70,110],[76,110],[77,110],[78,110],[77,110],[79,110],[80,110]],"hover_c":[[81,110],[82,110],[83,110],[82,110],[81,110],[84,110],[85,110],[84,110],[86,110],[87,110],[88,110],[87,110]],"talk_a":[[89,100],[70,100],[90,100],[91,100],[92,100],[91,100],[93,100],[94,100]],"talk_b":[[95,110],[96,110],[97,110],[98,110],[99,110],[100,110],[101,110],[102,110]],"talk_c":[[103,110],[104,110],[105,110],[106,110],[107,110],[108,110],[109,110],[110,110]],"hype":[[111,80],[112,80],[113,80],[114,80],[115,80],[116,80],[117,80],[118,80],[119,80],[120,80],[121,80],[122,80]],"money":[[123,90],[124,90],[125,90],[126,90],[127,90],[128,90],[129,90],[130,90],[131,90],[132,90],[133,90],[134,90]],"shock":[[135,70],[136,70],[137,70],[138,70],[139,70],[140,70],[141,110],[142,110],[143,110],[142,110]],"wave":[[144,100],[145,100],[146,100],[145,100],[147,100],[148,100],[149,100],[148,100]]};
  var TIPS = {"side_jab":[27,48],"side_tap":[29,48],"side_sweep":[28,46],"up_jab":[45,18],"up_tap":[46,18],"up_sweep":[47,16],"down_jab":[38,86],"down_tap":[39,85],"down_sweep":[37,85]}; // where his fingertip is in each pointing pose
  var STING = {"slam":[[0,200],[1,70],[2,70],[1,70],[2,70],[3,70],[4,110],[5,90],[6,90],[7,45],[8,65],[9,45],[10,65],[11,45],[12,65],[13,45],[14,65],[15,45],[16,65],[17,45],[18,65],[19,45],[20,65],[21,45],[22,65],[23,45],[24,65],[25,70],[26,140],[27,70],[28,70],[29,70],[30,70],[31,70],[32,70],[33,70],[27,70],[27,70],[27,1100]],"blood":[[0,200],[1,70],[2,70],[1,70],[2,70],[3,70],[4,110],[5,90],[6,90],[34,200],[35,90],[36,90],[37,90],[38,90],[39,90],[40,90],[41,90],[42,90],[43,90],[44,90],[45,90],[46,90],[47,160],[25,70],[26,140],[27,70],[28,70],[29,70],[30,70],[31,70],[32,70],[33,70],[27,70],[27,70],[27,1100]],"squad":[[48,60],[49,60],[50,60],[51,60],[52,60],[53,60],[54,60],[55,60],[56,60],[57,60],[58,60],[59,60],[60,110],[61,110],[60,110],[3,70],[62,110],[63,110],[64,110],[65,110],[66,110],[67,140],[68,70],[69,70],[70,70],[71,70],[72,70],[73,70],[74,70],[68,70],[68,70],[68,1100]]};
  var CASTROW = { girl: 0, humpy: 1, rex: 2, fang: 3, silver: 4, spirit: 5, dino: 6, dreads: 7 }, CASTCOLS = 19;
  var CASTANIM = { // 0 rest, 1 bob, 2 blink, 3 talk, 4 talk low, 5 shine, 6 hop
    c_idle: [[[0, 420], [1, 420], [0, 420], [1, 300], [2, 120]], [[0, 500], [5, 160], [0, 300], [1, 420], [2, 110], [0, 300]], [[1, 340], [0, 340], [1, 340], [5, 140], [0, 120], [5, 140], [0, 400]]],
    c_talk: [[[3, 110], [0, 90], [4, 110], [1, 90]], [[3, 90], [4, 90], [0, 80], [6, 130], [0, 90]], [[4, 120], [1, 80], [3, 100], [0, 70], [3, 100], [2, 90]]]
  };
  var ONCE = { wake: 1, nod: 1, slam: 1, blood: 1, squad: 1 };
  var VARY = { hover: ["hover_a", "hover_b", "hover_c"], talk: ["talk_a", "talk_b", "talk_c"], side: ["side_jab", "side_tap", "side_sweep"], up: ["up_jab", "up_tap", "up_sweep"], down: ["down_jab", "down_tap", "down_sweep"], sting: ["squad", "slam", "blood"], load: ["bar", "fly", "burst"] };

  var main = document.getElementById("main"), bar = document.querySelector(".top");
  if (!main || !bar) return;
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches, studioLive = false;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var lastPick = {};
  function vary(k) { var l = VARY[k] || CASTANIM[k], i; do { i = Math.floor(Math.random() * l.length); } while (l.length > 1 && i === lastPick[k]); lastPick[k] = i; return l[i]; } // never the same one twice in a row

  // ---------- sprite sheets ----------
  var sheets = {};
  function sheet(name, w, h, cols) {
    if (sheets[name]) return sheets[name];
    var s = sheets[name] = { img: new Image(), ok: false, w: w, h: h, cols: cols, wait: [] };
    s.img.onload = function () { s.ok = true; s.wait.forEach(function (f) { f(); }); s.wait = []; };
    s.img.src = "art/" + name + ".png?v=20261226"; return s;
  }
  var S1 = sheet("vampy", 176, 96, 12), S2 = sheet("vampy2", 176, 96, 12);
  function castSheet() { return sheet("cast", 72, 72, CASTCOLS); }
  function stingSheet() { return sheet("sting", 300, 176, 8); }
  function Sprite(cls, w, h) {
    var c = el("canvas", cls), x = c.getContext("2d"), t = 0, run = 0;
    c.width = w; c.height = h; c.setAttribute("aria-hidden", "true");
    function draw(s, n) { x.clearRect(0, 0, w, h); if (s.ok) x.drawImage(s.img, n % s.cols * s.w, Math.floor(n / s.cols) * s.h, s.w, s.h, 0, 0, w, h); }
    function frames(s, f, once, done, again) { // again: called at the end of each loop, may return the next set of frames
      clearTimeout(t); var id = ++run, i = 0;
      if (!s.ok) { s.wait.push(function () { if (id === run) frames(s, f, once, done, again); }); return; }
      if (calm) { draw(s, f[once ? f.length - 1 : 0][0]); if (done) t = setTimeout(done, once ? 900 : 0); return; }
      (function step() {
        draw(s, f[i][0]);
        t = setTimeout(function () { if (++i >= f.length) { if (once) { if (done) done(); return; } i = 0; if (again) f = again() || f; } step(); }, f[i][1]);
      })();
    }
    return {
      el: c, stop: function () { clearTimeout(t); run++; },
      play: function (name, done) {
        if (VARY[name] && name !== "sting" && name !== "load") { frames(S2, NEW[vary(name)], false, null, function () { return NEW[vary(name)]; }); return; }
        if (NEW[name]) frames(S2, NEW[name], false, done); else frames(S1, OLD[name], !!ONCE[name], done);
      },
      sting: function (name, done) { frames(stingSheet(), STING[name], true, done); },
      cast: function (who, mood) { var row = CASTROW[who] * CASTCOLS, map = function () { return vary("c_" + mood).map(function (f) { return [f[0] + row, f[1]]; }); }; frames(castSheet(), map(), false, null, map); }
    };
  }

  // ---------- loading screen ----------
  var seen = store("vampy-seen"), ready = false, shown = false, loader = null, lsp = null, showAt = 0;
  function closeLoader() { if (!loader) return; lsp.stop(); loader.remove(); loader = null; }
  (function openLoader() {
    lsp = Sprite("vl-pic", 176, 96); loader = el("div", "vl"); loader.setAttribute("role", "status");
    loader.appendChild(lsp.el); loader.appendChild(el("p", "", "loading")); loader.addEventListener("click", closeLoader);
    document.body.appendChild(loader); lsp.play(seen ? vary("load") : "bar");
    showAt = Date.now(); shown = true; store("vampy-seen", "1"); setTimeout(closeLoader, 8000);
  })();
  window.addEventListener("vampnet:ready", function (e) {
    studioLive = !!(e.detail && e.detail.studio); if (ready) return; ready = true;
    setTimeout(function () { closeLoader(); auto(); }, Math.max(0, (seen || calm ? 0 : 2300) - (Date.now() - showAt)));
  });

  // ---------- logo intro ----------
  function sting(done) {
    var d = el("dialog", "stage sting"), s = Sprite("sting-pic", 300, 176), ended = false;
    d.setAttribute("aria-label", "VAMP MUSIC"); d.appendChild(s.el);
    function end() { if (ended) return; ended = true; s.stop(); d.classList.add("out"); setTimeout(function () { d.close(); d.remove(); if (done) done(); }, calm ? 0 : 380); }
    d.addEventListener("click", end); d.addEventListener("cancel", function (e) { e.preventDefault(); end(); }); d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } });
    document.body.appendChild(d); d.showModal(); s.sting(vary("sting"), end);
  }

  // ---------- quest cutscene ----------
  function demo(kind) {
    var b = el("div", "cut-demo " + kind), i;
    if (kind === "claim") { b.appendChild(el("b", "", "VAMP-7Q4KD")); b.appendChild(el("span", "vbadge", "✓")); }
    if (kind === "songs") [1, 3, 5].forEach(function (n) { var r = el("div", "row"), p = el("span", "pips"); for (var k = 0; k < n; k++) { var c = el("i"); c.style.animationDelay = n * .22 + k * .16 + "s"; p.appendChild(c); } r.appendChild(p); r.appendChild(el("span", "", n + (n > 1 ? " songs" : " song"))); b.appendChild(r); });
    if (kind === "week") for (i = 0; i < 7; i++) { var w = el("i", i < 5 ? "on" : "", i < 5 ? "✓" : "off"); w.style.animationDelay = .3 + i * .18 + "s"; b.appendChild(w); }
    if (kind === "card") { b.appendChild(el("small", "", "QUEST COMPLETE")); b.appendChild(el("b", "", "STUDIO TIME")); b.appendChild(el("span", "", studioLive ? "one use" : "studios coming soon")); }
    return b;
  }
  function cutscene() {
    if (document.querySelector("dialog[open]")) return;
    store("vamp-quests-seen", "1"); castSheet(); stingSheet();
    var d = el("dialog", "stage cut"), i = -1, typing = 0, sp = null, left = "";
    var set = el("div", "cut-set"), pic = el("div", "cut-pic"), side = el("div", "cut-side"), box = el("div", "cut-box"), name = el("h2"), line = el("p"), live = el("p", "sr"), row = el("div", "cut-row"), dots = el("div", "cut-dots");
    d.setAttribute("aria-label", "How quests work"); line.setAttribute("aria-hidden", "true"); live.setAttribute("aria-live", "polite"); dots.setAttribute("aria-hidden", "true");
    QUESTS.forEach(function () { dots.appendChild(el("i")); });
    var back = btn("btn ghost", "BACK", function () { show(i - 1); }), next = btn("btn", "NEXT", fwd), skip = btn("btn ghost", "SKIP", finish);
    row.appendChild(dots); row.appendChild(skip); row.appendChild(back); row.appendChild(next);
    box.appendChild(name); box.appendChild(line); box.appendChild(live); box.appendChild(row);
    set.appendChild(pic); set.appendChild(side); d.appendChild(set); d.appendChild(box);
    function rest() { var q = QUESTS[i]; if (q.who === "vampy") sp.play(q.mood === "money" ? "money" : "hover"); else sp.cast(q.who, "idle"); }
    function full() { clearInterval(typing); typing = 0; line.textContent = QUESTS[i].say; rest(); }
    function show(n) {
      if (n < 0) return; i = n; var q = QUESTS[i], bat = q.who === "vampy", k = 0;
      clearInterval(typing); if (sp) sp.stop();
      sp = bat ? Sprite("cut-bat", 176, 96) : Sprite("cut-cast", 72, 72);
      pic.textContent = ""; side.textContent = ""; pic.className = "cut-pic " + ["from-left", "from-right", "from-top"][Math.floor(Math.random() * 3)]; pic.appendChild(sp.el);
      d.dataset.who = q.who; if (q.demo) side.appendChild(demo(q.demo)); set.classList.toggle("solo", !q.demo);
      name.textContent = q.name; live.textContent = q.name + ": " + q.say; line.textContent = "";
      if (bat) sp.play(q.mood || "talk"); else sp.cast(q.who, "talk");
      Array.prototype.forEach.call(dots.children, function (x, j) { x.className = j <= i ? "on" : ""; });
      back.disabled = i === 0; next.textContent = i === QUESTS.length - 1 ? "LET'S GO" : "NEXT";
      if (calm) { full(); return; }
      typing = setInterval(function () { line.textContent = q.say.slice(0, ++k); if (k >= q.say.length) full(); }, 22);
    }
    function fwd() { if (typing) { full(); return; } if (i < QUESTS.length - 1) show(i + 1); else finish(); }
    function finish() { clearInterval(typing); if (sp) sp.stop(); d.close(); d.remove(); sting(function () { var h = document.getElementById("quests-start"); if (h && location.hash === "#missions") h.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); }); }
    set.addEventListener("click", fwd); line.addEventListener("click", fwd);
    d.addEventListener("cancel", function (e) { e.preventDefault(); finish(); });
    d.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") fwd(); if (e.key === "ArrowLeft") show(i - 1); });
    document.body.appendChild(d); d.showModal(); show(0); next.focus();
  }
  function auto() { // the first time somebody opens Missions
    var h = location.hash.replace("#", "");
    if (ready && !loader && step < 0 && !waking && (h === "missions" || h === "quests") && !store("vamp-quests-seen")) cutscene();
  }
  window.addEventListener("hashchange", function () { setTimeout(auto, 250); });

  // ---------- tour guide: sleeps top right, then flies to whatever he's talking about ----------
  var nest = el("button", "vampy"), nsp = Sprite("vampy-pic", 176, 96), hint = el("span", "vampy-hint", "new here? tap me");
  nest.type = "button"; nest.setAttribute("aria-label", "Wake Vampy for a tour of the site"); nest.appendChild(nsp.el); nest.appendChild(hint);
  if (store("vampy-toured")) hint.hidden = true;
  var bat = el("div", "vbat"), sp = Sprite("vbat-pic", 176, 96); bat.hidden = true; bat.setAttribute("aria-hidden", "true"); bat.appendChild(sp.el);
  var box = el("div", "vsay"), line = el("p"), live = el("span", "sr"), row = el("div"), next = btn("btn", "NEXT", function () { var n = step + 1; while (n < TOUR.length && TOUR[n].hit && !TOUR[n].go && !find(TOUR[n])) n++; if (n < TOUR.length) talk(n); else sleep(); }), bye = btn("btn ghost", "LET HIM SLEEP", sleep);
  box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Vampy's tour"); line.setAttribute("aria-hidden", "true"); live.setAttribute("aria-live", "polite");
  row.appendChild(next); row.appendChild(bye); box.appendChild(line); box.appendChild(live); box.appendChild(row);
  var step = -1, typing = 0, waking = 0, moving = 0, from = "", target = null, act = "talk";
  function zoom() { return innerWidth < 700 ? 1.5 : 2; }
  function onScreen(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== "hidden"; }
  function clearHit() { document.querySelectorAll(".vhit").forEach(function (e) { e.classList.remove("vhit"); }); }
  function find(s) { var l = (s && s.hit) || []; for (var i = 0; i < l.length; i++) { var e = document.querySelector(l[i]); if (onScreen(e)) return e; } return null; }
  function place() { // puts his fingertip on the target and his speech box where it covers neither
    var z = zoom(), W = 176 * z, H = 96 * z, x, y, flip = false, small = innerWidth < 700, r = target && target.isConnected ? target.getBoundingClientRect() : null;
    if (r) {
      var top = bar.contains(target), tall = r.height > innerHeight * .6, room = innerWidth - r.right > 150 * z, kind = top ? "up" : "side", tip;
      flip = !room && r.left > innerWidth - r.right; act = kind; tip = TIPS[kind + "_jab"];
      var ax = top ? (flip ? r.left + r.width * .35 : r.left + r.width * .65) : room ? r.right + 6 : flip ? r.left - 6 : r.left + r.width * .6, ay = top ? r.bottom + 6 : tall ? innerHeight * .45 : r.top + Math.min(r.height / 2, 90);
      if (!top && !room && !flip) { act = "down"; tip = TIPS.down_jab; ay = r.top + 24; }
      if (!top && flip && r.left < 150 * z) { act = "down"; flip = false; tip = TIPS.down_jab; ax = r.left + r.width * .55; ay = r.top + 24; }
      x = ax - (flip ? 176 - tip[0] : tip[0]) * z; y = ay - tip[1] * z;
      y = Math.max(small ? bar.getBoundingClientRect().bottom - 30 * z : 0, Math.min(innerHeight - H, y));
    } else { act = "talk"; x = small ? (innerWidth - W) / 2 : innerWidth * .74 - W / 2; y = small ? innerHeight * .28 : innerHeight * .34; }
    x = Math.max(-40 * z, Math.min(innerWidth - W + 40 * z, x));
    bat.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; bat.classList.toggle("flip", flip);
    if (!small) {
      var bw = 352, bh = box.offsetHeight || 170, bx = x + W / 2 - bw / 2 + (r ? (flip ? -90 : 90) : 0), by = y + H * .9;
      if (by + bh > innerHeight - 12) by = y - bh + 20;
      box.style.left = Math.max(12, Math.min(innerWidth - bw - 12, bx)) + "px"; box.style.top = Math.max(12, by) + "px";
    } else box.style.left = box.style.top = "";
  }
  function talk(i) {
    var s = TOUR[i], n = 0; step = i; clearInterval(typing); clearTimeout(moving); clearHit(); box.hidden = true;
    if (s.go && location.hash !== "#" + s.go) location.hash = "#" + s.go;
    if (s.hit || s.go) window.scrollTo(0, 0);
    sp.play("fly");
    moving = setTimeout(function () {
      target = find(s); if (target) { var q = target.getBoundingClientRect(); if (q.top > innerHeight * .55 || q.bottom < 0) target.scrollIntoView({ block: "center" }); target.classList.add("vhit"); }
      place();
      moving = setTimeout(function () {
        box.hidden = false; live.textContent = s.say; line.textContent = calm ? s.say : "";
        next.textContent = i === 0 ? "SHOW ME" : i === TOUR.length - 1 ? "BET" : "NEXT"; bye.hidden = i === TOUR.length - 1; place();
        sp.play(s.mood || act); next.focus({ preventScroll: true });
        if (!calm) typing = setInterval(function () { line.textContent = s.say.slice(0, ++n); if (n >= s.say.length) { clearInterval(typing); if (!target && s.mood !== "hype") sp.play("hover"); } }, 24);
      }, calm ? 0 : 620);
    }, 90);
  }
  function wake() {
    if (step >= 0 || waking) return;
    waking = 1; from = location.hash; hint.hidden = true; store("vampy-toured", "1"); nest.classList.add("show");
    nsp.play("wake", function () {
      waking = 0; var r = nsp.el.getBoundingClientRect(); nest.classList.remove("show"); nest.classList.add("away");
      bat.style.transition = "none"; bat.style.transform = "translate(" + r.left + "px," + r.top + "px)"; bat.hidden = false; bat.getBoundingClientRect(); bat.style.transition = ""; talk(0);
    });
  }
  function sleep() {
    if (step < 0) return;
    var home = step > 0 && location.hash !== from; step = -1; target = null; clearInterval(typing); clearTimeout(moving); clearHit(); box.hidden = true;
    if (home) location.hash = from || "#news"; window.scrollTo(0, 0); sp.play("fly"); bat.classList.remove("flip");
    var r = nsp.el.getBoundingClientRect(); bat.style.transform = "translate(" + r.left + "px," + r.top + "px)";
    moving = setTimeout(function () { bat.hidden = true; sp.stop(); nest.classList.remove("away"); nsp.play("nod", function () { nsp.play("sleep"); }); nest.focus({ preventScroll: true }); }, calm ? 0 : 650);
  }
  nest.addEventListener("click", wake);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && step >= 0) sleep(); });
  var again = function () { if (step >= 0 && !box.hidden) place(); };
  window.addEventListener("resize", again); window.addEventListener("scroll", again, { passive: true });
  main.classList.add("has-vampy"); main.insertBefore(nest, main.firstChild); document.body.appendChild(bat); document.body.appendChild(box);
  nsp.play("sleep");
  window.VAMPY = { busy: function () { return step >= 0 || waking || !!loader; }, sheet: castSheet, rows: CASTROW, cols: CASTCOLS, rest: function (on) { if (step < 0 && !waking) { if (on) nsp.stop(); else nsp.play("sleep"); } }, cutscene: cutscene, sting: sting, emote: function (mood) { var s = Sprite("emote", 176, 96); s.play(mood); return s.el; } };
})();
