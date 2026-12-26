// =====================================================================
//  HOW THE SITE FEELS: the sliding menu, the moving lights, button presses, and "what does this do?"
//  Good or bad news anywhere:  window.dispatchEvent(new CustomEvent("vamp:feel", { detail: "good" }))   or "bad"
// =====================================================================
(function () {
  "use strict";
  var root = document.documentElement,
    side = document.getElementById("side"),
    menu = document.getElementById("menu"),
    small = window.matchMedia("(max-width:48rem)"),
    calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  // what each button does, in plain words. [what to look for, its name, what it does]
  var HELP = [
    ["#menu, .tab", "Menu", "Every page is in here. Tap it, or pull it across with your thumb."],
    [".logo", "Home", "Takes you back to the front page."],
    [".search", "Search", "Find a song, a person or a page."],
    ["#mode", "Star", "Switches between light and vamp mode."],
    ["#color", "Colors", "Pick the two colors the whole site uses, or make your own."],
    ["#up", "Upload", "Send in a song or a beat."],
    ["#post", "Post", "Share a song, a beat, a picture or a few words. One step at a time."],
    [".blip", "Messages", "Your messages. A dot means somebody wrote you."],
    [".orb", "TEMPO", "A planet. Pick it up and put it anywhere. Pinch it to make it bigger or smaller."],
    [".cw-hit", "The staff", "Tap to talk. Drag to pick them up. Let go fast and they fly, and they won't like it."],
    [".wv-pad", "Votes", "Tap the top half if that part sounds LIGHT, the bottom half if it sounds VAMP."],
    ["[data-u]", "Play", "Plays the song. Tap again to pause."],
    [".vampy", "The tour", "Tap to wake up the shift lead. He shows you around. Dragging him is a bad idea."],
    [".side .next:not(.nx2)", "Championships", "Contests you can win real cash in."],
    [".side .nx2", "Missions", "Things to do that pay gems."],
    [".setb", "Settings", "Turn the staff, the planet, the lights and more on or off."],
  ];

  function el(t, c, txt) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (txt) e.textContent = txt;
    return e;
  }
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  }

  // ---------- the lights ----------
  // A strip of little segments down the edge of the menu. A light runs through them, and news makes the whole strip jump.
  function rail() {
    var r = el("span", "rail"),
      s = el("span", "rail-s");
    r.setAttribute("aria-hidden", "true");
    s.appendChild(el("i", "run"));
    s.appendChild(el("i", "pop"));
    r.appendChild(el("i", "aura"));
    r.appendChild(s);
    return r;
  }
  var busy = 0,
    waiting = "";
  function glow(kind) {
    if (busy) {
      waiting = kind; // never stack flashes. The newest one goes next
      return;
    }
    root.dataset.glow = kind;
    busy = setTimeout(function () {
      delete root.dataset.glow;
      busy = setTimeout(function () {
        busy = 0;
        var w = waiting;
        waiting = "";
        if (w) glow(w);
      }, 500);
    }, 1500);
  }
  window.addEventListener("vamp:feel", function (e) {
    glow(e.detail === "bad" ? "bad" : "good");
  });
  window.addEventListener("vamp:win", function () {
    glow("good");
  });
  function lights(on) {
    if (on === undefined) return store("vamp-lights") !== "off";
    store("vamp-lights", on ? "on" : "off");
    root.classList.toggle("still", !on);
  }
  root.classList.toggle("still", !lights());
  var grip = document.getElementById("grip");
  if (grip) grip.appendChild(rail());

  // ---------- the menu on a phone ----------
  var scrim = el("div", "scrim"),
    pull = el("div", "pull"),
    tab = el("button", "tab"),
    isOpen = false,
    width = 0,
    px = 0,
    settling = 0,
    pushed = false;
  scrim.hidden = true;
  tab.type = "button";
  tab.setAttribute("aria-controls", "side");
  tab.innerHTML =
    '<svg viewBox="0 0 12 20" width="10" height="17" aria-hidden="true"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  pull.appendChild(rail());
  pull.appendChild(tab);
  side.parentNode.insertBefore(scrim, side);
  side.parentNode.insertBefore(pull, side.nextSibling);
  side.tabIndex = -1;
  // up and down, for when there's more menu than screen
  var ups = [-1, 1].map(function (d) {
    var b = el("button", "ud " + (d < 0 ? "ud-u" : "ud-d"));
    b.type = "button";
    b.hidden = true;
    b.setAttribute("aria-label", d < 0 ? "Up the menu" : "Down the menu");
    b.innerHTML =
      '<svg viewBox="0 0 20 12" width="18" height="11" aria-hidden="true"><path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
    b.addEventListener("click", function () {
      side.scrollBy({ top: d * side.clientHeight * 0.7, behavior: calm.matches ? "auto" : "smooth" });
    });
    pull.appendChild(b);
    return b;
  });
  function more() {
    var room = side.scrollHeight - side.clientHeight;
    ups[0].hidden = !isOpen || side.scrollTop < 8;
    ups[1].hidden = !isOpen || side.scrollTop > room - 8;
  }
  side.addEventListener("scroll", more, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(more).observe(side);
  // Some phones lose the finger inside a sliding panel. If you're dragging and the menu isn't moving, move it by hand
  var hand = null;
  side.addEventListener(
    "touchstart",
    function (e) {
      if (hand && hand.f) cancelAnimationFrame(hand.f);
      var t = e.touches[0];
      hand =
        small.matches && e.touches.length === 1
          ? {
              x: t.clientX,
              y: t.clientY,
              top: side.scrollTop,
              ly: t.clientY,
              lt: performance.now(),
              v: 0,
              own: false,
              n: 0,
            }
          : null;
    },
    { passive: true },
  );
  side.addEventListener(
    "touchmove",
    function (e) {
      if (!hand) return;
      var t = e.touches[0],
        dy = hand.y - t.clientY,
        now = performance.now();
      if (!hand.own) {
        if (Math.abs(dy) < 14 || Math.abs(t.clientX - hand.x) > Math.abs(dy)) return;
        var room = side.scrollHeight - side.clientHeight;
        if (side.scrollTop !== hand.top || (dy < 0 ? hand.top <= 0 : hand.top >= room - 1)) {
          hand = null; // it moved, or there's nowhere to go. The phone's got it
          return;
        }
        if (++hand.n < 4) return;
        hand.own = true;
        hand.y = t.clientY;
        dy = 0;
      }
      if (e.cancelable) e.preventDefault();
      hand.v = hand.v * 0.5 + ((hand.ly - t.clientY) / Math.max(1, now - hand.lt)) * 0.5;
      hand.ly = t.clientY;
      hand.lt = now;
      side.scrollTop = hand.top + dy;
    },
    { passive: false },
  );
  ["touchend", "touchcancel"].forEach(function (n) {
    side.addEventListener(n, function () {
      var q = hand;
      hand = null;
      if (!q || !q.own) return;
      hand = q;
      var last = performance.now();
      (function glide(now) {
        var dt = Math.max(0, now - last);
        last = now;
        side.scrollTop += q.v * dt;
        q.v *= Math.pow(0.996, dt);
        if (Math.abs(q.v) > 0.03) q.f = requestAnimationFrame(glide);
      })(last);
    });
  });

  function label() {
    tab.setAttribute("aria-expanded", isOpen ? "true" : "false");
    tab.setAttribute("aria-label", isOpen ? "Close the menu" : "Open the menu");
    if (small.matches) menu.setAttribute("aria-expanded", isOpen ? "true" : "false");
  }
  function put(x) {
    px = Math.max(0, Math.min(width, x));
    side.style.transform = "translate3d(" + (px - width) + "px,0,0)";
    pull.style.transform = "translate3d(" + px + "px,0,0)";
    scrim.style.opacity = width ? px / width : 0;
  }
  function wake() {
    // the menu isn't drawn at all while it's shut, so it has to be there before it can move
    clearTimeout(settling);
    root.classList.remove("sliding");
    side.classList.add("show");
    scrim.hidden = false;
    width = side.offsetWidth;
    pull.style.setProperty("--mw", width + "px");
  }
  function behind(off) {
    // while the menu is open the page under it can't be scrolled, tapped or tabbed into
    ["main", ".top", ".foot"].forEach(function (q) {
      var e = document.querySelector(q);
      if (e) e.inert = off;
    });
  }
  function settle(open, how) {
    var was = isOpen;
    isOpen = open;
    label();
    root.classList.add("sliding");
    void side.offsetWidth;
    put(open ? width : 0);
    side.classList.toggle("open", open);
    behind(open);
    more();
    clearTimeout(settling);
    settling = setTimeout(
      function () {
        root.classList.remove("sliding");
        if (!isOpen) {
          side.classList.remove("show");
          scrim.hidden = true;
        }
      },
      calm.matches ? 0 : 300,
    );
    if (open && !was) {
      store("vamp-drawer", "1");
      pull.classList.remove("nudge");
      try {
        // so the phone's own back closes the menu instead of leaving the page
        history.pushState(Object.assign({}, history.state, { menu: 1 }), "");
        pushed = true;
      } catch (e) {}
      if (how !== "drag") side.focus({ preventScroll: true });
    }
    if (!open && was) {
      if (how === "tab" || how === "key") (how === "key" ? menu : tab).focus({ preventScroll: true });
      if (pushed && how !== "back") {
        var h = location.hash;
        setTimeout(function () {
          if (pushed && location.hash === h && history.state && history.state.menu) history.back();
          pushed = false;
        }, 60);
      } else pushed = false;
    }
  }
  function open(how) {
    if (isOpen || !small.matches) return;
    wake();
    put(px);
    settle(true, how);
  }
  function close(how) {
    if (!isOpen) return;
    wake();
    settle(false, how);
  }
  window.addEventListener("popstate", function () {
    if (isOpen && !(history.state && history.state.menu)) close("back");
  });
  tab.addEventListener("click", function () {
    isOpen ? close("tab") : open("tab");
  });
  scrim.addEventListener("click", function () {
    close("scrim");
  });
  side.addEventListener("click", function (e) {
    // the menu added a step to Back. Going somewhere from it uses that step up instead of leaving a dead one behind
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !isOpen || !pushed || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
    e.preventDefault();
    pushed = false;
    if (a.getAttribute("href") === location.hash) history.back();
    else location.replace(a.href);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen && !document.querySelector("dialog[open]")) close("key");
  });
  function reset() {
    // turned the phone, or the window got big
    drag = null;
    if (!small.matches) {
      isOpen = false;
      pushed = false;
      behind(false);
      side.classList.remove("open", "show");
      side.style.transform = pull.style.transform = "";
      scrim.hidden = true;
      px = 0;
      return;
    }
    width = side.offsetWidth;
    put(isOpen ? width : 0);
    label();
  }
  window.addEventListener("resize", reset);

  // ---------- following your finger ----------
  var drag = null,
    swallow = false;
  function slides(t) {
    // things that already use a sideways finger keep it
    if (
      t.closest(
        "input,textarea,select,.wv,.rm,.orb,.dock,.dmp,.lib ul,.rl-s,.mini,.colors,.vbat,.vsay,.crew,[data-noswipe],dialog,[role=slider]",
      )
    )
      return true;
    for (var e = t; e && e !== document.body; e = e.parentElement)
      if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
    return false;
  }
  document.addEventListener(
    "pointerdown",
    function (e) {
      swallow = false;
      if (!small.matches || e.button || !e.isPrimary || !e.target.closest) return;
      if (root.classList.contains("helping")) return;
      var on = e.target.closest(".tab") ? "tab" : "";
      if (!on && isOpen) on = e.target.closest(".side,.scrim") ? "shut" : "";
      // anywhere on the left half opens it, except the last bit of the edge: that's the iPhone's own back swipe
      if (!on && !isOpen && e.pointerType !== "mouse" && e.clientX > 24 && e.clientX < innerWidth * 0.55)
        on = document.querySelector("dialog[open]") || slides(e.target) ? "" : "page";
      if (on) drag = { id: e.pointerId, on: on, x: e.clientX, y: e.clientY, live: false, px: px, v: 0, lx: e.clientX };
    },
    true,
  );
  document.addEventListener(
    "pointermove",
    function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.live) {
        if (Math.hypot(dx, dy) < 10) return;
        // up and down is a scroll. Let it be one
        if (Math.abs(dx) < Math.abs(dy) * 1.2 || (drag.on === "page" && dx < 0) || (drag.on === "shut" && dx > 0)) {
          drag = null;
          return;
        }
        drag.live = true;
        drag.x = e.clientX;
        drag.t = performance.now();
        wake();
        drag.px = isOpen ? width : 0;
        try {
          root.setPointerCapture(drag.id);
        } catch (err) {}
        return;
      }
      var now = performance.now(),
        dt = Math.max(1, now - drag.t);
      drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;
      drag.lx = e.clientX;
      drag.t = now;
      drag.to = drag.px + e.clientX - drag.x;
      if (!drag.f)
        drag.f = requestAnimationFrame(function () {
          if (!drag) return;
          drag.f = 0;
          put(drag.to);
        });
    },
    true,
  );
  function let_go(e) {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    var d = drag;
    drag = null;
    if (!d.live) return;
    cancelAnimationFrame(d.f);
    if (d.to !== undefined) put(d.to);
    if (performance.now() - d.t > 110) d.v = 0; // held still before letting go
    swallow = true;
    setTimeout(function () {
      swallow = false;
    }, 60);
    // a quick flick decides it. Otherwise, about a third of the way is enough to mean it
    settle(Math.abs(d.v) > 0.35 ? d.v > 0 : px > width * (isOpen ? 0.68 : 0.32), "drag");
  }
  ["pointerup", "pointercancel"].forEach(function (n) {
    document.addEventListener(n, let_go, true);
  });
  window.addEventListener("pagehide", let_go);
  document.addEventListener("visibilitychange", let_go);
  window.addEventListener(
    "click",
    function (e) {
      if (!swallow) return; // the end of a drag isn't a tap
      swallow = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  document.addEventListener("touchstart", function () {}, { passive: true }); // without this iPhones never show a pressed button

  // the tab leans out twice the first time you're here, then never again
  setTimeout(function nudge() {
    if (store("vamp-drawer")) return;
    if (document.querySelector("dialog[open]") || document.querySelector(".vsay:not([hidden])"))
      return setTimeout(nudge, 4000);
    pull.classList.add("nudge");
  }, 5000);
  label();

  // ---------- what does this do? ----------
  var help = document.getElementById("help"),
    tip = el("div", "tip"),
    bar = el("div", "helpbar"),
    shown = null;
  tip.hidden = true;
  tip.setAttribute("role", "status");
  bar.hidden = true;
  bar.appendChild(el("b", "", "Tap anything outlined to see what it does"));
  var stop = el("button", "btn", "DONE");
  stop.type = "button";
  bar.appendChild(stop);
  document.body.appendChild(tip);
  document.body.appendChild(bar);
  function about(t) {
    for (var i = 0; i < HELP.length; i++) {
      var e = t.closest && t.closest(HELP[i][0]);
      if (e) return { e: e, name: HELP[i][1], what: HELP[i][2] };
    }
    return null;
  }
  function tell(a) {
    shown = a.e;
    tip.textContent = "";
    tip.appendChild(el("b", "", a.name));
    tip.appendChild(el("span", "", a.what));
    tip.hidden = false;
    var r = a.e.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight,
      below = r.bottom + 10 + h < innerHeight - (bar.hidden ? 0 : 80);
    tip.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px";
    tip.style.top = Math.max(10, below ? r.bottom + 10 : r.top - h - 10) + "px";
  }
  function hush() {
    tip.hidden = true;
    shown = null;
  }
  function helping(on) {
    root.classList.toggle("helping", on);
    help.setAttribute("aria-pressed", on ? "true" : "false");
    bar.hidden = !on;
    hush();
    document.querySelectorAll(".has-help").forEach(function (e) {
      e.classList.remove("has-help");
    });
    if (on)
      HELP.forEach(function (x) {
        document.querySelectorAll(x[0]).forEach(function (e) {
          e.classList.add("has-help");
        });
      });
  }
  help.addEventListener("click", function () {
    helping(!root.classList.contains("helping"));
  });
  stop.addEventListener("click", function () {
    helping(false);
    help.focus({ preventScroll: true });
  });
  window.addEventListener(
    "click",
    function (e) {
      if (!root.classList.contains("helping") || !e.target.closest) return;
      if (e.target.closest("#help,.helpbar,dialog")) return;
      var a = about(e.target);
      e.preventDefault();
      e.stopPropagation();
      a ? tell(a) : hush();
    },
    true,
  );
  window.addEventListener("hashchange", function () {
    if (root.classList.contains("helping")) helping(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (root.classList.contains("helping")) helping(false);
    hush();
  });
  // with a mouse: rest on a top button and it tells you by itself
  var rest = 0;
  document.querySelector(".top").addEventListener("pointerover", function (e) {
    clearTimeout(rest);
    if (e.pointerType !== "mouse" || root.classList.contains("helping")) return;
    var a = about(e.target);
    if (!a) return hush();
    if (a.e === shown || a.e.id === "q") return;
    rest = setTimeout(function () {
      tell(a);
    }, 600);
  });
  document.querySelector(".top").addEventListener("pointerleave", function () {
    clearTimeout(rest);
    if (!root.classList.contains("helping")) hush();
  });
  document.addEventListener("pointerdown", function () {
    clearTimeout(rest);
    if (!root.classList.contains("helping")) hush();
  });

  // ---------- on your home screen ----------
  var ask = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    ask = e; // only Android and computers do this. iPhones only have the Share menu
  });
  function installed() {
    return navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  }
  function install() {
    if (ask) {
      ask.prompt();
      ask = null;
      return "";
    }
    return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      ? "Tap Share in Safari, then Add to Home Screen, then Add."
      : "Open your browser's menu and pick Install or Add to Home Screen.";
  }

  window.VAMPFEEL = {
    open: open,
    close: close,
    toggle: function () {
      isOpen ? close("tab") : open("tab");
    },
    isOpen: function () {
      return isOpen;
    },
    glow: glow,
    lights: lights,
    installed: installed,
    install: install,
  };
})();
