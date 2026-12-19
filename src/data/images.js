// Images du jeu : le fond et une icône par identifiant d'objet dans assets/items
const FILES = import.meta.glob('../../assets/items/*.png', { eager: true, query: '?url', import: 'default' });

const BACKGROUND_URL = new URL('../../assets/background.jpg', import.meta.url).href;

export const iconKey = (id) => `item_${id}`;

// Fond commun à la préparation et au combat
export function addBackground(scene) {
  scene.add.image(640, 360, 'background');
}

export function preloadImages(scene) {
  scene.load.image('background', BACKGROUND_URL);
  for (const [path, url] of Object.entries(FILES)) {
    scene.load.image(iconKey(path.split('/').pop().replace('.png', '')), url);
  }
}
