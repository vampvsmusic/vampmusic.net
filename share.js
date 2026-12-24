// SHARING. Every share button goes through here. On an iPhone it opens Apple's own share sheet (Messages, Mail, AirDrop, Instagram and whatever else is on the phone).
// Where the browser won't open that, you get plain links that do the same job.
(function () {
  "use strict";
  var HOME = "https://vampmusic.net/";
  function link(hash) {
    // always the real site, never whatever address you're previewing it on
    return HOME + (hash ? "#" + hash : "");
  }
  function apple() {
    return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  }
  function ways(o) {
    var all = [o.text, o.url].filter(Boolean).join(" "),
      e = encodeURIComponent;
    return [
      ["Messages", "sms:" + (apple() ? "&" : "?") + "body=" + e(all)],
      ["Email", "mailto:?subject=" + e(o.title || "VAMP") + "&body=" + e(all)],
      ["WhatsApp", "https://wa.me/?text=" + e(all)],
      ["Instagram", "https://www.instagram.com/direct/inbox/", "copy"],
      ["X", "https://x.com/intent/post?text=" + e(o.text || "") + (o.url ? "&url=" + e(o.url) : "")],
      ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + e(o.url || HOME)],
    ];
  }
  function copy(t) {
    try {
      return navigator.clipboard.writeText(t);
    } catch (e) {
      return Promise.reject(e);
    }
  }
  // the links, as a block you can drop anywhere. done() runs when one is used
  function links(o, done) {
    var h = window.VAMPN.h,
      all = [o.text, o.url].filter(Boolean).join(" "),
      say = h("p", { class: "dim small", role: "status" }),
      box = h("textarea", { class: "sh-t", rows: 3, readonly: true, "aria-label": "What you're sending" });
    box.value = all;
    return h(
      "div",
      { class: "sh" },
      h(
        "div",
        { class: "sh-g" },
        ways(o).map(function (w) {
          var web = /^https/.test(w[1]);
          return h("a", {
            class: "btn ghost",
            href: w[1],
            target: web ? "_blank" : null,
            rel: web ? "noopener" : null,
            text: w[0],
            on: {
              click: function () {
                if (w[2])
                  copy(all).then(
                    function () {
                      say.textContent = "Copied. Paste it in the chat.";
                    },
                    function () {},
                  );
                if (done) done(w[0]);
              },
            },
          });
        }),
        h("button", {
          class: "btn sh-c",
          type: "button",
          text: "Copy",
          on: {
            click: function () {
              copy(all).then(
                function () {
                  say.textContent = "Copied.";
                  if (done) done("Copy");
                },
                function () {
                  if (box.isConnected) box.select();
                  say.textContent = "Press and hold the words, then copy.";
                  if (done) done("Copy");
                },
              );
            },
          },
        }),
      ),
      o.bare ? null : box,
      say,
    );
  }
  // o: { title, text, url, files }. Has to be called straight from a tap
  function open(o, done, plain) {
    function no() {
      if (plain) plain();
      else window.VAMPN.shell(o.head || "Send it", [links(o, done)]);
    }
    var d = { title: o.title };
    if (o.files) d.files = o.files;
    if (o.text) d.text = o.text;
    if (o.url) d.url = o.url;
    if (!navigator.share || (navigator.canShare && !navigator.canShare(d))) return no();
    var p;
    try {
      p = navigator.share(d);
    } catch (e) {
      return no();
    }
    p.then(
      function () {
        if (done) done("Shared");
      },
      function (e) {
        // closing the sheet is a choice. Anything else means it never opened
        if (!e || e.name !== "AbortError") no();
      },
    );
  }
  window.VAMPSHARE = { open: open, links: links, link: link };
})();
