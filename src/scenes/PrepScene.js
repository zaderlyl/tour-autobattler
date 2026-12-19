import Phaser from 'phaser';
import { TOWER_SIZE } from '../entities/Tower.js';
import Shop from '../entities/Shop.js';
import { FAMILIES } from '../data/items.js';
import { addBackground, iconKey, preloadImages } from '../data/images.js';
import { generateOpponent } from '../entities/opponent.js';
import Run, { TROPHIES_TO_WIN, START_HEARTS } from '../entities/Run.js';

const INVENTORY_SIZE = 8;
const INVENTORY_COLUMNS = 2;
const SLOT_WIDTH = 260;
const SLOT_HEIGHT = 70;
const SLOT_GAP = 10;
const TOWER_X = 180;
const SHOP_X = 510;
const INVENTORY_X = 990;
const ICON_SIZE = 60;
// Le texte d'une carte occupe la place à droite de l'icône
const TEXT_X = ICON_SIZE / 2;
const TEXT_WIDTH = SLOT_WIDTH - ICON_SIZE - 16;

// Préparation : la tour à gauche, la boutique au centre, l'inventaire à droite
export default class PrepScene extends Phaser.Scene {
  constructor() {
    super('PrepScene');
  }

  preload() {
    preloadImages(this);
  }

  create() {
    addBackground(this);
    this.shop = new Shop();
    this.run = new Run(this.shop);
    this.zones = {
      tower: Array(TOWER_SIZE).fill(null),
      inventory: Array(INVENTORY_SIZE).fill(null),
    };
    this.slots = [];
    this.cards = [];

    this.goldText = this.add.text(640, 40, '', { fontSize: '32px', color: '#ffd166' }).setOrigin(0.5);
    this.scoreText = this.add.text(20, 20, '', { fontSize: '20px', color: '#c9c5da', lineSpacing: 6 });
    this.infoText = this.add.text(640, 72, '', { fontSize: '20px', color: '#c9c5da' }).setOrigin(0.5);
    this.addTitle(SHOP_X, 'Boutique');

    this.addTitle(TOWER_X, 'Tour');
    // Légende des couleurs de famille
    Object.values(FAMILIES).forEach(({ name, color }, i) => {
      this.add.text(1040 + i * 80, 30, name, { fontSize: '16px', color: '#ffffff', backgroundColor: `#${color.toString(16)}`, padding: { x: 6, y: 4 } }).setOrigin(0.5);
    });
    for (let i = 0; i < TOWER_SIZE; i += 1) {
      // La première place est en bas de la tour
      this.addSlot('tower', i, TOWER_X, 640 - i * (SLOT_HEIGHT + SLOT_GAP));
    }

    this.addTitle(INVENTORY_X, 'Inventaire');
    for (let i = 0; i < INVENTORY_SIZE; i += 1) {
      const column = i % INVENTORY_COLUMNS;
      const row = Math.floor(i / INVENTORY_COLUMNS);
      const x = INVENTORY_X + (column - 0.5) * (SLOT_WIDTH + SLOT_GAP);
      this.addSlot('inventory', i, x, 240 + row * (SLOT_HEIGHT + SLOT_GAP));
    }

    this.rerollButton = this.addButton(SHOP_X - 68, 696, () => this.shop.reroll());
    this.freezeButton = this.addButton(SHOP_X + 68, 696, () => this.shop.toggleFreeze());

    this.xpButton = this.addButton(INVENTORY_X - 138, 676, () => this.run.buyXp(), 260);
    this.fightButton = this.addButton(INVENTORY_X + 138, 676, () => this.startCombat(), 260);
    this.addEndScreen();

    this.sellArea = this.add.rectangle(INVENTORY_X, 605, SLOT_WIDTH * 2 + SLOT_GAP, SLOT_HEIGHT).setStrokeStyle(2, 0xa0525a);
    this.add.text(INVENTORY_X, 605, 'Vendre : glisser un objet ici (moitié du prix)', { fontSize: '18px', color: '#e0a0a6' }).setOrigin(0.5);

    this.input.on('dragstart', (pointer, card) => this.children.bringToTop(card));
    this.input.on('drag', (pointer, card, x, y) => card.setPosition(x, y));
    this.input.on('dragend', (pointer, card) => this.dropCard(pointer, card));
    this.drawCards();
  }

  addTitle(x, text) {
    this.add.text(x, 100, text, { fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
  }

  // Lance le combat ; la préparation est mise en veille jusqu'au résultat
  startCombat() {
    if (this.run.status !== 'playing') return;
    this.scene.sleep();
    this.scene.launch('GameScene', {
      playerItems: [...this.zones.tower],
      enemyItems: generateOpponent(this.run.day),
      onEnd: (won) => {
        this.run.finishDay(won);
        this.drawCards();
      },
    });
  }

  // Écran de fin de partie, caché tant que la partie continue
  addEndScreen() {
    const veil = this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.8).setInteractive();
    this.endText = this.add.text(640, 320, '', { fontSize: '56px', color: '#ffd966' }).setOrigin(0.5);
    const restart = this.add.text(640, 430, 'Nouvelle partie', { fontSize: '28px', color: '#ffffff', backgroundColor: '#4a4560', padding: { x: 24, y: 10 } }).setOrigin(0.5);
    restart.setInteractive({ useHandCursor: true });
    restart.on('pointerdown', () => this.scene.restart());
    this.endScreen = this.add.container(0, 0, [veil, this.endText, restart]).setDepth(10).setVisible(false);
  }

  showEndScreen() {
    const { status } = this.run;
    this.endScreen.setVisible(status !== 'playing');
    this.endText.setText(status === 'won' ? 'Partie gagnée !' : 'Partie perdue');
  }

  addButton(x, y, action, width = 128) {
    const button = this.add.text(x, y, '', { fontSize: '18px', color: '#ffffff', backgroundColor: '#4a4560', fixedWidth: width, align: 'center', padding: { y: 8 } }).setOrigin(0.5);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => {
      action();
      this.time.delayedCall(0, () => this.drawCards());
    });
    return button;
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
    this.shop.offers.forEach((item, i) => {
      if (item) this.cards.push(this.createOffer(i, item));
    });
    this.goldText.setText(`Or : ${this.shop.gold}`);
    const { day, level, xp } = this.run;
    this.infoText.setText(`Jour ${day} · Niveau ${level} · XP ${xp}/${this.run.xpToNext()} · Revenu ${this.run.income()} or`);
    this.xpButton.setText('Acheter 4 XP (4 or)').setAlpha(this.run.canBuyXp() ? 1 : 0.4);
    this.fightButton.setText('Combattre');
    this.scoreText.setText(`Trophées ${this.run.trophies}/${TROPHIES_TO_WIN}\nCœurs ${this.run.hearts}/${START_HEARTS}`);
    this.showEndScreen();
    this.rerollButton.setText(`Relancer ${this.shop.rerollCost()}`).setAlpha(this.shop.canReroll() ? 1 : 0.4);
    this.freezeButton.setText(this.shop.frozen ? 'Dégeler' : 'Geler');
  }

  // Un objet en vente : un clic l'achète
  createOffer(index, item) {
    const card = this.createItemView(SHOP_X, 170 + index * 78, item, `${item.price} or`);
    card.setAlpha(this.shop.canBuy(index, this.zones.tower, this.zones.inventory) ? 1 : 0.4);
    if (this.shop.frozen) card.list[0].setStrokeStyle(3, 0x8fd3ff);
    card.setInteractive({ useHandCursor: true });
    card.on('pointerdown', () => {
      if (this.shop.buy(index, this.zones.tower, this.zones.inventory)) this.time.delayedCall(0, () => this.drawCards());
    });
    return card;
  }

  createItemView(x, y, item, extra) {
    const background = this.add.rectangle(0, 0, SLOT_WIDTH, SLOT_HEIGHT, FAMILIES[item.family].color);
    const icon = this.add.image(ICON_SIZE / 2 + 6 - SLOT_WIDTH / 2, 0, iconKey(item.id)).setDisplaySize(ICON_SIZE, ICON_SIZE);
    const name = this.add.text(TEXT_X, -12, `${item.name} ${'★'.repeat(item.stars)}`.trim(), { fontSize: '22px', color: '#ffffff' }).setOrigin(0.5);
    const stats = this.add.text(TEXT_X, 16, [item.effectText(), item.cooldown && `${item.cooldown} s`, extra].filter(Boolean).join(' · '), { fontSize: '16px', color: '#c9c5da' }).setOrigin(0.5);
    // Les descriptions longues sont réduites pour tenir dans la carte
    for (const text of [name, stats]) text.setScale(Math.min(1, TEXT_WIDTH / text.width));
    const card = this.add.container(x, y, [background, icon, name, stats]);
    return card.setSize(SLOT_WIDTH, SLOT_HEIGHT);
  }

  createCard(slot, item) {
    const card = this.createItemView(slot.x, slot.y, item);
    card.setInteractive({ draggable: true, useHandCursor: true });
    card.from = slot;
    return card;
  }

  // Lâcher un objet : on échange avec le contenu de la place visée
  dropCard(pointer, card) {
    const target = this.slots.find((slot) => slot.area.getBounds().contains(pointer.x, pointer.y));
    const { zone, index } = card.from;
    if (this.sellArea.getBounds().contains(pointer.x, pointer.y)) {
      this.shop.sell(this.zones[zone], index);
    } else if (target) {
      const moved = this.zones[zone][index];
      this.zones[zone][index] = this.zones[target.zone][target.index];
      this.zones[target.zone][target.index] = moved;
    }
    // Hors de toute place, l'objet revient d'où il vient
    this.time.delayedCall(0, () => this.drawCards());
  }
}
