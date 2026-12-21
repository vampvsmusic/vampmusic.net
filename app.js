(function () {
  // refuse to run inside someone else's frame (clickjacking guard)
  if (window.top !== window.self) { window.top.location = window.self.location; return; }
  var C = window.VAMP || {};
  var $ = function (id) { return document.getElementById(id); };
  var sub = $("sub"), dl = $("dl"), when = $("when"), cdv = $("cdv"), closeLbl = $("close"), ext = $("ext");
  if (C.closesText && when) when.textContent = C.closesText;
  if (C.beatFile && dl) { dl.setAttribute("href", C.beatFile); dl.setAttribute("download", C.beatDownloadName || C.beatFile); }
  var info = document.querySelector("[data-beatinfo]");
  if (C.beatInfo && info) info.textContent = C.beatInfo;

  var okForm = /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(C.formLink || "");
  if (okForm) sub.setAttribute("href", C.formLink);
  else { sub.removeAttribute("href"); sub.setAttribute("aria-disabled", "true"); sub.firstElementChild.textContent = "> entry form opening soon"; }

  // countdown
  var closeAt = Date.parse(C.closesAtUTC || "");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    if (!closeAt) return;
    var ms = closeAt - Date.now();
    if (ms <= 0) {
      sub.removeAttribute("href"); sub.setAttribute("aria-disabled", "true");
      sub.firstElementChild.textContent = "> entries closed";
      if (closeLbl) closeLbl.textContent = "STATUS";
      if (cdv) cdv.textContent = "ENTRIES CLOSED";
      if (ext) ext.textContent = "ENTRIES CLOSED · WINNER ANNOUNCED SUN 12/20";
      document.body.classList.remove("urgent");
      return true;
    }
    var last = ms < 86400000;
    document.body.classList.toggle("urgent", last);
    if (ext && last) ext.textContent = "LAST DAY TO ENTER · CLOSES TONIGHT";
    var t = Math.floor(ms / 1000), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    if (cdv) cdv.innerHTML = pad(d) + "<u>d</u> " + pad(h) + "<u>h</u>" + (cdv.className.indexOf("two") > -1 ? "<br>" : " ") + pad(m) + "<u>m</u> " + pad(s) + "<u>s</u>";
  }
  if (!tick()) { var iv = setInterval(function () { if (tick()) clearInterval(iv); }, 1000); }

  // beat preview: waveform bars + play/pause + seek
  var au = $("au"), pb = $("pb"), wv = $("wv"), tm = $("tm");
  if (au && wv && pb) {
    var src = C.beatPreviewFile || C.beatFile;
    if (src) au.setAttribute("src", src);
    var peaks = (wv.getAttribute("data-peaks") || "").split(",").map(Number), bars = [];
    var tkwf = $("tkwf");
    if (tkwf) peaks.forEach(function (v) { var i = document.createElement("i"); i.style.height = Math.max(2, v / 8 * 100) + "%"; tkwf.appendChild(i); });
    peaks.forEach(function (v) { var b = document.createElement("span"); b.style.height = Math.max(2, v / 8 * 100) + "%"; wv.appendChild(b); bars.push(b); });
    function fmt(x) { x = Math.floor(x || 0); return Math.floor(x / 60) + ":" + pad(x % 60); }
    function paint() {
      var f = au.duration ? au.currentTime / au.duration : 0, on = Math.round(f * bars.length);
      bars.forEach(function (b, i) { b.className = i < on ? "on" : ""; });
      tm.textContent = fmt(au.currentTime);
      wv.setAttribute("aria-valuenow", Math.round(f * 100));
    }
    function label(txt, aria, busy) {
      pb.textContent = txt; pb.setAttribute("aria-label", aria);
      if (busy) pb.setAttribute("aria-busy", "true"); else pb.removeAttribute("aria-busy");
    }
    function failed() {
      // phone browsers (some in-app ones) can refuse to stream: point people to the download
      label("▶ RETRY", "Retry beat preview", false);
      tm.textContent = "use download ↓";
    }
    function start() {
      label("… LOADING", "Loading beat preview", true);
      var p;
      try { p = au.play(); } catch (e) { failed(); return; }
      if (p && p.catch) p.catch(function (e) { if (e && e.name !== "AbortError") failed(); });
    }
    pb.addEventListener("click", function () { if (au.paused) start(); else au.pause(); });
    au.addEventListener("playing", function () { label("❚❚ STOP", "Pause beat preview", false); });
    au.addEventListener("waiting", function () { if (!au.paused) label("… LOADING", "Loading beat preview", true); });
    au.addEventListener("pause", function () { label("▶ PLAY", "Play beat preview", false); });
    au.addEventListener("error", failed);
    au.addEventListener("timeupdate", paint);
    au.addEventListener("ended", function () { au.currentTime = 0; paint(); });
    function seek(f) {
      f = Math.min(1, Math.max(0, f));
      var go = function () { au.currentTime = f * au.duration; paint(); };
      if (au.duration) go(); else au.addEventListener("loadedmetadata", go, { once: true });
      if (au.paused) start(); // tapping the waveform also plays
    }
    wv.addEventListener("click", function (e) { var r = wv.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); });
    wv.addEventListener("keydown", function (e) {
      var f = au.duration ? au.currentTime / au.duration : 0;
      if (e.key === "ArrowRight") { if (au.duration) { au.currentTime = Math.min(au.duration, au.currentTime + au.duration * 0.05); paint(); } e.preventDefault(); }
      if (e.key === "ArrowLeft") { if (au.duration) { au.currentTime = Math.max(0, au.currentTime - au.duration * 0.05); paint(); } e.preventDefault(); }
      if (e.key === " " || e.key === "Enter") { pb.click(); e.preventDefault(); }
    });
  }

  function openHash() {
    var id = (location.hash || "").slice(1), d = id && document.getElementById(id);
    if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); }
  }
  openHash(); window.addEventListener("hashchange", openHash);
})();
