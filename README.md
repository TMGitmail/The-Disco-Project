# The Heartbreak Project

A cozy, Disco Elysium-inspired healing journal: video diary, written field notes,
a Thought Cabinet of your own realizations, voiced inner thoughts and ambient sound.
Everything is stored locally in your browser.

## Run it
Open `index.html` in a browser. Camera and microphone access work best on `localhost` or https,
so for development you can run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Structure
- `index.html`: markup only
- `css/styles.css`: all styling
- `js/`: classic scripts that share globals, loaded in this order
  1. `core.js`: helpers, storage wrapper, app state `S`
  2. `video-storage.js`: IndexedDB for video blobs
  3. `skills.js`: skill colours, icons, label markup
  4. `realizations.js`: detecting realizations, starter thoughts, `pick()`
  5. `reactions.js`: toast remarks after saving
  6. `voices.js`: text-to-speech and the Voices toggle
  7. `audio.js`: the looping background music (Instrument of Surrender)
  8. `navigation.js`: tabs
  9. `home.js`, `diary.js`, `writing.js`, `cabinet.js`, `hard-moment.js`: one file per section
  10. `main.js`: first render

To switch to ES modules later, add `type="module"` and `import`/`export` between these files.

## Added in v2
`css/cozy.css` (atmosphere), `js/extra-state.js`, `js/cozy.js` (embers, lamp glow), `js/rest.js` (breathing, self-care, gratitude jar), `js/letters.js` (unsent letters), `js/journey.js` (inner weather, milestones). Load order is in `index.html`.

## v3

## v4
`js/sync.js`: on the published page, text data (pages, diary transcripts, thoughts, letters, jar, weather, care) syncs through private per-person db documents. Videos stay on the recording device. Deletions use tombstones (`hp_del`).

## v5
`audio/` (108 compressed recordings), `js/quotes-data.js` (Whisper transcripts + categories, editable), `js/quotes.js` (the "Volition speaks" card on Home). `python3 build-single.py` makes one hostable HTML file with everything inlined.

## v6
`img/volition.jpg` is the Volition portrait (the game\u2019s artwork, supplied by you: fine for personal use, replace it before sharing publicly). The Volition card and every Volition label use it. The featured thought now lives at the top of the Thought Cabinet.

## v7
Whole site restyled to match the Volition card. New: `css/volition.css` (final theme layer), `img/` artwork (hero city, section banners, cabinet side image). One screenshot was deliberately not used.

## v8
Restyled again: painted backdrops that crossfade per section (`js/backdrop.js`), worn translucent panels with gauge ticks, rust-red buttons, Thought Cabinet themed on its own painting. `img/sos.jpg` backs the hard-moment screen.

## v9
All 24 inner voices (`img/skills/`, `js/skills.js`). `js/classify.js` assigns each thought to the voice that would say it (editable keyword lists, EN+HU; per-thought override in the Thought Cabinet). Text-to-speech removed: the only voice left is your Volition recordings.

## v10
Skill images re-cropped from the grid at 2x with light sharpening, fixed 212x226 art box on every card (text length no longer resizes it). Camera errors now say what is wrong; added a "Record with my phone camera" button (works even where the in-page camera is blocked). Upload errors say which step failed. Speech-to-text needs internet for the first model download (project folder or any normal https page; hosted artifact pages usually block it).

## v11
Volition cards (class `vol`) keep the original stretched-portrait look; the other 23 voices use the fixed-size art box.

## v12

## v13 – long videos and "moments that stood out"
- `js/highlights.js`: ranks sentences (insight phrases EN/HU, strong feelings, length, filler) and lists the best as tick boxes with ▶ jump-to-time and a suggested voice. Only ticked ones go to the Thought Cabinet.
- Transcript can be downloaded/copied, or imported (txt/srt/vtt, e.g. YouTube or Zoom captions) to skip listening.
- Run the project over http (`python3 -m http.server`), not by double-clicking index.html.

## v14 – inner weather averages + Things Before You
- Inner weather: check in as many times a day as you like (`js/journey.js`). Each day is stored as a list of timed check-ins; the day's value is their average (the Journey chart plots it). "undo last" removes a mis-tap. Old single-value days still work.
- New tab **Things Before You** (`js/before.js`, backdrop `img/city.jpg`): dated memories, several per day, each with its own hh:mm, grouped by day/year, search, edit/delete, a random one on Home, synced like the rest.
- Import what you already collected: paste text or choose a .txt/.md/.json. Date lines (2014-06-12, 2014.06.12., 12.06.2014, 2014. június 12.) and time lines (14:30 …) are recognized; you get a preview before adding; duplicates are skipped. "Copy all as text" exports in the same format.

### v14b
Memories no longer carry an hh:mm. Each day holds any number of dash-started stories (`- …`), shown in the order written. The importer reads `- ` / `–` / `•` / `* ` bullets, and still accepts the earlier time-prefixed lines (the time is dropped) and one-line `date time text` rows.

## v15 – a real website (PWA)
The project folder is now a complete static website: `manifest.webmanifest`, `icons/`, `sw.js` (offline), `js/pwa.js` (Full screen / Install app buttons), `js/backup.js` (back up / restore your journey).
**Put it online:** drag this whole folder onto https://app.netlify.com/drop (or use Cloudflare Pages / GitHub Pages). You get an https link. Open it on the phone, choose "Add to Home Screen" / "Install app", and it opens full screen like an app. On https the camera and the on-device speech listener work.
Every person who opens the link has their own private journey stored in their own browser; nobody sees anyone else's. (The phone ⇄ laptop sync from the claude.ai page only exists there; elsewhere use "Back up my journey" → "Restore".)
After changing files run `python3 build-single.py`: it rebuilds the single-file version and refreshes the offline file list in `sw.js`.

## v16 – cloud sync (Supabase)
`js/config.js` holds the Supabase Project URL and the *publishable* key (public by design). Leave `url` empty and sync stays off (the card is hidden). `js/cloud.js` signs you in with e-mail + password (or an e-mail link), then merges and stores your text (never videos) in your own row of the `journey` table (row-level security: each account sees only its own row). Uses the same merge rules as the artifact sync (`pull()` in `sync.js`), re-syncs a couple of seconds after each change, on coming back to the tab and every 90 s. `vendor/supabase.js` is the pinned client library (2.119.2).

## v17 – shelf, notes order, phone layout
- Field notes: newest page always on top.
- Unsent letters: write as usual; "Seal for 7 days" slides the page into a plain grey, worn envelope, stamps it UNSENT and drops it onto the shelf. The shelf is seen from the front: sealed letters show as thin stacked strips on a dark plank (12 per pile; a rust tip means ready to open). Tap a strip, or use "See all letters as a list". "Release it" still burns the letter.
- Volition picker: calmer spacing, smaller "Give me one" button.
- Phone: `css/mobile.css` – compact header, one-line scrolling tab bar that stays on top, 16 px form fields (no iOS zoom), smaller floating hard-moment button, roomier tap targets.

## v18 – video diary as a calendar, clip editor, shelf of leaning letters
- Video diary: month calendar (`js/calendar.js`) with a cover on each day that has a video; tap to enlarge (viewer with title, note, prev/next, save, delete). Empty day = add a video to that day.
- "Today's video diary" is a collapsible panel: webcam (`js/diary.js`) or any video file, any length (`js/clip.js`): pick a 5 s – 5 min moment (default: the whole video up to 5 min; recording auto-stops at 5:00; the Day field accepts any past day), cover frame or own image, day, title, note. The clip is cut on the device by playing and recording it, so it takes as long as the clip. Whisper/ffmpeg transcription and `vendor/ffmpeg` were removed.
- Letters: only "Put away"; on the shelf they stand upright and lean on each other.
- Title: "Heart" struck through with a handwritten "DISCO"; new subtitle.

## v19 – one Diary tab
- "Video diary" and "Field notes" are one tab, **Diary**. A switch at the top (Video / Write) picks the composer; the calendar shows only the chosen kind (video covers, or days with pages and their mood emoji). Tap a day to read its pages; new pages and videos go to the picked day (`pendingDate`), otherwise today. Pages carry a `d` date (older ones use the date of their id).

## v20 – Thought Cabinet redesign
- New thoughts (title + problem + voice) go into a list on the right; diamond slots on the left fill when a thought is internalized for a time you set (hours/days/weeks). When the time is up the solution tab unlocks. Sort by status/date/A–Z. Stored in `X.thoughts` (`js/thoughts.js`, `css/thoughts.css`), synced like letters (`thoughts` doc, newest `u` wins). The old realizations list lives under "Things you already know".

## v21 additions
- **Music tab** (`js/music.js`, `css/music.css`) replaces the old "My music" player: drop in songs (mp3, m4a, wav...), title/artist/album/embedded cover/lyrics are read from the ID3 tags, the album cover is looked up on iTunes (the same official artwork Spotify shows; no key needed) and lyrics on lrclib.net, you tap the lyric lines that are yours (shown on top as "Lines that are mine" with the cover and an optional note). Audio and covers live in IndexedDB (`m<id>`, `mc<id>`), the text part in `X.music` (synced as the 8th doc `music`).
- Videos: entries up to 5 minutes; recording auto-stops at 5:00; any past day can be chosen.
- Journey chart covers every day since the start; Thought Cabinet: solution any time, active/inactive replaces Forget.

## v22: media in the cloud
- `js/video-storage.js` now wraps IndexedDB with cloud hooks: `putV` also uploads, `getV` falls back to downloading, `delV` also removes. Needs the private bucket `media` (run `supabase-media.sql` once in Supabase). Works only on the real website after signing in (not in the Claude artifact, which blocks outside requests). Toggle in Journey → Sync across your devices.

## v23
- Cloud now keeps only the cover pictures of video entries (`th<id>`); videos, music and recordings stay on the device. Calendar tiles look the same everywhere; opening a video that lives on another device says so.
- Video editor: "Also save the cut clip to my computer" (remembered); the viewer's Download button still works.
- Journey: "Fill in a past day" under the weather chart sets a day's overall mood (replaces that day's check-ins).
- New **Red Flags** tab (`js/flags.js`, `css/flags.css`, `X.flags`, synced as 9th doc `flags`) under a "Looking back" umbrella tab with Things Before You; hover (or tap on phones) to choose. Quoted “thoughts” become list points, new points go at the bottom, and a button reminds you of a random one.

## v25 – So Me
New tab "So Me": polaroid corkboard (drag cards, tie red strings between them) or shelf view. "Find connections" suggests dashed gold strings from shared traits, shared words and shared sources. Card flips: why you relate, their lines, traits, three questions. Synced as the 10th doc `me`; pictures (`p<id>`) go to the private cloud bucket.

## v30 – Echoes on phones, category lookup
- Echoes board on phones: cards keep a readable size (min 66 px) and the board grows taller with scrolling instead of shrinking cards to dots. Names are always shown (up to two lines, scaling with the card); the shelf shows three tiles per row.
- Add form: the lookup now searches inside the chosen category. TV → TVmaze + iTunes; Film → iTunes; Books → Open Library; Anime/comic → AniList titles + characters; Characters → AniList; Music → iTunes albums; the rest → Wikipedia with category hints, and Wikipedia results are filtered by their short description (so "Rome" under Cities is the city, not the TV series). If a picture cannot be downloaded directly, it is fetched through a public image proxy.

## v31 – character lookup
- Characters of TV shows are found through the cast lists on TVmaze: the lookup reads the "From" box, and otherwise finds shows/films that mention the name on Wikipedia, then picks the matching character with the picture (and fills "From" and the description). Wikidata is also asked for fictional characters. People: TVmaze people + Wikidata. AniList characters must share a name word with the search; "List of …" Wikipedia pages are dropped.

## v32 – real web image search (optional)
The Add form first asks Google Images (via Serper) when you are signed in, then the category sources. Setup once:
1. Make a free account at https://serper.dev (2,500 free searches), copy the API key.
2. Supabase → Edge Functions → Deploy a new function → name `image-search`, paste `supabase/functions/image-search/index.ts`, Deploy (leave "Verify JWT" on).
3. Supabase → Edge Functions → Secrets → add `SERPER_KEY` = your key.
Without this the lookup keeps working with the category sources only. Searches by signed-in users only, so strangers cannot use up your quota.

## v33 – pick from many pictures
The Add-form lookup now lists up to 24 pictures in a scrollable 4-column grid (up to 12 from the web search first). The Edge Function asks Serper for 20 results (redeploy `supabase/functions/image-search/index.ts` to get more than 12).

## v34 – more choices, clearer status
- A TV character now offers up to three pictures: the character, the actor and the show poster. A short note under the form says when the web picture search needs a sign-in or is not set up.

## v35 – Games: Patience of Revachol
New **Games** tab (`js/games.js`, `css/games.css`, `X.games`, synced as the 11th doc `games`; the game in progress stays on the device in `hp_gcur`). First game: Klondike solitaire in Disco Elysium clothes. The four suits are Intellect ♠, Psyche ♥, Physique ♣, Motorics ♦ (cold/warm for stacking), face cards carry skill names, inner voices comment on play. Drag, or tap a card and tap where it goes; double tap sends a card to its foundation. XP from foundation cards, reveals and wins (more on Draw 3, with no help, with quick hands); 40 levels with titles; one skill point per level into Logic (hints), Volition (undos), Perception (peeks), Inland Empire (reshuffles), Empathy (+XP); ten Thoughts (achievements); stats and best times.

## v36
Games redesign: full-screen table, proper card faces (pips, court cards with skill portraits), skill dock with portraits, voices with portraits, new Games hub (level ring, skills/thoughts/record tabs), skills sheet in the table.

## v37
More games under Games (dropdown on the Games tab): The Five-Letter Case (Wordle), Minefield, Sudoku, 2048. Shared XP, levels and skills; four new thoughts. New files: js/games2.js, js/words.js.

## v38
Things Before You: new memories are saved under today's date automatically (no date picker; editing keeps the original date). Fixed a Volition transcript ("Nona" -> "No, no").
