// Central state, story flags, NPC memory, and journal entries for The Tide-Glass Observatory.

export function createInitialState() {
  return {
    started: false,
    won: false,
    sceneId: 'courtyard',
    player: {
      x: 340,
      y: 525,
      targetX: 340,
      targetY: 525,
      facing: 1,
      walkPhase: 0,
      walking: false,
      pendingAction: null,
    },
    selectedItemId: null,
    highlightHotspots: false,
    hoveredHotspotId: null,
    kbdHotspotIndex: -1,
    inventory: ['tide_chart'],
    flags: {
      talkedBramwell: false,
      examinedSundial: false,
      openedChest: false,
      tookPrism: false,
      oiledWinch: false,
      readLogbook: false,
      unlockedDome: false,
      tookFork: false,
      installedLens: false,
      beaconLit: false,
    },
    stats: {
      interactions: 0,
      cluesFound: 1,
      startTimeMs: Date.now(),
    },
  };
}

export function addInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    return true;
  }
  return false;
}

export function removeInventoryItem(state, itemId) {
  const idx = state.inventory.indexOf(itemId);
  if (idx >= 0) {
    state.inventory.splice(idx, 1);
    if (state.selectedItemId === itemId) {
      state.selectedItemId = null;
    }
    return true;
  }
  return false;
}

export function getJournalNotes(state) {
  const notes = [
    'The Tide-Glass Beacon atop Fenwick Crag has gone dark before the midnight spring-tide.',
    'My Tide-Chart marks the Astrolabe alignment as Crescent-High (Phase III).',
  ];
  if (state.flags.talkedBramwell) {
    notes.push('Keeper Bramwell said the Salt-Glass Prism was swept down to the Kelp-Drowned Pier.');
  }
  if (state.flags.examinedSundial && !state.flags.unlockedDome) {
    notes.push('The Tide-Sundial in the courtyard needs a triangular prism to unseal the Observatory Oak Door.');
  }
  if (state.flags.openedChest && !state.flags.oiledWinch) {
    notes.push('Found a Brass Oil Flask in the driftwood chest—useful for rusted machinery.');
  }
  if (state.flags.oiledWinch) {
    notes.push('Oiled the pier winch and dredged up the Observatory\'s Brass Lens.');
  }
  if (state.flags.readLogbook) {
    notes.push('The skiff\'s logbook confirms: align the Orrery lens, then strike the Resonance Bell.');
  }
  if (state.flags.unlockedDome) {
    notes.push('The Salt-Glass Prism unsealed the Observatory Oak Door—the Astrolabe Dome is open.');
  }
  if (state.flags.installedLens) {
    notes.push('The Brass Lens is seated in the Grand Tide-Orrery. Only the Resonance Bell remains.');
  }
  if (state.flags.beaconLit) {
    notes.push('The Tide-Glass Beacon shines across the cliffs once more.');
  }
  return notes;
}
