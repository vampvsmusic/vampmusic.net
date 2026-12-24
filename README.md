# vampmusic.net

THE VAMP NETWORK, served by GitHub Pages at https://vampmusic.net

## How it works
- `index.html` + `network.js` + `network.css`: the hub (channels, people, championships, feed, uploads, posts).
- Everything you see comes live from Supabase project **vamp-network**. Edit a row there and the site updates within about 2 minutes, or right away on reload. No commit needed.
- `missions/tournament-1/`: the original Don Foolio $250 page, kept as-is (it still reads `config.js`, `app.js`, `beat.mp3`, `preview.mp3`).

## Everyday edits (Supabase > Table Editor)
- **Approve an upload or post:** open `uploads` or `posts`, change `status` from `pending` to `approved`. Reject = `rejected`.
- **Add a person:** `profiles` > Insert row. `role` is artist, member, producer, influencer, sponsor or studio. `ig_handle` without the @.
- **New championship:** `missions` > Insert row. Set `opens_at`, `closes_at`, `payout_cents` (25000 = $250), `published` = true. Put the beat mp3 in this repo and set `beat_path` to `/your-beat.mp3`.
- **News / instructions:** `announcements` > Insert row, `folder_slug` = `news` or `instructions-and-updates`, `published` = true.
- **New sidebar channel:** `folders` > Insert row.
- **Upload types (Beat, Song, add more):** `upload_types`.
- **Missions:** `quests` table (goal, reward text). Rules live in `quests.js`. Studio rewards show as "coming soon" until `reward_live` is on: flip it in /admin > rewards only after a studio agrees in writing.
- **Reward studios:** `rewardStudios` in `network-config.js`. `agreed: true` puts a studio on the public mission page and lets admin make cards for it. In /admin > rewards: MAKE CODE, SAVE CARD, DM the picture to the artist, MARK USED when the studio checks the code.
- **Terms:** `terms_versions`. Uploads and posts stay closed until one row has `is_current` = true.

## Look and voting
- `vampy.js` / `vampy.css`: Vampy, the tour, the mission cutscene and the logo intro. Edit `TOUR` and `QUESTS` to change lines. Art is in `art/`, drawn by the scripts in `tools/`.
- `theme.js`: colourways (two colours each). Add one to `LIST`.
- `wave.js`: waveform voting. A song is 24 squares wide (`PARTS`). Tap a top square for LIGHT, a bottom square for VAMP, tap it again to take it back. One vote a square, 24 a song. The line underneath skips through the song. Until people sign in that's only enforced on their own device, so never use it to pick a winner.
- `banner.js`: the staff in the studio, on the front page and on profiles. The room is `tools/studio.py`. Who stands where is `STAFF` at the top.
- Gift and comment bubbles are in `social.js` (`bubble`). Each one belongs to a second in one song, pops once a play and leaves after about 5 seconds.
- The voting lesson is in `TOUR` in `vampy.js`: steps with `act` wait for a real vote.
- `aura.js`: the glow on lines near the mouse. `COOL` lower = slower fade.

## Behind the scenes
- `network-config.js`: public Supabase URL, publishable key and Turnstile site key. Never put a secret here.
- Supabase Edge Functions: `submit` (checks the Cloudflare spam test, saves as pending, gives a one-time upload link), `file` (serves a file only after it's approved), `turnstile-check` (health check).
- Secret `TURNSTILE_SECRET` lives only in Supabase.

## Old quick edits (Tournament #1 page)
- `config.js` holds that page's dates, form link and beat.
- Broke something? Open History and restore the last working version.

## The crew
- `crew-lines.js` is every line, conversation and running story. `leads-lines.js` is the two shift leads (HALO days, Vampy nights), the side missions and what TEMPO says. Edit words there and nowhere else. The rules are at the top of each file.
- `story-lines.js` is what a visitor can say back (`RE` after a story, `BACK` after a single line), King Vamp's thoughts, his eight lesson training and the extra side missions. A reply is `[what you say, trust, what they say back]`: 5 is the right thing, 2 is normal, -2 is wrong.
- `crew.js` runs the scene. The shift schedule is `ROTA` near the top (Miami time, hours past 24 mean the next morning). `CHANCE` and `BIG` set what they react to.
- `fx.js` is the jet attack and the light TEMPO takes people with. The attack is a secret now: seven fast taps on TEMPO, or one visit in twelve. It leaves stardust you can sweep up (`dust` in `fx.js`, gems once a day in `social.js`). `VAMPORB.attack()` runs it now.
- Winning a championship: call `VAMPS.badge("champion")` for the winner once accounts are on. It puts everybody in the crew at 100%.
- `job-lines.js` is your job (titles and what each takes), what you can offer people, and what two people say when you pick a side.
- `orb.js` is TEMPO, the small planet. Drag it anywhere, drop it on somebody and it takes them. What it says and points at is in `PILLARS` and `TIPS` at the top.
- Pages tell the crew something happened with `window.dispatchEvent(new CustomEvent("vamp:moment", { detail: { type: "sent" } }))`.
- Art: `tools/crew.py` draws `art/crew.png` (8 rows, 47 columns, 120x144 each). `tools/logo.py` draws the star and small marks.
- Light and vamp modes live in `theme.js`. Visitors switch in the header or in settings.
- Private preview: `python3 tools/preview.py ../preview` makes a safe copy with pretend data (needs `preview-mock.js` and `fonts/` in that folder).

## The people part (off until you say go)
`social: false` in `network-config.js` keeps the shop, gems, messages, groups, explore and comments hidden on the real site. The preview turns them on with pretend people.
- `social-data.js`: prices, items, coffin odds, badges, ranks, member missions. Edit this one.
- `social.js`: how it all works. It keeps everything on the visitor's device for now.
- `supabase/migrations/20261230_social.sql`: the real tables. Not run. Tested: nobody can mint gems, open somebody else's coffin or read somebody else's messages.
- `tools/dialogue.js`: the page where every crew line can be edited (preview only).
Before it can go live: sign-in, `social.js` talking to those tables, somebody watching reports, and a payment company for cash gifts.

## Relationships, the main story and studios
- `bond-lines.js`: levels, what each person likes to hear, what moves the number, longer talks, the main story (The key to Studio B), events and studio furniture. Words and numbers only.
- `bond.js`: keeps the number and draws the person's card. It never drops below a level you've reached.
- `room.js`: your studio and your character. `sky.js`: the meteors. Their color is the rarity (grey common, blue rare, violet cursed, gold royal, the site's own colors for gems).
- The crew is drawn by `tools/crew.py`. Vamp Girl and Spirit have the faces from Javi's paintings (`tools/heads.py`) on the same bodies everybody else has. The front desk is `tools/desk.py`, the logo is `tools/mark.py`, furniture and the visitor's character by `tools/room.py`.
- `supabase/migrations/20261231_bonds_rooms_votes.sql`: genre on uploads, one vote per part, relationships and studios. Not run. Tested on a pretend copy (16 checks).
- Javi writes in a sheet called "VAMP characters and dialogue". `tools/sheet.mjs` and `tools/sheet.py` made it. New rows are marked New: put them in exactly as he wrote them, then mark them In the game.

## How often people show up
`PACE` near the bottom of `crew.js` sets it: somebody walks in 4.5 to 7.5 seconds after a page opens, then another every 14 to 26 seconds, slower on chill. They wait while someone is scrolling, typing or clicking, never because a mouse moved. The two leads argue inside the front page banner (`banner.js`), and nothing flies across the page at shift change.
