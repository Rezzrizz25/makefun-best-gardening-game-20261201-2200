// crops.js — the five crops of Sunnypatch Garden, and how each one looks
// at every stage of growth. One job: crop definitions and crop drawing.
// Nothing here knows about coins, days or the mouse.

export const GROWTH_STAGES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ready'];

// A crop pays off on its own schedule: days is how many watered days it
// needs, cost is what one seed costs, price is what one harvest sells for,
// starSeason is the season that doubles its sale price.
export const CROPS = [
  {
    id: 'radish', name: 'Sunny Radish', short: 'Radish',
    days: 2, cost: 3, price: 8, starSeason: 'Spring',
    leaf: '#3f9e4d', fruit: '#d94f5c', soil: '#7a4a2b',
    blurb: 'Fast and cheap. Spring loves it.',
  },
  {
    id: 'lettuce', name: 'Butter Lettuce', short: 'Lettuce',
    days: 3, cost: 5, price: 14, starSeason: 'Winter',
    leaf: '#7cc24a', fruit: '#a8d94e', soil: '#7a4a2b',
    blurb: 'Soft heads. Frost only makes it sweeter.',
  },
  {
    id: 'carrot', name: 'Golden Carrot', short: 'Carrot',
    days: 4, cost: 7, price: 20, starSeason: null,
    leaf: '#2f8f3a', fruit: '#e8873a', soil: '#7a4a2b',
    blurb: 'Steady in every season. No fuss.',
  },
  {
    id: 'tomato', name: 'Sun Tomato', short: 'Tomato',
    days: 5, cost: 10, price: 30, starSeason: 'Summer',
    leaf: '#2e7d32', fruit: '#e23b2e', soil: '#7a4a2b',
    blurb: 'Slow, heavy, worth it. Summer doubles it.',
  },
  {
    id: 'pumpkin', name: 'Moon Pumpkin', short: 'Pumpkin',
    days: 7, cost: 15, price: 55, starSeason: 'Autumn',
    leaf: '#3d8b40', fruit: '#ef8f2e', soil: '#7a4a2b',
    blurb: 'A week of patience for the biggest payout.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** Growth stage 0..4 from watered days of progress. */
export function stageOf(crop, progress) {
  if (progress <= 0) return 0;
  const frac = progress / crop.days;
  if (frac < 0.25) return 1;
  if (frac < 0.55) return 2;
  if (frac < 1) return 3;
  return 4;
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw one crop at a growth stage, centred at (cx, cy) on its plot.
 * `s` is the plant's rough size in pixels; `t` is a clock for the idle sway.
 * Every crop stays recognisable at every stage: the same leaf colour and
 * the same fruit shape from sprout to ripe.
 */
export function drawCrop(ctx, crop, stage, cx, cy, s, t) {
  const sway = Math.sin(t / 900 + cx) * (stage >= 2 ? 0.06 : 0.02);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sway);

  if (stage === 0) {
    // A sown seed: two pale shoots breaking the soil.
    ctx.strokeStyle = '#8fce6e';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * 0.08, -s * 0.22, -s * 0.16, -s * 0.3);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.08, -s * 0.22, s * 0.16, -s * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#5b3a22';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stage === 1) {
    leaf(ctx, 0, 0, s * 0.45, -0.6, crop.leaf);
    leaf(ctx, 0, 0, s * 0.45, 0.6, crop.leaf);
    leaf(ctx, 0, 0, s * 0.5, 0, '#6fbf5e');
    ctx.restore();
    return;
  }

  // Stages 2-4: the plant proper, drawn per crop so each reads at a glance.
  if (crop.id === 'radish') {
    leaf(ctx, 0, -s * 0.15, s * 0.6, -0.7, crop.leaf);
    leaf(ctx, 0, -s * 0.15, s * 0.6, 0.7, crop.leaf);
    leaf(ctx, 0, -s * 0.2, s * 0.7, 0, '#57b368');
    const r = s * (stage === 2 ? 0.22 : stage === 3 ? 0.32 : 0.42);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, s * 0.08, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.3, s * 0.08 - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'lettuce') {
    const r = s * (stage === 2 ? 0.3 : stage === 3 ? 0.42 : 0.52);
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.55, -s * 0.05 + Math.sin(a) * r * 0.4, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -s * 0.08, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    leaf(ctx, 0, -s * 0.2, s * 0.55, -0.9, crop.leaf);
    leaf(ctx, 0, -s * 0.2, s * 0.55, -0.3, '#4caf50');
    leaf(ctx, 0, -s * 0.2, s * 0.55, 0.3, '#4caf50');
    leaf(ctx, 0, -s * 0.2, s * 0.55, 0.9, crop.leaf);
    const len = s * (stage === 2 ? 0.3 : stage === 3 ? 0.45 : 0.6);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, s * 0.05);
    ctx.lineTo(s * 0.14, s * 0.05);
    ctx.lineTo(0, s * 0.05 + len);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, s * 0.2); ctx.lineTo(s * 0.08, s * 0.2);
    ctx.moveTo(-s * 0.05, s * 0.32); ctx.lineTo(s * 0.05, s * 0.32);
    ctx.stroke();
  } else if (crop.id === 'tomato') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.1);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.3, 0, -s * 0.55);
    ctx.stroke();
    leaf(ctx, 0, -s * 0.35, s * 0.4, -0.8, crop.leaf);
    leaf(ctx, 0, -s * 0.35, s * 0.4, 0.8, crop.leaf);
    const n = stage === 2 ? 1 : stage === 3 ? 2 : 3;
    const spots = [[-s * 0.22, -s * 0.1], [s * 0.22, -s * 0.05], [0, -s * 0.35]];
    for (let i = 0; i < n; i++) {
      const [px, py] = spots[i];
      ctx.fillStyle = stage === 4 ? crop.fruit : '#7fae4e';
      ctx.beginPath();
      ctx.arc(px, py, s * (stage === 2 ? 0.1 : 0.17), 0, Math.PI * 2);
      ctx.fill();
      if (stage === 4) {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(px - s * 0.05, py - s * 0.05, s * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'pumpkin') {
    leaf(ctx, -s * 0.3, -s * 0.2, s * 0.5, -0.7, crop.leaf);
    leaf(ctx, s * 0.3, -s * 0.2, s * 0.5, 0.7, crop.leaf);
    const r = s * (stage === 2 ? 0.22 : stage === 3 ? 0.34 : 0.48);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.05, r, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = Math.max(1, s * 0.04);
    for (const off of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(off * r, s * 0.05, r * 0.45, r * 0.85, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3d8b40';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.05 - r * 0.85);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.5, s * 0.2, -s * 0.55);
    ctx.stroke();
  }

  if (stage === 4) {
    // Ripe: a soft sparkle so a ready crop reads from across the garden.
    const tw = 0.6 + 0.4 * Math.sin(t / 300 + cy);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.55 * tw})`;
    const sx = s * 0.45, sy = -s * 0.45;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s * 0.12); ctx.lineTo(sx + s * 0.04, sy - s * 0.04);
    ctx.lineTo(sx + s * 0.12, sy); ctx.lineTo(sx + s * 0.04, sy + s * 0.04);
    ctx.lineTo(sx, sy + s * 0.12); ctx.lineTo(sx - s * 0.04, sy + s * 0.04);
    ctx.lineTo(sx - s * 0.12, sy); ctx.lineTo(sx - s * 0.04, sy - s * 0.04);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
