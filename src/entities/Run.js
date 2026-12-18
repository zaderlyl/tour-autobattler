const BASE_INCOME = 40;
const INCOME_PER_LEVEL = 5;
const XP_AFTER_WIN = 12;
const XP_AFTER_LOSS = 8;
const XP_PURCHASE = 4; // 4 or donnent 4 XP
const FIRST_LEVEL_XP = 52;
const XP_STEP = 4;

// La partie en cours : le jour, le niveau et l'XP du joueur
export default class Run {
  constructor(shop) {
    this.shop = shop;
    this.day = 1;
    this.level = 1;
    this.xp = 0;
  }

  income() {
    return BASE_INCOME + INCOME_PER_LEVEL * this.level;
  }

  // XP nécessaire pour passer au niveau suivant
  xpToNext() {
    return FIRST_LEVEL_XP + XP_STEP * (this.level - 1);
  }

  addXp(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext()) {
      this.xp -= this.xpToNext();
      this.level += 1;
    }
  }

  canBuyXp() {
    return this.shop.gold >= XP_PURCHASE;
  }

  buyXp() {
    if (!this.canBuyXp()) return false;
    this.shop.gold -= XP_PURCHASE;
    this.addXp(XP_PURCHASE);
    return true;
  }

  // Passe au jour suivant : XP du combat de la veille, revenu, boutique
  endDay(won) {
    this.addXp(won ? XP_AFTER_WIN : XP_AFTER_LOSS);
    this.day += 1;
    this.shop.gold += this.income();
    this.shop.newDay();
  }
}
