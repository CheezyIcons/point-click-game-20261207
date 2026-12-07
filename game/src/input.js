// Pointer & keyboard input controller: contextual hover pill, click-to-walk/use, and keyboard navigation.

import { ITEMS } from './inventory.js';
import { SCENES } from './scenes.js';

export function setupInput(canvas, state, actions) {
  const hoverPill = document.getElementById('hover-pill');
  const hoverVerb = document.getElementById('hover-verb');
  const hoverName = document.getElementById('hover-name');
  const heldKeys = new Set();

  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const drawW = 1280 * scale;
    const drawH = 720 * scale;
    const offsetX = rect.left + (rect.width - drawW) / 2;
    const offsetY = rect.top + (rect.height - drawH) / 2;
    return {
      x: (clientX - offsetX) / scale,
      y: (clientY - offsetY) / scale,
      rect,
      scale,
      offsetX,
      offsetY,
    };
  }

  function findHotspotAt(x, y) {
    const scene = SCENES[state.sceneId];
    for (let i = scene.hotspots.length - 1; i >= 0; i--) {
      const hs = scene.hotspots[i];
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        return hs;
      }
    }
    return null;
  }

  function updateHoverPill(hs) {
    if (!hoverPill || !hoverVerb || !hoverName) return;
    if (!hs || !state.started || actions.isModalOpen()) {
      hoverPill.classList.add('hidden');
      canvas.style.cursor = 'default';
      return;
    }

    const verb = state.selectedItemId
      ? `Use ${ITEMS[state.selectedItemId]?.name ?? 'Item'}`
      : hs.verb(state);
    hoverVerb.textContent = verb;
    hoverName.textContent = hs.name;

    const wrap = canvas.parentElement.getBoundingClientRect();
    const cRect = canvas.getBoundingClientRect();
    const scale = Math.min(cRect.width / 1280, cRect.height / 720);
    const ox = cRect.left - wrap.left + (cRect.width - 1280 * scale) / 2;
    const oy = cRect.top - wrap.top + (cRect.height - 720 * scale) / 2;

    const px = ox + (hs.x + hs.w / 2) * scale;
    const py = oy + Math.max(44, hs.y) * scale;

    hoverPill.style.left = `${px}px`;
    hoverPill.style.top = `${py}px`;
    hoverPill.classList.remove('hidden');
    canvas.style.cursor = state.selectedItemId ? 'crosshair' : 'pointer';
  }

  canvas.addEventListener('mousemove', (e) => {
    if (!state.started || actions.isModalOpen()) {
      state.hoveredHotspotId = null;
      updateHoverPill(null);
      return;
    }
    const { x, y } = clientToCanvas(e.clientX, e.clientY);
    const hs = findHotspotAt(x, y);
    state.hoveredHotspotId = hs ? hs.id : null;
    updateHoverPill(hs);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoveredHotspotId = null;
    updateHoverPill(null);
  });

  canvas.addEventListener('click', (e) => {
    if (!state.started || actions.isModalOpen()) return;
    if (actions.dialogue.active) {
      actions.dialogue.advance();
      return;
    }
    const { x, y } = clientToCanvas(e.clientX, e.clientY);
    const hs = findHotspotAt(x, y);
    if (hs) {
      actions.interactWithHotspot(hs);
      return;
    }
    const bounds = SCENES[state.sceneId].walkBounds;
    const tx = Math.max(bounds.minX, Math.min(bounds.maxX, x));
    const ty = Math.max(bounds.minY, Math.min(bounds.maxY, y));
    actions.walkTo(tx, ty, null);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
      e.preventDefault();
      actions.toggleJournal();
      return;
    }
    if (e.key === 'Escape') {
      if (actions.dialogue.active) {
        actions.dialogue.close();
      } else if (state.selectedItemId) {
        state.selectedItemId = null;
        actions.refreshUI();
      } else if (actions.isJournalOpen()) {
        actions.toggleJournal();
      }
      return;
    }
    if (!state.started || actions.isModalOpen()) {
      if (e.key === 'Enter' && !state.started) {
        actions.startGame();
      }
      return;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      if (actions.dialogue.active) {
        e.preventDefault();
        actions.dialogue.advance();
        return;
      }
      const scene = SCENES[state.sceneId];
      const hs =
        scene.hotspots.find((h) => h.id === state.hoveredHotspotId) ??
        scene.hotspots[state.kbdHotspotIndex];
      if (hs) {
        e.preventDefault();
        actions.interactWithHotspot(hs);
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const scene = SCENES[state.sceneId];
      const delta = e.shiftKey ? -1 : 1;
      state.kbdHotspotIndex =
        (state.kbdHotspotIndex + delta + scene.hotspots.length) % scene.hotspots.length;
      const hs = scene.hotspots[state.kbdHotspotIndex];
      state.hoveredHotspotId = hs.id;
      updateHoverPill(hs);
      return;
    }

    if (e.key.toLowerCase() === 'h') {
      actions.toggleHotspots();
      return;
    }
    if (e.key.toLowerCase() === 'm') {
      actions.toggleSound();
      return;
    }
    if (/^[1-5]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      const itemId = state.inventory[idx];
      if (itemId) actions.selectInventoryItem(itemId);
      return;
    }

    heldKeys.add(e.key.toLowerCase());
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(e.key.toLowerCase());
  });

  return {
    getHeldKeys: () => heldKeys,
    refreshHover: () => {
      const scene = SCENES[state.sceneId];
      const hs = scene.hotspots.find((h) => h.id === state.hoveredHotspotId) ?? null;
      updateHoverPill(hs);
    },
  };
}
