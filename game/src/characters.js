// Silhouette-first character art for Maren Vance (player) and Keeper Bramwell (NPC).

import { paintGlow } from './painter.js';

export function drawMaren(ctx, player, timeSec) {
  const { x, y, facing, walking, walkPhase } = player;
  const bob = walking ? Math.abs(Math.sin(walkPhase * 2)) * 4 : Math.sin(timeSec * 2.2) * 1.2;
  const stride = walking ? Math.sin(walkPhase * 2) * 10 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 8, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  ctx.translate(0, -bob);

  // Boots
  ctx.strokeStyle = '#141821';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -24);
  ctx.lineTo(-8 - stride, -2);
  ctx.moveTo(6, -24);
  ctx.lineTo(8 + stride, -2);
  ctx.stroke();

  // Waxed ochre cartographer's coat
  const coatGrad = ctx.createLinearGradient(-16, -86, 18, -20);
  coatGrad.addColorStop(0, '#d8923e');
  coatGrad.addColorStop(1, '#8c4c1e');
  ctx.fillStyle = coatGrad;
  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -82);
  ctx.lineTo(13, -82);
  ctx.lineTo(20, -22);
  ctx.quadraticCurveTo(0, -16, -20, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leather satchel strap & pouch
  ctx.strokeStyle = '#472a18';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-9, -80);
  ctx.lineTo(12, -42);
  ctx.stroke();
  ctx.fillStyle = '#5c3620';
  ctx.beginPath();
  ctx.roundRect(-17, -48, 16, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#e7bd6d';
  ctx.fillRect(-11, -43, 4, 4);

  // Scarf
  ctx.fillStyle = '#2d6870';
  ctx.beginPath();
  ctx.ellipse(0, -83, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head & bobbed hair silhouette
  ctx.fillStyle = '#f2c9a6';
  ctx.beginPath();
  ctx.arc(2, -98, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#271b24';
  ctx.beginPath();
  ctx.arc(0, -101, 13.5, Math.PI * 0.85, Math.PI * 2.15);
  ctx.lineTo(12, -92);
  ctx.lineTo(-14, -88);
  ctx.closePath();
  ctx.fill();

  // Brass cartographer goggles on forehead
  ctx.fillStyle = '#e3b25a';
  ctx.strokeStyle = '#3c2910';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(6, -107, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7de6de';
  ctx.beginPath();
  ctx.arc(6, -107, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBramwell(ctx, x, y, timeSec) {
  const sway = Math.sin(timeSec * 1.4) * 1.5;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 8, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 28, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tall hooded midnight-teal storm-cloak
  const cloakGrad = ctx.createLinearGradient(-20, -115, 22, 0);
  cloakGrad.addColorStop(0, '#274659');
  cloakGrad.addColorStop(1, '#12212e');
  ctx.fillStyle = cloakGrad;
  ctx.strokeStyle = '#0a1219';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-14, -92 + sway);
  ctx.lineTo(15, -92 + sway);
  ctx.lineTo(25, 0);
  ctx.quadraticCurveTo(0, 5, -24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood & silver beard
  ctx.fillStyle = '#1b3344';
  ctx.beginPath();
  ctx.arc(0, -104 + sway, 15, Math.PI * 0.85, Math.PI * 2.15);
  ctx.lineTo(14, -90 + sway);
  ctx.lineTo(-14, -90 + sway);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dce2ea';
  ctx.beginPath();
  ctx.moveTo(-9, -96 + sway);
  ctx.lineTo(7, -96 + sway);
  ctx.lineTo(-1, -72 + sway);
  ctx.closePath();
  ctx.fill();

  // Gnarled driftwood lantern staff
  ctx.strokeStyle = '#5a3d28';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, 2);
  ctx.lineTo(25, -112 + sway * 0.5);
  ctx.quadraticCurveTo(25, -124 + sway * 0.5, 36, -120 + sway * 0.5);
  ctx.stroke();

  const lx = 37;
  const ly = -108 + sway * 0.5;
  paintGlow(ctx, lx, ly, 44, 'rgba(255, 198, 96, 0.48)', 'rgba(255, 198, 96, 0)');
  ctx.fillStyle = '#ffd57a';
  ctx.strokeStyle = '#3b2812';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lx - 6, ly - 8, 12, 16, 3);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
