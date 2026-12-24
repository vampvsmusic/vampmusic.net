// =====================================================================
//  VAMPY and the cast: loading screen, tour guide, quest cutscene, logo intro.
//  To change what anybody says, edit TOUR and QUESTS below.
//  The art is in /art, and /tools holds the scripts that draw it (cast.py draws the crew; the new Vampy and logo scripts are in vampy-pixel-pack-v3).
// =====================================================================
(function () {
  "use strict";
  // say = his line. go = channel he opens. hit = what he flies to and points at (first one on screen). mood = how he acts
  // only = this stop shows up only when that part of the site is on
  // say = Vampy's version (night). day = HALO's version
  // The short tour comes first. "more" marks the rest, which only plays if you ask for everything. "sub" steps share a dot with the one before.
  var TOUR = [
    {
      say: "Yo. You woke me up. I'm Vampy, shift lead. That means I'm in charge of being awake. Want the quick tour? It's quick, and you get to press stuff.",
      day: "Welcome, welcome. I'm HALO, shift lead, days. I have a clipboard and I'm not afraid of it. It's quick, and one part's hands on. Shall we?",
      mood: "wave",
    },
    // you do the voting. "act" waits for a real vote on that side, with a song playing, then moves on by itself
    {
      go: "feed",
      hit: [".wv .wv-h.l"],
      act: "light",
      say: "I put a song on. See the squares? Each one's a vote. If this part sounds LIGHT to you, tap a square up here.",
      day: "Music's on. Every square here is one vote. If this part feels LIGHT, tap any square in the top half. Top half. I'm not saying it's the good half.",
    },
    {
      go: "feed",
      hit: [".wv .wv-h.v"],
      act: "vamp",
      sub: 1,
      say: "There you go. Now wait for a part that's VAMP and tap a square down here.",
      day: "Beautiful. Filed. Now the bottom half. If a part's VAMP, tap a square down here. I'll allow it.",
    },
    {
      go: "feed",
      hit: [".wv"],
      sub: 1,
      say: "That's it. You get 24 on every song and beat. Tap a square again to take it back, or use the line under it to skip around.",
      day: "And that's voting. 24 squares, 24 votes, every song and every beat. Changed your mind? Tap it again. The line underneath skips around.",
      mood: "hype",
    },
    {
      go: "missions",
      hit: [".sideq", ".mq", ".side .nx2", "#menu"],
      say: "Championships are where the money's at. Side missions too. Somebody asks a favor, you do it, then you go find them to get paid. That's freelance.",
      day: "Championships. Real cash up top. Side missions under it. Somebody asks a favor, you do it, then you go find them to collect. We call that follow-up.",
    },
    {
      go: "me",
      hit: [".mep", ".rowbtns"],
      only: "social",
      say: "This is your page. Your rank, your badges, your stuff. People click your name and this is what they get. So, you know. Dress it.",
      day: "Your page. Rank, badges, everything you've earned. This is what people see when they tap your name. First impressions. I have a slide about it.",
    },
    {
      hit: [".setb", "#menu"],
      sidebar: 1,
      say: "Settings. If you're taking work, turn it on in here and it puts a tag on your name. You can also turn us off. I won't take it personal. Rex will.",
      day: "Settings are here. Taking work? Flip that on and it goes next to your name. You can turn the staff off too. We'll just stand in the dark. It's fine.",
    },
    {
      go: "news",
      end: 1,
      say: "That's the short version. There's a shop, groups, a studio you can decorate and a planet. Want all of it, or can I go back to sleep?",
      day: "And that's the short version. There's also a shop, groups, your own studio and a planet. I can show you everything. I'd love to show you everything.",
      mood: "cape",
    },
    {
      more: 1,
      go: "staff",
      hit: [".ball"],
      only: "social",
      say: "That's the staff, and how much we like you. It goes up when you do favors, listen to us, or play something we like. It opens stuff.",
      day: "The staff page. This number is how much we like you. Favors, listening, good taste. It opens doors. Some of them are literal.",
    },
    {
      more: 1,
      go: "studio",
      hit: [".rm"],
      only: "social",
      say: "Your own stu. Buy furniture, move it around, stand in it. If somebody likes you enough they show up.",
      day: "Your own studio. Decorate it however you want. I have opinions about the rug. I've been asked to keep them.",
    },
    {
      more: 1,
      go: "explore",
      hit: [".exg"],
      only: "social",
      say: "This is everything anybody posted. Tap one and keep scrolling. It doesn't end. I checked.",
      day: "Everything anybody posted. It scrolls forever. Please take breaks. I have a poster about it.",
    },
    {
      more: 1,
      go: "groups",
      hit: [".gr-s"],
      only: "social",
      say: "Groups. Text rooms, voice rooms, and a board for when you need a singer by Friday.",
      day: "Groups. Think of it as a meeting that could not have been an email. There's a board if you need a singer by Friday.",
    },
    {
      more: 1,
      go: "shop",
      hit: [".shoph"],
      only: "social",
      say: "The shop. Colors, frames, outfits for the staff. You can't buy the coffins. You earn those.",
      day: "The shop. Everything's priced in gems. The coffins aren't for sale. You earn those, which is a sentence I practiced.",
    },
    {
      more: 1,
      hit: [".blip"],
      only: "social",
      say: "Your messages live in this circle. Blue dot means somebody wrote you. Write back, it's rude.",
      day: "Your messages. A blue dot means somebody's waiting on you. I don't want to say it reflects on the team.",
    },
    {
      more: 1,
      hit: ["#up"],
      say: "Got something? Upload your song or beat right here. We check every one before it goes up.",
      day: "Made something? It goes in here. A person listens to every one. A real one. We pay him in sandwiches.",
    },
    {
      more: 1,
      hit: ["#mode"],
      say: "Too bright in here? Flip the lights. The button next to it changes the colors.",
      day: "Star for light, wing for dark. No wrong answers. I'll know, but there's no wrong answers.",
    },
    {
      more: 1,
      hit: [".orb"],
      say: "That's TEMPO. It's a planet. Pick it up and put it anywhere, it doesn't mind. If a shooting star goes by, grab it fast. There's something good in it.",
      day: "TEMPO. A small planet. You can move it wherever you want, which I've asked people not to do. And if you see a shooting star, catch it. There's a prize in it. I've filed a complaint about the lack of a form.",
    },
    {
      more: 1,
      go: "news",
      say: "That's the whole stu. Tap me if you get lost. I'm going back to sleep.",
      day: "And that's the whole stu. You did great. I'll be up here, aligning.",
      mood: "cape",
    },
  ].filter(function (t) {
    return !t.only || (window.VAMPNET || {})[t.only];
  });
  var QUESTS = [
    {
      who: "vampy",
      mood: "wave",
      name: "VAMPY",
      role: "shift lead",
      say: "Yo. This is how missions work. Takes like 20 seconds.",
      day: "Good morning, team. Missions. Twenty seconds. I timed it.",
    },
    {
      who: "girl",
      name: "VAMP GIRL",
      say: "First, claim your page. You get a code, you DM it to us from your Instagram. That's how you get your check.",
      demo: "claim",
    },
    {
      who: "rex",
      name: "CHIEF REX",
      say: "Artists. Drop your first song, then 3, then 5. Get one collab in there. One song counts a day, so don't dump them all at once.",
      demo: "songs",
    },
    {
      who: "king",
      name: "KING VAMP",
      say: "Producers. One beat a day counts. Five days in a week clears Night Shift. You get two days off. King's orders.",
      demo: "week",
    },
    {
      who: "fang",
      name: "FANGS",
      say: "Clear a studio mission and you get a reward card with a one-time code. Screenshot it and send it when you book.",
      demo: "card",
    },
    {
      who: "vampy",
      mood: "money",
      name: "VAMPY",
      say: "Win a championship and you take the cash. That's it. Now go cook.",
      day: "Win a championship, take the cash. That's the whole policy. I wanted it longer. Go on.",
    },
  ];
  // each frame is [picture number, milliseconds]
  var FR = {
    go: [
      [0, 60],
      [1, 60],
      [2, 60],
      [3, 60],
      [4, 60],
      [5, 60],
      [6, 60],
      [1, 60],
    ],
    drop: [
      [7, 90],
      [8, 90],
      [9, 70],
      [10, 70],
      [11, 110],
      [12, 80],
      [13, 80],
    ],
    perch: [
      [14, 80],
      [15, 70],
      [16, 70],
      [17, 90],
      [18, 200],
    ],
    hover_a: [
      [19, 105],
      [20, 105],
      [21, 105],
      [22, 105],
      [23, 105],
      [24, 105],
      [19, 105],
      [20, 105],
      [25, 105],
      [22, 105],
      [23, 105],
      [24, 105],
    ],
    hover_b: [
      [19, 105],
      [20, 105],
      [21, 105],
      [22, 105],
      [26, 105],
      [27, 105],
      [28, 105],
      [29, 105],
      [30, 105],
      [31, 105],
      [32, 105],
      [33, 105],
    ],
    hover_c: [
      [19, 105],
      [20, 105],
      [34, 105],
      [35, 105],
      [23, 105],
      [36, 105],
      [37, 105],
      [38, 105],
      [39, 105],
      [22, 105],
      [23, 105],
      [24, 105],
    ],
    talk_a: [
      [40, 105],
      [41, 105],
      [42, 105],
      [43, 105],
      [44, 105],
      [45, 105],
      [40, 105],
      [46, 105],
      [42, 105],
      [43, 105],
      [44, 105],
      [45, 105],
    ],
    talk_b: [
      [47, 105],
      [48, 105],
      [49, 105],
      [50, 105],
      [51, 105],
      [52, 105],
      [47, 105],
      [48, 105],
      [49, 105],
      [50, 105],
      [51, 105],
      [52, 105],
    ],
    talk_c: [
      [53, 105],
      [54, 105],
      [42, 105],
      [55, 105],
      [56, 105],
      [57, 105],
      [58, 105],
      [59, 105],
      [60, 105],
      [61, 105],
      [62, 105],
      [63, 105],
    ],
    side_in: [
      [64, 90],
      [65, 60],
      [66, 70],
      [67, 70],
    ],
    side_jab: [
      [68, 115],
      [69, 115],
      [68, 115],
      [70, 115],
      [68, 115],
      [71, 115],
      [72, 115],
      [70, 115],
    ],
    side_tap: [
      [73, 90],
      [74, 70],
      [75, 90],
      [74, 70],
      [72, 170],
      [68, 130],
      [68, 130],
      [76, 130],
    ],
    side_sweep: [
      [77, 120],
      [78, 120],
      [79, 120],
      [80, 120],
      [77, 120],
      [78, 120],
      [79, 120],
      [80, 120],
    ],
    side_hold: [
      [81, 260],
      [82, 260],
      [81, 260],
      [83, 340],
    ],
    up_in: [
      [64, 90],
      [84, 60],
      [85, 70],
      [86, 70],
    ],
    up_jab: [
      [87, 115],
      [88, 115],
      [87, 115],
      [89, 115],
      [87, 115],
      [90, 115],
      [91, 115],
      [89, 115],
    ],
    up_tap: [
      [92, 90],
      [93, 70],
      [94, 90],
      [93, 70],
      [91, 170],
      [87, 130],
      [87, 130],
      [95, 130],
    ],
    up_sweep: [
      [96, 120],
      [97, 120],
      [98, 120],
      [99, 120],
      [96, 120],
      [97, 120],
      [98, 120],
      [99, 120],
    ],
    up_hold: [
      [100, 260],
      [101, 260],
      [100, 260],
      [102, 340],
    ],
    down_in: [
      [64, 90],
      [103, 60],
      [104, 70],
      [105, 70],
    ],
    down_jab: [
      [106, 115],
      [107, 115],
      [106, 115],
      [108, 115],
      [106, 115],
      [109, 115],
      [110, 115],
      [108, 115],
    ],
    down_tap: [
      [111, 90],
      [112, 70],
      [113, 90],
      [112, 70],
      [110, 170],
      [106, 130],
      [106, 130],
      [114, 130],
    ],
    down_sweep: [
      [115, 120],
      [116, 120],
      [117, 120],
      [118, 120],
      [115, 120],
      [116, 120],
      [117, 120],
      [118, 120],
    ],
    down_hold: [
      [119, 260],
      [120, 260],
      [119, 260],
      [121, 340],
    ],
    wave: [
      [122, 110],
      [123, 110],
      [122, 110],
      [123, 110],
      [124, 110],
      [125, 110],
      [124, 110],
      [125, 110],
    ],
    hype: [
      [126, 105],
      [127, 105],
      [128, 105],
      [129, 105],
      [127, 105],
      [128, 105],
      [126, 105],
      [128, 105],
      [126, 105],
      [127, 105],
      [128, 105],
      [129, 105],
      [126, 105],
      [126, 105],
      [127, 105],
      [128, 105],
    ],
    money: [
      [130, 95],
      [131, 95],
      [132, 95],
      [133, 95],
      [134, 95],
      [135, 95],
      [136, 95],
      [137, 95],
    ],
    cape: [
      [19, 320],
      [138, 100],
      [139, 60],
      [140, 70],
      [141, 500],
      [142, 420],
      [143, 260],
      [144, 260],
      [145, 200],
      [146, 50],
      [147, 70],
      [148, 70],
      [149, 120],
      [150, 90],
      [149, 560],
      [151, 240],
      [152, 100],
    ],
    bite: [
      [19, 260],
      [153, 200],
      [154, 160],
      [155, 70],
      [156, 70],
      [157, 60],
      [158, 50],
      [159, 50],
      [159, 240],
      [160, 60],
      [161, 60],
      [159, 160],
      [162, 60],
      [163, 60],
      [164, 120],
      [165, 120],
      [166, 520],
    ],
    shock: [
      [167, 70],
      [168, 70],
      [167, 70],
      [168, 70],
      [169, 200],
      [170, 200],
    ],
    wake: [
      [171, 220],
      [172, 110],
      [173, 260],
      [174, 120],
      [175, 320],
      [176, 60],
      [177, 60],
      [176, 60],
      [177, 60],
      [178, 60],
      [179, 70],
      [180, 80],
      [181, 90],
      [182, 80],
      [183, 90],
      [184, 70],
      [181, 130],
      [182, 80],
      [183, 90],
      [184, 70],
      [181, 130],
      [185, 620],
      [186, 420],
      [187, 110],
      [18, 110],
    ],
    bar: [
      [188, 95],
      [189, 95],
      [190, 95],
      [191, 95],
      [192, 95],
      [193, 95],
      [194, 95],
      [195, 95],
      [196, 95],
      [197, 95],
      [198, 95],
      [199, 95],
      [200, 95],
      [201, 95],
      [202, 95],
      [178, 60],
      [203, 80],
      [181, 420],
      [186, 300],
    ],
    fly: [
      [204, 75],
      [205, 75],
      [206, 75],
      [207, 75],
      [208, 75],
      [209, 75],
      [210, 75],
      [211, 75],
      [212, 75],
      [213, 75],
      [214, 75],
      [215, 75],
      [216, 75],
      [217, 75],
      [218, 75],
      [219, 75],
    ],
    burst: [
      [171, 240],
      [176, 60],
      [177, 60],
      [176, 60],
      [177, 60],
      [178, 60],
      [179, 70],
      [180, 80],
      [181, 90],
      [181, 260],
      [185, 520],
      [187, 100],
      [220, 500],
    ],
    sleep: [
      [221, 170],
      [222, 170],
      [223, 170],
      [224, 170],
      [225, 170],
      [226, 170],
      [227, 170],
      [224, 170],
      [228, 170],
      [229, 170],
      [230, 170],
      [231, 170],
    ],
    nod: [
      [232, 260],
      [233, 320],
      [234, 130],
      [235, 110],
      [236, 110],
      [174, 260],
    ],
    idle: [
      [237, 140],
      [238, 140],
      [220, 140],
      [220, 140],
      [239, 90],
      [238, 140],
      [220, 140],
      [220, 140],
      [240, 140],
      [241, 140],
      [242, 140],
      [243, 140],
      [237, 140],
      [238, 140],
      [220, 140],
      [220, 140],
    ],
    tap: [
      [244, 70],
      [245, 80],
    ],
  };
  var TIPS = { side: [6, 46], up: [19, 3], down: [20, 83] }; // where his claw tip is in each pointing pose
  var CASTROW = { girl: 0, king: 1, rex: 2, fang: 3, silver: 4, spirit: 5, dino: 6, dreads: 7 },
    CASTCOLS = 47; // art/crew.png, 120x144 a frame
  var CASTANIM = {
    c_idle: [
      [
        [0, 240],
        [1, 240],
        [2, 240],
        [3, 240],
        [4, 130],
      ],
      [
        [0, 300],
        [1, 240],
        [9, 500],
        [2, 240],
        [3, 240],
      ],
      [
        [0, 240],
        [1, 240],
        [2, 240],
        [4, 120],
        [0, 240],
        [3, 240],
      ],
    ],
    c_talk: [
      [
        [5, 120],
        [6, 100],
        [7, 120],
        [8, 100],
      ],
      [
        [5, 100],
        [8, 90],
        [7, 130],
        [6, 110],
        [5, 100],
      ],
      [
        [7, 120],
        [6, 90],
        [5, 110],
        [8, 100],
      ],
    ],
  };
  var ONCE = {
    shock_once: 1,
    wake: 1,
    nod: 1,
    drop: 1,
    perch: 1,
    tap: 1,
    side_in: 1,
    up_in: 1,
    down_in: 1,
    slam: 1,
    blood: 1,
    squad: 1,
  };
  var VARY = {
    hover: ["hover_a", "hover_b", "hover_c"],
    talk: ["talk_a", "talk_b", "talk_c"],
    side: ["side_jab", "side_tap", "side_sweep"],
    up: ["up_jab", "up_tap", "up_sweep"],
    down: ["down_jab", "down_tap", "down_sweep"],
    sting: ["slam", "blood"],
    load: ["bar", "fly", "burst"],
  };

  var main = document.getElementById("main"),
    bar = document.querySelector(".top");
  if (!main || !bar) return;
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches,
    studioLive = false;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function btn(cls, text, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  }
  var lastPick = {};
  function vary(k) {
    var l = VARY[k] || CASTANIM[k],
      i;
    i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && i === lastPick[k]) i = (i + 1) % l.length;
    lastPick[k] = i;
    return l[i];
  } // never the same one twice in a row

  // ---------- sprite sheets ----------
  var sheets = {};
  function sheet(name, w, h, cols) {
    if (sheets[name]) return sheets[name];
    var s = (sheets[name] = { img: new Image(), ok: false, w: w, h: h, cols: cols, wait: [] });
    s.img.onload = function () {
      s.ok = true;
      s.wait.forEach(function (f) {
        f();
      });
      s.wait = [];
    };
    s.img.src = "art/" + name + ".png?v=20261237";
    return s;
  }
  // Two shift leads, one job. HALO from 8 to 8, VAMPY the rest. Whoever's on naps at the top, runs the tour and points at things.
  var HF = window.VAMPHALO,
    TEST = null;
  function onDuty() {
    var hr = window.VAMPT ? VAMPT.hour() : 22;
    return TEST || (HF && hr >= 8 && hr < 20 ? "halo" : "vampy");
  }
  var LEAD = onDuty();
  function who(w) {
    return (
      (window.VAMPCREW || {})[(w || LEAD).toUpperCase()] || { name: (w || LEAD).toUpperCase(), role: "shift lead" }
    );
  }
  function S1(w) {
    return (w || LEAD) === "halo" ? sheet("halo", 176, 96, HF.cols) : sheet("vampy", 176, 96, 12);
  }
  function FRS(w) {
    return (w || LEAD) === "halo" ? HF.fr : FR;
  }
  function castSheet() {
    return sheet("crew", 120, 144, CASTCOLS);
  }
  function Sprite(cls, w, h, lead) {
    var c = el("canvas", cls),
      x = c.getContext("2d"),
      t = 0,
      run = 0;
    c.width = w;
    c.height = h;
    c.setAttribute("aria-hidden", "true");
    function draw(s, n) {
      x.clearRect(0, 0, w, h);
      if (s.ok) x.drawImage(s.img, (n % s.cols) * s.w, Math.floor(n / s.cols) * s.h, s.w, s.h, 0, 0, w, h);
    }
    function frames(s, f, once, done, again) {
      // again: called at the end of each loop, may return the next set of frames
      clearTimeout(t);
      var id = ++run,
        i = 0;
      if (!s.ok) {
        s.wait.push(function () {
          if (id === run) frames(s, f, once, done, again);
        });
        return;
      }
      if (calm) {
        draw(s, f[once ? f.length - 1 : 0][0]);
        if (done) t = setTimeout(done, once ? 900 : 0);
        return;
      }
      (function step() {
        draw(s, f[i][0]);
        t = setTimeout(function () {
          if (++i >= f.length) {
            if (once) {
              if (done) done();
              return;
            }
            i = 0;
            if (again) f = again() || f;
          }
          step();
        }, f[i][1]);
      })();
    }
    return {
      el: c,
      stop: function () {
        clearTimeout(t);
        run++;
      },
      play: function (name, done) {
        if (VARY[name] && name !== "sting" && name !== "load") {
          frames(S1(lead), FRS(lead)[vary(name)], false, null, function () {
            return FRS(lead)[vary(name)];
          });
          return;
        }
        frames(S1(lead), FRS(lead)[name] || FRS(lead).hover_a, !!ONCE[name], done);
      },
      cast: function (who, mood) {
        var row = CASTROW[who] * CASTCOLS,
          map = function () {
            return vary("c_" + mood).map(function (f) {
              return [f[0] + row, f[1]];
            });
          };
        frames(castSheet(), map(), false, null, map);
      },
    };
  }

  // ---------- loading screen ----------
  var seen = store("vampy-seen"),
    ready = false,
    shown = false,
    loader = null,
    lsp = null,
    showAt = 0;
  function closeLoader() {
    if (!loader) return;
    lsp.stop();
    loader.remove();
    loader = null;
  }
  (function openLoader() {
    lsp = Sprite("vl-pic", 176, 96);
    loader = el("div", "vl");
    loader.setAttribute("role", "status");
    loader.appendChild(lsp.el);
    loader.appendChild(el("p", "", "loading"));
    loader.addEventListener("click", closeLoader);
    document.body.appendChild(loader);
    lsp.play(seen ? vary("load") : "bar");
    showAt = Date.now();
    shown = true;
    store("vampy-seen", "1");
    setTimeout(closeLoader, 8000);
  })();
  window.addEventListener("vampnet:ready", function (e) {
    studioLive = !!(e.detail && e.detail.studio);
    if (ready) return;
    ready = true;
    setTimeout(
      function () {
        closeLoader();
        auto();
      },
      Math.max(0, (seen || calm ? 0 : 2300) - (Date.now() - showAt)),
    );
  });

  // ---------- logo intro ----------
  function mark(cls) {
    var b = el("div", "mark " + (cls || ""));
    ["disc", "wing", "star"].forEach(function (n) {
      var i = el("img", "m-" + n);
      i.alt = "";
      i.src = "art/mark-" + n + ".png?v=20261237";
      b.appendChild(i);
    });
    b.appendChild(el("i", "m-hit"));
    return b;
  }
  function sting(done) {
    var d = el("dialog", "stage sting"),
      ended = false,
      tm = 0;
    d.setAttribute("aria-label", "VAMP MUSIC");
    var bx = el("div", "sting-box"),
      sq = el("div", "sting-crew");
    bx.appendChild(mark("slam"));
    bx.appendChild(el("b", "sting-w", "VAMP MUSIC"));
    d.appendChild(bx);
    d.appendChild(sq);
    var on = window.VAMPCREW && VAMPCREW.present ? Object.keys(VAMPCREW.present()) : ["girl", "king", "rex", "fang"],
      men = on.slice(0, innerWidth < 700 ? 3 : 5).map(function (w, i) {
        var c = Sprite("sting-man", 120, 144);
        c.el.style.animationDelay = 0.35 + i * 0.16 + "s";
        sq.appendChild(c.el);
        c.cast(w, "idle");
        return c;
      });
    function end() {
      if (ended) return;
      ended = true;
      clearTimeout(tm);
      men.forEach(function (c) {
        c.stop();
      });
      d.classList.add("out");
      setTimeout(
        function () {
          d.close();
          d.remove();
          if (done) done();
        },
        calm ? 0 : 380,
      );
    }
    d.addEventListener("click", end);
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      end();
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        end();
      }
    });
    document.body.appendChild(d);
    d.showModal();
    tm = setTimeout(end, calm ? 1600 : 3400);
  }

  // ---------- quest cutscene ----------
  function demo(kind) {
    var b = el("div", "cut-demo " + kind),
      i;
    if (kind === "claim") {
      b.appendChild(el("b", "", "VAMP-7Q4KD"));
      b.appendChild(el("span", "vbadge", "✓"));
    }
    if (kind === "songs")
      [1, 3, 5].forEach(function (n) {
        var r = el("div", "row"),
          p = el("span", "pips");
        for (var k = 0; k < n; k++) {
          var c = el("i");
          c.style.animationDelay = n * 0.22 + k * 0.16 + "s";
          p.appendChild(c);
        }
        r.appendChild(p);
        r.appendChild(el("span", "", n + (n > 1 ? " songs" : " song")));
        b.appendChild(r);
      });
    if (kind === "week")
      for (i = 0; i < 7; i++) {
        var w = el("i", i < 5 ? "on" : "", i < 5 ? "✓" : "off");
        w.style.animationDelay = 0.3 + i * 0.18 + "s";
        b.appendChild(w);
      }
    if (kind === "card") {
      b.appendChild(el("small", "", "MISSION COMPLETE"));
      b.appendChild(el("b", "", "STUDIO TIME"));
      b.appendChild(el("span", "", studioLive ? "one use" : "studios coming soon"));
    }
    return b;
  }
  function cutscene() {
    if (document.querySelector("dialog[open]")) return;
    store("vamp-quests-seen", "1");
    castSheet();
    var d = el("dialog", "stage cut"),
      i = -1,
      typing = 0,
      sp = null,
      left = "";
    var set = el("div", "cut-set"),
      pic = el("div", "cut-pic"),
      side = el("div", "cut-side"),
      box = el("div", "cut-box"),
      name = el("h2"),
      line = el("p"),
      live = el("p", "sr"),
      row = el("div", "cut-row"),
      dots = el("div", "cut-dots");
    d.setAttribute("aria-label", "How missions work");
    line.setAttribute("aria-hidden", "true");
    live.setAttribute("aria-live", "polite");
    dots.setAttribute("aria-hidden", "true");
    QUESTS.forEach(function () {
      dots.appendChild(el("i"));
    });
    var back = btn("btn ghost", "BACK", function () {
        show(i - 1);
      }),
      next = btn("btn", "NEXT", fwd),
      skip = btn("btn ghost", "SKIP", finish);
    row.appendChild(dots);
    row.appendChild(skip);
    row.appendChild(back);
    row.appendChild(next);
    box.appendChild(name);
    box.appendChild(line);
    box.appendChild(live);
    box.appendChild(row);
    set.appendChild(pic);
    set.appendChild(side);
    d.appendChild(set);
    d.appendChild(box);
    function rest() {
      var q = QUESTS[i];
      if (q.who === "vampy") sp.play(q.mood === "money" ? "money" : "hover");
      else sp.cast(q.who, "idle");
    }
    function full() {
      clearInterval(typing);
      typing = 0;
      line.textContent = say(QUESTS[i]);
      rest();
    }
    function show(n) {
      if (n < 0) return;
      i = n;
      var q = QUESTS[i],
        bat = q.who === "vampy",
        k = 0;
      clearInterval(typing);
      if (sp) sp.stop();
      sp = bat ? Sprite("cut-bat", 176, 96) : Sprite("cut-cast", 120, 144);
      pic.textContent = "";
      side.textContent = "";
      pic.className = "cut-pic " + ["from-left", "from-right", "from-top"][Math.floor(Math.random() * 3)];
      pic.appendChild(sp.el);
      d.dataset.who = q.who;
      if (q.demo) side.appendChild(demo(q.demo));
      set.classList.toggle("solo", !q.demo);
      var nm_ = bat ? who().name : ((window.VAMPCREW || {}).CAST || {})[q.who] ? VAMPCREW.CAST[q.who].name : q.name;
      name.textContent = nm_ + " ";
      name.appendChild(
        el(
          "i",
          "",
          bat
            ? who().role
            : q.role || (((window.VAMPCREW || {}).CAST || {})[q.who] && VAMPCREW.CAST[q.who].role) || "shift lead",
        ),
      );
      var qs = say(q);
      live.textContent = nm_ + ": " + qs;
      line.textContent = "";
      if (bat) sp.play(q.mood || "talk");
      else sp.cast(q.who, "talk");
      Array.prototype.forEach.call(dots.children, function (x, j) {
        x.className = j <= i ? "on" : "";
      });
      back.disabled = i === 0;
      next.textContent = i === QUESTS.length - 1 ? "LET'S GO" : "NEXT";
      if (calm) {
        full();
        return;
      }
      typing = setInterval(function () {
        line.textContent = qs.slice(0, ++k);
        if (k >= qs.length) full();
      }, 22);
    }
    function fwd() {
      if (typing) {
        full();
        return;
      }
      if (i < QUESTS.length - 1) show(i + 1);
      else finish();
    }
    function finish() {
      clearInterval(typing);
      if (sp) sp.stop();
      d.close();
      d.remove();
      sting(function () {
        var h = document.getElementById("quests-start");
        if (h && location.hash === "#missions")
          h.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      });
    }
    set.addEventListener("click", fwd);
    line.addEventListener("click", fwd);
    d.addEventListener("cancel", function (e) {
      e.preventDefault();
      finish();
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") fwd();
      if (e.key === "ArrowLeft") show(i - 1);
    });
    document.body.appendChild(d);
    d.showModal();
    show(0);
    next.focus();
  }
  function auto() {
    // the first time somebody opens Missions
    var h = location.hash.replace("#", "");
    if (
      ready &&
      !loader &&
      step < 0 &&
      !waking &&
      !waiting &&
      (h === "missions" || h === "quests") &&
      !store("vamp-quests-seen")
    )
      cutscene();
  }
  window.addEventListener("hashchange", function () {
    setTimeout(auto, 250);
  });

  // ---------- tour guide ----------
  // First visit he waits in the middle of the screen. After that he sleeps top right. Tap him and he flies out from the
  // middle to whatever he's talking about, points at it, and every tap on him moves the tour along.
  var nest = el("button", "vampy"),
    nsp = Sprite("vampy-pic", 176, 96),
    hint = el("span", "vampy-hint", "new here? tap me");
  nest.type = "button";
  nest.setAttribute("aria-label", "Wake " + who().name + " for a tour of the site");
  nest.appendChild(nsp.el);
  nest.appendChild(hint);
  if (store("vampy-toured")) hint.hidden = true;
  var spot = el("div", "vspot"),
    bat = el("div", "vbat"),
    sp = Sprite("vbat-pic", 176, 96),
    hit = btn("vbat-hit", "", function () {
      tapped();
    });
  spot.setAttribute("aria-hidden", "true");
  bat.hidden = true;
  bat.appendChild(sp.el);
  bat.appendChild(hit);
  var box = el("div", "vsay"),
    line = el("p"),
    live = el("span", "sr"),
    row = el("div"),
    nm = el("b", "vname"),
    cue = btn("vcue", "", function () {
      tapped();
    }),
    dots = el("span", "vdots"),
    bye = btn("vbye", "skip", function () {
      if (step >= 0 && TOUR[step].end) {
        all = true;
        pips();
        tapped();
      } else sleep();
    });
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Vampy's tour");
  line.setAttribute("aria-hidden", "true");
  live.setAttribute("aria-live", "polite");
  dots.setAttribute("aria-hidden", "true");
  var CORE = TOUR.filter(function (t) {
      return !t.more;
    }).length,
    DOTS = TOUR.filter(function (t) {
      return !t.more && !t.sub;
    }).length,
    all = false;
  function dotOf(i) {
    return (
      TOUR.slice(0, i + 1).filter(function (t) {
        return !t.sub;
      }).length - 1
    );
  }
  function pips() {
    dots.textContent = "";
    for (var q = 0; q < (all ? TOUR.length - CORE : DOTS); q++) dots.appendChild(el("i"));
  }
  pips();
  row.className = "vrow";
  row.appendChild(bye);
  row.appendChild(dots);
  row.appendChild(cue);
  function tag() {
    nm.textContent = who().name + " ";
    nm.appendChild(el("i", "", who().role));
    box.setAttribute("aria-label", who().name + "\u2019s tour");
  }
  tag();
  box.appendChild(nm);
  box.appendChild(line);
  box.appendChild(live);
  box.appendChild(row);
  var step = -1,
    typing = 0,
    waking = 0,
    later = 0,
    raf = 0,
    from = "",
    target = null,
    act = "",
    flip = false,
    px = 0,
    py = 0,
    waiting = false,
    trailAt = 0;
  function zoom() {
    return innerWidth < 700 ? 1.5 : innerWidth >= 1500 && innerHeight >= 850 ? 3 : 2;
  }
  function onScreen(e) {
    if (!e) return false;
    var r = e.getBoundingClientRect();
    return (
      r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== "hidden"
    );
  }
  function find(s) {
    var l = (s && s.hit) || [];
    for (var i = 0; i < l.length; i++) {
      var e = document.querySelector(l[i]);
      if (onScreen(e)) return e;
    }
    return null;
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function over(a, b) {
    return (
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
      Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
    );
  }
  function put(x, y) {
    var z = zoom();
    px = x;
    py = y;
    bat.style.transform = "translate(" + Math.round(x / z) * z + "px," + Math.round(y / z) * z + "px)";
  } // stays on the pixel grid
  function face(f) {
    flip = f;
    bat.classList.toggle("flip", f);
  }
  function middle() {
    var z = zoom();
    return { x: (innerWidth - 176 * z) / 2, y: innerHeight * 0.42 - 48 * z, flip: false, act: "" };
  }
  function rect(e) {
    // the part of it you can see
    var r = e.getBoundingClientRect(),
      t = Math.max(4, r.top),
      b = Math.min(innerHeight - 4, r.bottom),
      l = Math.max(4, r.left),
      q = Math.min(innerWidth - 4, r.right);
    return { x: l, y: t, w: Math.max(8, q - l), h: Math.max(8, b - t) };
  }
  // tries every pointing pose both ways round and keeps the one closest to the middle that fits and doesn't cover the thing
  function plan() {
    if (!target || !target.isConnected) return middle();
    var z = zoom(),
      r = rect(target),
      best = null,
      home = middle();
    ["side", "up", "down"].forEach(function (k) {
      [false, true].forEach(function (f) {
        var tip = TIPS[k],
          tx = (f ? 176 - tip[0] : tip[0]) * z,
          ty = tip[1] * z,
          ax,
          ay,
          i,
          spots = [];
        if (k === "side") {
          ax = f ? r.x - 7 : r.x + r.w + 7;
          [0.5, 0.3, 0.7].forEach(function (q) {
            spots.push([ax, r.y + Math.min(r.h * q, r.h - 6)]);
          });
        } else {
          ay = k === "up" ? r.y + r.h + 7 : r.y - 7;
          [0.5, 0.25, 0.75, 0.1, 0.9].forEach(function (q) {
            spots.push([r.x + r.w * q, ay]);
          });
        }
        if (r.w > innerWidth * 0.4 || r.h > innerHeight * 0.5)
          spots.push([
            clamp(innerWidth / 2 + (f ? 60 : -60) * z, r.x + 10, r.x + r.w - 10),
            clamp(innerHeight * 0.4, r.y + 10, r.y + r.h - 10),
            9000,
          ]); // huge things: point inside
        for (i = 0; i < spots.length; i++) {
          var x = spots[i][0] - tx,
            y = spots[i][1] - ty,
            body = { x: x + 62 * z, y: y + 14 * z, w: 52 * z, h: 62 * z },
            all = { x: x + (f ? 10 : 30) * z, y: y + 10 * z, w: 136 * z, h: 70 * z },
            view = { x: 0, y: 0, w: innerWidth, h: innerHeight };
          var out = body.w * body.h - over(body, view),
            clip = all.w * all.h - over(all, view),
            cover = over(body, r),
            dx = x - home.x,
            dy = y - home.y;
          var cost =
            out * 9 +
            clip * 0.6 +
            cover * (spots[i][2] ? 0.5 : 4) +
            (spots[i][2] || 0) +
            Math.sqrt(dx * dx + dy * dy) * 14;
          if (!best || cost < best.cost) best = { x: x, y: y, flip: f, act: k, cost: cost };
        }
      });
    });
    return best;
  }
  function seat(p) {
    // speech box goes beside him, never over the thing or his face
    var z = zoom(),
      g = 12,
      bw = Math.min(280, innerWidth - 2 * g),
      bh,
      r = target && target.isConnected ? rect(target) : null,
      b = { x: p.x + 58 * z, y: p.y + 14 * z, w: 60 * z, h: 62 * z },
      best = null;
    box.style.width = bw + "px";
    bh = box.offsetHeight || 150;
    var claw = p.act
        ? { x: p.x + (p.flip ? 118 : 0) * z, y: p.y + (p.act === "down" ? 44 : 0) * z, w: 58 * z, h: 52 * z }
        : null,
      cx = b.x + b.w / 2 - bw / 2;
    [
      [cx, b.y + b.h + 9],
      [cx, b.y - bh - 9],
      [b.x + b.w + 14 * z, b.y + 10],
      [b.x - bw - 14 * z, b.y + 10],
      [cx + bw * 0.4, b.y + b.h + 16],
      [cx - bw * 0.4, b.y + b.h + 16],
      [b.x - bw - 24 * z, r ? r.y - bh - 18 : b.y],
      [b.x + b.w + 24 * z, r ? r.y - bh - 18 : b.y],
      [g, innerHeight - bh - g],
      [g, g],
    ].forEach(function (c, i) {
      var q = { x: clamp(c[0], g, innerWidth - bw - g), y: clamp(c[1], g, innerHeight - bh - g), w: bw, h: bh },
        cost =
          over(q, b) * 6 +
          (r ? over(q, r) * (r.w * r.h > innerWidth * innerHeight * 0.25 ? 0.15 : 5) : 0) +
          (claw ? over(q, claw) * 3 : 0) +
          i * 200 +
          Math.sqrt(Math.pow(q.x + bw / 2 - b.x - b.w / 2, 2) + Math.pow(q.y + bh / 2 - b.y - b.h / 2, 2)) * 24;
      if (!best || cost < best.cost) best = { x: q.x, y: q.y, cost: cost };
    });
    box.style.left = Math.round(best.x) + "px";
    box.style.top = Math.round(best.y) + "px";
    var mx = b.x + b.w / 2,
      my = b.y + b.h / 2,
      side = best.y >= b.y + b.h - 8 ? "t" : best.y + bh <= b.y + 8 ? "b" : best.x > mx ? "l" : "r";
    box.dataset.tail = side;
    box.style.setProperty(
      "--tail",
      (side === "t" || side === "b" ? clamp(mx - best.x, 24, bw - 24) : clamp(my - best.y, 24, bh - 24)) + "px",
    );
  }
  function light(on) {
    // everything else goes dark and the light slides to the next thing with him
    if (!on) {
      spot.classList.remove("on");
      return;
    }
    var none = !target || !target.isConnected,
      m = middle(),
      z = zoom(),
      r = none ? { x: m.x + 88 * z, y: m.y + 48 * z, w: -10, h: -10 } : rect(target),
      s = spot.style,
      fresh = !spot.classList.contains("on");
    spot.classList.toggle("dot", none); // nothing to point at: the whole page dims and he's the only thing lit
    if (fresh) spot.style.transition = "opacity .3s steps(4)";
    s.left = r.x - 5 + "px";
    s.top = r.y - 5 + "px";
    s.width = r.w + 10 + "px";
    s.height = r.h + 10 + "px";
    if (fresh) {
      spot.getBoundingClientRect();
      setTimeout(function () {
        spot.style.transition = "";
      }, 320);
    }
    spot.classList.add("on");
  }
  var NOTE = ["♪", "♫"],
    TINT = ["var(--vamp)", "var(--light)", "#ff608c", "#f7b532"];
  function drop() {
    // a couple of notes fall off behind him
    var z = zoom(),
      n = el("i", "vnote", NOTE[(Math.random() * 2) | 0]);
    n.style.color = TINT[(Math.random() * 4) | 0];
    n.style.left = Math.round(px + (74 + Math.random() * 28) * z) + "px";
    n.style.top = Math.round(py + (50 + Math.random() * 20) * z) + "px";
    document.body.appendChild(n);
    setTimeout(function () {
      n.remove();
    }, 900);
  }
  // one unbroken curve from wherever he is, swinging through the middle, to the new spot. easing in and out, no stops
  function fly(to, done) {
    cancelAnimationFrame(raf);
    var z = zoom(),
      m = middle(),
      ax = px,
      ay = py,
      dx = to.x - ax,
      dy = to.y - ay,
      far = Math.sqrt(dx * dx + dy * dy);
    if (calm) {
      face(to.flip);
      put(to.x, to.y);
      done();
      return;
    }
    var pull = far < 60 ? 0 : 0.55,
      qx = ax + dx / 2 + (m.x - (ax + dx / 2)) * pull,
      qy = ay + dy / 2 + (m.y - (ay + dy / 2)) * pull - Math.min(70, 24 + far * 0.12);
    var ms = clamp(420 + far * 0.85, 560, 1150),
      t0 = performance.now(),
      turned = false;
    trailAt = 0;
    if (Math.abs(dx) > 40) face(dx > 0); // the flying pose looks where he's headed
    sp.play("go");
    (function tick(now) {
      var t = Math.min(1, Math.max(0, (now - t0) / ms)),
        e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        u = 1 - e;
      put(
        u * u * ax + 2 * u * e * qx + e * e * to.x,
        u * u * ay + 2 * u * e * qy + e * e * to.y + Math.sin(t * Math.PI * 4) * 3 * z * (1 - t),
      );
      if (!turned && t > 0.8) {
        turned = true;
        face(to.flip);
      }
      if (far > 160 && now - trailAt > 130 && t > 0.1 && t < 0.85) {
        trailAt = now;
        drop();
      }
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        put(to.x, to.y);
        done();
      }
    })(t0);
  }
  function say(s) {
    return (LEAD === "halo" && s.day) || s.say;
  }
  function nextStep() {
    var n = step + 1;
    if (TOUR[step] && TOUR[step].act && !document.querySelector(".wv"))
      while (n < TOUR.length && (TOUR[n].act || TOUR[n].sub)) n++;
    while (n < TOUR.length && TOUR[n].hit && !TOUR[n].go && !TOUR[n].tempo && !find(TOUR[n])) n++;
    return n;
  }
  // the voting step: put a song on, then wait for a real vote
  var putOn = null;
  function song(on) {
    var w = document.querySelector(".wv"),
      N = window.VAMPN;
    if (!N) return;
    if (on) {
      if (!w || !w.wave) return;
      if (!N.playing()) {
        var b = w.parentNode && w.parentNode.querySelector("[data-u]");
        if (b) {
          putOn = w.wave.id;
          b.click();
        }
      }
    } else if (putOn) {
      var p = N.playing();
      if (p && p.u.id === putOn) N.hush();
      putOn = null;
    }
  }
  window.addEventListener("vamp:cast", function (e) {
    var s = TOUR[step];
    if (!s || !s.act) return;
    if ((s.act === "light") === e.detail.up)
      setTimeout(function () {
        if (TOUR[step] === s) tapped();
      }, 900);
    else {
      clearInterval(typing);
      typing = 0;
      sp.play(act ? act + "_hold" : "hover");
      line.textContent = live.textContent = e.detail.up
        ? "That's the LIGHT side. Go lower."
        : "That's the VAMP side. Go higher.";
    }
  });
  function settle(k) {
    if (k) sp.play(k);
    else sp.play("talk");
  }
  function talk(i) {
    var s = TOUR[i],
      n = 0;
    step = i;
    clearInterval(typing);
    clearTimeout(later);
    box.hidden = true;
    target = null;
    Array.prototype.forEach.call(dots.children, function (d, j) {
      d.className = j <= (all ? i - CORE : dotOf(i)) ? "on" : "";
    });
    all && 0;
    if (window.VAMPORB && VAMPORB.cameo) VAMPORB.cameo(!!s.tempo);
    if (s.go && location.hash !== "#" + s.go) location.hash = "#" + s.go;
    if (s.hit || s.go) window.scrollTo(0, 0);
    later = setTimeout(function () {
      // the page has switched by now, so he already knows where he's going when he takes off
      target = find(s);
      if (s.act && !target) {
        step = i;
        tapped();
        return;
      }
      if (s.act) song(true);
      else if (!s.sub) song(false);
      if (target && target.closest(".side")) target.scrollIntoView({ block: "nearest" });
      if (target) {
        var q = target.getBoundingClientRect();
        if (s.act || s.sub) {
          q = target.closest(".wv").getBoundingClientRect();
          window.scrollBy(0, q.top - Math.max(150, (innerHeight - q.height) * (innerWidth < 700 ? 0.55 : 0.5)));
        } else if (q.top > innerHeight * 0.5 || q.bottom < 0) window.scrollBy(0, q.top - innerHeight * 0.3);
      }
      light(true);
      var p = plan();
      act = p.act;
      fly(p, function () {
        if (act && !calm)
          sp.play(act + "_in", function () {
            if (step === i) settle(typing ? act : act + "_hold");
          });
        else settle(act || s.mood || "talk");
        box.hidden = false;
        var sy = say(s);
        live.textContent = sy;
        line.textContent = calm ? sy : "";
        var fin = s.end || i === TOUR.length - 1;
        cue.textContent = fin ? "DONE" : i === 0 ? "LET'S GO" : s.act ? "SKIP THIS PART" : "NEXT";
        cue.classList.toggle("quiet", !!s.act);
        bat.classList.toggle("thru", !!s.act);
        bye.textContent = s.end ? "show me everything" : "skip";
        bye.classList.toggle("more", !!s.end);
        hit.setAttribute("aria-label", fin ? "Finish the tour" : who().name + ": next stop");
        bye.hidden = i === TOUR.length - 1;
        line.style.minHeight = "";
        line.textContent = sy;
        line.style.minHeight = line.offsetHeight + "px";
        if (!calm) line.textContent = ""; // box is full size before he starts talking
        seat(p);
        if (s.act) {
          var wp = target.closest(".wv-pad");
          wp.focus({ preventScroll: true });
        } else hit.focus({ preventScroll: true });
        if (!calm)
          typing = setInterval(function () {
            line.textContent = sy.slice(0, ++n);
            if (n >= sy.length) {
              clearInterval(typing);
              typing = 0;
              sp.play(act ? act + "_hold" : s.mood === "cape" ? "cape" : "hover");
            }
          }, 22);
      });
    }, 70);
  }
  function tapped() {
    if (waiting) {
      wakeMiddle();
      return;
    }
    if (step < 0 || waking) return;
    if (TOUR[step] && TOUR[step].end && !all) {
      clearInterval(typing);
      typing = 0;
      sleep();
      return;
    }
    var n = nextStep();
    clearInterval(typing);
    typing = 0;
    box.hidden = true;
    if (n >= TOUR.length) {
      sleep();
      return;
    }
    if (calm) {
      talk(n);
      return;
    }
    cancelAnimationFrame(raf);
    clearTimeout(later);
    step = n;
    sp.play("tap", function () {
      if (step === n) talk(n);
    }); // quick hop so the tap feels like something
  }
  function show(x, y) {
    face(false);
    put(x, y);
    bat.hidden = false;
    nest.classList.add("away");
  }
  // first visit: hanging out asleep in the middle until somebody taps him
  function wait() {
    if (step >= 0 || waking || waiting || document.querySelector("dialog[open]")) return;
    waiting = true;
    var m = middle();
    show(m.x, m.y);
    bat.classList.add("wait");
    sp.play("sleep");
    hit.setAttribute("aria-label", "Wake " + who().name + " for a tour of the site");
    line.style.minHeight = "";
    line.textContent = (((window.VAMPCREW || {}).LEADS || {}).ASLEEP || {})[LEAD] || "zzz... first time here?";
    live.textContent = "";
    cue.textContent = "SHOW ME";
    bye.hidden = false;
    dots.hidden = true;
    box.hidden = false;
    seat(m);
    light(true);
  }
  function start() {
    waiting = false;
    all = false;
    pips();
    dots.hidden = false;
    bat.classList.remove("wait");
    box.hidden = true;
    target = null;
    light(true);
    from = location.hash;
    hint.hidden = true;
    store("vampy-toured", "1");
    waking = 1;
  }
  function wakeMiddle() {
    start();
    sp.play("wake", function () {
      sp.play("drop", function () {
        waking = 0;
        talk(0);
      });
    });
  }
  function wake() {
    if (step >= 0 || waking) return;
    if (waiting) {
      wakeMiddle();
      return;
    }
    start();
    var r = nsp.el.getBoundingClientRect(),
      m = middle();
    window.scrollTo(0, 0);
    show(r.left, r.top);
    nsp.stop();
    sp.play("drop", function () {
      waking = 0;
      talk(0);
    });
  }
  function sleep() {
    if (step < 0 && !waiting) return;
    song(false);
    var home = !waiting && step > 0 && location.hash !== from && from;
    if (waiting) store("vampy-toured", "1");
    waiting = false;
    waking = 1;
    step = -1;
    if (window.VAMPORB && VAMPORB.cameo) VAMPORB.cameo(false);
    target = null;
    act = "";
    dots.hidden = false;
    bat.classList.remove("wait");
    clearInterval(typing);
    typing = 0;
    clearTimeout(later);
    light(false);
    box.hidden = true;
    if (home) location.hash = from;
    window.scrollTo(0, 0);
    later = setTimeout(function () {
      var r = nsp.el.getBoundingClientRect();
      fly({ x: r.left, y: r.top, flip: false }, function () {
        sp.play("perch", function () {
          sp.play("nod", function () {
            nsp.play("sleep");
            bat.hidden = true;
            sp.stop();
            nest.classList.remove("away");
            waking = 0;
            nest.focus({ preventScroll: true });
          });
        });
      });
    }, 70);
  }
  nest.addEventListener("click", function () {
    if (duo || dozing) {
      return;
    }
    if (window.VAMPS && VAMPS.leadTap && VAMPS.leadTap()) return;
    wake();
  });

  // =====================================================================
  //  THE TWO OF THEM: waking up when a beat's too loud, and going back and forth
  // =====================================================================
  var duo = null,
    dozing = false,
    lastLoud = 0,
    lastDuo = Date.now(),
    LD = function () {
      return (window.VAMPCREW || {}).LEADS || null;
    },
    usedT = {};
  function fresh(l, k) {
    var f = l.filter(function (x) {
      return !usedT[k + l.indexOf(x)];
    });
    if (!f.length) {
      l.forEach(function (x, i) {
        delete usedT[k + i];
      });
      f = l;
    }
    var x = f[Math.floor(Math.random() * f.length)];
    usedT[k + l.indexOf(x)] = 1;
    return x;
  }
  function idleNow() {
    var K = window.VAMPCREW;
    return (
      !duo &&
      !dozing &&
      !loader &&
      step < 0 &&
      !waking &&
      !waiting &&
      document.visibilityState === "visible" &&
      !document.querySelector("dialog[open]") &&
      !(K && K.mode && K.mode() === "off") &&
      !(K && K.locked && K.locked()) &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")
    );
  }
  function inView(e) {
    var r = e.getBoundingClientRect(),
      b = bar.getBoundingClientRect().bottom;
    return r.top >= b - 12 && r.bottom < innerHeight;
  }
  function bubble(w, text) {
    var b = el("div", "cw-say ld-say"),
      n = el("b", "", who(w).name + " "),
      p = el("p", "", text);
    n.appendChild(el("i", "", who(w).role));
    b.appendChild(n);
    b.appendChild(p);
    b.dataset.who = w;
    return b;
  }
  function hang(b, box2) {
    document.body.appendChild(b);
    var r = box2.getBoundingClientRect(),
      w2 = b.offsetWidth,
      x = clamp(r.left + r.width / 2 - w2 * 0.7, 8, innerWidth - w2 - 8);
    b.style.left = x + "px";
    b.style.top = Math.round(Math.min(r.bottom + 14, innerHeight - b.offsetHeight - 8)) + "px";
    b.style.setProperty("--tail", clamp(r.left + r.width / 2 - x, 16, w2 - 16) + "px");
  }
  function tooLoud(force) {
    // chill: he opens an eye, says one thing, nods along a second, goes back to sleep
    if (!idleNow() || !LD() || !inView(nest) || (!force && Date.now() - lastLoud < 240000)) return false;
    lastLoud = Date.now();
    dozing = true;
    hint.hidden = true;
    var w = LEAD,
      b = bubble(w, fresh(LD().LOUD[w], "l" + w));
    nsp.play("wake", function () {
      nsp.play("idle");
    });
    var a = setTimeout(
      function () {
        hang(b, nest);
        live2.textContent = who(w).name + ": " + b.querySelector("p").textContent;
      },
      calm ? 0 : 1500,
    );
    setTimeout(function () {
      clearTimeout(a);
      b.remove();
      nsp.play("nod", function () {
        nsp.play("sleep");
        dozing = false;
      });
      if (calm) dozing = false;
    }, 6800);
    return true;
  }
  var live2 = el("div", "sr");
  live2.setAttribute("aria-live", "polite");
  document.body.appendChild(live2);
  // comes down on the wing, takes somebody by the collar, goes back up. held(pos) is called when it has them; pos() says where they hang
  function scoop(p, text, held, done) {
    if (calm || duo || dozing || loader || step >= 0 || waking || waiting) return false;
    var z = innerWidth < 700 ? 1 : 1.5,
      S = Sprite("ld-pic", 176, 96, LEAD),
      me = (duo = {}),
      b = null,
      w2 = 176 * z,
      h2 = 96 * z,
      side = p.x > innerWidth / 2 ? 1 : -1,
      sx = clamp(p.x + side * 420, -w2, innerWidth),
      sy = -h2 - 20,
      tx = p.x - w2 / 2,
      ty = p.y - h2 * 0.74,
      t0 = 0,
      ph = 0,
      X = sx,
      Y = sy,
      ended = false;
    S.el.style.width = w2 + "px";
    S.el.style.height = h2 + "px";
    S.el.style.top = "0";
    document.body.appendChild(S.el);
    S.play("go");
    nest.style.visibility = "hidden";
    nsp.stop();
    function at() {
      S.el.style.transform =
        "translate(" +
        Math.round(X) +
        "px," +
        Math.round(Y) +
        "px)" +
        ((ph < 2 && side < 0) || (ph === 2 && side > 0) ? " scaleX(-1)" : "");
    }
    at();
    function end() {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(rf);
      if (b) b.remove();
      S.stop();
      S.el.remove();
      if (duo === me) duo = null;
      nest.style.visibility = "";
      nsp.play("sleep");
      lastDuo = Date.now();
      done();
    }
    var rf = 0,
      last2 = performance.now();
    (function tick(n) {
      var dt = Math.min(0.05, (n - last2) / 1000 || 0);
      last2 = n;
      t0 += dt;
      var k, e;
      if (ph === 0) {
        k = Math.min(1, t0 / 1.05);
        e = 1 - Math.pow(1 - k, 3);
        X = sx + (tx - sx) * e;
        Y = sy + (ty - sy) * e + Math.sin(k * Math.PI) * 26;
        if (k >= 1) {
          ph = 1;
          t0 = 0;
          b = bubble(LEAD, text);
          S.play("hover");
          hang(b, S.el);
          b.style.top = Math.max(8, Math.round(Y - b.offsetHeight + 8 * z)) + "px";
          b.classList.add("up");
          live2.textContent = who().name + ": " + text;
        }
      } else if (ph === 1) {
        Y = ty + Math.sin(t0 * 7) * 3;
        if (t0 > 2.3) {
          ph = 2;
          t0 = 0;
          b.remove();
          b = null;
          S.play("go");
          held(function () {
            return { x: X + w2 / 2, y: Y + h2 * 0.8 };
          });
        }
      } else {
        k = Math.min(1, t0 / 1.7);
        e = k * k;
        X = tx - side * 260 * z * e;
        Y = ty - (ty + h2 + 330) * e + (k < 0.16 ? Math.sin((k / 0.16) * Math.PI) * 9 : 0);
        if (k >= 1) {
          end();
          return;
        }
      }
      at();
      rf = requestAnimationFrame(tick);
    })(last2);
    return true;
  }
  document.addEventListener("pointerdown", function (e) {
    if (duo && duo.end && e.target.closest && e.target.closest(".ld-pic,.ld-say")) duo.end();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && duo && duo.end) duo.end();
  });
  window.addEventListener("vamp:moment", function (e) {
    if (
      e.detail.type === "play" &&
      e.detail.song &&
      e.detail.song.type === "beat" &&
      (Math.random() < 0.55 || !lastLoud)
    )
      setTimeout(tooLoud, 2600);
  });
  setInterval(function () {
    var now = onDuty();
    if (now !== LEAD && idleNow()) swap(now);
  }, 5000); // 8 AM and 8 PM: one is asleep up there and then it's the other one. The two of them argue in the banner (banner.js)
  function swap(w) {
    (function go() {
      if (duo) {
        setTimeout(go, 400);
        return;
      }
      LEAD = w;
      tag();
      nest.setAttribute("aria-label", "Wake " + who().name + " for a tour of the site");
      nsp.play("sleep");
    })();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && (step >= 0 || waiting)) sleep();
  });
  var again = function () {
    if (waiting) {
      var m = middle();
      put(m.x, m.y);
      seat(m);
    } else if (step >= 0 && !box.hidden) {
      var p = plan();
      face(p.flip);
      if (p.act !== act) {
        act = p.act;
        sp.play(act ? act + "_hold" : "hover");
      }
      put(p.x, p.y);
      light(true);
      seat(p);
    }
  };
  window.addEventListener("resize", again);
  window.addEventListener("scroll", again, { passive: true });
  main.classList.add("has-vampy");
  main.insertBefore(nest, main.firstChild);
  document.body.appendChild(spot);
  document.body.appendChild(bat);
  document.body.appendChild(box);
  nsp.play("sleep");
  function first() {
    if (!store("vampy-toured"))
      setTimeout(function go() {
        if (loader || (window.VAMPS && VAMPS.pending) || document.querySelector("dialog[open]")) setTimeout(go, 300);
        else wait();
      }, 300);
  }
  window.addEventListener("vampnet:ready", function () {
    if (!(window.VAMPNET || {}).social) {
      first();
      return;
    }
    setTimeout(first, 1400);
  }); // the front desk goes first
  window.VAMPY = {
    FR: FR,
    lead: function (w) {
      if (w) {
        TEST = w;
        swap(w);
      }
      return LEAD;
    },
    leadName: function () {
      return who().name;
    },
    loud: tooLoud,
    speak: function (text, then) {
      if (!idleNow()) return false;
      dozing = true;
      var b = bubble(LEAD, text);
      nsp.play("wake", function () {
        nsp.play("idle");
      });
      setTimeout(
        function () {
          hang(b, nest);
          live2.textContent = text;
        },
        calm ? 0 : 900,
      );
      setTimeout(
        function () {
          b.remove();
          dozing = false;
          nsp.play("nod", function () {
            nsp.play("sleep");
          });
          if (then) then();
        },
        2600 + text.length * 48,
      );
      return true;
    },
    mark: mark,
    loading: function () {
      return !!loader;
    },
    TOUR: TOUR,
    QUESTS: QUESTS,
    busy: function () {
      return !!duo || step >= 0 || !!waking || waiting || !!loader;
    },
    sheet: castSheet,
    rows: CASTROW,
    cols: CASTCOLS,
    rest: function (on) {
      if (step < 0 && !waking && !waiting) {
        if (on) nsp.stop();
        else nsp.play("sleep");
      }
    },
    cutscene: cutscene,
    sting: sting,
    scoop: scoop,
    emote: function (mood, w) {
      var s = Sprite("emote", 176, 96, w);
      s.play(mood);
      return s.el;
    },
  };
})();
