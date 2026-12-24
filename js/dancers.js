// The dancers on Now playing. fit and pos frame each picture in the card; bg shows while it loads.
export const DANCERS = [
  { file: '1', fit: 'cover', pos: '50% 43%', bg: '#EFE9AE', alt: 'Dancing girl in a red sweater' },
  { file: '2', fit: 'cover', pos: '58% 50%', bg: '#F6B031', alt: 'A series of colorful dancers' },
  { file: '3', fit: 'cover', pos: '50% 50%', bg: '#D66342', alt: 'Dancer in a yellow top spinning' },
  { file: '4', fit: 'contain', pos: '50% 50%', bg: '#4B41AB', alt: 'Dancer in a yellow T-shirt kicking' },
  { file: '5', fit: 'cover', pos: '50% 50%', bg: '#E08BEA', alt: 'Dancer in jeans and sneakers' }
];

export function mountDancer(box, index, { still = false } = {}) {
  const d = DANCERS[index % DANCERS.length];
  const img = new Image();
  img.className = 'dancer';
  img.alt = d.alt;
  img.draggable = false;
  img.style.cssText = `object-fit:${d.fit};object-position:${d.pos};background:${d.bg}`;
  img.src = `dancers/${d.file}${still ? '-still' : ''}.webp`;
  box.appendChild(img);
  return () => img.remove();
}
