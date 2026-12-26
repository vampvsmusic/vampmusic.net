// Pixel cover art for songs that don't have a picture. The same song always gets the same one.
(function () {
  "use strict";
  var PAL = [
      ["#1b0b3a", "#ff4f7b", "#ffd166"],
      ["#04364a", "#64ccc5", "#f6f1e4"],
      ["#3a0510", "#e0243c", "#ffb38a"],
      ["#122b12", "#7fc24f", "#f4ffd6"],
      ["#2b1a0a", "#ff8c1a", "#fff0c2"],
      ["#0d1440", "#5b7cff", "#ffc4ec"],
      ["#262026", "#e9e2ea", "#ff3a1f"],
      ["#3b1140", "#d65cff", "#7dffea"],
      ["#f2d9b0", "#b3261e", "#20140c"],
      ["#10201f", "#ff6f59", "#f7e7ce"],
    ],
    BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],
    MEM = {};
  function hash(s) {
    var x = 7;
    for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0;
    return x;
  }
  // w and h in chunky pixels. 40 x 40 is a square cover, 44 x 90 fills a phone
  function art(u, w, h) {
    w = w || 40;
    h = h || 40;
    var n = hash(String(u.id) + (u.title || "")),
      k = n + "/" + w + "/" + h;
    if (MEM[k]) return MEM[k];
    var c = document.createElement("canvas"),
      g = c.getContext("2d"),
      p = PAL[n % PAL.length],
      kind = (n >>> 5) % 9,
      f = 4 + ((n >>> 9) % 4),
      s = Math.min(w, h) / 40;
    c.width = w;
    c.height = h;
    for (var y = 0; y < h; y++)
      for (var x = 0; x < w; x++) {
        var X = x - w / 2 + 0.5,
          Y = y - h * 0.44,
          d = Math.hypot(X, Y),
          b = (BAY[(y % 4) * 4 + (x % 4)] + 0.5) / 16,
          v = 0;
        if (kind === 0) v = d < 12 * s ? 2 : Y > 6 * s ? ((y / 3) | 0) % 2 : y / h > b * 1.5 ? 1 : 0;
        else if (kind === 1) v = d < 8 * s ? 2 : Math.sin(x / f + Math.sin(y / 6) * 2) * 0.5 + 0.5 > b ? 1 : 0;
        else if (kind === 2) v = d < 9 * s ? 2 : ((Math.atan2(Y, X) + 3.2) * f) % 2 < 1 ? 1 : 0;
        else if (kind === 3)
          v = Math.abs(X) + Math.abs(Y) < 9 * s ? 2 : (Math.abs(X) + Math.abs(Y)) % (f * 2) < f ? 1 : 0;
        else if (kind === 4) v = y > h * 0.58 + Math.sin(x / f) * 4 ? 1 : d < 9 * s ? 2 : 0;
        else if (kind === 5) v = (x * 7 + y * 13) % 29 === 0 ? 2 : Y > Math.abs(X) * 0.9 - 6 * s && Y < 10 * s ? 1 : 0;
        else if (kind === 6) v = y > h * 0.38 && y < h * 0.5 ? 2 : (((x / f) | 0) % 2) ^ (((y / f) | 0) % 2) ? 1 : 0;
        else if (kind === 7) v = d < 5 * s ? 2 : d % (f * 2) < f - 1 + b * 2 ? 1 : 0;
        else v = X > -9 * s && X < -4 * s ? 1 : X > 3 * s && X < 8 * s ? 1 : y > h * 0.62 ? 2 : y / h > b * 2.4 ? 1 : 0;
        g.fillStyle = p[v | 0];
        g.fillRect(x, y, 1, 1);
      }
    return (MEM[k] = "url(" + c.toDataURL() + ")");
  }
  window.VAMPCOVER = {
    art: art,
    colors: function (u) {
      return PAL[hash(String(u.id) + (u.title || "")) % PAL.length];
    },
  };
})();
