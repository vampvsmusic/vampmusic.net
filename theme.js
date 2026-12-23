// THE VAMP NETWORK colourways. Loaded in <head> so the page never flashes the wrong colours.
// Every colourway is two colours: LIGHT (top of the waveform) and VAMP (bottom). Everything else is mixed from them.
(function () {
  "use strict";
  var LIST = [
    { id: "bloodline", name: "Bloodline", light: "#FFB37A", vamp: "#D4142A" },
    { id: "diva", name: "Diva", light: "#FF9AD5", vamp: "#A93BFF" },
    { id: "sundown", name: "Sundown", light: "#FFC857", vamp: "#FF4D87" },
    { id: "neon-bay", name: "Neon Bay", light: "#FF7AC6", vamp: "#00C2D1" },
    { id: "icebox", name: "Icebox", light: "#D6F4FF", vamp: "#2F7BFF" },
    { id: "venom", name: "Venom", light: "#EDFF6B", vamp: "#1DB954" },
    { id: "antidote", name: "Antidote", light: "#5CF2DC", vamp: "#FF5630" },
    { id: "gold-teeth", name: "Gold Teeth", light: "#FFF1B8", vamp: "#D99A00" },
    { id: "ghost", name: "Ghost", light: "#FFFFFF", vamp: "#85808C" },
  ];
  // Two modes on top of the colours: VAMP is the dark room, LIGHT is the same place in daylight. AUTO follows the shift (Chief Rex's days, King Vamp's nights).
  var KEY = "vamp-color",
    MK = "vamp-mode",
    cur,
    mode = "vamp",
    last;
  function miamiHour() {
    try {
      return Number(
        new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(
          new Date(),
        ),
      );
    } catch (e) {
      return new Date().getHours();
    }
  }
  function isLight() {
    var h = miamiHour();
    return mode === "light" || (mode === "auto" && h >= 8 && h < 20);
  }
  function darker(c, bg, r) {
    for (var i = 0; i < 24 && ratio(c, bg) < r; i++) c = mix(c, "#120810", 0.08);
    return c;
  }
  function rgb(x) {
    var n = parseInt(x.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function hex(a) {
    return (
      "#" +
      a
        .map(function (v) {
          return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);
        })
        .join("")
    );
  }
  function mix(a, b, t) {
    a = rgb(a);
    b = rgb(b);
    return hex(
      a.map(function (v, i) {
        return v + (b[i] - v) * t;
      }),
    );
  }
  function lum(x) {
    var c = rgb(x).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function ratio(a, b) {
    a = lum(a);
    b = lum(b);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  function readable(c, bg) {
    for (var i = 0; i < 20 && ratio(c, bg) < 5; i++) c = mix(c, "#FFFFFF", 0.12);
    return c;
  } // lighten until text passes
  function find(id) {
    return LIST.filter(function (t) {
      return t.id === id;
    })[0];
  }
  function apply(t) {
    last = t;
    var root = document.documentElement;
    root.dataset.mode = isLight() ? "light" : "vamp";
    root.style.colorScheme = isLight() ? "light" : "dark";
    if (isLight()) {
      day(t);
      return;
    }
    var s = document.documentElement.style,
      bg = mix("#08080A", t.vamp, 0.025),
      panel = mix("#0E0D11", t.vamp, 0.05);
    cur = {
      id: t.id,
      name: t.name,
      light: t.light,
      vamp: t.vamp,
      bg: bg,
      panel: panel,
      line: mix("#2B262C", t.vamp, 0.16),
      ash: readable(mix("#A9A2A8", t.vamp, 0.1), panel),
      wl: t.light,
      wv: t.vamp,
    };
    var v = {
      "--hi": "#FFFFFF",
      "--ink": "#F4EFE8",
      "--bg": bg,
      "--panel": panel,
      "--line": cur.line,
      "--ash": cur.ash,
      "--blood": t.vamp,
      "--on": ratio("#FFFFFF", t.vamp) >= 4.5 ? "#FFFFFF" : "#000000",
      "--red-text": readable(t.vamp, panel),
      "--ember": readable(t.light, panel),
      "--flare": readable(mix(t.light, t.vamp, 0.45), bg),
      "--light": t.light,
      "--vamp": t.vamp,
    };
    for (var k in v) s.setProperty(k, v[k]);
    window.dispatchEvent(new Event("vampcolor"));
  }
  function day(t) {
    var s = document.documentElement.style,
      bg = mix("#F5F1EC", t.light, 0.07),
      panel = mix("#FFFCF8", t.light, 0.07),
      blood = darker(t.vamp, "#FFFFFF", 3);
    cur = {
      id: t.id,
      name: t.name,
      light: t.light,
      vamp: t.vamp,
      bg: bg,
      panel: panel,
      line: mix("#D3C6BC", t.vamp, 0.1),
      ash: darker(mix("#6F6168", t.vamp, 0.08), bg, 6.6),
      wl: darker(t.light, panel, 1.9),
      wv: blood,
      day: true,
    };
    var v = {
      "--hi": "#150C14",
      "--ink": "#231821",
      "--bg": bg,
      "--panel": panel,
      "--line": cur.line,
      "--ash": cur.ash,
      "--blood": blood,
      "--on": ratio("#FFFFFF", blood) >= 4.5 ? "#FFFFFF" : "#000000",
      "--red-text": darker(t.vamp, bg, 5),
      "--ember": darker(mix(t.light, "#C25A00", 0.4), bg, 6.4),
      "--flare": darker(mix(t.light, t.vamp, 0.6), bg, 4),
      "--light": cur.wl,
      "--vamp": blood,
    };
    for (var k in v) s.setProperty(k, v[k]);
    window.dispatchEvent(new Event("vampcolor"));
  }
  function setMode(m) {
    mode = m;
    try {
      localStorage.setItem(MK, m);
    } catch (e) {}
    apply(last);
  }
  setInterval(function () {
    if (mode === "auto" && (document.documentElement.dataset.mode === "light") !== isLight()) apply(last);
  }, 60000);
  function set(t) {
    apply(t);
    try {
      localStorage.setItem(KEY, t.id === "custom" ? "custom," + t.light + "," + t.vamp : t.id);
    } catch (e) {}
  }
  try {
    var sm = localStorage.getItem(MK);
    if (/^(vamp|light|auto)$/.test(sm)) mode = sm;
  } catch (e) {}
  var saved = "";
  try {
    saved = localStorage.getItem(KEY) || "";
  } catch (e) {}
  var m = saved.match(/^custom,(#[0-9a-f]{6}),(#[0-9a-f]{6})$/i);
  apply(m ? { id: "custom", name: "Yours", light: m[1], vamp: m[2] } : find(saved) || LIST[0]);
  window.VAMPT = {
    LIST: LIST,
    set: set,
    get: function () {
      return cur;
    },
    rgb: rgb,
    mode: function (m) {
      if (m) setMode(m);
      return mode;
    },
    isLight: isLight,
    hour: miamiHour,
  };
})();
