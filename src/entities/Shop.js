import { ITEMS, createItem } from '../data/items.js';

export const SHOP_SIZE = 7;
export const STARTING_GOLD = 45;
const REROLL_COST = 3;
const REROLL_FIXED = 14; // relances au prix de base, avant que le prix monte
const REROLL_STEP = 2;

// La boutique et l'or du joueur
export default class Shop {
  constructor(random = Math.random) {
    this.random = random;
    this.gold = STARTING_GOLD;
    this.rerolls = 0;
    this.frozen = false;
    this.offers = this.drawOffers();
  }

  drawOffers() {
    const ids = Object.keys(ITEMS);
    return Array.from({ length: SHOP_SIZE }, () => createItem(ids[Math.floor(this.random() * ids.length)]));
  }

  rerollCost() {
    return REROLL_COST + REROLL_STEP * Math.max(0, this.rerolls - REROLL_FIXED + 1);
  }

  canReroll() {
    return this.rerollCost() <= this.gold;
  }

  // Une relance à la main annule aussi le gel
  reroll() {
    if (!this.canReroll()) return false;
    this.gold -= this.rerollCost();
    this.rerolls += 1;
    this.frozen = false;
    this.offers = this.drawOffers();
    return true;
  }

  // La boutique gelée sera conservée le lendemain (avec les jours)
  toggleFreeze() {
    this.frozen = !this.frozen;
  }

  sellPrice(item) {
    return Math.floor(item.price / 2);
  }

  // Vend l'objet à cette place (tour ou inventaire)
  sell(places, index) {
    const item = places[index];
    if (!item) return false;
    this.gold += this.sellPrice(item);
    places[index] = null;
    return true;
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
