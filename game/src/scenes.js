// Scene definitions for The Tide-Glass Observatory.
// Three painted rooms, thirteen hotspots, one short rescue story:
//
//   Courtyard -> talk to Keeper Bramwell, open the driftwood chest for the
//   Brass Oil Flask, read the Tide-Sundial's empty socket.
//   Pier      -> dredge the Salt-Glass Prism from the tide-pool, oil the
//   salt-seized winch to recover the Brass Lens, read the skiff logbook.
//   Dome      -> slot the Prism into the sundial to unseal the Oak Door,
//   seat the Lens in the Grand Tide-Orrery, ring the Resonance Bell
//   with the Silver Tuning Fork and rekindle the beacon.
//
// A hotspot is { id, name, x, y, w, h, verb, action }. The rects match the
// painted elements in world_art.js on the 1280 x 720 canvas. `verb` names
// the default action; when the player has an item selected, the input
// layer shows "Use <item>" instead. `action` receives an api object:
//   { state, dialogue, refreshUI, goTo, win, sound }
// and is free to move the story, grant or spend items, and open dialogue.
//
// Clues: the journal counts seven. Maren starts with one, and six
// first-time discoveries add the rest — talking to Bramwell, reading the
// sundial, opening the chest, finding the prism, oiling the winch, and
// unsealing the Oak Door with the prism. The skiff logbook is a hint, not
// a clue: a player who solves the puzzle without reading it still reaches
// 7/7. Nothing else adds a clue, so the victory screen can only ever
// read 7/7 on a complete playthrough.

import { drawCourtyard, drawPier, drawDome } from './world_art.js';
import { addInventoryItem, removeInventoryItem } from './state.js';
import { openBramwellDialogue } from './dialogue.js';
import { hasItem } from './inventory.js';

// One more clue found, never above the seven the journal counts.
function addClue(state) {
  if (state.stats.cluesFound < 7) {
    state.stats.cluesFound += 1;
  }
}

// A short Maren aside with no choices: show it, then refresh the bar.
function say(api, text, onDone) {
  api.dialogue.show('Maren Vance', text, null, () => {
    api.refreshUI();
    if (onDone) onDone();
  });
}

// ---------------------------------------------------------------------------
// Cliffside Courtyard
// ---------------------------------------------------------------------------

const courtyardHotspots = [
  {
    id: 'sea_gate',
    name: 'Sea-Gate Steps (to Pier)',
    x: 150,
    y: 290,
    w: 125,
    h: 140,
    verb: () => 'Walk',
    action(api) {
      api.goTo('pier');
    },
  },
  {
    id: 'bramwell',
    name: 'Keeper Bramwell',
    x: 395,
    y: 330,
    w: 110,
    h: 125,
    verb: () => 'Talk',
    action(api) {
      const firstTalk = !api.state.flags.talkedBramwell;
      openBramwellDialogue(api.state, api.dialogue, api.refreshUI);
      if (firstTalk) addClue(api.state);
    },
  },
  {
    id: 'sundial',
    name: 'Tide-Sundial Pedestal',
    x: 565,
    y: 400,
    w: 85,
    h: 90,
    verb: (state) =>
      hasItem(state, 'salt_glass_prism') ? 'Use Salt-Glass Prism' : 'Examine',
    action(api) {
      const { state } = api;
      if (hasItem(state, 'salt_glass_prism')) {
        removeInventoryItem(state, 'salt_glass_prism');
        state.flags.unlockedDome = true;
        addClue(state);
        if (!state.flags.examinedSundial) {
          state.flags.examinedSundial = true;
          addClue(state);
        }
        api.sound.playMechanism();
        say(
          api,
          'The prism seats into the socket with a soft click. Brass gears turn ' +
            'somewhere below the cobbles, and the Observatory Oak Door sighs open.'
        );
        return;
      }
      if (!state.flags.examinedSundial) {
        state.flags.examinedSundial = true;
        addClue(state);
        say(
          api,
          'The Tide-Sundial is missing its heart: a triangular socket sits empty ' +
            'where the prism should be. No prism, no open door.'
        );
        return;
      }
      say(
        api,
        'The sundial’s empty socket waits for a triangular prism of salt-glass.'
      );
    },
  },
  {
    id: 'oak_door',
    name: 'Observatory Oak Door',
    x: 755,
    y: 320,
    w: 95,
    h: 115,
    verb: (state) => (state.flags.unlockedDome ? 'Enter' : 'Examine'),
    action(api) {
      if (api.state.flags.unlockedDome) {
        api.goTo('dome');
        return;
      }
      say(
        api,
        'The Oak Door is sealed by a counterweight somewhere below. The ' +
          'Tide-Sundial beside it has an empty triangular socket.'
      );
    },
  },
  {
    id: 'chest',
    name: 'Driftwood Tool Chest',
    x: 920,
    y: 420,
    w: 130,
    h: 80,
    verb: (state) => (state.flags.openedChest ? 'Examine' : 'Open'),
    action(api) {
      const { state } = api;
      if (!state.flags.openedChest) {
        state.flags.openedChest = true;
        addInventoryItem(state, 'brass_oil_flask');
        addClue(state);
        api.sound.playPickup();
        say(
          api,
          'Inside, wrapped in oilcloth against the salt air: a Brass Oil Flask, ' +
            'still half full of whale-tallow oil. Rusty hinges fear this flask.'
        );
        return;
      }
      say(
        api,
        'The driftwood chest stands open and empty now, smelling of oilcloth ' +
          'and low tide.'
      );
    },
  },
];

// ---------------------------------------------------------------------------
// Kelp-Drowned Pier
// ---------------------------------------------------------------------------

const pierHotspots = [
  {
    id: 'cliff_steps',
    name: 'Cliffside Steps (to Courtyard)',
    x: 130,
    y: 290,
    w: 130,
    h: 170,
    verb: () => 'Walk',
    action(api) {
      api.goTo('courtyard');
    },
  },
  {
    id: 'tide_pool',
    name: 'Tide-Pool Shrine',
    x: 380,
    y: 380,
    w: 110,
    h: 75,
    verb: (state) => (state.flags.tookPrism ? 'Examine' : 'Search'),
    action(api) {
      const { state } = api;
      if (!state.flags.tookPrism) {
        state.flags.tookPrism = true;
        addInventoryItem(state, 'salt_glass_prism');
        addClue(state);
        api.sound.playPickup();
        say(
          api,
          'Something glints in the glowing pool — the Salt-Glass Prism, washed ' +
            'down here by the rogue swell. Its facets catch even the faint moonlight.'
        );
        return;
      }
      say(
        api,
        'The tide-pool glows softly, home now to nothing but minnows and moonlight.'
      );
    },
  },
  {
    id: 'winch',
    name: 'Barnacle-Crusted Winch',
    x: 560,
    y: 350,
    w: 130,
    h: 120,
    verb: (state) =>
      state.selectedItemId === 'brass_oil_flask'
        ? 'Use Brass Oil Flask'
        : 'Examine',
    action(api) {
      const { state } = api;
      if (state.selectedItemId === 'brass_oil_flask') {
        removeInventoryItem(state, 'brass_oil_flask');
        state.flags.oiledWinch = true;
        addInventoryItem(state, 'brass_lens');
        addClue(state);
        api.sound.playMechanism();
        say(
          api,
          'A generous pour of whale-tallow oil frees the salt-seized gears. I ' +
            'crank the dredge basket up out of the kelp — and there is the Brass Lens.'
        );
        return;
      }
      if (state.flags.oiledWinch) {
        say(
          api,
          'The winch turns freely now, its basket already hauled up and empty.'
        );
        return;
      }
      say(
        api,
        'The winch is seized solid with salt-rust. No amount of pulling will ' +
          'move it — it wants oil, and good oil at that.'
      );
    },
  },
  {
    id: 'skiff',
    name: 'Moored Skiff',
    x: 860,
    y: 400,
    w: 220,
    h: 90,
    verb: (state) => (state.flags.readLogbook ? 'Examine' : 'Search'),
    action(api) {
      const { state } = api;
      if (!state.flags.readLogbook) {
        state.flags.readLogbook = true;
        say(
          api,
          'The skiff’s logbook, in the Keeper’s crabbed hand: “Seat the Brass Lens ' +
            'in the Grand Orrery, then wake the Resonance Bell. The fork knows the pitch.”'
        );
        return;
      }
      say(
        api,
        'The skiff rides the swell, its logbook already read, its lantern swaying.'
      );
    },
  },
];

// ---------------------------------------------------------------------------
// The Astrolabe Dome
// ---------------------------------------------------------------------------

const domeHotspots = [
  {
    id: 'stairwell',
    name: 'Oak Stairwell (to Courtyard)',
    x: 150,
    y: 330,
    w: 100,
    h: 120,
    verb: () => 'Walk',
    action(api) {
      api.goTo('courtyard');
    },
  },
  {
    id: 'orrery',
    name: 'Grand Tide-Orrery',
    x: 490,
    y: 240,
    w: 170,
    h: 205,
    verb: (state) =>
      state.selectedItemId === 'brass_lens' ? 'Use Brass Lens' : 'Examine',
    action(api) {
      const { state } = api;
      if (state.selectedItemId === 'brass_lens') {
        removeInventoryItem(state, 'brass_lens');
        state.flags.installedLens = true;
        api.sound.playMechanism();
        say(
          api,
          'The Brass Lens seats into the central mount with a soft click. The ' +
            'gilded rings shiver, then hum to life, turning toward Crescent-High.'
        );
        return;
      }
      if (state.flags.installedLens) {
        say(
          api,
          'The Orrery turns slowly, the Brass Lens catching the starlight and ' +
            'throwing it around the dome in thin gold arcs.'
        );
        return;
      }
      say(
        api,
        'The Grand Tide-Orrery stands still, its central mount empty. It wants ' +
          'a lens — the Brass Lens, if the pier winch still holds it.'
      );
    },
  },
  {
    id: 'bell',
    name: 'Resonance Bell',
    x: 960,
    y: 250,
    w: 100,
    h: 130,
    verb: (state) =>
      state.selectedItemId === 'silver_tuning_fork'
        ? 'Use Silver Tuning Fork'
        : 'Examine',
    action(api) {
      const { state } = api;
      if (state.selectedItemId === 'silver_tuning_fork') {
        if (!state.flags.installedLens) {
          say(
            api,
            'I strike the fork — a pure note — but the bell stays silent. The ' +
              'Orrery has no lens yet, and the bell will not answer an empty dome.'
          );
          return;
        }
        removeInventoryItem(state, 'silver_tuning_fork');
        state.flags.beaconLit = true;
        api.sound.playVictoryBell();
        api.win();
        return;
      }
      say(
        api,
        'The Resonance Bell hangs in the dark, waiting for the right pitch. ' +
          'The logbook said the fork knows it.'
      );
    },
  },
  {
    id: 'desk',
    name: 'Cartographer’s Desk',
    x: 740,
    y: 380,
    w: 130,
    h: 80,
    verb: (state) => (state.flags.tookFork ? 'Examine' : 'Search'),
    action(api) {
      const { state } = api;
      if (!state.flags.tookFork) {
        state.flags.tookFork = true;
        addInventoryItem(state, 'silver_tuning_fork');
        api.sound.playPickup();
        say(
          api,
          'Tucked beneath the star-charts: a Silver Tuning Fork, still humming ' +
            'faintly. It rings at the exact pitch of the Resonance Bell.'
        );
        return;
      }
      say(
        api,
        'Star-charts, a dry inkwell, and the dent where the tuning fork lay.'
      );
    },
  },
];

// ---------------------------------------------------------------------------
// Scene table
// ---------------------------------------------------------------------------

export const SCENES = {
  courtyard: {
    id: 'courtyard',
    name: 'Cliffside Courtyard',
    walkBounds: { minX: 120, maxX: 1160, minY: 480, maxY: 640 },
    playerStart: { x: 340, y: 525 },
    keeperPos: { x: 450, y: 455 },
    hotspots: courtyardHotspots,
    draw: drawCourtyard,
  },
  pier: {
    id: 'pier',
    name: 'Kelp-Drowned Pier',
    walkBounds: { minX: 140, maxX: 1140, minY: 436, maxY: 466 },
    playerStart: { x: 640, y: 460 },
    keeperPos: null,
    hotspots: pierHotspots,
    draw: drawPier,
  },
  dome: {
    id: 'dome',
    name: 'The Astrolabe Dome',
    walkBounds: { minX: 120, maxX: 1160, minY: 480, maxY: 640 },
    playerStart: { x: 615, y: 470 },
    keeperPos: null,
    hotspots: domeHotspots,
    draw: drawDome,
  },
};
