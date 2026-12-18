import Phaser from 'phaser';
import Battle from '../entities/Battle.js';
import Tower, { TOWER_SIZE } from '../entities/Tower.js';
import { createItem } from '../data/items.js';

const SLOT_WIDTH = 260;
const SLOT_HEIGHT = 70;
const SLOT_GAP = 10;
const BOTTOM_Y = 640;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  // data : les objets du joueur (places vides comprises) et la fonction appelée en fin de combat
  init(data) {
    this.playerItems = data.playerItems;
    this.onEnd = data.onEnd;
  }

  create() {
    // Adversaire fixe, en attendant les adversaires générés
    const player = new Tower('Joueur', this.playerItems);
    const enemy = new Tower('Adversaire', ['club', 'club', 'dagger'].map(createItem));
    this.battle = new Battle(player, enemy);
    this.views = new Map();

    this.playerHp = this.drawTower(player, 340, 0x4a7bd0);
    this.enemyHp = this.drawTower(enemy, 940, 0xc0504d);
    this.resultText = this.add.text(640, 360, '', { fontSize: '40px', color: '#ffd966' }).setOrigin(0.5);
  }

  drawTower(tower, x, color) {
    for (let i = 0; i < TOWER_SIZE; i += 1) {
      const y = BOTTOM_Y - i * (SLOT_HEIGHT + SLOT_GAP);
      const slot = this.add.rectangle(x, y, SLOT_WIDTH, SLOT_HEIGHT).setStrokeStyle(2, 0x555066);
      const item = tower.items[i];
      if (!item) continue;
      slot.setFillStyle(color, 0.35);
      this.add.text(x, y - 8, `${item.name}  ${item.damage}`, { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
      const bar = this.add.rectangle(x - SLOT_WIDTH / 2 + 10, y + 22, SLOT_WIDTH - 20, 6, 0xffffff).setOrigin(0, 0.5);
      bar.scaleX = 0;
      this.views.set(item, { slot, bar, color });
    }
    return this.add.text(x, 100, '', { fontSize: '28px', color: '#ffffff' }).setOrigin(0.5);
  }

  update(time, delta) {
    const hits = this.battle.update(delta);

    // Un objet qui frappe s'allume brièvement
    for (const { item } of hits) {
      const { slot, color } = this.views.get(item);
      slot.setFillStyle(color, 1);
      this.time.delayedCall(150, () => slot.setFillStyle(color, 0.35));
    }
    for (const [item, { bar }] of this.views) bar.scaleX = this.battle.progress(item);

    const { player, enemy, winner } = this.battle;
    this.playerHp.setText(`${player.name} : ${player.hp} PV`);
    this.enemyHp.setText(`${enemy.name} : ${enemy.hp} PV`);
    if (winner && !this.finished) this.finish(winner === player);
  }

  // Affiche le résultat, puis rend la main à la préparation
  finish(won) {
    this.finished = true;
    this.resultText.setText(won ? 'Victoire !' : 'Défaite').setAlign('center');
    const button = this.add.text(640, 440, 'Continuer', { fontSize: '28px', color: '#ffffff', backgroundColor: '#4a4560', padding: { x: 24, y: 10 } }).setOrigin(0.5);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => {
      this.scene.stop();
      this.scene.wake('PrepScene');
      this.onEnd(won);
    });
  }
}
