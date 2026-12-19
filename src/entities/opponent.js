import Shop from './Shop.js';
import Run from './Run.js';
import { TOWER_SIZE } from './Tower.js';

const INVENTORY_SIZE = 8;
const BOT_DAILY_XP = 10;

// Génère la tour d'un adversaire pour un jour donné : un robot joue les jours
// un par un avec la même économie que le joueur (revenu, boutique, fusion)
// et achète au hasard ce qu'il peut payer.
export function generateOpponent(day, random = Math.random) {
  const shop = new Shop(random);
  shop.gold = 0;
  const run = new Run(shop);
  const tower = Array(TOWER_SIZE).fill(null);
  const inventory = Array(INVENTORY_SIZE).fill(null);

  for (let d = 1; d <= day; d += 1) {
    shop.gold += run.income();
    for (;;) {
      const options = shop.offers.map((offer, i) => i).filter((i) => shop.canBuy(i, tower, inventory));
      if (options.length === 0) break;
      shop.buy(options[Math.floor(random() * options.length)], tower, inventory);
      moveToTower(tower, inventory);
    }
    run.addXp(BOT_DAILY_XP);
    shop.newDay();
  }
  return tower;
}

// Les objets de l'inventaire prennent les places libres de la tour
function moveToTower(tower, inventory) {
  inventory.forEach((item, i) => {
    const free = tower.indexOf(null);
    if (!item || free === -1) return;
    tower[free] = item;
    inventory[i] = null;
  });
}
