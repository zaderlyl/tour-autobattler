export const MAX_STARS = 3;
const STAR_DAMAGE = [1, 2, 4, 8];
const STAR_PRICE = [1, 3, 6, 12];
const STATS = { damage: 'dégâts', burn: 'brûlure', poison: 'poison', shield: 'bouclier' };
const ARROWS = { above: '↑', below: '↓' };

// Un objet de la tour : il frappe tout seul à chaque fin de recharge.
export default class Item {
  constructor({ id, family, name, damage = 0, burn = 0, poison = 0, shield = 0, aura = null, cooldown, price }) {
    this.id = id;
    this.family = family;
    this.name = name;
    this.damage = damage;
    this.burn = burn; // charges de brûlure posées sur l'adversaire
    this.poison = poison; // charges de poison posées sur l'adversaire
    this.shield = shield; // bouclier donné à sa propre tour
    this.cooldown = cooldown; // en secondes, absent pour un objet passif
    this.aura = aura && { ...aura }; // bonus donné aux voisins
    this.price = price; // en or
    this.stars = 0;
    this.base = { damage, burn, poison, shield, price, aura: aura?.amount };
  }

  // Texte court de ce que fait l'objet ; stats permet d'afficher les valeurs renforcées
  effectText(stats = this) {
    const effects = Object.entries(STATS).map(([key, label]) => stats[key] && `${stats[key]} ${label}`);
    if (this.aura) {
      const arrows = this.aura.sides.map((side) => ARROWS[side]).join('');
      effects.push(`${arrows} +${this.aura.amount} ${STATS[this.aura.stat]}`);
    }
    return effects.filter(Boolean).join(' · ');
  }

  upgrade() {
    this.stars += 1;
    for (const stat of Object.keys(STATS)) {
      this[stat] = this.base[stat] * STAR_DAMAGE[this.stars];
    }
    this.price = this.base.price * STAR_PRICE[this.stars];
    if (this.aura) this.aura.amount = this.base.aura * STAR_DAMAGE[this.stars];
  }
}
