// Combat automatique entre deux tours. Le temps est compté en millisecondes
// entières pour que le résultat soit toujours le même.
const STEP_MS = 10;

export default class Battle {
  constructor(player, enemy) {
    this.player = player;
    this.enemy = enemy;
    this.time = 0;
    this.pending = 0;
    this.winner = null;
    this.timers = new Map();
    for (const item of [...player.items, ...enemy.items].filter(Boolean)) this.timers.set(item, 0);
  }

  // Avance le combat et renvoie la liste des coups portés
  update(deltaMs) {
    const hits = [];
    this.pending += deltaMs;
    while (this.pending >= STEP_MS && !this.winner) {
      this.pending -= STEP_MS;
      this.step(hits);
    }
    return hits;
  }

  step(hits) {
    this.time += STEP_MS;
    this.attack(this.player, this.enemy, hits);
    this.attack(this.enemy, this.player, hits);
    // En cas de destruction simultanée, le joueur gagne
    if (this.enemy.hp <= 0) this.winner = this.player;
    else if (this.player.hp <= 0) this.winner = this.enemy;
  }

  attack(source, target, hits) {
    for (const item of source.items.filter(Boolean)) {
      const timer = this.timers.get(item) + STEP_MS;
      if (timer < Math.round(item.cooldown * 1000)) {
        this.timers.set(item, timer);
        continue;
      }
      this.timers.set(item, 0);
      target.hp = Math.max(0, target.hp - item.damage);
      hits.push({ item, source, target });
    }
  }

  // Avancement de la recharge d'un objet, de 0 à 1
  progress(item) {
    return this.timers.get(item) / (item.cooldown * 1000);
  }
}
