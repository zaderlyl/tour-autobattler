export const MAX_STARS = 3;
const STAR_DAMAGE = [1, 2, 4, 8];
const STAR_PRICE = [1, 3, 6, 12];

// Un objet de la tour : il frappe tout seul à chaque fin de recharge.
export default class Item {
  constructor({ id, name, damage, cooldown, price }) {
    this.id = id;
    this.name = name;
    this.damage = damage;
    this.cooldown = cooldown; // en secondes
    this.price = price; // en or
    this.stars = 0;
    this.base = { damage, price };
  }

  upgrade() {
    this.stars += 1;
    this.damage = this.base.damage * STAR_DAMAGE[this.stars];
    this.price = this.base.price * STAR_PRICE[this.stars];
  }
}
