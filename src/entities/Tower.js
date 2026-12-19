export const TOWER_SIZE = 6;
export const TOWER_HP = 500;

// Une tour : des points de vie et jusqu'à 6 objets, du bas vers le haut.
export default class Tower {
  constructor(name, items) {
    this.name = name;
    this.items = items.slice(0, TOWER_SIZE);
    this.maxHp = TOWER_HP;
    this.hp = TOWER_HP;
    this.shield = 0;
    this.burn = 0;
    this.poison = 0;
  }
}
