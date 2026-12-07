(function () {
  // refuse to run inside someone else's frame (clickjacking guard)
  if (window.top !== window.self) { window.top.location = window.self.location; return; }
  var C = window.VAMP || {};
  var $ = function (id) { return document.getElementById(id); };
  var sub = $("sub"), dl = $("dl"), close = $("close"), name = $("tName");
  if (C.tournamentName && name) name.textContent = C.tournamentName;
  if (C.closesText && close) close.firstChild.textContent = C.closesText;
  if (C.beatFile && dl) { dl.setAttribute("href", C.beatFile); dl.setAttribute("download", C.beatDownloadName || C.beatFile); }
  var info = document.querySelector("[data-beatinfo]");
  if (C.beatInfo && info) info.textContent = C.beatInfo;

  var okForm = /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(C.formLink || "");
  if (okForm) sub.setAttribute("href", C.formLink);
  else { sub.removeAttribute("href"); sub.setAttribute("aria-disabled", "true"); sub.firstElementChild.textContent = "> entry form opening soon"; }

  var closeAt = Date.parse(C.closesAtUTC || "");
  function checkClosed() {
    if (!closeAt || Date.now() < closeAt) return;
    sub.removeAttribute("href"); sub.setAttribute("aria-disabled", "true");
    sub.firstElementChild.textContent = "> entries closed";
    if (close) close.firstChild.textContent = "entries closed";
  }
  checkClosed(); setInterval(checkClosed, 30000);

  function openHash() {
    var id = (location.hash || "").slice(1), d = id && document.getElementById(id);
    if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); }
  }
  openHash(); window.addEventListener("hashchange", openHash);
})();
