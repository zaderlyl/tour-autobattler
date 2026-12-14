import Phaser from 'phaser';
import { TOWER_SIZE } from '../entities/Tower.js';
import { createItem } from '../data/items.js';

const INVENTORY_SIZE = 8;
const INVENTORY_COLUMNS = 2;
const SLOT_WIDTH = 260;
const SLOT_HEIGHT = 70;
const SLOT_GAP = 10;

// Préparation : la tour à gauche, l'inventaire à droite
export default class PrepScene extends Phaser.Scene {
  constructor() {
    super('PrepScene');
  }

  create() {
    // Objets de test, en attendant la boutique
    const tower = ['club', 'dagger'].map(createItem);
    const inventory = ['bow', 'dagger', 'club'].map(createItem);

    this.addTitle(340, 'Tour');
    for (let i = 0; i < TOWER_SIZE; i += 1) {
      // La première place est en bas de la tour
      this.drawSlot(340, 640 - i * (SLOT_HEIGHT + SLOT_GAP), tower[i]);
    }

    this.addTitle(940, 'Inventaire');
    for (let i = 0; i < INVENTORY_SIZE; i += 1) {
      const column = i % INVENTORY_COLUMNS;
      const row = Math.floor(i / INVENTORY_COLUMNS);
      const x = 940 + (column - 0.5) * (SLOT_WIDTH + SLOT_GAP);
      this.drawSlot(x, 240 + row * (SLOT_HEIGHT + SLOT_GAP), inventory[i]);
    }
  }

  addTitle(x, text) {
    this.add.text(x, 120, text, { fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
  }

  drawSlot(x, y, item) {
    const slot = this.add.rectangle(x, y, SLOT_WIDTH, SLOT_HEIGHT).setStrokeStyle(2, 0x555066);
    if (!item) return;
    slot.setFillStyle(0x4a7bd0, 0.35);
    this.add.text(x, y - 12, item.name, { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(x, y + 16, `${item.damage} dégâts · ${item.cooldown} s`, { fontSize: '16px', color: '#c9c5da' }).setOrigin(0.5);
  }
}
