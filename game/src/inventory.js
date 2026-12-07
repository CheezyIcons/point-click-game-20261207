// Satchel catalog for The Tide-Glass Observatory.
// Five hand-found tools. Maren starts with only her Tide-Chart; the rest
// are earned by exploring the courtyard, the pier and the dome. Each item
// has one true use — the puzzle is knowing where it belongs.

export const ITEMS = {
  tide_chart: {
    id: 'tide_chart',
    name: 'Tide-Chart',
    short: 'Chart',
    icon: '🗺️',
    blurb:
      'Maren’s own hand-drawn chart of Fenwick Crag. It marks the Astrolabe ' +
      'alignment as Crescent-High, Phase III, and every step she has already taken.',
  },
  brass_oil_flask: {
    id: 'brass_oil_flask',
    name: 'Brass Oil Flask',
    short: 'Flask',
    icon: '⚗️',
    blurb:
      'Keeper Bramwell’s flask of whale-tallow oil, kept in the driftwood chest. ' +
      'It smells of salt and smoke, and it frees any hinge the sea has seized.',
  },
  salt_glass_prism: {
    id: 'salt_glass_prism',
    name: 'Salt-Glass Prism',
    short: 'Prism',
    icon: '🔺',
    blurb:
      'A triangular prism of salt-glass, washed down to the Kelp-Drowned Pier ' +
      'by a rogue swell. Its facets catch even the faintest moonlight.',
  },
  brass_lens: {
    id: 'brass_lens',
    name: 'Brass Lens',
    short: 'Lens',
    icon: '🔍',
    blurb:
      'The Observatory’s dredged-up Brass Lens, rescued from the pier winch’s ' +
      'basket. Its rim is stamped with the tide-marks of the old keepers.',
  },
  silver_tuning_fork: {
    id: 'silver_tuning_fork',
    name: 'Silver Tuning Fork',
    short: 'Fork',
    icon: '🎵',
    blurb:
      'A silver tuning fork, still humming faintly under the Cartographer’s Desk. ' +
      'It rings at the exact pitch of the Resonance Bell.',
  },
};

// The five slots of the satchel, in the order they are shown.
export const SLOT_ORDER = [
  'tide_chart',
  'brass_oil_flask',
  'salt_glass_prism',
  'brass_lens',
  'silver_tuning_fork',
];

// The most the satchel ever holds at once.
export const MAX_SLOTS = 5;

// True when the item id sits in the player's satchel right now.
export function hasItem(state, itemId) {
  return Array.isArray(state.inventory) && state.inventory.includes(itemId);
}

// Display name for an item id, falling back to the raw id.
export function itemName(itemId) {
  const item = ITEMS[itemId];
  return item ? item.name : itemId;
}

// Short one-line hint shown under the satchel while an item is selected.
export function itemUseHint(itemId) {
  const item = ITEMS[itemId];
  if (!item) return 'Select an item to use on the scene';
  return `Using ${item.name} — click a hotspot to try it there`;
}

// Every item id the game can ever hand out, for the journal and the checks.
export function allItemIds() {
  return SLOT_ORDER.slice();
}
