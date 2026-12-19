export const MAX_STARS = 3;
const STAR_DAMAGE = [1, 2, 4, 8];
const STAR_PRICE = [1, 3, 6, 12];

// Un objet de la tour : il frappe tout seul à chaque fin de recharge.
export default class Item {
  constructor({ id, name, damage = 0, burn = 0, poison = 0, shield = 0, cooldown, price }) {
    this.id = id;
    this.name = name;
    this.damage = damage;
    this.burn = burn; // charges de brûlure posées sur l'adversaire
    this.poison = poison; // charges de poison posées sur l'adversaire
    this.shield = shield; // bouclier donné à sa propre tour
    this.cooldown = cooldown; // en secondes
    this.price = price; // en or
    this.stars = 0;
    this.base = { damage, burn, poison, shield, price };
  }

  // Texte court de ce que fait l'objet à chaque déclenchement
  effectText() {
    return [
      this.damage && `${this.damage} dégâts`,
      this.burn && `${this.burn} brûlure`,
      this.poison && `${this.poison} poison`,
      this.shield && `${this.shield} bouclier`,
    ].filter(Boolean).join(' · ');
  }

  upgrade() {
    this.stars += 1;
    for (const stat of ['damage', 'burn', 'poison', 'shield']) {
      this[stat] = this.base[stat] * STAR_DAMAGE[this.stars];
    }
    this.price = this.base.price * STAR_PRICE[this.stars];
  }
}
