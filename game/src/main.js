// Bootstrapper and game loop for The Tide-Glass Observatory.
// Wires the DOM shell (top bar, canvas, dialogue panel, overlays, satchel)
// to the scene table, the dialogue controller and the input controller,
// then runs the frame loop: walk the player, type the dialogue, paint
// the scene, the Keeper, Maren, and the hotspot auras.
//
// The state object is created once and never replaced — the input
// controller closes over it — so "Play Again" resets it in place.

import { createInitialState, getJournalNotes } from './state.js';
import { paintHotspotAura } from './painter.js';
import { drawMaren, drawBramwell } from './characters.js';
import { DialogueController } from './dialogue.js';
import { sound } from './audio.js';
import { SCENES } from './scenes.js';
import { ITEMS, itemUseHint } from './inventory.js';
import { setupInput } from './input.js';

const CANVAS_W = 1280;
const CANVAS_H = 720;
const WALK_SPEED = 210;
const STEP_INTERVAL_MS = 380;

// ---------- DOM ----------

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const sceneBadge = document.getElementById('scene-badge');
const btnHotspots = document.getElementById('btn-hotspots');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');
const btnStart = document.getElementById('btn-start');
const btnCloseJournal = document.getElementById('btn-close-journal');
const btnReplay = document.getElementById('btn-replay');
const titleOverlay = document.getElementById('title-overlay');
const journalOverlay = document.getElementById('journal-overlay');
const victoryOverlay = document.getElementById('victory-overlay');
const journalNotes = document.getElementById('journal-notes');
const victoryStats = document.getElementById('victory-stats');
const inventorySlots = document.getElementById('inventory-slots');
const activeItemHint = document.getElementById('active-item-hint');

// ---------- State ----------

const state = createInitialState();
const dialogue = new DialogueController();
let lastStepAt = 0;
let loopStartMs = performance.now();

// ---------- UI ----------

function isModalOpen() {
  return (
    !titleOverlay.classList.contains('hidden') ||
    !journalOverlay.classList.contains('hidden') ||
    !victoryOverlay.classList.contains('hidden')
  );
}

function isJournalOpen() {
  return !journalOverlay.classList.contains('hidden');
}

function refreshUI() {
  const scene = SCENES[state.sceneId];
  sceneBadge.textContent = scene.name;
  btnSound.textContent = sound.enabled ? 'Sound: On' : 'Sound: Off';
  btnHotspots.classList.toggle('active', state.highlightHotspots);

  // Satchel: items in satchel order, empty slots after them.
  inventorySlots.innerHTML = '';
  for (let slot = 0; slot < 5; slot++) {
    const itemId = state.inventory[slot];
    if (!itemId) {
      const empty = document.createElement('div');
      empty.className = 'inv-slot empty';
      empty.textContent = String(slot + 1);
      inventorySlots.appendChild(empty);
      continue;
    }
    const item = ITEMS[itemId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-slot';
    if (state.selectedItemId === itemId) btn.classList.add('selected');
    btn.title = item.blurb;
    const icon = document.createElement('span');
    icon.className = 'inv-icon';
    icon.textContent = item.icon;
    const meta = document.createElement('span');
    meta.className = 'inv-meta';
    const name = document.createElement('span');
    name.className = 'inv-name';
    name.textContent = item.name;
    const key = document.createElement('span');
    key.className = 'inv-key';
    key.textContent = `Key ${slot + 1}`;
    meta.append(name, key);
    btn.append(icon, meta);
    btn.addEventListener('click', () => selectInventoryItem(itemId));
    inventorySlots.appendChild(btn);
  }

  if (state.selectedItemId) {
    activeItemHint.textContent = itemUseHint(state.selectedItemId);
    activeItemHint.classList.add('using');
  } else {
    activeItemHint.textContent = 'Select an item to use on the scene';
    activeItemHint.classList.remove('using');
  }

  // The hover pill freezes while a dialogue is open: it keeps showing the
  // verb from the moment of the click (e.g. "Use Brass Oil Flask") instead
  // of flipping to the post-action verb underneath the dialogue.
  if (!dialogue.active) {
    input.refreshHover();
  }
}

function toggleJournal() {
  if (isJournalOpen()) {
    journalOverlay.classList.add('hidden');
    return;
  }
  journalNotes.innerHTML = '';
  for (const note of getJournalNotes(state)) {
    const li = document.createElement('li');
    li.textContent = note;
    journalNotes.appendChild(li);
  }
  journalOverlay.classList.remove('hidden');
  sound.playBlip(360);
}

function toggleHotspots() {
  state.highlightHotspots = !state.highlightHotspots;
  refreshUI();
}

function toggleSound() {
  sound.toggle();
  sound.ensureContext();
  refreshUI();
}

function selectInventoryItem(itemId) {
  state.selectedItemId =
    state.selectedItemId === itemId ? null : itemId;
  sound.playBlip(480);
  refreshUI();
}

// ---------- Scenes & story ----------

function goTo(sceneId) {
  const scene = SCENES[sceneId];
  if (!scene) return;
  state.sceneId = sceneId;
  state.player.x = scene.playerStart.x;
  state.player.y = scene.playerStart.y;
  state.player.targetX = scene.playerStart.x;
  state.player.targetY = scene.playerStart.y;
  state.player.walking = false;
  state.kbdHotspotIndex = -1;
  state.hoveredHotspotId = null;
  sound.playBlip(330);
  refreshUI();
}

function startGame() {
  if (state.started) return;
  state.started = true;
  state.stats.startTimeMs = Date.now();
  titleOverlay.classList.add('hidden');
  sound.ensureContext();
  refreshUI();
}

function win() {
  state.won = true;
  const elapsedSec = Math.max(
    1,
    Math.round((Date.now() - state.stats.startTimeMs) / 1000)
  );
  victoryStats.innerHTML = '';
  const stats = [
    ['Time', `${elapsedSec}s`],
    ['Clues Found', `${state.stats.cluesFound}/7`],
    ['Interactions', String(state.stats.interactions)],
  ];
  for (const [label, value] of stats) {
    const chip = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = `${label}: `;
    chip.append(strong, document.createTextNode(value));
    victoryStats.appendChild(chip);
  }
  victoryOverlay.classList.remove('hidden');
  refreshUI();
}

function replay() {
  // Reset in place: the input controller holds this same object.
  const fresh = createInitialState();
  for (const key of Object.keys(fresh)) {
    state[key] = fresh[key];
  }
  state.started = true;
  state.stats.startTimeMs = Date.now();
  victoryOverlay.classList.add('hidden');
  journalOverlay.classList.add('hidden');
  loopStartMs = performance.now();
  refreshUI();
}

function walkTo(tx, ty) {
  const bounds = SCENES[state.sceneId].walkBounds;
  const cx = Math.max(bounds.minX, Math.min(bounds.maxX, tx));
  const cy = Math.max(bounds.minY, Math.min(bounds.maxY, ty));
  const player = state.player;
  player.targetX = cx;
  player.targetY = cy;
  if (Math.abs(cx - player.x) > 4 || Math.abs(cy - player.y) > 4) {
    player.facing = cx >= player.x ? 1 : -1;
    player.walking = true;
  }
}

function interactWithHotspot(hs) {
  if (!state.started || state.won) return;
  state.stats.interactions += 1;
  // Maren stays where she is: she walks only on empty-ground clicks and
  // WASD, so talking to the Keeper never parks her on top of him.
  const api = {
    state,
    dialogue,
    refreshUI,
    goTo,
    win,
    sound,
  };
  hs.action(api);
  // Refresh at once: an item spent or found by this action must already
  // show in the satchel while its dialogue is still open.
  refreshUI();
}

// ---------- Input ----------

const actions = {
  isModalOpen,
  isJournalOpen,
  dialogue,
  interactWithHotspot,
  walkTo,
  toggleJournal,
  startGame,
  toggleHotspots,
  toggleSound,
  selectInventoryItem,
  refreshUI,
};

const input = setupInput(canvas, state, actions);

// ---------- Buttons ----------

btnStart.addEventListener('click', () => {
  sound.playBlip(520);
  startGame();
});
btnHelp.addEventListener('click', toggleJournal);
btnCloseJournal.addEventListener('click', toggleJournal);
btnHotspots.addEventListener('click', toggleHotspots);
btnSound.addEventListener('click', toggleSound);
btnReplay.addEventListener('click', () => {
  sound.playBlip(520);
  replay();
});

// ---------- Frame loop ----------

function stepPlayer(dtMs, heldKeys) {
  const player = state.player;
  const bounds = SCENES[state.sceneId].walkBounds;
  let dx = 0;
  let dy = 0;

  if (heldKeys.has('a') || heldKeys.has('arrowleft')) dx -= 1;
  if (heldKeys.has('d') || heldKeys.has('arrowright')) dx += 1;
  if (heldKeys.has('w') || heldKeys.has('arrowup')) dy -= 1;
  if (heldKeys.has('s') || heldKeys.has('arrowdown')) dy += 1;

  if (dx !== 0 || dy !== 0) {
    // Keyboard walking overrides a click destination.
    const len = Math.hypot(dx, dy);
    const step = (WALK_SPEED * dtMs) / 1000;
    player.x = Math.max(
      bounds.minX,
      Math.min(bounds.maxX, player.x + (dx / len) * step)
    );
    player.y = Math.max(
      bounds.minY,
      Math.min(bounds.maxY, player.y + (dy / len) * step)
    );
    player.targetX = player.x;
    player.targetY = player.y;
    player.facing = dx < 0 ? -1 : dx > 0 ? 1 : player.facing;
    player.walking = true;
    player.walkPhase += dtMs / 90;
  } else if (player.walking) {
    const ddx = player.targetX - player.x;
    const ddy = player.targetY - player.y;
    const dist = Math.hypot(ddx, ddy);
    const step = (WALK_SPEED * dtMs) / 1000;
    if (dist <= step + 2) {
      player.x = player.targetX;
      player.y = player.targetY;
      player.walking = false;
    } else {
      player.x += (ddx / dist) * step;
      player.y += (ddy / dist) * step;
      player.facing = ddx < 0 ? -1 : 1;
      player.walkPhase += dtMs / 90;
    }
  }

  if (player.walking) {
    const now = performance.now();
    if (now - lastStepAt >= STEP_INTERVAL_MS) {
      lastStepAt = now;
      sound.playStep();
    }
  }
}

let lastFrameMs = performance.now();

function frame(now) {
  const dtMs = Math.min(64, now - lastFrameMs);
  lastFrameMs = now;
  const timeSec = (now - loopStartMs) / 1000;

  if (state.started && !state.won) {
    stepPlayer(dtMs, input.getHeldKeys());
  }
  dialogue.update(now);

  // Paint: scene, Keeper, Maren, then the hotspot auras on top.
  const scene = SCENES[state.sceneId];
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  scene.draw(ctx, state, timeSec);
  if (scene.keeperPos) {
    drawBramwell(ctx, scene.keeperPos.x, scene.keeperPos.y, timeSec);
  }
  drawMaren(ctx, state.player, timeSec);
  for (const hs of scene.hotspots) {
    paintHotspotAura(
      ctx,
      hs,
      hs.id === state.hoveredHotspotId,
      state.highlightHotspots,
      timeSec
    );
  }

  requestAnimationFrame(frame);
}

// ---------- Boot ----------

refreshUI();
requestAnimationFrame(frame);

// A small handle for automated play-testing and screenshots.
// It changes nothing about the game itself.
window.__tideglass = { state, SCENES, actions, goTo, startGame, win };
