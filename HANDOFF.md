# Handoff, December 25, 2026

## The goal
VAMP is a music community: put songs up, vote LIGHT or VAMP on each part, and win cash in championships. The staff are pixel characters who hand out missions.

## Where things stand
- **Live site** (`main`, vampmusic.net): the older version. Nothing from this branch is on it.
- **Test branch** (`quest-studios`): everything new. The people features sit behind `social: false` in `network-config.js`.
- **Private preview:** https://claude.ai/artifact/JrhP3pU24cnM2ZHxjaLVcJ. Build it with `python3 tools/preview.py ../preview`, then update that same artifact.
- **To-do sheet:** https://claude.ai/artifact/XeWZW3fsD95aTcJ2HPSbWD
- **Crew writing sheet:** https://claude.ai/artifact/TkpApt5zdWj6wVz4YomTY2. It doesn't have the newest missions, replies or job lines yet.
- Gems, jobs, missions, votes, messages and groups save on one device only. There is no sign-in.
- Database updates in `supabase/migrations/`. Before planning, check which have already run. The social, bonds and later ones have not. Jobs, gifts and the newest missions still need adding.

## The next job: sign-in and saving
Only this loop: make an account, upload a song, vote on its parts, enter a championship.
1. Split `social.js`, `network.js` and `crew.js` into smaller files first. Nothing should look different. Javi hasn't said yes to this yet, so ask.
2. Plan sign-in and show Javi the plan.
3. Try the database updates on a test copy, never the real one first.
4. Done when: a song, vote and entry survive signing out and back in on another device, and one person can't see or change another person's private things.

Not in this job: new game features, buying gems, cash gifts, voice rooms.

## Settled
- Vamp Girl and Spirit: painted faces on the crew's bodies. One-piece sprites and restyled versions were turned down.
- **Names:** a championship is a cash competition, a mission is what pays gems. The code and database still say `missions` for championships and `quests` for missions, so don't rename those tables. `#championships` and `#missions` open the same page.
- Everybody on the crew is ??? until they tell you their name in a first-time talk (`flow-lines.js`). HALO and Vampy say theirs in the tour. No side missions from somebody you haven't met.
- You always see two answers. Right is +2, wrong is -1, letting somebody finish is +1. It shows as + a heart. Longer lists of answers stay in the files and take turns.
- Silver is Don now (the code still says `silver`). Iggy is only a name Don mentions. Ask Javi who he is.
- Talks Javi writes on the preview's #write page are in its `flows` storage. Read them there, then move them into `flow-lines.js`.
- People don't talk first. A triangle drops over their head (red: something to say, gold: a mission, gem: owes you) and they talk when tapped, then rest 45 seconds. `COOL` in `crew.js`. What you've heard and the cooldowns are saved per player in `vamp-mine`.
- Friendship is 4 levels (Stranger, Cool, Friend, Family), each with its own face. Under the hood it's still 0 to 100, a level every 25.
- Nobody gets abducted or carried off, and you don't hand out gifts anymore. Javi asked for both to go.
- Invite missions pay for writing the invite. Once there are accounts, pay when the friend joins. Never pay for follows, shares or Discord joins: Meta and Discord don't allow it (see the research report).
- The crew wanders on phones too (sizes 1.75, 1.5, 1.25 in `lanes()`). Safari's bar sliding in and out doesn't move them.
- `feel.js` and `feel.css`: the sliding menu, the lights on it, pressed buttons, the ? help tips, home screen install. For good or bad news anywhere: `dispatchEvent(new CustomEvent("vamp:feel", { detail: "good" }))` or `"bad"`.
- `toss.js` and `toss-lines.js`: picking people up and throwing them. The crew by the head, the shift lead off his nest. Second throw of the lead is the eagle. Each real throw is -3.
- `guide.js` draws the ring and the count in the top right. `whereTo()` in `social.js` says where each kind of mission points. New kind of mission: add it there and in `DID`.
- `daynight.js` is the sun and moon when you press the star.
- Photo jobs (`shoot.js`, words in `shoot-lines.js`): five in a row, each from two people. Reporting them costs respect (-5 each) and they stay away 2 hours. Not taking the picture means no pay and another try in an hour. Taking it is +5 gems an hour for good, 40 up front, and counts 3 toward the next job. Saved in `S.shots` and `S.shoot`, pictures in `vamp-shots`.
- Pay: 10 gems an hour as an intern, 75 as a partner, plus photos, top is 100. The clock only runs while the site is open and used, 3 hours a day. It's all on the player's own device for now. Once there are accounts, the server has to keep the clock, or people can cheat it.
- Every raise and promotion goes through `promote()` in `social.js` and shows with `VAMPPAY.tell()`.
- Once you've met the client in Don's session, the blinding light is off the next time (`vamp-client`).
- `session.js` is the scene behind Don's "Just Press Record" mission (`VAMPSESSION.open({ done })`). One canvas: the desk view sits on top of the keyboard view and the camera slides between them. A phone sees the middle 195 of 640, so keep anything important between x 222 and 418. The room follows photos of Red Dot Recording, except the glass is really on the engineer's right. The client is an iguana and stays ???. Ask Javi if he's Iggy, and if Red Dot and peermusic are okay with their names on it before it goes live.
- **Home is the building** (`home.js`). Every page is a room, and whoever's on shift stands in theirs. New page: give it a room in `ROOMS` in `app-lines.js` and a `.door-` picture in `app.css`. With `social: false`, `#home` shows the news instead.
- **The feed has two looks** (`S.feed.view`): `full` (`reel.js`) and `list` (the old one in `network.js`). Missions that point at a button or a person switch to `list` until you leave the page (`VAMPREEL.list()`). Nobody from the crew walks around in full screen. Only the page you're on and its neighbors keep a live waveform.
- In full screen: hold the top half for LIGHT, the bottom half for VAMP, tap to pause, tap twice to like. The heart is the same thing as the heart reaction.
- **The library** (`player.js`) is saved in `S.lib`. A heart anywhere puts a song in Liked. When a list runs out, autoplay picks the same genre or type. It has the usual music app features but none of Spotify's look, on purpose.
- **The crew chat** (`thread.js`): one short episode a day, seven of them, then around again. Swiping a song there is a real vote on the first square you haven't used. 5 gems a day.
- At home the walking crew is hidden until you tap somebody or a mission needs them (`VAMPHOME.call()`). The tour uses the scrolling feed.
- On phones, messages open as a small window above the bottom buttons.
- `tools/tests/v1h.py` starts everybody on the scrolling feed, because the older checks need the crew on screen. `app.py` tests the full screen one.
- TEMPO pinches from 0.7 to 2.4 (`sized()` in `orb.js`), saved as `vamp-orb-big`.
- The menu scrolls itself by hand if the phone drops the finger (`hand` in `feel.js`). Its layout was checked in WebKit, touch only in Chrome.
- `post.js` is the post steps. `network.js` still does the sending. On phones UPLOAD is hidden because POST asks what it is first.
- The left 24px of the screen belongs to the iPhone's own back swipe. Don't put a gesture there except the arrow tab.
- Not checked on a real iPhone: swiping, the home screen icon, lock screen play button.
- Every share button goes through `share.js`. Links always point at vampmusic.net, so ones to new pages only work once this branch is live.
- Speech boxes are small, pixel-edged and sit on the speaker's head. Answers stand beside them, or above the box on a phone. Only story chapters and the king's lessons get the movie bars. TEMPO has no button. The jet attack is rare.
- Gems never turn back into cash, and coffins are never sold for money.

## Waiting on Javi
- Real names for HALO, Fangs, Spirit, Dino and Dreads
- A yes on splitting the big files, and a separate go for any database change
- Copyright contact, age rule, terms, and who answers reports
- Okay from Red Dot Recording and peermusic to use their names in Don's session
- 5 people to watch using the preview, and real songs from artists he knows

## Checks
`tools/tests/` has the browser checks. The paths inside expect the repo at `/home/claude/vampmusic.net` and the preview at `/home/claude/preview`.
