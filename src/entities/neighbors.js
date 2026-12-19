const OFFSETS = { above: 1, below: -1 };

// Valeurs de chaque objet d'une tour, bonus des voisins compris.
// Les objets eux-mêmes ne changent pas : le bonus dépend de leur place.
export function boostedStats(items) {
  const stats = new Map();
  for (const item of items) {
    if (!item) continue;
    const { damage, burn, poison, shield } = item;
    stats.set(item, { damage, burn, poison, shield });
  }
  items.forEach((item, index) => {
    if (!item?.aura) return;
    const { sides, stat, amount } = item.aura;
    for (const side of sides) {
      const target = stats.get(items[index + OFFSETS[side]]);
      // Un bonus ne renforce que ce que l'objet fait déjà
      if (target?.[stat]) target[stat] += amount;
    }
  });
  return stats;
}
