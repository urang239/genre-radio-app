// The lock screen: station, genre artwork and controls. iOS draws it; we only supply the facts.
export function connectLockScreen(player) {
  const ms = navigator.mediaSession;
  if (!ms) return;
  const on = (action, fn) => { try { ms.setActionHandler(action, fn); } catch { /* not offered here */ } };
  on('play', () => player.play());
  on('pause', () => player.stop());
  on('stop', () => player.stop());
  on('previoustrack', () => player.prev());
  // With "Change every song" on, skipping means the same thing it does on its own: any genre
  on('nexttrack', () => (player.every ? player.randomTune() : player.next()));
  let shown = '';
  const sync = () => {
    ms.playbackState = player.active ? 'playing' : 'paused';
    const { station, genre, title } = player, key = station.id + title;
    if (key === shown) return;
    shown = key;
    ms.metadata = new MediaMetadata({
      title: title || station.name,
      artist: title ? station.name : genre.name,
      album: genre.name,
      artwork: [{ src: new URL(`art/${genre.id}.png`, document.baseURI).href, sizes: '512x512', type: 'image/png' }]
    });
  };
  player.addEventListener('change', sync);
}
