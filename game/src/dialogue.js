// Branching dialogue system, typewriter reveal, and Keeper Bramwell's memory-aware conversations.

import { sound } from './audio.js';

export class DialogueController {
  constructor() {
    this.panel = document.getElementById('dialogue-panel');
    this.speakerEl = document.getElementById('dialogue-speaker');
    this.textEl = document.getElementById('dialogue-text');
    this.choicesEl = document.getElementById('dialogue-choices');

    this.active = false;
    this.fullText = '';
    this.shownChars = 0;
    this.lastTick = 0;
    this.choices = null;
    this.onDone = null;

    if (this.panel) {
      this.panel.addEventListener('click', (e) => {
        if (e.target.closest('.choice-btn')) return;
        this.advance();
      });
    }
  }

  show(speaker, text, choices = null, onDone = null) {
    if (!this.panel) return;
    this.active = true;
    this.fullText = text;
    this.shownChars = 0;
    this.lastTick = performance.now();
    this.choices = choices;
    this.onDone = onDone;

    this.speakerEl.textContent = speaker;
    this.textEl.textContent = '';
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.add('hidden');
    this.panel.classList.remove('hidden');
    sound.playBlip(speaker === 'Keeper Bramwell' ? 270 : 410);
  }

  update(now) {
    if (!this.active) return;
    if (this.shownChars < this.fullText.length) {
      const elapsed = now - this.lastTick;
      if (elapsed >= 16) {
        const step = Math.max(1, Math.floor(elapsed / 16));
        this.shownChars = Math.min(this.fullText.length, this.shownChars + step);
        this.textEl.textContent = this.fullText.slice(0, this.shownChars);
        this.lastTick = now;
        if (this.shownChars >= this.fullText.length) {
          this.renderChoices();
        }
      }
    }
  }

  renderChoices() {
    if (!this.choices || this.choices.length === 0) return;
    this.choicesEl.innerHTML = '';
    for (const choice of this.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        sound.playBlip(480);
        choice.onSelect();
      });
      this.choicesEl.appendChild(btn);
    }
    this.choicesEl.classList.remove('hidden');
  }

  advance() {
    if (!this.active) return false;
    if (this.shownChars < this.fullText.length) {
      this.shownChars = this.fullText.length;
      this.textEl.textContent = this.fullText;
      this.renderChoices();
      return true;
    }
    if (this.choices && this.choices.length > 0) {
      return true;
    }
    this.close();
    return true;
  }

  close() {
    this.active = false;
    this.choices = null;
    if (this.panel) this.panel.classList.add('hidden');
    if (this.onDone) {
      const cb = this.onDone;
      this.onDone = null;
      cb();
    }
  }
}

export function openBramwellDialogue(state, dialogue, refreshUI) {
  state.flags.talkedBramwell = true;

  let greeting =
    'Evening, Maren. The Tide-Glass Beacon went dark at dusk—without it, the harbor ships will miss Fenwick Reef.';
  if (state.flags.unlockedDome) {
    greeting =
      'The Oak Door stands open! Hurry up to the Astrolabe Dome—seat the Brass Lens in the Orrery and strike the Resonance Bell.';
  } else if (state.flags.oiledWinch) {
    greeting =
      'You freed the pier winch and recovered the Brass Lens! Now slot the Salt-Glass Prism into the courtyard sundial.';
  } else if (state.flags.examinedSundial) {
    greeting =
      'Ah, you\'ve already seen the empty socket on the Tide-Sundial, haven\'t you?';
  } else if (state.flags.openedChest) {
    greeting =
      'Good eye finding my Brass Oil Flask in that chest. Salt-rust has seized the winch down on the pier.';
  }

  const askSundial = () => {
    dialogue.show(
      'Keeper Bramwell',
      'The Oak Door is counterweighted by the Tide-Sundial. Slot the Salt-Glass Prism into its pedestal to unseal the dome.',
      [
        { label: 'Where did the Salt-Glass Prism go?', onSelect: askPrism },
        { label: 'Back', onSelect: () => openBramwellDialogue(state, dialogue, refreshUI) },
      ]
    );
  };

  const askPrism = () => {
    dialogue.show(
      'Keeper Bramwell',
      'A rogue swell washed it down the Sea-Gate steps to the Kelp-Drowned Pier. Look near the glowing tide-pool—and bring oil for the winch!',
      [
        { label: 'What about inside the Dome?', onSelect: askDome },
        { label: 'I\'ll head down to the pier.', onSelect: () => dialogue.close() },
      ]
    );
  };

  const askDome = () => {
    const chartNote = state.flags.readLogbook
      ? 'You already found my skiff logbook—good. Seat the Brass Lens in the Grand Orrery, then strike the Resonance Bell with the Silver Tuning Fork.'
      : 'My logbook in the moored skiff notes the sequence: seat the Brass Lens in the Grand Orrery, then wake the Resonance Bell.';
    dialogue.show('Keeper Bramwell', chartNote, [
      { label: 'Thank you, Keeper.', onSelect: () => dialogue.close() },
    ]);
  };

  dialogue.show('Keeper Bramwell', greeting, [
    { label: 'How do I unseal the Observatory door?', onSelect: askSundial },
    { label: 'Where is the Salt-Glass Prism?', onSelect: askPrism },
    { label: 'What do I do inside the Dome?', onSelect: askDome },
    { label: 'Leave', onSelect: () => dialogue.close() },
  ]);
  refreshUI();
}
