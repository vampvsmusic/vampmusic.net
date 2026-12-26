# Where everything is

Start here when you want to change something. Files marked (words) hold only text and numbers, so they are safe to edit without knowing code.

| You want to change | Open |
|---|---|
| Prices, items, coffin odds, badges, ranks, rarity colors | `social-data.js` (words) |
| What the crew says, their stories and questions | `crew-lines.js` (words) |
| What HALO and Vampy say, their arguments, the tour text | `leads-lines.js` (words), tour in `vampy.js` under `TOUR` |
| Relationship levels, likes, the main story, studio furniture | `bond-lines.js` (words) |
| What you can say back to people, King Vamp's thoughts and his training, extra side missions | `story-lines.js` (words) |
| Talks where you pick an answer and it branches, and the first time you meet somebody | `flow-lines.js` (words, read by `flows.js`). Javi writes them on the preview's #write page, `tools/write.js` |
| The 56 lines they say when you tap them, what they say if you tap too soon, and the missions about people | `say-lines.js` (words) |
| Sliding menu, moving lights, button presses, ? help, home screen | `feel.js`, `feel.css` |
| Picking people up and throwing them, and what they say | `toss.js`, `toss-lines.js` |
| Missions showing you where, the count top right | `guide.js`, `whereTo()` in `social.js` |
| Sun and moon on the light switch | `daynight.js` |
| Photo jobs: what everybody says, and every answer | `shoot-lines.js` (words, the rules are at the top) |
| Photo jobs: the hall, the studio, the camera, the frozen moment | `shoot.js`, `shoot.css`, drawings in `tools/shoot.py` |
| Pay by the hour, the promotion announcement | `pay.js`, numbers in `job-lines.js` (`pay` and `PAY`) |
| Home: the building, the rooms, the buttons at the bottom of a phone | `home.js`, `app.css`, room names in `app-lines.js` (`ROOMS`) |
| The full screen feed, its settings, floating comments and gifts, hold to vote | `reel.js`, `app.css` |
| The crate, playlists, likes, up next, the small and big player | `player.js`, `app.css` |
| The crew's group chat | `thread.js`, words in `app-lines.js` (`CHAT`) |
| Pixel covers for songs with no picture | `covers.js` |
| Don's session at Red Dot: what everybody says | `session-lines.js` (words) |
| Don's session: the scene, the camera, the sounds | `session.js`, `session.css` |
| Don's session: the room, the desk, the client, the keyboard | `tools/session.py` |
| Posting steps | `post.js` |
| The cosmic star | `tools/star.py` |
| Share buttons: Apple's share sheet, or plain links where that won't open | `share.js` |
| Your job here (intern and up), picking a side | `job-lines.js` (words) |
| Turning a whole feature on or off | `network-config.js` |
| Pages: news, feed, directories, championships, profile | `network.js` |
| Shop, messages, explore, groups, gifts, front desk | `social.js` |
| The waveform, voting squares, gift bubbles, comments | `wave.js` |
| How the crew walks, talks and how often they show up (`PACE`) | `crew.js` |
| Vampy and HALO flying around, the tour, the intro | `vampy.js` |
| The staff banner and the arguments in it | `banner.js` |
| TEMPO the planet | `orb.js` |
| Asteroids and shooting stars | `sky.js` |
| The jets and the explosion | `fx.js` |
| Relationship card and staff page | `bond.js` |
| Your studio and avatar | `room.js` |
| Missions list | `quests.js` |
| Colors, light and vamp mode | `theme.js`, `network.css` |
| Looks of the shop, messages, front desk, wave, studio | `social.css` |
| Looks of the crew | `crew.css`, the leads `vampy.css` |
| The faces of Vamp Girl and Spirit | `tools/heads.py`, cut from the paintings in `tools/poses/`. Their bodies are drawn by `tools/crew.py` like everybody else's |
| Drawings | `tools/crew.py` (crew), `tools/leads.py` (HALO, Vampy), `tools/mark.py` (logo), `tools/desk.py`, `tools/room.py` |

| The speech boxes' pixel edge | `tools/bub.py` |

## House rules
- Every file starts with one line that says what it does.
- Format after editing: `npx prettier --write "*.js" "*.css"` (settings in `.prettierrc`).
- Build the private preview: `python3 tools/preview.py ../preview`.

## Next cleanup, biggest first
1. `social.js` does six jobs. Split it into shop, messages, explore, groups, gifts and front desk.
2. `network.js` does pages and data. Split the data loading out.
3. `crew.js`: split walking from talking.
4. Short names like `h`, `P`, `S` and `K`: give them real words while splitting.
