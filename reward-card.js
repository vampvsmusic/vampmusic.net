// THE VAMP NETWORK reward card: the picture an artist sends a studio when they book.
// The code is what counts, not the picture. The studio checks the code with VAMP before the session.
(function () {
  "use strict";
  function day(d) {
    return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }
  function fonts() {
    return document.fonts && document.fonts.load
      ? Promise.all([document.fonts.load('700 96px "JB"'), document.fonts.load('400 40px "JB"')]).catch(function () {})
      : Promise.resolve();
  }
  // o: { artist, ig, reward, studio, city, code, expires, winner, sample }
  function draw(o) {
    return fonts().then(function () {
      var c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      var x = c.getContext("2d");
      function t(s, y, size, color, bold) {
        // one line, shrinks to fit
        s = String(s || "");
        x.fillStyle = color;
        do {
          x.font = (bold ? "700 " : "400 ") + size + 'px "JB", monospace';
          size -= 2;
        } while (x.measureText(s).width > 880 && size > 20);
        x.fillText(s, 100, y);
      }
      function wrap(s, y, size) {
        // up to two lines
        x.font = "700 " + size + 'px "JB", monospace';
        x.fillStyle = "#FFFFFF";
        var out = [""];
        s.split(/\s+/).forEach(function (w) {
          var l = out.length - 1,
            n = out[l] ? out[l] + " " + w : w;
          if (x.measureText(n).width > 880 && out[l]) out.push(w);
          else out[l] = n;
        });
        if (out.length > 2 && size > 40) return wrap(s, y, size - 6);
        out.forEach(function (l, i) {
          x.fillText(l, 100, y + i * size * 1.2);
        });
      }
      x.fillStyle = "#0A0A0C";
      x.fillRect(0, 0, 1080, 1350);
      x.strokeStyle = "#D4142A";
      x.lineWidth = 6;
      x.strokeRect(43, 43, 994, 1264);
      x.fillStyle = "#D4142A";
      x.fillRect(43, 43, 994, 128);
      t("> VAMP_NETWORK", 124, 46, "#FFFFFF", true);
      t(o.winner ? "CHAMPIONSHIP WINNER" : "MISSION COMPLETE", 260, 36, "#FF8A3D", true);
      wrap(o.reward || "", 350, 72);
      t("AT", 540, 28, "#A8999E");
      t(o.studio, 594, 46, "#FFFFFF", true);
      t(o.city, 640, 32, "#A8999E");
      t("FOR", 720, 28, "#A8999E");
      t(o.artist, 774, 46, "#FFFFFF", true);
      t(o.ig ? "@" + o.ig : "", 820, 32, "#A8999E");
      x.setLineDash([16, 12]);
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(100, 880);
      x.lineTo(980, 880);
      x.stroke();
      x.setLineDash([]);
      t(o.code, 985, 84, "#FFFFFF", true);
      t("one use · good until " + day(o.expires), 1045, 32, "#A8999E");
      t("Artist: send this when you book.", 1135, 32, "#FFFFFF");
      t("Studio: DM the code to @vampmusicnetwork first.", 1183, 32, "#FFFFFF");
      t("vampmusic.net", 1260, 34, "#FF5468", true);
      if (o.sample) {
        x.save();
        x.translate(540, 700);
        x.rotate(-0.5);
        x.textAlign = "center";
        x.fillStyle = "rgba(255,138,61,.35)";
        x.font = '700 210px "JB", monospace';
        x.fillText("SAMPLE", 0, 60);
        x.restore();
      }
      return c;
    });
  }
  window.VAMPCARD = { draw: draw, day: day };
})();
