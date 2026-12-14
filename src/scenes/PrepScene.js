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
    this.zones = {
      tower: this.fillSlots(TOWER_SIZE, ['club', 'dagger']),
      inventory: this.fillSlots(INVENTORY_SIZE, ['bow', 'dagger', 'club']),
    };
    this.slots = [];
    this.cards = [];

    this.addTitle(340, 'Tour');
    for (let i = 0; i < TOWER_SIZE; i += 1) {
      // La première place est en bas de la tour
      this.addSlot('tower', i, 340, 640 - i * (SLOT_HEIGHT + SLOT_GAP));
    }

    this.addTitle(940, 'Inventaire');
    for (let i = 0; i < INVENTORY_SIZE; i += 1) {
      const column = i % INVENTORY_COLUMNS;
      const row = Math.floor(i / INVENTORY_COLUMNS);
      const x = 940 + (column - 0.5) * (SLOT_WIDTH + SLOT_GAP);
      this.addSlot('inventory', i, x, 240 + row * (SLOT_HEIGHT + SLOT_GAP));
    }

    this.input.on('dragstart', (pointer, card) => this.children.bringToTop(card));
    this.input.on('drag', (pointer, card, x, y) => card.setPosition(x, y));
    this.input.on('dragend', (pointer, card) => this.dropCard(pointer, card));
    this.drawCards();
  }

  fillSlots(size, ids) {
    return Array.from({ length: size }, (_, i) => (ids[i] ? createItem(ids[i]) : null));
  }

  addTitle(x, text) {
    this.add.text(x, 120, text, { fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
  }

  addSlot(zone, index, x, y) {
    const area = this.add.rectangle(x, y, SLOT_WIDTH, SLOT_HEIGHT).setStrokeStyle(2, 0x555066);
    this.slots.push({ zone, index, x, y, area });
  }

  // Redessine tous les objets à leur place
  drawCards() {
    for (const card of this.cards) card.destroy();
    this.cards = [];
    for (const slot of this.slots) {
      const item = this.zones[slot.zone][slot.index];
      if (item) this.cards.push(this.createCard(slot, item));
    }
  }

  createCard(slot, item) {
    const background = this.add.rectangle(0, 0, SLOT_WIDTH, SLOT_HEIGHT, 0x34466b);
    const name = this.add.text(0, -12, item.name, { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
    const stats = this.add.text(0, 16, `${item.damage} dégâts · ${item.cooldown} s`, { fontSize: '16px', color: '#c9c5da' }).setOrigin(0.5);
    const card = this.add.container(slot.x, slot.y, [background, name, stats]);
    card.setSize(SLOT_WIDTH, SLOT_HEIGHT).setInteractive({ draggable: true, useHandCursor: true });
    card.from = slot;
    return card;
  }

  // Lâcher un objet : on échange avec le contenu de la place visée
  dropCard(pointer, card) {
    const target = this.slots.find((slot) => slot.area.getBounds().contains(pointer.x, pointer.y));
    if (target) {
      const { zone, index } = card.from;
      const moved = this.zones[zone][index];
      this.zones[zone][index] = this.zones[target.zone][target.index];
      this.zones[target.zone][target.index] = moved;
    }
    // Hors de toute place, l'objet revient d'où il vient
    this.time.delayedCall(0, () => this.drawCards());
  }
}
