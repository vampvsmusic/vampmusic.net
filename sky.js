// SHOOTING STARS. Every few minutes one crosses the top of the page. Catch it and there's a coffin or some gems in it.
// The first one you catch each day always has a coffin. If you don't like chasing things, it can be turned off in settings and the day's coffin waits in the shop.
// With reduced motion on, it doesn't fly: it sits still for a while so you can tap it.
(function () {
  "use strict";
  var C = window.VAMPNET || {}; if (!C.social) return; var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, on = true, star = null, raf = 0, n = 0; try { on = localStorage.getItem("vamp-stars") !== "0"; } catch (e) {}
  function free() { return on && !star && document.visibilityState === "visible" && window.VAMPS && !(window.VAMPY && VAMPY.busy()) && !document.querySelector("dialog[open]") && !(window.VAMPCREW && VAMPCREW.locked && VAMPCREW.locked()); }
  function fly(force) {
    if (!force && !free() || star) return false; n++; var b = document.createElement("button"), c = document.createElement("canvas"), g = c.getContext("2d"), W = innerWidth, H = innerHeight, S = W < 700 ? 2 : 3, right = Math.random() < .5, gold = Math.random() < .08; b.type = "button"; b.className = "star" + (gold ? " gold" : ""); b.setAttribute("aria-label", "Shooting star. Catch it"); c.width = 72; c.height = 44; c.setAttribute("aria-hidden", "true"); b.appendChild(c); document.body.appendChild(b);
    var bar = document.querySelector(".top"), top = (bar ? bar.getBoundingClientRect().bottom : 60) + 40, x0 = right ? W + 80 : -80, x1 = right ? -120 : W + 120, y0 = top + Math.random() * 40, y1 = Math.min(H * .62, top + 150 + Math.random() * H * .22), dur = W < 700 ? 8.5 : 10, t = 0, last = performance.now(), th = window.VAMPT ? VAMPT.get() : null, col = gold ? [255, 207, 58] : th ? VAMPT.rgb(th.light) : [255, 170, 90], bits = [], end = false, held = false;
    var SH = ["......w......", "......w......", ".....www.....", ".....www.....", "wwwwwwwwwwwww", "..wwwwwwwww..", "....wwwww....", "...wwwwwww...", "...www.www...", "..ww.....ww..", ".w.........w."];
    function draw() { g.clearRect(0, 0, 72, 44); var dir = right ? 1 : -1, cx = right ? 14 : 58, cy = 30, i; for (i = 0; i < 46; i++) { var k = i / 46, w = Math.max(0, 5 * (1 - k)); if ((i + Math.floor(t * 20)) % 5 === 4 && i > 12) continue; g.fillStyle = "rgba(" + col.join(",") + "," + (.75 * (1 - k)).toFixed(2) + ")"; g.fillRect(cx + dir * i, Math.round(cy - i * .55 - w / 2), 1, Math.ceil(w)); if (i < 20) { g.fillStyle = "rgba(255,255,255," + (.8 * (1 - i / 20)).toFixed(2) + ")"; g.fillRect(cx + dir * i, Math.round(cy - i * .55), 1, 1); } }
      SH.forEach(function (r, y) { for (var x = 0; x < 13; x++) if (r[x] === "w") { g.fillStyle = Math.abs(x - 6) + Math.abs(y - 5) < 4 ? "#fff" : "rgb(" + col.join(",") + ")"; g.fillRect(cx - 6 + x, cy - 5 + y, 1, 1); } }); }
    b.style.width = 72 * S + "px"; b.style.height = 44 * S + "px"; star = b; b.catchIt = grab; b.force = force;
    function gone() { if (end) return; end = true; cancelAnimationFrame(raf); b.remove(); star = null; }
    function grab() { if (end) return; var r = b.getBoundingClientRect(), x = r.left + (right ? 14 : 58) * S, y = r.top + 30 * S; gone(); if (!CALM && window.VAMPCREW && VAMPCREW.spark) for (var i = 0; i < 22; i++) VAMPCREW.spark(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 60); if (window.VAMPS && VAMPS.star) VAMPS.star(gold); }
    b.addEventListener("click", grab); b.addEventListener("focus", function () { held = true; }); b.addEventListener("blur", function () { held = false; });
    if (CALM) { t = .1; draw(); b.style.transform = "translate(" + Math.round(W - 72 * S - 24) + "px," + Math.round(top) + "px)"; setTimeout(gone, 20000); return true; }
    (function tick(now) { if (end) return; var dt = Math.min(.05, (now - last) / 1000); last = now; if (document.querySelector("dialog[open]") && !force) { gone(); return; } if (!held) t += dt; var k = t / dur; if (k >= 1) { gone(); return; } draw(); b.style.transform = "translate(" + Math.round(x0 + (x1 - x0) * k - (right ? 14 : 58) * S) + "px," + Math.round(y0 + (y1 - y0) * k * k - 30 * S) + "px)"; raf = requestAnimationFrame(tick); })(last);
    return true;
  }
  (function again() { setTimeout(function () { fly(); again(); }, (n ? 150000 : 42000) + Math.random() * (n ? 150000 : 15000)); })();
  window.VAMPSKY = { fly: fly, on: function (v) { if (v !== undefined) { on = v; try { localStorage.setItem("vamp-stars", v ? "1" : "0"); } catch (e) {} } return on; }, now: function () { return star; } };
})();
