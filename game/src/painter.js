// Hand-painted procedural rendering primitives: gouache strokes, masonry, lantern blooms, and particles.

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function paintTwilightSky(ctx, w, h, topColor, midColor, horizonColor, seed = 101) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  skyGrad.addColorStop(0, topColor);
  skyGrad.addColorStop(0.55, midColor);
  skyGrad.addColorStop(1, horizonColor);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft painterly cloud brush strokes
  const rand = seededRand(seed);
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const cx = rand() * w;
    const cy = 35 + rand() * (h * 0.42);
    const rx = 70 + rand() * 160;
    const ry = 12 + rand() * 28;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 198, 138, 0.055)' : 'rgba(116, 168, 208, 0.06)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp twilight stars
  for (let i = 0; i < 55; i++) {
    const sx = rand() * w;
    const sy = 14 + rand() * (h * 0.34);
    const r = 0.7 + rand() * 1.3;
    ctx.fillStyle = `rgba(245, 240, 224, ${0.25 + rand() * 0.55})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(0,0,0,0)') {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintCobbleGround(ctx, x, y, w, h, seed = 303) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2a3342');
  g.addColorStop(0.5, '#202836');
  g.addColorStop(1, '#141a24');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  const rand = seededRand(seed);
  for (let row = 0; row < 11; row++) {
    const ry = y + 14 + row * (h / 11);
    const stoneH = 14 + row * 1.4;
    const stoneW = 46 + row * 3.5;
    for (let sx = x - 20 + (row % 2) * (stoneW * 0.5); sx < x + w; sx += stoneW + 6) {
      const shade = Math.floor(38 + rand() * 24);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 20})`;
      ctx.beginPath();
      ctx.roundRect(sx, ry, stoneW - 4, stoneH, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(9, 13, 20, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function paintHotspotAura(ctx, hs, isHovered, showAll, timeSec) {
  if (!isHovered && !showAll) return;
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + hs.h / 2;
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3.4);

  ctx.save();
  ctx.strokeStyle = isHovered
    ? `rgba(102, 217, 207, ${0.8 + 0.2 * pulse})`
    : `rgba(242, 203, 133, ${0.42 + 0.25 * pulse})`;
  ctx.lineWidth = isHovered ? 3 : 2;
  ctx.setLineDash(isHovered ? [] : [7, 5]);
  ctx.beginPath();
  ctx.roundRect(hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 12);
  ctx.stroke();

  if (showAll && !isHovered) {
    ctx.fillStyle = 'rgba(10, 16, 28, 0.85)';
    ctx.strokeStyle = 'rgba(242, 203, 133, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([]);
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(hs.name).width;
    const pillW = textW + 16;
    const pillX = cx - pillW / 2;
    const pillY = hs.y - 26;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2cb85';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hs.name, cx, pillY + 10);
  }
  ctx.restore();
}

export function paintAmbientParticles(ctx, w, h, timeSec, color = 'rgba(245, 209, 130, 0.5)') {
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const px = ((i * 173 + timeSec * (12 + (i % 5) * 4)) % (w + 40)) - 20;
    const py = 120 + ((i * 97) % (h - 200)) + Math.sin(timeSec * 1.5 + i) * 14;
    const r = 1.4 + (i % 3) * 0.7;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
