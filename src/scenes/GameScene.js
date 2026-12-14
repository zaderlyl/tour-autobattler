import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;
    this.add.text(width / 2, height / 2, 'Tour autobattler', { fontSize: '48px', color: '#ffffff' }).setOrigin(0.5);
  }
}
