import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';
import PrepScene from './scenes/PrepScene.js';

// Configuration du jeu
new Phaser.Game({
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#1d1b26',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [PrepScene, GameScene],
});
