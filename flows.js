// Turns the talks in flow-lines.js into something the crew can say, and keeps track of who you've met. Until somebody tells you their name they're ???
(function () {
  "use strict";
  var K = window.VAMPCREW,
    KEY = "vamp-met",
    MET = {};
  if (!K || !K.CAST) return;
  try {
    MET = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch (e) {}
  K.met = function (w) {
    return !K.CAST[w] || !!MET[w];
  };
  K.meet = function (w, off) {
    if (off) delete MET[w];
    else if (MET[w]) return false;
    else MET[w] = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(MET));
    } catch (e) {}
    window.dispatchEvent(new CustomEvent("vamp:met", { detail: w }));
    return true;
  };
  K.real = function (w) {
    return K.CAST[w] ? K.CAST[w].real : (K[w.toUpperCase()] || {}).name || w.toUpperCase();
  };
  Object.keys(K.CAST).forEach(function (w) {
    var c = K.CAST[w];
    c.real = c.name;
    c.job = c.role;
    Object.defineProperty(c, "name", {
      get: function () {
        return MET[w] ? c.real : "???";
      },
    });
    Object.defineProperty(c, "role", {
      get: function () {
        return MET[w] ? c.job : "you haven't met";
      },
    });
  });

  // ---------- reading a talk ----------
  var WHEN = {
      "first time": "idle",
      anytime: "idle",
      tapped: "poke",
      late: "late",
      morning: "morning",
      shop: "shop",
      studios: "studios",
      people: "people",
      missions: "missions",
    },
    PTS = { right: 5, wrong: -2 };
  function flat(s) {
    return s.toLowerCase().replace(/[^a-z]/g, "");
  }
  function whoIs(s) {
    s = flat(s);
    return Object.keys(K.CAST).filter(function (w) {
      var n = flat(K.CAST[w].real);
      return s === w || s === n || n.replace(/^chief|vamp$/g, "") === s || s + "s" === n;
    })[0];
  }
  // text in, { talks, errors } out. Errors are in plain words with the line they're on
  K.readFlows = function (text) {
    var talks = [],
      errors = [],
      t = null,
      st = null;
    function bad(n, m) {
      errors.push({ line: n, say: m });
    }
    String(text)
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .split("\n")
      .forEach(function (raw, i) {
        var l = raw.trim(),
          n = i + 1,
          m;
        if (!l) return;
        if ((m = /^talk\s*:\s*(.*)$/i.exec(l))) {
          t = { title: m[1] || "Untitled", steps: {}, order: [], line: n, when: "anytime", min: 0 };
          st = null;
          talks.push(t);
          return;
        }
        if (!t) return bad(n, "Start with a line that says TALK: and a name for it.");
        if (!st && (m = /^who\s*:\s*(.*)$/i.exec(l))) {
          t.asked = true;
          t.who = whoIs(m[1]);
          if (!t.who) bad(n, "I don't know anybody called \"" + m[1] + '".');
          return;
        }
        if (!st && (m = /^when\s*:\s*(.*)$/i.exec(l))) {
          t.when = m[1].trim().toLowerCase();
          if (!WHEN[t.when]) bad(n, "WHEN has to be one of: " + Object.keys(WHEN).join(", ") + ".");
          return;
        }
        if (!st && (m = /^level\s*:\s*([1-4])/i.exec(l))) {
          t.min = (m[1] - 1) * 25;
          return;
        }
        if (/^(start|[ab]{1,6})$/i.test(l)) {
          var k = l.toUpperCase();
          if (t.steps[k]) bad(n, "There are two steps called " + k + ".");
          st = t.steps[k] = { id: k, line: n, say: [], pick: {} };
          t.order.push(k);
          return;
        }
        if (!st) return bad(n, "This line comes before START.");
        if ((m = /^go ?to\s*:\s*(start|[ab]{1,6})$/i.exec(l))) {
          st.go = m[1].toUpperCase();
          return;
        }
        if ((m = /^([ab])(?:\s*\(?(right|wrong)\)?)?\s*[:.)]\s*(.+)$/i.exec(l))) {
          st.pick[m[1].toUpperCase()] = { say: m[3], pts: PTS[(m[2] || "").toLowerCase()] || 0 };
          return;
        }
        if ((m = /^([^:]{1,24}?)(\s+\(?name\)?)?\s*:\s*(.+)$/i.exec(l))) {
          var w = whoIs(m[1]);
          if (!w) return bad(n, "I don't know who \"" + m[1] + '" is.');
          if (t.who && w !== t.who) return bad(n, "One talk is one person. This line is somebody else.");
          st.say.push({ t: m[3], name: !!m[2] });
          return;
        }
        bad(n, 'I can\'t read this line. It needs a name and a colon in front, like "Don: Sup."');
      });
    talks.forEach(function (q) {
      if (!q.who && !q.asked) bad(q.line, "This talk needs a WHO line.");
      if (!q.steps.START) bad(q.line, "This talk needs a step called START.");
      q.order.forEach(function (k) {
        var s = q.steps[k],
          up = k === "START" ? null : k.length < 2 ? "START" : k.slice(0, -1),
          used = q.order.some(function (o) {
            return q.steps[o].go === k;
          });
        if (!s.say.length && !s.go) bad(s.line, k + " is empty.");
        if (s.pick.A ? !s.pick.B : s.pick.B) bad(s.line, k + " has one answer. It needs an A and a B, or neither.");
        if (s.go && !q.steps[s.go]) bad(s.line, k + " goes to " + s.go + ", and there's no " + s.go + ".");
        if (up && !used && !(q.steps[up] && q.steps[up].pick[k.slice(-1)]))
          bad(s.line, "Nobody can get to " + k + ". " + up + " has no answer " + k.slice(-1) + ".");
        ["A", "B"].forEach(function (x) {
          var to = (k === "START" ? "" : k) + x;
          if (s.pick[x] && !q.steps[to])
            bad(s.line, "There's no step " + to + " yet, so nothing happens after that answer.");
        });
      });
    });
    return { talks: talks, errors: errors };
  };
  // one talk, in the shape the question trees use
  K.flowTree = function (t, id) {
    var nodes = {};
    function key(k) {
      return k === "START" ? "start" : k;
    }
    t.order.forEach(function (k) {
      var s = t.steps[k],
        base = k === "START" ? "" : k;
      s.say.forEach(function (q, i) {
        var last = i === s.say.length - 1,
          n = (nodes[i ? key(k) + "." + i : key(k)] = { say: q.t, meet: q.name });
        if (!last) n.then = key(k) + "." + (i + 1);
        else if (s.pick.A && s.pick.B)
          n.pick = ["A", "B"].map(function (x) {
            return [s.pick[x].say, t.steps[base + x] ? base + x : "", "", s.pick[x].pts];
          });
        else if (s.go) n.then = key(s.go);
      });
      if (!s.say.length && s.go) nodes[key(k)] = nodes[key(s.go)];
    });
    return {
      id: id,
      who: t.who,
      when: WHEN[t.when] || "idle",
      meet: t.when === "first time",
      min: t.min,
      flow: true,
      nodes: nodes,
    };
  };
  K.addFlows = function (text, pre) {
    var r = K.readFlows(text);
    r.talks.forEach(function (t, i) {
      if (!t.who || !t.steps.START || !t.steps.START.say.length) return;
      var id = (pre || "flow") + "-" + t.who + "-" + flat(t.title) + i;
      K.TREES = K.TREES.filter(function (q) {
        return q.id !== id && !(t.when === "first time" && q.meet && q.who === t.who);
      });
      K.TREES.push(K.flowTree(t, id));
    });
    return r;
  };
  // everything that opens up opens on one of the four levels: 0, 25, 50, 75
  function snap(n) {
    return n <= 10 ? 0 : n <= 35 ? 25 : n <= 65 ? 50 : 75;
  }
  (K.TREES || []).concat(K.TALKS || []).forEach(function (t) {
    if (t.min) t.min = snap(t.min);
  });
  K.SIDE.concat(K.MAIN || [], K.TRAIN || []).forEach(function (q) {
    if (q.needs) q.needs = [q.needs[0], snap(q.needs[1])];
  });
  (K.ROOM || []).forEach(function (i) {
    if (i.need) i.need = [i.need[0], snap(i.need[1])];
  });
  K.addFlows(K.FLOWS || "");
})();
