# Genre radio app: design

Status: draft, waiting for approval.
Screens: https://claude.ai/artifact/AshkUHVe5hNm4mXfFnzsun

## What it is
A web app, installed from Safari to the iPhone Home Screen, that plays internet radio sorted by genre. Music should keep playing with the phone locked.

## Decided by Lev
- Installable on iPhone and looks like a real app.
- Streams sorted by genre.
- Radio streams instead of YouTube, because YouTube stops when its video is not visible.
- Genres that must be in: classical (important), Russian rock, house, trip-hop, techno, jungle, industrial.
- Genres left out: hip-hop, soul, lo-fi, ambient.
- Visual reference: the Radio Banovina Android app.
- Dance animations on the Now playing card while a station is streaming: five so far, one picked at random each time a station starts. All were downloaded; artists not known, so each needs permission or replacement artwork before the app is shared.
- Bottom bar with Favourites, Recent and Random. Random picks a station from any genre.
- "Change every song" switch on Now playing: when on, jump to a random station from any genre after each song.

## Proposed (please correct)
- Working name: Genre Radio.
- Follow the reference in style only; use our own name, icons and artwork.
- Nine genres, in this order: Russian rock, Classical, House, Trip-hop, Techno, Jungle, Industrial, Rock, Jazz.
- **Look:** near-black background; large rounded gradient cards, one color per genre, with a faint oversized genre word; icon tiles; Onest and Manrope type, which both cover Cyrillic.
- **Home:** the live card stays at the top with play/stop. Genre cards scroll beneath it, with the bottom bar always visible. The bar is on every screen except Now playing.
- **Genre:** its stations, each with a heart, and a mini player at the bottom.
- **Now playing:** a random dancer while live (never the same one twice in a row), a still picture if Reduce Motion is on, the genre icon when stopped or off air; save, previous, play/stop, next, sleep timer (15, 30 or 60 minutes).
- **Favourites and Recent:** stored on the phone, no account.
- **Change every song:** never the same station twice in a row. Where a station does not report song changes, switch after about 4 minutes (open question for Lev: or use only stations that report songs).
- **Song title:** shown only for stations that publish it in a form a web app can read; otherwise the line is hidden.
- **Lock screen:** station name, genre artwork and controls. iOS draws this, so its look cannot be changed.
- **Station off air:** say so, then try the next station in the genre.
- Stop and play rejoins the live broadcast; radio has no rewind.

## Approaches
1. **Hand-picked station list shipped with the app (recommended).** Right genre, checked streams. Cost: the list needs upkeep when stations move.
2. **Live lookup in the Radio Browser public directory.** Thousands of stations, no upkeep. Cost: tags are unreliable; the most popular "jazz" results included a Christmas station.
3. **Native app.** Most dependable background audio. Cost: Mac or cloud builds and Apple's paid developer account.

## Technical calls
- Static site: HTML, CSS and JavaScript, no server. Any free HTTPS host will do.
- One audio element, with the Media Session API for lock-screen details and controls.
- Only HTTPS streams in MP3 or AAC. Safari's Ogg support is not dependable.
- App screens open offline; radio itself needs a connection.

## Station list
Matches `js/stations.js`, which is the source of truth. Every station below delivered audio from this computer on 2026-12-26. Genre fit was judged from names and tags, not by listening.

- **Russian rock:** Наше Радио, Русский Рок, Гусь Рок, 101.ru Чайф, Радио Искатель, Наше 2.0, Наше Классик рок, Наше Щас спою, Авторадио Русский рок
- **Classical:** Радио Орфей, Орфей: Популярная классика, Radio Swiss Classic, Venice Classic, Classic FM, Radio Classique, France Musique, NPO Klassiek, WQXR New York, Classic FM Calm
- **House:** House Music Radio, Extreme Deep House, Chillhouse Live, Dance Wave
- **Trip-hop:** Trip Radio, The Bristol Sound, Sprawl FM Smog, Monkey Radio, Isla Negra Slowbeat
- **Techno:** 1000 Techno, EILO Hard Techno, Uzic Techno, Euphonic Moments
- **Jungle:** Jungletrain, Jungle Planet, Drum and Bass UK
- **Industrial:** KracRadio Industrial, Nightride EBSM, Sprawl FM Slag, Darkclub Radio
- **Rock:** FIP Rock, Radio Paradise Rock, Static, Rock FM, Rock FM Romania, KEXP Seattle, The Current, Radio Ultra, Radio BOB Classic Rock, Psychedelicized, Krautrock-World, TotalRock, Radio Maximum, Record Rock
- **Jazz:** TSF Jazz, Radio Swiss Jazz, FIP Jazz, Jazz24

## Risks, in the order to test them
1. Locked-screen playback in an installed web app, including changing station while locked, both by hand and automatically between songs. Test on Lev's iPhone with a bare page before building the rest.
2. Stations going offline or being blocked in some countries.
3. Station terms: check each one before sharing the app publicly.

## Not included
Song search, choosing individual tracks, downloads, accounts, YouTube, App Store release.
