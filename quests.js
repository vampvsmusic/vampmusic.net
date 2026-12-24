// THE VAMP NETWORK quest rules. Shared by the site and the admin page.
// Progress is worked out from APPROVED uploads only, so there is nothing to fake in the browser:
// rewards are handed out by an admin, who sees the same numbers.
//  - One song and one beat count per day (Miami time). Extra ones still show on your page.
//  - No chance, no buying in: everybody who finishes a quest earns the same thing.
(function () {
  "use strict";
  var DAY = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  function day(t) {
    return DAY.format(new Date(t));
  }
  function week(d) {
    // Monday of that day's week, as YYYY-MM-DD
    var x = new Date(d + "T12:00:00Z");
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x.toISOString().slice(0, 10);
  }
  function clean(s) {
    return String(s || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
  }
  function uniq(a) {
    return a.filter(function (x, i) {
      return a.indexOf(x) === i;
    });
  }

  var XP = { song: 100, collab: 50, beat: 40, placed: 150, post: 10 };
  var LEVELS = [
    [0, "Fledgling"],
    [200, "Nightcrawler"],
    [600, "Bloodhound"],
    [1200, "Elder"],
    [2500, "Vamp Lord"],
  ];

  // Used until the quests table exists. After that, edit quests in Supabase.
  // reward_live stays false until a studio has agreed to the reward in writing.
  var DEFAULTS = [
    {
      slug: "first-bite",
      role: "artist",
      title: "First Bite",
      how: "Post your first song.",
      metric: "songs",
      goal: 1,
      reward: "Your song on the front of the feed",
      reward_kind: "vamp",
      reward_live: true,
      sort_order: 10,
    },
    {
      slug: "three-deep",
      role: "artist",
      title: "Three Deep",
      how: "Get to 3 songs.",
      metric: "songs",
      goal: 3,
      reward: "10% off a studio session",
      reward_kind: "studio",
      reward_live: false,
      sort_order: 20,
    },
    {
      slug: "blood-pact",
      role: "artist",
      title: "Blood Pact",
      how: "Post 1 collab. Put the other artist in the Featuring box.",
      metric: "collabs",
      goal: 1,
      reward: "15% off when you both book together",
      reward_kind: "studio",
      reward_live: false,
      sort_order: 30,
    },
    {
      slug: "five-alive",
      role: "artist",
      title: "Five Alive",
      how: "Get to 5 songs. That's an EP.",
      metric: "songs",
      goal: 5,
      reward: "Book 2 hours, pay for 1",
      reward_kind: "studio",
      reward_live: false,
      sort_order: 40,
    },
    {
      slug: "first-cook",
      role: "producer",
      title: "First Cook",
      how: "Post your first beat.",
      metric: "beats",
      goal: 1,
      reward: "Your beat on the front of the feed",
      reward_kind: "vamp",
      reward_live: true,
      sort_order: 10,
    },
    {
      slug: "night-shift",
      role: "producer",
      title: "Night Shift",
      how: "Post a beat on 5 different days in one week.",
      metric: "beat_week",
      goal: 5,
      reward: "Beat of the week spot",
      reward_kind: "vamp",
      reward_live: true,
      sort_order: 20,
    },
    {
      slug: "ten-pack",
      role: "producer",
      title: "Ten Pack",
      how: "Post on 10 different days.",
      metric: "beats",
      goal: 10,
      reward: "In the running for the next championship's beat",
      reward_kind: "vamp",
      reward_live: true,
      sort_order: 30,
    },
    {
      slug: "placement",
      role: "producer",
      title: "Placement",
      how: "Get a VAMP artist to post a song on your beat and credit you.",
      metric: "placed",
      goal: 1,
      reward: "Book 2 hours, pay for 1",
      reward_kind: "studio",
      reward_live: false,
      sort_order: 40,
    },
  ];

  function stats(p, uploads, posts, now) {
    var ig = clean(p.ig_handle),
      today = day(now || Date.now()),
      wk = week(today);
    var mine = uploads.filter(function (u) {
      return u.profile_id === p.id || (!u.profile_id && ig && clean(u.ig_handle) === ig);
    });
    var days = function (list) {
      return uniq(
        list.map(function (u) {
          return day(u.created_at);
        }),
      ).sort();
    };
    var songs = mine.filter(function (u) {
      return u.type_slug === "song";
    });
    var songDays = days(songs),
      beatDays = days(
        mine.filter(function (u) {
          return u.type_slug === "beat";
        }),
      );
    var collabDays = days(
      songs.filter(function (u) {
        return u.extra && clean(u.extra.featuring);
      }),
    );
    var postDays = days(
      (posts || []).filter(function (x) {
        return x.profile_id === p.id;
      }),
    );
    // other people's songs that credit this producer: one per artist, so friends can't farm it
    var placed = ig
      ? uniq(
          uploads
            .filter(function (u) {
              return u.type_slug === "song" && mine.indexOf(u) < 0 && u.extra && clean(u.extra.beat_by) === ig;
            })
            .map(function (u) {
              return u.profile_id || clean(u.ig_handle) || clean(u.creator_name);
            }),
        ).length
      : 0;
    var per = {};
    beatDays.forEach(function (d) {
      var w = week(d);
      per[w] = (per[w] || 0) + 1;
    });
    var best = Object.keys(per).reduce(function (m, w) {
      return Math.max(m, per[w]);
    }, 0);
    var active = p.role === "producer" ? beatDays : uniq(songDays.concat(postDays)).sort();
    var worth = function (list, v) {
      return function (from) {
        return (
          list.filter(function (d) {
            return d >= from;
          }).length * v
        );
      };
    };
    var parts = [
      worth(songDays, XP.song),
      worth(collabDays, XP.collab),
      worth(beatDays, XP.beat),
      worth(postDays, XP.post),
    ];
    var sum = function (from) {
      return parts.reduce(function (n, f) {
        return n + f(from);
      }, 0);
    };
    var xp = sum("0000") + placed * XP.placed,
      lv = 0;
    LEVELS.forEach(function (l, i) {
      if (xp >= l[0]) lv = i;
    });
    return {
      songs: songDays.length,
      collabs: collabDays.length,
      beats: beatDays.length,
      beat_week: best,
      placed: placed,
      xp: xp,
      weekXp: sum(wk),
      level: lv + 1,
      levelName: LEVELS[lv][1],
      from: LEVELS[lv][0],
      next: LEVELS[lv + 1] ? LEVELS[lv + 1][0] : null,
      doneToday: active.indexOf(today) > -1,
      today: today,
      week: [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        var x = new Date(wk + "T12:00:00Z");
        x.setUTCDate(x.getUTCDate() + i);
        var d = x.toISOString().slice(0, 10);
        return { d: d, on: active.indexOf(d) > -1, future: d > today };
      }),
    };
  }
  function done(q, s) {
    return (s[q.metric] || 0) >= q.goal;
  }
  window.VAMPQ = { day: day, week: week, stats: stats, done: done, DEFAULTS: DEFAULTS, XP: XP, LEVELS: LEVELS };
})();
