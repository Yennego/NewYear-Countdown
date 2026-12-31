# Watchnight Visuals

Projector and livestream visuals for the church Watchnight (New Year's Eve) service.

The program runs itself from the clock:

| Phase | When | What's on screen |
|---|---|---|
| 1. Waiting Room | until 11:50 PM | the programme: Thanksgiving → Reflection → Repentance & Rededication → Expectation → Did You Know? |
| 2. Countdown | 11:50 PM | radial countdown with a different scripture each minute (set in `src/config/settings.ts`) |
| 3. Sacred Moment | 11:59 PM | big seconds counter + a word on each of the last 10 seconds |
| 4. Midnight | 12:00 AM | flash, fireworks, declaration |
| 5. Prayer & Declaration | 12:05 AM onward | declarations over embers |

## On the night (one laptop + projector)

1. Open **`/control/`** on the laptop screen.
2. Click **Open stage window**. Drag that window onto the projector and press **F** (or double-click) for full screen.
3. Leave the phase on **Automatic**. Everything else is optional:
   - **Waiting Room programme**: play all sections in order (default), or pick one section to repeat; ‹ › to step through slides.
   - **Message on screen**: lower-third or full-screen text (a speaker's name, a prayer point, offering).
   - **Blackout**, **Watermark** on/off.
   - **Clock correction**: if the laptop clock is a few seconds off, compare with time.is and adjust.
   - **Reload stage**: use after an update has been deployed.

The stage keeps its state if it is refreshed. Keyboard shortcuts in the stage window:
`1`–`5` manual phase · `A` automatic · `B` blackout · `W` watermark · `Esc` clear message · `F` full screen.

### OBS / livestream

The stage has an **overlay mode** for streaming: a transparent page with the same content, laid out to sit over the camera.

| Address | Use |
|---|---|
| `/stage/?overlay` | OBS Browser Source above the camera (transparent) |
| `/stage/?overlay=green` | Same on chroma green, for hardware switchers / keyers |
| `/stage/` | Full visuals (projector look) |
| `/control/` | The console, added inside OBS as a dock |

In overlay mode:

- Scriptures, the countdown and the prayer declarations sit in the lower third, with a soft shading behind them so they read over video.
- The last 60 seconds and midnight stay full-screen.
- The logo and theme name move to a small badge in the top-left corner.
- **Blackout** clears the overlay instead of turning the screen black.
- A lower-third message (e.g. a speaker's name) takes over the lower third while it is up.

Set every Browser Source to **1920 × 1080**. Turn off "Shutdown source when not visible", so the timeline keeps running in the background.

**Important:** the console only controls pages that run in the same browser. OBS has its own built-in browser, so a console open in Chrome will **not** control an OBS Browser Source. When OBS is used, run everything from OBS:

1. *Docks → Custom Browser Docks*: add `/control/` (this is now your console).
2. Stream scene: camera + Browser Source `/stage/?overlay`.
3. Projector: a scene with Browser Source `/stage/`, shown on the projector with *right-click → Fullscreen Projector (Scene)*.

### Rehearsal

In the console, choose a time (e.g. `23:58:50`) and click **Start rehearsal**. The stage runs as if it were that time.
A red banner shows on the console while rehearsal is on, and it switches itself off after 2 hours.
Shortcut: open `/stage/?sim=23:59:45`.

**Before the service, make sure the red rehearsal banner is gone.**

## Sunday services

The same app runs Sunday services. In the console, switch the header toggle to **Sunday service**.

- **Sunday screen**: Logo, Pre-service countdown (set the start time; announcements rotate under it) or Blank.
- **Sermon**: create a sermon with its title, series, preacher, main text, scriptures (one reference per line) and points (one per line; add ` | John 3:16` to show a reference). Under **Run the sermon**, click a card to put it on screen. Long passages are split into screen-sized parts automatically.
- **Quick scripture**: look up any KJV passage during the service. For other translations, paste the text under *Other translation*.
- Messages, blackout, the watermark and the OBS overlay work the same as on Watchnight.

Sermons are saved in the browser that created them. Prepare them on the service laptop, or move them with **Export / Import**. The church name, tagline, logo and default service time are in `src/config/church.ts`.

Bible text: King James Version (public domain), from the aruljohn/Bible-kjv dataset (MIT). See `public/bible/kjv/SOURCE.txt`.

## Each year

1. Copy `src/themes/2027.ts` to a new file for the coming year (e.g. `2028.ts`) and update the text.
   The Waiting Room content is a list of sections, each with slides of four kinds:
   `scripture`, `declaration`, `question` (reflection) and `fact` ("Did you know?").
   Long text automatically stays on screen longer (timing in `src/config/settings.ts`).
2. Point `src/themes/index.ts` at it.
3. Remove `draft: true` once the text is final. Until then the console shows a reminder.

Timing (when the countdown starts, how long Midnight lasts) is in `src/config/settings.ts`.
The church logo goes in `public/logo.png`. If the file is missing, the watermark shows the theme name instead.

## Development

```bash
npm install
npm run dev      # http://localhost:3000/control/
npm run build    # static export to out/ (deployed by Netlify)
```

Code layout:

- `src/themes/`: yearly text and colours (`2026.ts` is last year's, kept as an archive)
- `src/lib/timeline.ts`: which phase shows when (the single source of truth)
- `src/lib/clock.ts`: program clock, rehearsal, clock correction
- `src/lib/stageState.ts`: state shared between the console and stage windows (localStorage)
- `src/components/stage/`: the projector output
- `src/components/control/`: the operator console
- `src/components/visuals/`: the phase visuals
