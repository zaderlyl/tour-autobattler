import Item from '../entities/Item.js';

export const FAMILIES = {
  flame: { name: 'Flamme', color: 0x7a3b2e },
  venom: { name: 'Venin', color: 0x2f5e3a },
  steel: { name: 'Acier', color: 0x34466b },
};

// Les 20 objets. Un objet sans recharge est passif : il renforce ses voisins dans la tour.
export const ITEMS = Object.fromEntries([
  // Flamme
  { id: 'ember', family: 'flame', name: 'Braise', burn: 2, cooldown: 1.5, price: 10 },
  { id: 'torch', family: 'flame', name: 'Torche', burn: 5, cooldown: 3, price: 20 },
  { id: 'fire_bow', family: 'flame', name: 'Arc ardent', damage: 10, burn: 3, cooldown: 3, price: 20 },
  { id: 'ash_blade', family: 'flame', name: 'Lame de cendre', damage: 18, burn: 2, cooldown: 2.8, price: 20 },
  { id: 'brazier', family: 'flame', name: 'Brasero', aura: { sides: ['above'], stat: 'burn', amount: 2 }, price: 15 },
  { id: 'bellows', family: 'flame', name: 'Soufflet', aura: { sides: ['above', 'below'], stat: 'burn', amount: 1 }, price: 25 },
  { id: 'phoenix', family: 'flame', name: 'Phénix de poche', burn: 10, shield: 10, cooldown: 5, price: 30 },
  // Venin
  { id: 'dart', family: 'venom', name: 'Fléchette', damage: 5, poison: 1, cooldown: 3, price: 15 },
  { id: 'fang', family: 'venom', name: 'Croc venimeux', poison: 1, cooldown: 2.5, price: 20 },
  { id: 'toad', family: 'venom', name: 'Crapaud buffle', poison: 1, shield: 8, cooldown: 3.5, price: 20 },
  { id: 'spider', family: 'venom', name: 'Araignée en bocal', poison: 2, cooldown: 4.5, price: 25 },
  { id: 'gall_flask', family: 'venom', name: 'Gourde de fiel', aura: { sides: ['below'], stat: 'poison', amount: 1 }, price: 20 },
  { id: 'alembic', family: 'venom', name: 'Alambic', aura: { sides: ['above', 'below'], stat: 'poison', amount: 1 }, price: 30 },
  // Acier
  { id: 'dagger', family: 'steel', name: 'Dague', damage: 8, cooldown: 1.2, price: 10 },
  { id: 'bow', family: 'steel', name: 'Arc', damage: 18, cooldown: 2.4, price: 15 },
  { id: 'club', family: 'steel', name: 'Gourdin', damage: 25, cooldown: 3.2, price: 20 },
  { id: 'buckler', family: 'steel', name: 'Targe', shield: 25, cooldown: 3, price: 15 },
  { id: 'pavise', family: 'steel', name: 'Pavois', shield: 50, cooldown: 5, price: 25 },
  { id: 'whetstone', family: 'steel', name: 'Pierre à aiguiser', aura: { sides: ['above'], stat: 'damage', amount: 8 }, price: 15 },
  { id: 'banner', family: 'steel', name: 'Bannière', aura: { sides: ['above', 'below'], stat: 'damage', amount: 4 }, price: 20 },
].map((item) => [item.id, item]));

// Chaque appel renvoie un nouvel exemplaire de l'objet
export function createItem(id) {
  const data = ITEMS[id];
  if (!data) throw new Error(`Objet inconnu : ${id}`);
  return new Item(data);
}
