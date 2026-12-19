import { boostedStats } from './neighbors.js';

// Combat automatique entre deux tours. Le temps est compté en millisecondes
// entières pour que le résultat soit toujours le même.
const STEP_MS = 10;
const BURN_TICK_MS = 500;
const POISON_TICK_MS = 1000;
// Mort subite : évite les combats sans fin (bouclier contre bouclier)
const SUDDEN_DEATH_MS = 30000;
const SUDDEN_DEATH_TICK_MS = 500;

// Le bouclier encaisse avant les points de vie
function damage(tower, amount) {
  const blocked = Math.min(tower.shield, amount);
  tower.shield -= blocked;
  tower.hp = Math.max(0, tower.hp - (amount - blocked));
}

export default class Battle {
  constructor(player, enemy) {
    this.player = player;
    this.enemy = enemy;
    this.time = 0;
    this.pending = 0;
    this.winner = null;
    this.timers = new Map();
    this.stats = new Map([...boostedStats(player.items), ...boostedStats(enemy.items)]);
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
    for (const tower of [this.player, this.enemy]) this.applyStatuses(tower);
    // En cas de destruction simultanée, le joueur gagne
    if (this.enemy.hp <= 0) this.winner = this.player;
    else if (this.player.hp <= 0) this.winner = this.enemy;
  }

  attack(source, target, hits) {
    // Les objets passifs, sans recharge, ne frappent pas
    for (const item of source.items.filter((i) => i?.cooldown)) {
      const timer = this.timers.get(item) + STEP_MS;
      if (timer < Math.round(item.cooldown * 1000)) {
        this.timers.set(item, timer);
        continue;
      }
      this.timers.set(item, 0);
      const stats = this.stats.get(item);
      damage(target, stats.damage);
      target.burn += stats.burn;
      target.poison += stats.poison;
      source.shield += stats.shield;
      hits.push({ item, source, target });
    }
  }

  applyStatuses(tower) {
    // La brûlure s'use d'une charge par tic, et le bouclier la bloque
    if (this.time % BURN_TICK_MS === 0 && tower.burn > 0) {
      damage(tower, tower.burn);
      tower.burn -= 1;
    }
    // Le poison ne décroît pas et traverse le bouclier
    if (this.time % POISON_TICK_MS === 0) tower.hp = Math.max(0, tower.hp - tower.poison);
    // Mort subite : 1, 2, 3... dégâts de plus à chaque tic, sans blocage
    if (this.time >= SUDDEN_DEATH_MS && this.time % SUDDEN_DEATH_TICK_MS === 0) {
      const ticks = (this.time - SUDDEN_DEATH_MS) / SUDDEN_DEATH_TICK_MS + 1;
      tower.hp = Math.max(0, tower.hp - ticks);
    }
  }

  // Avancement de la recharge d'un objet, de 0 à 1
  progress(item) {
    return item.cooldown ? this.timers.get(item) / (item.cooldown * 1000) : 0;
  }
}
