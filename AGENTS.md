# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

Genre Radio plays live internet radio by genre. It is a static web app, installed from Safari to an iPhone Home Screen. Plain HTML, CSS and ES modules: no build step, no dependencies, no server.

## Commands

```
npm start                                          # http://localhost:4173/
npm test                                           # node --test
node --test test/player.test.js                    # one file
node --test --test-name-pattern="sleep timer"      # one test by name
npm run stamp                                      # regenerate sw.js
npm run check-stations                             # probe every live stream (needs network)
node tools/probe.mjs https://urang239.github.io/ "Name|https://stream"   # try a candidate station
bash tools/art.sh                                  # redraw icons/ and art/ (Git Bash on Windows, Edge, ffmpeg, npm start running)
```

- `http://localhost:4173/?mute` silences the audio. It must be `localhost`, not `127.0.0.1`.
- The service worker is not registered over local HTTP unless the URL is exactly `/?sw`.
- There is no linter.

**Run `npm run stamp` after changing `index.html`, `app.css`, `manifest.webmanifest` or anything in `js/`, `fonts/`, `icons/`, `art/` or `dancers/`.** `sw.js` holds a content hash of those files. If it is stale, `npm test` fails and installed copies never update, because the service worker serves cached files first.

`sw.js` is generated. Change the service worker's code in the template inside `tools/stamp.mjs`. A new top-level asset folder must also be added to the list there.

## Architecture

`js/player.js` holds all playback state and rules, and must stay free of DOM and screen code. Audio, clock, randomness, storage, title reader and online check are passed to its constructor, which is how the tests drive it with a fake audio element and clock. Timings are in `RULES`.

Data flows one way: a tap calls a `Player` method, `Player` emits `change` (with `how`, which only selects an animation) or `notice` (with `text`), and `sync()` in `js/app.js` updates the screen. `js/media.js` listens to the same `change` event for the lock screen.

Behaviour in `Player` that is easy to break:

- `status` is `stopped | tuning | live | failed`. Each tune or stop increments `turn`, and async results check it so that late answers for an earlier station are ignored.
- Play always sets a fresh `audio.src`, so it rejoins the live broadcast. There is no resume.
- `tick()` runs from a timer and from the audio's `timeupdate` event. The second keeps timeouts, the sleep timer and "Change every song" working on a locked phone.
- A dropped live stream reconnects once, then moves to the next station in the genre. When all have failed, or the device is offline, it stops with `failed`.

`js/app.js` uses hash routes. `SCREENS` returns HTML strings, `draw()` replaces the screen, and `sync()` fills in the changing parts. Clicks are delegated through `data-do` attributes to the `DO` table. Put animations through `move()` or check `calm.matches`, so that everything is still when Reduce Motion is on.

`js/icy.js` gets the song title by opening a second, short connection to the stream and reading up to the first ICY metadata block. Titles are untrusted text: show them with `textContent`, never in an HTML string.

## Stations and genres (`js/stations.js`)

- Streams must be HTTPS and MP3 or AAC. Safari's Ogg support is not dependable.
- `titles` is `'icy'` only if a web page can read real song titles from the stream (CORS allows it); otherwise `null`. `metaint` is the fallback for servers that hide the `icy-metaint` header from web pages.
- Station `id`s are stored in users' favourites and recents. Renaming one silently drops it from their lists.
- `GENRES[].stations` entries have no `genre` property. Use `byId(id)` to get the full station.
- A new genre also needs `art/<id>.png` (from `tools/art.sh`) and an update to the genre count in `test/player.test.js`.

## Product decisions

Before adding a feature or genre, read `docs/superpowers/specs/2026-12-24-genre-radio-design.md`. It records what was chosen, what was left out on purpose, and why. Where it disagrees with the code, the code is current.

## Assets

The animations in `dancers/` are by other artists. Do not reuse them elsewhere.

## Publishing

The site is served from the `gh-pages` branch, so this command deploys to the live site: `git push origin main main:gh-pages`
