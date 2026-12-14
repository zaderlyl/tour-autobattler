import { MAX_STARS } from './Item.js';

const COPIES = 3;

// Places occupées par un exemplaire identique (même objet, mêmes étoiles)
export function findCopies(zones, item) {
  return zones.flatMap((places) =>
    places.map((other, index) => ({ places, index, other }))
      .filter(({ other }) => other && other.id === item.id && other.stars === item.stars));
}

// 3 exemplaires identiques deviennent 1 objet avec une étoile de plus.
// Il reste à la place du premier trouvé, donc dans la tour en priorité.
export function fuse(zones, item) {
  if (item.stars >= MAX_STARS) return;
  const copies = findCopies(zones, item);
  if (copies.length < COPIES) return;
  const [kept, ...used] = copies.slice(0, COPIES);
  for (const { places, index } of used) places[index] = null;
  kept.other.upgrade();
  fuse(zones, kept.other); // la nouvelle étoile peut déclencher une autre fusion
}
