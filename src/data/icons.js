// Icônes des objets : une image par identifiant dans assets/items
const FILES = import.meta.glob('../../assets/items/*.png', { eager: true, query: '?url', import: 'default' });

export const iconKey = (id) => `item_${id}`;

export function preloadIcons(scene) {
  for (const [path, url] of Object.entries(FILES)) {
    scene.load.image(iconKey(path.split('/').pop().replace('.png', '')), url);
  }
}
