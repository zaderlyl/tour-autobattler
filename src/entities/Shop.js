import { ITEMS, createItem } from '../data/items.js';

export const SHOP_SIZE = 7;
export const STARTING_GOLD = 45;

// La boutique et l'or du joueur
export default class Shop {
  constructor(random = Math.random) {
    const ids = Object.keys(ITEMS);
    this.gold = STARTING_GOLD;
    this.offers = Array.from({ length: SHOP_SIZE }, () => createItem(ids[Math.floor(random() * ids.length)]));
  }

  canBuy(index, inventory) {
    const item = this.offers[index];
    return Boolean(item) && item.price <= this.gold && inventory.includes(null);
  }

  // L'objet acheté va dans la première place libre de l'inventaire
  buy(index, inventory) {
    if (!this.canBuy(index, inventory)) return false;
    const item = this.offers[index];
    this.gold -= item.price;
    inventory[inventory.indexOf(null)] = item;
    this.offers[index] = null;
    return true;
  }
}
