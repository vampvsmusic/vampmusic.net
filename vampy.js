// =====================================================================
//  VAMPY: the 8-bit bat. Loading screen + sleeping tour guide.
//  To change what he says, edit TOUR below. Art lives in vampy.png.
// =====================================================================
(function () {
  "use strict";
  // say  = his line.  go = channel he opens.  hit = what he points at (first one that is on screen)
  var TOUR = [
    { say: "Yo. You woke me up. I'm Vampy, I run the night shift here. Want the quick tour?" },
    { go: "missions", say: "Missions is where the money's at. Open Verses for artists, Beat-Offs for producers. Free to enter." },
    { go: "artists", say: "Artists and producers got their own pages. Find somebody to build with, or claim yours." },
    { go: "feed", say: "Songs, beats and posts land in the feed. We check every one before it goes up." },
    { hit: ["#up"], say: "Got something? Upload your song or beat right here." },
    { go: "sponsors", say: "Sponsors put up the prize money. That's how you know it's real." },
    { go: "studios", say: "Need a booth? Start with the studios in here." },
    { say: "That's the whole crib. Tap me if you get lost. I'm going back to sleep." }
  ];
  var W = 176, H = 96, COLS = 12;
  // each frame is [picture number in vampy.png, milliseconds]
  var ANIM = {"bar":[[0,90],[1,90],[2,90],[3,90],[4,90],[5,90],[6,90],[7,90],[8,90],[9,90],[10,90],[11,90],[12,90],[13,90],[14,90],[15,90],[16,90],[17,90],[18,90],[19,90],[20,90],[21,160],[22,160],[23,160],[24,160],[25,160]],
    "fly":[[26,70],[27,70],[28,70],[29,70],[30,70],[31,70],[32,70],[33,70],[34,70],[35,70],[36,70],[37,70]],
    "burst":[[38,90],[39,90],[40,90],[41,90],[42,90],[38,90],[43,70],[44,260],[45,100],[46,160],[47,100],[48,160],[49,110],[50,110],[49,110],[50,110],[51,480],[52,500],[53,80],[54,80],[55,80]],
    "sleep":[[56,130],[57,130],[58,130],[59,130],[60,130],[61,130],[62,130],[63,130],[64,130],[65,130],[66,130],[67,130],[68,130],[69,130],[70,130],[71,130]],
    "wake":[[72,260],[73,200],[74,160],[75,180],[76,90],[77,90],[78,90],[79,120],[43,70],[44,260],[45,100],[46,160],[47,100],[48,160],[49,110],[50,110],[49,110],[50,110],[51,480],[80,120],[81,120],[82,300],[83,240]],
    "idle":[[84,140],[85,140],[86,140],[87,140],[86,140],[85,140],[83,140],[88,140],[89,140],[90,140],[91,140],[92,140]],
    "talk":[[93,110],[94,110],[95,110],[96,110],[97,110],[98,110],[93,110],[99,110]],
    "point":[[100,130],[101,130],[102,130],[103,130],[104,130],[103,130]],
    "nod":[[105,160],[106,220],[107,200],[108,240],[109,200],[38,260]]};
  var ONCE = { wake: 1, nod: 1 };
  var main = document.getElementById("main"), top = document.querySelector(".top");
  if (!main || !top || window.top !== window.self) return;
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var sheet = new Image(), sheetOk = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // ---------- sprite player ----------
  function Sprite(cls) {
    var c = el("canvas", cls), x = c.getContext("2d"), t = 0, now = null;
    c.width = W; c.height = H; c.setAttribute("aria-hidden", "true");
    function draw(n) { x.clearRect(0, 0, W, H); if (sheetOk) x.drawImage(sheet, n % COLS * W, Math.floor(n / COLS) * H, W, H, 0, 0, W, H); }
    function play(name, done) {
      clearTimeout(t); now = [name, done];
      var f = ANIM[name], i = 0;
      if (calm) { draw(f[ONCE[name] ? f.length - 1 : 0][0]); if (done) t = setTimeout(done, 0); return; }
      (function step() {
        draw(f[i][0]);
        t = setTimeout(function () { i++; if (i >= f.length) { if (ONCE[name]) { if (done) done(); return; } i = 0; } step(); }, f[i][1]);
      })();
    }
    return { el: c, play: play, stop: function () { clearTimeout(t); }, again: function () { if (now) play(now[0], now[1]); } };
  }

  // ---------- loading screen ----------
  // First visit gets the blood bar for one full run. After that he only shows while the page is really loading.
  var seen = store("vampy-seen"), ready = false, shown = false, loader = null, lsp = null, showAt = 0;
  function openLoader() {
    if (ready && seen) return;
    lsp = Sprite("vl-pic"); loader = el("div", "vl"); loader.setAttribute("role", "status");
    loader.appendChild(lsp.el); loader.appendChild(el("p", "", "loading"));
    loader.addEventListener("click", closeLoader);
    document.body.appendChild(loader);
    lsp.play(seen ? ["bar", "fly", "burst"][Math.floor(Math.random() * 3)] : "bar");
    showAt = Date.now(); shown = true; store("vampy-seen", "1");
    setTimeout(closeLoader, 8000);
  }
  function closeLoader() { if (!loader) return; lsp.stop(); loader.remove(); loader = null; }
  window.addEventListener("vampnet:ready", function () {
    ready = true;
    if (!shown) return;
    var min = seen || calm ? 0 : 2300;
    setTimeout(closeLoader, Math.max(0, min - (Date.now() - showAt)));
  });

  // ---------- tour guide ----------
  var bat = el("button", "vampy"), sp = Sprite("vampy-pic"), hint = el("span", "vampy-hint", "new here? tap me");
  bat.type = "button"; bat.setAttribute("aria-label", "Wake Vampy for a tour of the site");
  bat.appendChild(sp.el); bat.appendChild(hint);
  if (store("vampy-toured")) hint.hidden = true;
  var box = el("div", "vsay"), line = el("p"), live = el("span", "sr"), row = el("div"), next = el("button", "btn"), bye = el("button", "btn ghost", "LET HIM SLEEP");
  box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Vampy's tour");
  line.setAttribute("aria-hidden", "true"); live.setAttribute("aria-live", "polite");
  next.type = bye.type = "button";
  row.appendChild(next); row.appendChild(bye); box.appendChild(line); box.appendChild(live); box.appendChild(row);

  var step = -1, typing = 0, waking = 0, from = "";
  function visible(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== "hidden"; }
  function clearHit() { Array.prototype.forEach.call(document.querySelectorAll(".vhit"), function (e) { e.classList.remove("vhit"); }); }
  function mark() {
    clearHit();
    if (step < 1) return;
    var s = TOUR[step], list = s.hit || (s.go ? ['.side a[aria-current="page"]', "#view h1"] : []);
    for (var i = 0; i < list.length; i++) { var e = document.querySelector(list[i]); if (visible(e)) { e.classList.add("vhit"); return; } }
  }
  function place() { document.documentElement.style.setProperty("--vtop", top.getBoundingClientRect().bottom + "px"); }
  function talk(i) {
    step = i; var s = TOUR[i], n = calm ? s.say.length : 0, points = s.go || s.hit;
    if (s.go) location.hash = "#" + s.go;
    if (points) window.scrollTo(0, 0);
    setTimeout(function () { if (step === i) { mark(); next.focus({ preventScroll: true }); } }, 60);
    box.hidden = false; live.textContent = s.say; line.textContent = s.say.slice(0, n);
    next.textContent = i === 0 ? "SHOW ME" : i === TOUR.length - 1 ? "BET" : "NEXT";
    bye.hidden = i === TOUR.length - 1;
    sp.play(points ? "point" : "talk");
    clearInterval(typing);
    typing = setInterval(function () { n++; line.textContent = s.say.slice(0, n); if (n >= s.say.length) { clearInterval(typing); if (!points) sp.play("idle"); } }, 26);
  }
  function wake() {
    if (step >= 0 || waking) return;
    waking = 1; from = location.hash; hint.hidden = true; store("vampy-toured", "1");
    place(); bat.classList.add("up", "show");
    sp.play("wake", function () { waking = 0; bat.classList.remove("show"); talk(0); });
  }
  function sleep() {
    if (step < 0) return;
    var home = step > 0 && location.hash !== from;
    step = -1; clearInterval(typing); clearHit(); box.hidden = true;
    if (home) location.hash = from || "#news";
    sp.play("nod", function () { bat.classList.remove("up"); sp.play("sleep"); });
    setTimeout(function () { bat.focus({ preventScroll: true }); }, 60);
  }
  bat.addEventListener("click", wake);
  next.addEventListener("click", function () { if (step < TOUR.length - 1) talk(step + 1); else sleep(); });
  bye.addEventListener("click", sleep);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && step >= 0) sleep(); });
  window.addEventListener("resize", function () { place(); if (step >= 0) mark(); });

  sheet.onload = function () { sheetOk = true; sp.again(); if (lsp && loader) lsp.again(); };
  sheet.onerror = function () { closeLoader(); bat.remove(); box.remove(); };
  sheet.src = "/vampy.png?v=20261221";
  main.classList.add("has-vampy"); main.insertBefore(bat, main.firstChild); document.body.appendChild(box);
  sp.play("sleep"); openLoader();
})();
