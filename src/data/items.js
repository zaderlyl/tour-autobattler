import Item from '../entities/Item.js';

// Objets de test, le temps de construire le combat
export const ITEMS = {
  club: { id: 'club', name: 'Gourdin', damage: 25, cooldown: 3.2 },
  dagger: { id: 'dagger', name: 'Dague', damage: 8, cooldown: 1.2 },
  bow: { id: 'bow', name: 'Arc', damage: 18, cooldown: 2.4 },
};

// Chaque appel renvoie un nouvel exemplaire de l'objet
export function createItem(id) {
  const data = ITEMS[id];
  if (!data) throw new Error(`Objet inconnu : ${id}`);
  return new Item(data);
}
