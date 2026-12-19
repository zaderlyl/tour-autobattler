import Item from '../entities/Item.js';

// Objets de test, en attendant les vraies familles
export const ITEMS = {
  club: { id: 'club', name: 'Gourdin', damage: 25, cooldown: 3.2, price: 20 },
  dagger: { id: 'dagger', name: 'Dague', damage: 8, cooldown: 1.2, price: 10 },
  bow: { id: 'bow', name: 'Arc', damage: 18, cooldown: 2.4, price: 15 },
  torch: { id: 'torch', name: 'Torche', burn: 6, cooldown: 3, price: 20 },
  fang: { id: 'fang', name: 'Croc venimeux', poison: 1, cooldown: 2.5, price: 20 },
  buckler: { id: 'buckler', name: 'Targe', shield: 25, cooldown: 3, price: 15 },
  // Objets passifs : pas de recharge, ils renforcent leurs voisins dans la tour
  whetstone: { id: 'whetstone', name: 'Pierre à aiguiser', aura: { sides: ['above'], stat: 'damage', amount: 8 }, price: 15 },
  banner: { id: 'banner', name: 'Bannière', aura: { sides: ['above', 'below'], stat: 'damage', amount: 4 }, price: 20 },
};

// Chaque appel renvoie un nouvel exemplaire de l'objet
export function createItem(id) {
  const data = ITEMS[id];
  if (!data) throw new Error(`Objet inconnu : ${id}`);
  return new Item(data);
}
