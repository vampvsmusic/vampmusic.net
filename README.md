# vampmusic.net

THE VAMP NETWORK, served by GitHub Pages at https://vampmusic.net

## How it works
- `index.html` + `network.js` + `network.css`: the hub (channels, people, missions, feed, uploads, posts).
- Everything you see comes live from Supabase project **vamp-network**. Edit a row there and the site updates within about 30 seconds. No commit needed.
- `missions/tournament-1/`: the original Don Foolio $250 page, kept as-is (it still reads `config.js`, `app.js`, `beat.mp3`, `preview.mp3`).

## Everyday edits (Supabase > Table Editor)
- **Approve an upload or post:** open `uploads` or `posts`, change `status` from `pending` to `approved`. Reject = `rejected`.
- **Add a person:** `profiles` > Insert row. `role` is artist, member, producer, influencer, sponsor or studio. `ig_handle` without the @.
- **New mission:** `missions` > Insert row. Set `opens_at`, `closes_at`, `payout_cents` (25000 = $250), `published` = true. Put the beat mp3 in this repo and set `beat_path` to `/your-beat.mp3`.
- **News / instructions:** `announcements` > Insert row, `folder_slug` = `news` or `instructions-and-updates`, `published` = true.
- **New sidebar channel:** `folders` > Insert row.
- **Upload types (Beat, Song, add more):** `upload_types`.
- **Terms:** `terms_versions`. Uploads and posts stay closed until one row has `is_current` = true.

## Vampy (loading screen + tour guide)
- **What he says:** the `TOUR` list at the top of `vampy.js`. `go` is the channel he opens while he says it.
- His art is `vampy.png` (one sheet, every pose). Sizes and position are in `vampy.css`.

## Behind the scenes
- `network-config.js`: public Supabase URL, publishable key and Turnstile site key. Never put a secret here.
- Supabase Edge Functions: `submit` (checks the Cloudflare spam test, saves as pending, gives a one-time upload link), `file` (serves a file only after it's approved), `turnstile-check` (health check).
- Secret `TURNSTILE_SECRET` lives only in Supabase.

## Old quick edits (Tournament #1 page)
- `config.js` holds that page's dates, form link and beat.
- Broke something? Open History and restore the last working version.
