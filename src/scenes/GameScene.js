import Phaser from 'phaser';
import Battle from '../entities/Battle.js';
import { FAMILIES } from '../data/items.js';
import { addBackground, iconKey } from '../data/images.js';
import { BUTTON_STYLE, addFrame, addPanel } from './theme.js';
import Tower, { TOWER_SIZE } from '../entities/Tower.js';

const SLOT_WIDTH = 260;
const SLOT_HEIGHT = 70;
const SLOT_GAP = 10;
const BOTTOM_Y = 640;
const ICON_SIZE = 54;
// Le texte et la barre occupent la place à droite de l'icône
const TEXT_OFFSET = 30;
const TEXT_WIDTH = SLOT_WIDTH - ICON_SIZE - 24;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  // data : les objets des deux tours (places vides comprises) et la fonction appelée en fin de combat
  init(data) {
    this.playerItems = data.playerItems;
    this.enemyItems = data.enemyItems;
    this.onEnd = data.onEnd;
  }

  create() {
    addBackground(this);
    const player = new Tower('Joueur', this.playerItems);
    const enemy = new Tower('Adversaire', this.enemyItems);
    this.battle = new Battle(player, enemy);
    this.views = new Map();

    this.playerHp = this.drawTower(player, 340, 0x4a7bd0);
    this.enemyHp = this.drawTower(enemy, 940, 0xc0504d);
    this.resultText = this.add.text(640, 360, '', { fontSize: '40px', color: '#ffd966' }).setOrigin(0.5);
  }

  drawTower(tower, x, color) {
    for (let i = 0; i < TOWER_SIZE; i += 1) {
      const y = BOTTOM_Y - i * (SLOT_HEIGHT + SLOT_GAP);
      addPanel(this, x, y, SLOT_WIDTH, SLOT_HEIGHT);
      // Calque de couleur du camp, qui s'allume quand l'objet frappe
      const slot = this.add.rectangle(x, y, SLOT_WIDTH - 4, SLOT_HEIGHT - 4).setFillStyle(color, 0);
      const item = tower.items[i];
      if (!item) continue;
      slot.setFillStyle(color, 0.35);
      this.add.rectangle(x - SLOT_WIDTH / 2 + 5, y, 10, SLOT_HEIGHT, FAMILIES[item.family].color);
      this.add.image(x - SLOT_WIDTH / 2 + 12 + ICON_SIZE / 2, y, iconKey(item.id)).setDisplaySize(ICON_SIZE, ICON_SIZE);
      const name = this.add.text(x + TEXT_OFFSET, y - 14, `${item.name} ${'★'.repeat(item.stars)}`.trim(), { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
      const stats = this.add.text(x + TEXT_OFFSET, y + 8, item.effectText(this.battle.stats.get(item)), { fontSize: '15px', color: '#c9c5da' }).setOrigin(0.5);
      for (const text of [name, stats]) text.setScale(Math.min(1, TEXT_WIDTH / text.width));
      const bar = this.add.rectangle(x + TEXT_OFFSET - TEXT_WIDTH / 2, y + 26, TEXT_WIDTH, 6, 0xffffff).setOrigin(0, 0.5);
      bar.scaleX = 0;
      this.views.set(item, { slot, bar, color });
    }
    return this.add.text(x, 100, '', { fontSize: '24px', color: '#ffffff', align: 'center' }).setOrigin(0.5);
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
    this.playerHp.setText(this.statusText(player));
    this.enemyHp.setText(this.statusText(enemy));
    if (winner && !this.finished) this.finish(winner === player);
  }

  statusText({ name, hp, shield, burn, poison }) {
    return `${name} : ${hp} PV\nBouclier ${shield} · Brûlure ${burn} · Poison ${poison}`;
  }

  // Affiche le résultat, puis rend la main à la préparation
  finish(won) {
    this.finished = true;
    this.resultText.setText(won ? 'Victoire !' : 'Défaite').setAlign('center');
    const button = this.add.text(640, 440, 'Continuer', { ...BUTTON_STYLE, fontSize: '28px', padding: { x: 24, y: 10 } }).setOrigin(0.5);
    addFrame(this, button);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => {
      this.scene.stop();
      this.scene.wake('PrepScene');
      this.onEnd(won);
    });
  }
}
