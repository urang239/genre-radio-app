// The station list. Every stream must be HTTPS and MP3 or AAC (Safari cannot be trusted with Ogg).
// titles: 'icy'  the stream carries song titles a web page can read
//         null   it does not, or what it sends is not a song title
// metaint is the fallback distance between titles, for servers that hide that header from web pages.
const s = (id, name, place, url, titles = 'icy', metaint = 16000) => ({ id, name, place, url, titles, metaint });

const LIST = [
  { id: 'russian-rock', name: 'Russian rock', ghost: 'РОК', sub: 'Наше, Русский Рок, Чайф', c: ['#3D0A12', '#7E1220', '#B3202F', '#FFA3A9', '#E8293B'],
    icon: 'M13 3 5 13.5h6L10 21l9-11h-6z',
    stations: [
      s('nashe', 'Наше Радио', 'Russia', 'https://nashe1.hostingradio.ru/nashe-128.mp3'),
      s('russkij-rok', 'Русский Рок', 'Russia', 'https://rmg.hostingradio.ru/russkijrok96.aacp', 'icy', 8192),
      s('gus-rok', 'Гусь Рок', 'Russia', 'https://stream.radiogoose.ru/listen/rock/play', null),
      s('chaif', '101.ru Чайф', 'Russia', 'https://srv01.gpmradio.ru:8443/stream/pro/aac/64/106', null),
      s('iskatel', 'Радио Искатель', 'Russia', 'https://iskatel.hostingradio.ru:8015/iskatel-128.mp3'),
      s('nashe-2', 'Наше 2.0', 'Russia', 'https://nashe1.hostingradio.ru/nashe20-128.mp3'),
      s('nashe-classic', 'Наше Классик рок', 'Russia', 'https://nashe1.hostingradio.ru/nasheclassic.mp3'),
      s('nashe-songs', 'Наше Щас спою', 'Russia', 'https://nashe1.hostingradio.ru/nashesongs.mp3'),
      s('avtoradio-rok', 'Авторадио Русский рок', 'Russia', 'https://srv01.gpmradio.ru:8443/stream/pro/aac/64/42', null)
    ] },
  { id: 'classical', name: 'Classical', ghost: 'CLASSICAL', sub: 'Orchestra, piano, opera', c: ['#2C2718', '#5F5431', '#8F8050', '#F0E3B6', '#94804A'],
    icon: 'M3 5h18v14H3z M9 5v14 M15 5v14 M7.5 5v7h3V5 M13.5 5v7h3V5',
    stations: [
      s('orfey', 'Радио Орфей', 'Russia', 'https://orfeyfm.hostingradio.ru:8034/orfeyfm192.mp3'),
      s('orfey-popular', 'Орфей: Популярная классика', 'Russia', 'https://channels.fonotron.ru:8000/Chan_72_256.mp3', null),
      s('swiss-classic', 'Radio Swiss Classic', 'Switzerland', 'https://stream.srg-ssr.ch/srgssr/rsc_de/mp3/128', null),
      s('venice-classic', 'Venice Classic', 'Italy', 'https://uk2.streamingpulse.com/ssl/vcr1', 'icy', 8192),
      s('classic-fm', 'Classic FM', 'United Kingdom', 'https://media-ssl.musicradio.com/ClassicFMMP3', 'icy', 8000),
      s('radio-classique', 'Radio Classique', 'France', 'https://radioclassique.ice.infomaniak.ch/radioclassique-high.mp3'),
      s('france-musique', 'France Musique', 'France', 'https://icecast.radiofrance.fr/francemusique-midfi.mp3', null),
      s('npo-klassiek', 'NPO Klassiek', 'Netherlands', 'https://icecast.omroep.nl/radio4-bb-mp3'),
      s('wqxr', 'WQXR New York', 'United States', 'https://stream.wqxr.org/wqxr', null),
      s('classic-fm-calm', 'Classic FM Calm', 'United Kingdom', 'https://media-ice.musicradio.com/ClassicFMCalmMP3', 'icy', 8000)
    ] },
  { id: 'house', name: 'House', ghost: 'HOUSE', sub: 'Deep and dance', c: ['#0A2C3D', '#176079', '#2C8FB0', '#A6E8FC', '#1A8FB6'],
    icon: 'M6 3h12v18H6z M12 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M12 7h.01',
    stations: [
      s('house-music-radio', 'House Music Radio', 'United Kingdom', 'https://uk4-vn.mixstream.net/8128/listen.mp3'),
      s('extreme-deep-house', 'Extreme Deep House', 'Bulgaria', 'https://whsh4u-panel.com/proxy/yfryujzw/stream', null),
      s('chillhouse', 'Chillhouse Live', 'Germany', 'https://stream.chillhouse-live.com/live', null),
      s('dance-wave', 'Dance Wave', 'Hungary', 'https://dancewave.online/dance.mp3', null)
    ] },
  { id: 'trip-hop', name: 'Trip\u2011hop', ghost: 'TRIP-HOP', sub: 'Downtempo, Bristol sound', c: ['#08301F', '#146044', '#249068', '#9FF0CB', '#178F61'],
    icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M6.5 12A5.5 5.5 0 0 1 12 6.5',
    stations: [
      s('trip-radio', 'Trip Radio', 'Poland', 'https://a13.asurahosting.com/listen/trip-radio/radio.mp3'),
      s('bristol-sound', 'The Bristol Sound', 'Germany', 'https://thebristolsoundwebradio.stream.laut.fm/thebristolsoundwebradio'),
      s('sprawl-smog', 'Sprawl FM Smog', 'United States', 'https://sprawlfm.com/sprawl-down', null),
      s('monkey-radio', 'Monkey Radio', 'United States', 'https://streaming.live365.com/a52904', 'icy', 8192),
      s('isla-negra', 'Isla Negra Slowbeat', 'Chile', 'https://radioislanegra.org/listen/slow/stream')
    ] },
  { id: 'techno', name: 'Techno', ghost: 'TECHNO', sub: 'Deep, minimal, hard', c: ['#1B1050', '#4227A8', '#6A4BE0', '#D3C8FF', '#6B47F5'],
    icon: 'M4 14v-4 M8 18V6 M12 21V3 M16 18V6 M20 14v-4',
    stations: [
      s('1000-techno', '1000 Techno', 'Germany', 'https://1000techno.stream.laut.fm/1000techno'),
      s('eilo-hard', 'EILO Hard Techno', 'Bulgaria', 'https://eilo.org/streamer.php?ch=hard', null),
      s('uzic', 'Uzic Techno', 'Switzerland', 'https://uzic.ice.infomaniak.ch/uzic-128.aac'),
      s('euphonic', 'Euphonic Moments', 'Hungary', 'https://radio.euphonicmoments.com/listen/euphonic-moments/Euphonicmoments_radio256kbps.mp3')
    ] },
  { id: 'jungle', name: 'Jungle', ghost: 'JUNGLE', sub: 'Breaks, drum and bass', c: ['#1D2B07', '#44610F', '#6D961E', '#D6F296', '#5F8A12'],
    icon: 'M5 19C4 10 9 4 20 4c0 11-6 16-15 15z M5 19c3-5 6-8 10-10',
    stations: [
      s('jungletrain', 'Jungletrain', 'Netherlands', 'https://stream.josh-hill.nl:8000/', null),
      s('jungle-planet', 'Jungle Planet', 'Italy', 'https://phoebe.streamerr.co:3650/;?type=http&nocache=123', null),
      s('dnb-uk', 'Drum and Bass UK', 'United Kingdom', 'https://radio.drumandbassuk.com/listen/drum_and_bass_uk_radio/radio.mp3')
    ] },
  { id: 'industrial', name: 'Industrial', ghost: 'INDUSTRIAL', sub: 'EBM, dark electro', c: ['#1C1F24', '#444B56', '#6C7685', '#DCE3EE', '#66707F'],
    icon: 'M3 20V10l6 4v-4l6 4V4h5v16z M7 17h.01 M11.5 17h.01 M16 17h.01',
    stations: [
      s('kracradio', 'KracRadio Industrial', 'Canada', 'https://stream.kracradio.com/listen/ebm_industrial/radio.mp3'),
      s('nightride-ebsm', 'Nightride EBSM', 'Germany', 'https://stream.nightride.fm/ebsm.mp3'),
      s('sprawl-slag', 'Sprawl FM Slag', 'United States', 'https://sprawlfm.com/sprawl-hard', null),
      s('darkclub', 'Darkclub Radio', 'Germany', 'https://darkclubradio.stream.laut.fm/darkclubradio')
    ] },
  { id: 'rock', name: 'Rock', ghost: 'ROCK', sub: 'Classic and indie', c: ['#141C40', '#2C3F8C', '#4860C0', '#C2CEFF', '#4D68E0'],
    icon: 'M12 21C8 17 4 11 4 7.5 4 4.5 8 3.5 12 3.5s8 1 8 4C20 11 16 17 12 21z',
    stations: [
      s('fip-rock', 'FIP Rock', 'France', 'https://icecast.radiofrance.fr/fiprock-midfi.mp3', null),
      s('radio-paradise-rock', 'Radio Paradise Rock', 'United States', 'https://stream.radioparadise.com/rock-128'),
      s('static', 'Static', 'United States', 'https://r.bgp.rodeo/listen/static/radio.mp3'),
      s('rock-fm', 'Rock FM', 'Russia', 'https://nashe1.hostingradio.ru/rock-128.mp3'),
      s('rock-fm-romania', 'Rock FM Romania', 'Romania', 'https://live.rockfm.ro/rockfm.aacp', 'icy', 16384),
      s('kexp', 'KEXP Seattle', 'United States', 'https://kexp.streamguys1.com/kexp160.aac', null),
      s('the-current', 'The Current', 'United States', 'https://current.stream.publicradio.org/current.mp3', null),
      s('radio-ultra', 'Radio Ultra', 'Russia', 'https://nashe1.hostingradio.ru/ultra-128.mp3'),
      s('bob-classic-rock', 'Radio BOB Classic Rock', 'Germany', 'https://streams.radiobob.de/bob-classicrock/mp3-192/streams.radiobob.de/', null),
      s('psychedelicized', 'Psychedelicized', 'United States', 'https://stream.psychedelicized.com/listen/psychedelicized/radio.mp3'),
      s('krautrock-world', 'Krautrock-World', 'Germany', 'https://krautrockworld.stream.laut.fm/krautrockworld'),
      s('totalrock', 'TotalRock', 'United Kingdom', 'https://s3.citrus3.com:8056/stream', null),
      s('radio-maximum', 'Radio Maximum', 'Russia', 'https://maximum.hostingradio.ru/maximum96.aacp'),
      s('record-rock', 'Record Rock', 'Russia', 'https://radiorecord.hostingradio.ru/rock96.aacp')
    ] },
  { id: 'jazz', name: 'Jazz', ghost: 'JAZZ', sub: 'Classics to late night', c: ['#3B2306', '#7F4E0C', '#B8741A', '#FFD08C', '#D67D0C'],
    icon: 'M9 17.5V5.5l11-2v12 M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M20 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    stations: [
      s('tsf-jazz', 'TSF Jazz', 'France', 'https://tsfjazz.ice.infomaniak.ch/tsfjazz-high.mp3'),
      s('swiss-jazz', 'Radio Swiss Jazz', 'Switzerland', 'https://stream.srg-ssr.ch/srgssr/rsj/mp3/128', null),
      s('fip-jazz', 'FIP Jazz', 'France', 'https://icecast.radiofrance.fr/fipjazz-midfi.mp3', null),
      s('jazz24', 'Jazz24', 'United States', 'https://knkx-live-a.edge.audiocdn.com/6285_256k')
    ] }
];

export const GENRES = LIST.map((g) => ({
  ...g,
  grad: `linear-gradient(100deg, ${g.c[0]} 0%, ${g.c[1]} 100%)`,
  line: g.c[2], tint: g.c[3], tile: g.c[4]
}));
export const STATIONS = GENRES.flatMap((g) => g.stations.map((x) => ({ ...x, genre: g })));
export const byId = (id) => STATIONS.find((x) => x.id === id);
