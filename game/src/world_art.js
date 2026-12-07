// Hand-painted scenes for The Tide-Glass Observatory.
// Every scene is drawn fresh from canvas primitives — twilight gradients,
// seeded cloud and star fields, masonry, gold leaf and lantern bloom —
// so the game needs no image files at all and runs fully offline.
//
// The canvas is 1280 x 720. Hotspot rectangles in scenes.js are drawn to
// match the painted elements here: the sea-gate arch, the sundial, the
// oak door, the chest, the pier winch, the skiff, the orrery, the bell
// and the desk all sit inside their hotspot bounds.

import {
  seededRand,
  paintTwilightSky,
  paintGlow,
  paintCobbleGround,
  paintAmbientParticles,
} from './painter.js';

const W = 1280;
const H = 720;

// A pale diagonal moonbeam, laid over the sky before the architecture.
function paintMoonbeam(ctx) {
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(-0.42);
  const beam = ctx.createLinearGradient(0, -260, 0, 60);
  beam.addColorStop(0, 'rgba(240, 226, 180, 0.10)');
  beam.addColorStop(1, 'rgba(240, 226, 180, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(-260, -300, 420, 900);
  ctx.restore();
}

// A low stone wall line where the cliff meets the sea air.
function paintCliffEdge(ctx, y, seed) {
  const rand = seededRand(seed);
  ctx.save();
  ctx.fillStyle = '#1b2637';
  ctx.fillRect(0, y, W, 4);
  for (let i = 0; i < 26; i++) {
    const bx = rand() * W;
    const bw = 26 + rand() * 54;
    ctx.fillStyle = `rgba(38, 52, 70, ${0.5 + rand() * 0.4})`;
    ctx.beginPath();
    ctx.roundRect(bx, y + 2, bw, 5 + rand() * 7, 3);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Cliffside Courtyard
// ---------------------------------------------------------------------------

function paintObservatoryTower(ctx, timeSec) {
  // Main tower body, right of centre, rising out of the cobbles.
  const towerGrad = ctx.createLinearGradient(760, 0, 1010, 0);
  towerGrad.addColorStop(0, '#232f45');
  towerGrad.addColorStop(0.5, '#2e3d57');
  towerGrad.addColorStop(1, '#1c2739');
  ctx.fillStyle = towerGrad;
  ctx.beginPath();
  ctx.moveTo(772, 560);
  ctx.lineTo(772, 210);
  ctx.quadraticCurveTo(772, 186, 800, 186);
  ctx.lineTo(972, 186);
  ctx.quadraticCurveTo(1000, 186, 1000, 210);
  ctx.lineTo(1000, 560);
  ctx.closePath();
  ctx.fill();

  // Stone courses on the tower face.
  ctx.save();
  ctx.strokeStyle = 'rgba(10, 16, 26, 0.5)';
  ctx.lineWidth = 1.4;
  for (let y = 230; y < 550; y += 34) {
    ctx.beginPath();
    ctx.moveTo(776, y);
    ctx.lineTo(996, y);
    ctx.stroke();
  }
  ctx.restore();

  // The great gold dome.
  const domeGrad = ctx.createLinearGradient(790, 60, 985, 200);
  domeGrad.addColorStop(0, '#f6d68a');
  domeGrad.addColorStop(0.45, '#d9a75a');
  domeGrad.addColorStop(1, '#8a5f22');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(886, 196, 116, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5e4218';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dome ribs and finial.
  ctx.save();
  ctx.strokeStyle = 'rgba(94, 66, 24, 0.65)';
  ctx.lineWidth = 2;
  for (const dx of [-58, 0, 58]) {
    ctx.beginPath();
    ctx.moveTo(886 + dx, 196);
    ctx.quadraticCurveTo(886 + dx * 1.25, 120, 886, 82);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2cb85';
  ctx.beginPath();
  ctx.arc(886, 78, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  paintGlow(ctx, 886, 96, 60, 'rgba(242, 203, 133, 0.16)');

  // Round window above the door, faintly lit.
  const wink = 0.5 + 0.5 * Math.sin(timeSec * 0.9);
  ctx.fillStyle = `rgba(255, 214, 130, ${0.55 + wink * 0.2})`;
  ctx.beginPath();
  ctx.arc(886, 268, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(886 - 17, 268);
  ctx.lineTo(886 + 17, 268);
  ctx.moveTo(886, 251);
  ctx.lineTo(886, 285);
  ctx.stroke();
  paintGlow(ctx, 886, 268, 44, 'rgba(255, 205, 110, 0.22)');

  // The Observatory Oak Door, arched, iron-bound, gold knob.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(802, 440);
  ctx.lineTo(802, 372);
  ctx.quadraticCurveTo(802, 322, 847, 322);
  ctx.quadraticCurveTo(892, 322, 892, 372);
  ctx.lineTo(892, 440);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 14, 8, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(802, 392);
  ctx.lineTo(892, 392);
  ctx.moveTo(847, 322);
  ctx.lineTo(847, 440);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f2cb85';
  ctx.beginPath();
  ctx.arc(872, 408, 6, 0, Math.PI * 2);
  ctx.fill();
  paintGlow(ctx, 872, 408, 26, 'rgba(242, 203, 133, 0.3)');
}

function paintSeaGate(ctx, timeSec) {
  // The dark sea-gate arch on the far left, steps down to the pier.
  ctx.fillStyle = '#1a2436';
  ctx.beginPath();
  ctx.moveTo(150, 440);
  ctx.lineTo(150, 330);
  ctx.quadraticCurveTo(150, 288, 212, 288);
  ctx.quadraticCurveTo(274, 288, 274, 330);
  ctx.lineTo(274, 440);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0a101c';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner passage, teal sea-light from below.
  ctx.fillStyle = '#0c1a26';
  ctx.beginPath();
  ctx.moveTo(168, 440);
  ctx.lineTo(168, 340);
  ctx.quadraticCurveTo(168, 306, 212, 306);
  ctx.quadraticCurveTo(256, 306, 256, 340);
  ctx.lineTo(256, 440);
  ctx.closePath();
  ctx.fill();
  paintGlow(ctx, 212, 420, 46, 'rgba(102, 217, 207, 0.20)');

  // Worn steps inside the gate.
  ctx.fillStyle = '#2c3a50';
  for (let i = 0; i < 4; i++) {
    const sy = 396 + i * 11;
    ctx.beginPath();
    ctx.roundRect(176 + i * 3, sy, 72 - i * 6, 9, 3);
    ctx.fill();
  }
}

function paintSundial(ctx, state, timeSec) {
  // Stone pedestal with a triangular gnomon; the prism socket on top.
  const lit = state.flags.unlockedDome;
  ctx.fillStyle = '#39465c';
  ctx.beginPath();
  ctx.roundRect(580, 452, 56, 40, 5);
  ctx.fill();
  ctx.strokeStyle = '#141b28';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4a5a74';
  ctx.beginPath();
  ctx.moveTo(568, 452);
  ctx.lineTo(648, 452);
  ctx.lineTo(634, 424);
  ctx.lineTo(582, 424);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // The dial plate and its shadow-casting triangle.
  ctx.fillStyle = lit ? '#8fd8d2' : '#c8b98f';
  ctx.beginPath();
  ctx.ellipse(608, 424, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#141b28';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#2b3648';
  ctx.beginPath();
  ctx.moveTo(608, 424);
  ctx.lineTo(592, 406);
  ctx.lineTo(620, 412);
  ctx.closePath();
  ctx.fill();

  if (lit) {
    const pulse = 0.6 + 0.4 * Math.sin(timeSec * 2.2);
    paintGlow(ctx, 608, 414, 52, `rgba(102, 217, 207, ${0.34 * pulse})`);
  }
}

function paintDriftwoodChest(ctx, state, timeSec) {
  // A salt-worn chest of driftwood planks, banded in iron.
  const open = state.flags.openedChest;
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(924, 448, 122, 52, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Plank seams and iron bands.
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(924, 468);
  ctx.lineTo(1046, 468);
  ctx.moveTo(924, 484);
  ctx.lineTo(1046, 484);
  ctx.stroke();
  ctx.strokeStyle = '#3c3f46';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(950, 448);
  ctx.lineTo(950, 500);
  ctx.moveTo(1020, 448);
  ctx.lineTo(1020, 500);
  ctx.stroke();
  ctx.restore();

  // Lid: shut, or tipped open with a warm glow spilling out.
  ctx.fillStyle = '#7d5738';
  ctx.beginPath();
  if (open) {
    ctx.moveTo(924, 448);
    ctx.lineTo(1046, 448);
    ctx.lineTo(1046, 424);
    ctx.lineTo(1002, 404);
    ctx.lineTo(924, 424);
    ctx.closePath();
  } else {
    ctx.roundRect(924, 424, 122, 26, 10);
  }
  ctx.fill();
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (open) {
    paintGlow(ctx, 985, 436, 44, 'rgba(255, 205, 110, 0.34)');
  }

  // Brass clasp.
  ctx.fillStyle = '#d9a75a';
  ctx.beginPath();
  ctx.roundRect(978, 440, 14, 12, 3);
  ctx.fill();
}

export function drawCourtyard(ctx, state, timeSec) {
  paintTwilightSky(ctx, W, H, '#0b1727', '#16283f', '#2c4a63', 101);
  paintMoonbeam(ctx);
  paintCliffEdge(ctx, 468, 77);
  paintObservatoryTower(ctx, timeSec);
  paintSeaGate(ctx, timeSec);
  paintCobbleGround(ctx, 0, 470, W, 250, 303);
  paintSundial(ctx, state, timeSec);
  paintDriftwoodChest(ctx, state, timeSec);

  // A standing lantern near the Keeper, warm against the blue night.
  paintGlow(ctx, 512, 430, 52, 'rgba(255, 198, 96, 0.28)');
  ctx.fillStyle = '#ffd57a';
  ctx.beginPath();
  ctx.roundRect(505, 416, 14, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#3b2812';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  paintAmbientParticles(ctx, W, H, timeSec);
}

// ---------------------------------------------------------------------------
// Kelp-Drowned Pier
// ---------------------------------------------------------------------------

function paintSea(ctx, timeSec) {
  const seaGrad = ctx.createLinearGradient(0, 240, 0, H);
  seaGrad.addColorStop(0, '#12283e');
  seaGrad.addColorStop(0.5, '#0d2033');
  seaGrad.addColorStop(1, '#081423');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 240, W, H - 240);

  // Slow wave strokes, shimmering with the clock.
  ctx.save();
  for (let row = 0; row < 9; row++) {
    const wy = 268 + row * 48;
    const drift = Math.sin(timeSec * 0.7 + row * 1.3) * 14;
    ctx.strokeStyle = `rgba(90, 140, 175, ${0.16 - row * 0.012})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 26) {
      const yy = wy + Math.sin((x + drift * 8) * 0.02 + row) * 5;
      if (x === -20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function paintPierDeck(ctx) {
  // The plank walkway across the middle of the frame.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(120, 428, 1040, 44);
  ctx.save();
  ctx.strokeStyle = 'rgba(24, 14, 6, 0.75)';
  ctx.lineWidth = 2;
  for (let x = 120; x < 1160; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, 428);
    ctx.lineTo(x, 472);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240, 200, 130, 0.18)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(120, 432);
  ctx.lineTo(1160, 432);
  ctx.stroke();
  ctx.restore();

  // Support posts sinking into the water.
  ctx.fillStyle = '#4a3420';
  for (const px of [300, 550, 800, 1050]) {
    ctx.beginPath();
    ctx.roundRect(px - 13, 472, 26, 150, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 12, 5, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintCliffSteps(ctx) {
  ctx.fillStyle = '#232f45';
  for (let i = 0; i < 6; i++) {
    const sy = 300 + i * 26;
    ctx.beginPath();
    ctx.roundRect(132 + i * 4, sy, 128 - i * 8, 22, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(8, 13, 22, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function paintTidePool(ctx, state, timeSec) {
  // A glowing tide-pool shrine, bright until the prism is taken.
  const taken = state.flags.tookPrism;
  const pulse = 0.6 + 0.4 * Math.sin(timeSec * 1.8);
  ctx.fillStyle = taken ? '#12283a' : '#0f2f3d';
  ctx.beginPath();
  ctx.ellipse(435, 418, 56, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d5a70';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!taken) {
    paintGlow(ctx, 435, 412, 58, `rgba(102, 217, 207, ${0.4 * pulse})`);
    ctx.fillStyle = 'rgba(140, 230, 220, 0.85)';
    ctx.beginPath();
    ctx.ellipse(435, 412, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWinch(ctx, state, timeSec) {
  // Barnacle-crusted winch: iron frame, spoked wheel, coiled rope.
  const oiled = state.flags.oiledWinch;
  ctx.fillStyle = '#2a2f38';
  ctx.beginPath();
  ctx.roundRect(566, 356, 118, 116, 8);
  ctx.fill();
  ctx.strokeStyle = '#10141c';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // The wheel, slowly turning once the gears are oiled.
  const angle = oiled ? timeSec * 0.8 : 0.35;
  ctx.save();
  ctx.translate(625, 408);
  ctx.rotate(angle);
  ctx.strokeStyle = oiled ? '#c9a35a' : '#7d7466';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.restore();

  // Rope coil and barnacle flecks.
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(600, 452, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(190, 200, 205, 0.5)';
  const rand = seededRand(55);
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(572 + rand() * 106, 362 + rand() * 100, 1.6 + rand() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (oiled) {
    paintGlow(ctx, 625, 408, 54, 'rgba(242, 203, 133, 0.22)');
  }
}

function paintSkiff(ctx, timeSec) {
  // The moored skiff, lantern lit, bobbing on the swell.
  const bob = Math.sin(timeSec * 1.1) * 3;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = '#5d4128';
  ctx.beginPath();
  ctx.moveTo(862, 428);
  ctx.quadraticCurveTo(970, 486, 1078, 428);
  ctx.lineTo(1062, 410);
  ctx.quadraticCurveTo(970, 452, 878, 410);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Gunwale, thwart and a coil of line.
  ctx.fillStyle = '#7d5738';
  ctx.fillRect(880, 414, 184, 8);
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(958, 428, 10, 22);
  ctx.strokeStyle = '#a8895a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(1010, 424, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Mast lantern, the only warm light on the pier.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(972, 414);
  ctx.lineTo(972, 372);
  ctx.stroke();
  paintGlow(ctx, 972, 366, 40, 'rgba(255, 198, 96, 0.4)');
  ctx.fillStyle = '#ffd57a';
  ctx.beginPath();
  ctx.roundRect(965, 356, 14, 18, 3);
  ctx.fill();
  ctx.restore();
}

export function drawPier(ctx, state, timeSec) {
  paintTwilightSky(ctx, W, H, '#0a1524', '#14273c', '#1d3a52', 202);
  paintMoonbeam(ctx);
  paintSea(ctx, timeSec);
  paintCliffSteps(ctx);
  paintPierDeck(ctx);
  paintTidePool(ctx, state, timeSec);
  paintWinch(ctx, state, timeSec);
  paintSkiff(ctx, timeSec);
  paintAmbientParticles(ctx, W, H, timeSec, 'rgba(160, 210, 220, 0.4)');
}

// ---------------------------------------------------------------------------
// The Astrolabe Dome
// ---------------------------------------------------------------------------

function paintDomeWall(ctx) {
  const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
  wallGrad.addColorStop(0, '#0c1524');
  wallGrad.addColorStop(0.6, '#101c30');
  wallGrad.addColorStop(1, '#0a1220');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, W, H);

  // Faint stone courses on the interior wall.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1.4;
  for (let y = 90; y < 470; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function paintArchedWindow(ctx, cx, timeSec, seed) {
  // Tall arched window, gold frame, starlit blue glass.
  ctx.fillStyle = '#0a1a2c';
  ctx.beginPath();
  ctx.moveTo(cx - 56, 384);
  ctx.lineTo(cx - 56, 210);
  ctx.quadraticCurveTo(cx - 56, 148, cx, 148);
  ctx.quadraticCurveTo(cx + 56, 148, cx + 56, 210);
  ctx.lineTo(cx + 56, 384);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 3.4;
  ctx.stroke();

  const rand = seededRand(seed);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = `rgba(220, 235, 255, ${0.35 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(cx - 44 + rand() * 88, 168 + rand() * 190, 0.9 + rand() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  paintGlow(ctx, cx, 260, 66, 'rgba(110, 170, 215, 0.14)');
}

function paintOrrery(ctx, state, timeSec) {
  // The Grand Tide-Orrery: gilded rings around a tide-glass orb.
  const installed = state.flags.installedLens;
  const cx = 575;
  const cy = 316;

  ctx.save();
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 74, 96, 0.3 + Math.sin(timeSec * 0.24) * 0.05, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 74, 96, -0.5 - Math.sin(timeSec * 0.18) * 0.05, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 78, 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Mount and pedestal.
  ctx.fillStyle = '#3a2f1c';
  ctx.beginPath();
  ctx.roundRect(cx - 10, cy + 92, 20, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#2c3a50';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 128, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // The tide-glass orb: dim until the lens is seated.
  const glow = installed ? 0.85 : 0.35;
  const pulse = 0.7 + 0.3 * Math.sin(timeSec * 1.6);
  paintGlow(ctx, cx, cy, installed ? 86 : 52, `rgba(102, 230, 215, ${glow * pulse * 0.5})`);
  ctx.fillStyle = installed ? '#8ff0e4' : '#3f7d78';
  ctx.beginPath();
  ctx.arc(cx, cy, installed ? 24 : 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(cx - 7, cy - 8, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintResonanceBell(ctx, state, timeSec) {
  // The great brass bell, hung from a dark beam.
  const ringing = state.flags.beaconLit;
  const sway = ringing ? Math.sin(timeSec * 6) * 0.09 : Math.sin(timeSec * 0.8) * 0.012;
  ctx.save();
  ctx.translate(1010, 250);
  ctx.rotate(sway);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(-52, -6, 104, 10);
  ctx.fillStyle = '#c9a35a';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(34, 4);
  ctx.lineTo(44, 96);
  ctx.quadraticCurveTo(0, 108, -44, 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e5326';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = '#f2cb85';
  ctx.beginPath();
  ctx.arc(0, 108, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ringing) {
    paintGlow(ctx, 1010, 320, 70, 'rgba(255, 214, 130, 0.3)');
  }
}

function paintCartographersDesk(ctx, timeSec) {
  // A work desk: star-charts, inkwell, one guttering candle.
  ctx.fillStyle = '#4a3420';
  ctx.beginPath();
  ctx.roundRect(744, 408, 122, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(752, 422, 10, 40);
  ctx.fillRect(848, 422, 10, 40);

  // Charts and instruments on the desk.
  ctx.fillStyle = '#e8ddc0';
  ctx.save();
  ctx.translate(782, 402);
  ctx.rotate(-0.06);
  ctx.fillRect(-24, -8, 48, 16);
  ctx.restore();
  ctx.fillStyle = '#c9a35a';
  ctx.beginPath();
  ctx.arc(838, 402, 7, 0, Math.PI * 2);
  ctx.fill();

  // Candle flame, flickering.
  const flick = 0.7 + 0.3 * Math.sin(timeSec * 9.3);
  paintGlow(ctx, 812, 388, 30, `rgba(255, 190, 90, ${0.3 * flick})`);
  ctx.fillStyle = '#ffd57a';
  ctx.beginPath();
  ctx.ellipse(812, 388, 4, 7 + flick * 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintStairwellDoor(ctx) {
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(152, 452);
  ctx.lineTo(152, 372);
  ctx.quadraticCurveTo(152, 330, 200, 330);
  ctx.quadraticCurveTo(248, 330, 248, 372);
  ctx.lineTo(248, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0d0a06';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f2cb85';
  ctx.beginPath();
  ctx.arc(228, 412, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDome(ctx, state, timeSec) {
  paintDomeWall(ctx);
  paintArchedWindow(ctx, 315, timeSec, 31);
  paintArchedWindow(ctx, 625, timeSec, 47);
  paintArchedWindow(ctx, 935, timeSec, 63);
  paintCobbleGround(ctx, 0, 470, W, 250, 404);
  paintStairwellDoor(ctx);
  paintOrrery(ctx, state, timeSec);
  paintResonanceBell(ctx, state, timeSec);
  paintCartographersDesk(ctx, timeSec);

  // Once the beacon is lit, a golden-cyan beam climbs from the orrery.
  if (state.flags.beaconLit) {
    ctx.save();
    const beam = ctx.createLinearGradient(575, 60, 575, 330);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.05)');
    beam.addColorStop(1, 'rgba(140, 240, 220, 0.4)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(548, 330);
    ctx.lineTo(602, 330);
    ctx.lineTo(588, 40);
    ctx.lineTo(562, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    paintGlow(ctx, 575, 316, 130, 'rgba(255, 220, 130, 0.22)');
  }

  paintAmbientParticles(ctx, W, H, timeSec, 'rgba(200, 220, 240, 0.35)');
}
