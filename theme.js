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
    { id: "ghost", name: "Ghost", light: "#FFFFFF", vamp: "#85808C" }
  ];
  var KEY = "vamp-color", cur;
  function rgb(x) { var n = parseInt(x.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function hex(a) { return "#" + a.map(function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(""); }
  function mix(a, b, t) { a = rgb(a); b = rgb(b); return hex(a.map(function (v, i) { return v + (b[i] - v) * t; })); }
  function lum(x) { var c = rgb(x).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function ratio(a, b) { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  function readable(c, bg) { for (var i = 0; i < 20 && ratio(c, bg) < 5; i++) c = mix(c, "#FFFFFF", .12); return c; } // lighten until text passes
  function find(id) { return LIST.filter(function (t) { return t.id === id; })[0]; }
  function apply(t) {
    var s = document.documentElement.style, bg = mix("#08080A", t.vamp, .025), panel = mix("#0E0D11", t.vamp, .05);
    cur = { id: t.id, name: t.name, light: t.light, vamp: t.vamp, bg: bg, panel: panel, line: mix("#2B262C", t.vamp, .16), ash: readable(mix("#A9A2A8", t.vamp, .1), panel) };
    var v = { "--bg": bg, "--panel": panel, "--line": cur.line, "--ash": cur.ash, "--blood": t.vamp, "--on": ratio("#FFFFFF", t.vamp) >= 4.5 ? "#FFFFFF" : "#000000",
      "--red-text": readable(t.vamp, panel), "--ember": readable(t.light, panel), "--flare": readable(mix(t.light, t.vamp, .45), bg), "--light": t.light, "--vamp": t.vamp };
    for (var k in v) s.setProperty(k, v[k]);
    window.dispatchEvent(new Event("vampcolor"));
  }
  function set(t) {
    apply(t);
    try { localStorage.setItem(KEY, t.id === "custom" ? "custom," + t.light + "," + t.vamp : t.id); } catch (e) {}
  }
  var saved = ""; try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}
  var m = saved.match(/^custom,(#[0-9a-f]{6}),(#[0-9a-f]{6})$/i);
  apply(m ? { id: "custom", name: "Yours", light: m[1], vamp: m[2] } : find(saved) || LIST[0]);
  window.VAMPT = { LIST: LIST, set: set, get: function () { return cur; }, rgb: rgb };
})();
