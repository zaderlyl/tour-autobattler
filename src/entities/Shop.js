import { ITEMS, createItem } from '../data/items.js';
import { findCopies, fuse } from './fusion.js';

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

  // Nouveau jour : la boutique gelée est conservée, sinon elle est renouvelée
  newDay() {
    this.rerolls = 0;
    if (!this.frozen) this.offers = this.drawOffers();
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

  // Il faut une place libre, sauf si l'achat complète une fusion
  canBuy(index, tower, inventory) {
    const item = this.offers[index];
    if (!item || item.price > this.gold) return false;
    return inventory.includes(null) || findCopies([tower, inventory], item).length >= 2;
  }

  // L'objet acheté va dans l'inventaire, puis fusionne si possible
  buy(index, tower, inventory) {
    if (!this.canBuy(index, tower, inventory)) return false;
    const item = this.offers[index];
    this.gold -= item.price;
    const free = inventory.indexOf(null);
    // Sans place libre, l'achat passe par une place en plus, vidée par la fusion
    inventory[free === -1 ? inventory.length : free] = item;
    const size = free === -1 ? inventory.length - 1 : inventory.length;
    fuse([tower, inventory], item);
    inventory.length = size;
    this.offers[index] = null;
    return true;
  }
}
