# Genre Radio

Live internet radio by genre, as a web app you can add to an iPhone Home Screen. Plain HTML, CSS and JavaScript: no server, no build, no account, no tracking.

**Install on iPhone:** open the site in Safari, tap Share, then **Add to Home Screen**.

## Working on it

```
npm start                # http://localhost:4173/  (add ?mute for silent testing)
npm test
npm run check-stations   # is every station still answering?
npm run stamp            # after any change, so installed copies update
```

- `js/stations.js`: genres and stations. Streams must be HTTPS, in MP3 or AAC.
- `js/player.js`: playing, skipping off-air stations, "Change every song", sleep timer.
- `js/icy.js`: reads the current song from the stream where the station allows it.
- `js/app.js`, `app.css`: screens and animations. Everything is still when Reduce Motion is on.
- `js/dancers.js`, `dancers/`: the dance animations. They are by other artists, so do not reuse them from here.
- `tools/art.sh`: redraws the icon and lock-screen artwork.

Favourites and recent stations stay on the device. The stations belong to their broadcasters, and the app only links to their public streams. Fonts: Onest and Manrope, under the SIL Open Font License (see `fonts/`).

**Publishing:** the site is served from the `gh-pages` branch. After committing: `git push origin main main:gh-pages`
