// Habillage commun : pierre sombre et liseré laiton
export const BRASS = 0xa8874a;
export const STONE = 0x17131a;

export const BUTTON_STYLE = { fontSize: '18px', color: '#f3e3bd', backgroundColor: '#3b2a1e', align: 'center', padding: { y: 8 } };

// Panneau plein qui masque le décor derrière un emplacement
export function addPanel(scene, x, y, width, height, border = BRASS) {
  return scene.add.rectangle(x, y, width, height, STONE, 0.9).setStrokeStyle(2, border, 0.7);
}

// Liseré laiton autour d'un bouton texte
export function addFrame(scene, button) {
  return scene.add.rectangle(button.x, button.y, button.width, button.height).setStrokeStyle(2, BRASS);
}
