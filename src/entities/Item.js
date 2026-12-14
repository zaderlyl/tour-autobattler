// Un objet de la tour : il frappe tout seul à chaque fin de recharge.
export default class Item {
  constructor({ id, name, damage, cooldown, price }) {
    this.id = id;
    this.name = name;
    this.damage = damage;
    this.cooldown = cooldown; // en secondes
    this.price = price; // en or
  }
}
