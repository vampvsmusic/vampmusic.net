# Handoff, December 23, 2026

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
- You always see two answers. Right is +2, wrong is -1, letting somebody finish is +1. Longer lists of answers stay in the files and take turns.
- Silver is Don now (the code still says `silver`). Iggy is only a name Don mentions. Ask Javi who he is.
- Talks Javi writes on the preview's #write page are in its `flows` storage. Read them there, then move them into `flow-lines.js`.
- Speech boxes are small, pixel-edged and sit on the speaker's head. Answers stand beside them, or above the box on a phone. Only story chapters and the king's lessons get the movie bars. TEMPO has no button. The jet attack is rare.
- Gems never turn back into cash, and coffins are never sold for money.

## Waiting on Javi
- Real names for HALO, Fangs, Spirit, Dino and Dreads
- A yes on splitting the big files, and a separate go for any database change
- Copyright contact, age rule, terms, and who answers reports
- 5 people to watch using the preview, and real songs from artists he knows

## Checks
`tools/tests/` has the browser checks. The paths inside expect the repo at `/home/claude/vampmusic.net` and the preview at `/home/claude/preview`.
