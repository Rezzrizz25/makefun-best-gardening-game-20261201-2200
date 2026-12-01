// render.js — everything Sunnypatch Garden shows on screen. One job:
// drawing. It reads the garden state and the UI state, and nothing else
// changes the game. Hit-testing lives here too, so input and drawing agree.

import { CANVAS_W, CANVAS_H, TOP_BAR, PANEL, PANEL_SECTIONS, BOTTOM_BAR, bedRect, plotRect, pointIn, plotAt } from './layout.js';
import { CROPS, cropById, drawCrop, stageOf, GROWTH_STAGES } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, GOAL_COINS, GOAL_DAY, CAN_CAPACITY, seasonOf, starCropOfSeason, salePrice, basketTotal, basketValue, readyCrops } from './garden.js';

const PALETTE = {
  skyTop: '#bfe6a8', skyBottom: '#e8f5c8',
  topBar: '#2f5d34', topBarText: '#fdf6d8',
  bedWood: '#8a5a33', bedWoodDark: '#6e4525',
  soilDry: '#a9744f', soilWet: '#6b4423',
  panel: '#fff8e7', panelEdge: '#d9c49a',
  ink: '#3a2a18', muted: '#8a7a5f',
  gold: '#e8a91c', red: '#c0392b',
};

const TOOL_LABELS = {
  water: { name: 'Watering Can', icon: '💧', key: 'W' },
  seed: { name: 'Seed Pouch', icon: '🌱', key: '1-5' },
  harvest: { name: 'Harvest Hand', icon: '🧺', key: 'H' },
};

export function toolButtonRect(i) {
  return { x: PANEL_SECTIONS.tools.x + i * 90, y: 126, w: 86, h: 56 };
}

export function seedRowRect(i) {
  return { x: PANEL_SECTIONS.seeds.x + 6, y: PANEL_SECTIONS.seeds.y + 24 + i * 28, w: PANEL_SECTIONS.seeds.w - 12, h: 26 };
}

export function seedBuyRect(i) {
  const row = seedRowRect(i);
  return { x: row.x + row.w - 26, y: row.y + 1, w: 24, h: 24 };
}

export function basketRowRect(i) {
  return { x: PANEL_SECTIONS.basket.x + 6, y: PANEL_SECTIONS.basket.y + 24 + i * 20, w: PANEL_SECTIONS.basket.w - 12, h: 18 };
}

/**
 * What sits under a canvas point: a plot, a tool, a seed row, the well,
 * the sell button, the end-day button, or a modal button. input.js acts on it.
 */
export function hitTest(state, ui, x, y) {
  if (state.gameOver && !state.freePlay) {
    const btn = { x: CANVAS_W / 2 - 130, y: 560, w: 260, h: 52 };
    if (pointIn(btn, x, y)) return { kind: 'freePlay' };
    return null;
  }
  if (ui.showDaySummary) {
    const btn = { x: CANVAS_W / 2 - 90, y: 560, w: 180, h: 46 };
    if (pointIn(btn, x, y)) return { kind: 'dismiss' };
    return null;
  }
  if (ui.showHelp) {
    const btn = { x: CANVAS_W / 2 - 90, y: 600, w: 180, h: 46 };
    if (pointIn(btn, x, y)) return { kind: 'dismiss' };
    return null;
  }
  const plot = plotAt(x, y);
  if (plot) return { kind: 'plot', ...plot };
  for (let i = 0; i < 3; i++) {
    if (pointIn(toolButtonRect(i), x, y)) return { kind: 'tool', tool: ['water', 'seed', 'harvest'][i] };
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (pointIn(seedBuyRect(i), x, y)) return { kind: 'buy', cropId: CROPS[i].id };
    if (pointIn(seedRowRect(i), x, y)) return { kind: 'seed', cropId: CROPS[i].id };
  }
  if (pointIn(PANEL_SECTIONS.well, x, y)) return { kind: 'well' };
  if (pointIn(PANEL_SECTIONS.sell, x, y)) return { kind: 'sell' };
  if (pointIn(PANEL_SECTIONS.endDay, x, y)) return { kind: 'endDay' };
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, -s * 0.5, -s * 0.35, s, s * 0.7, s * 0.18);
  ctx.fill();
  ctx.strokeStyle = '#3a6bb0';
  ctx.lineWidth = s * 0.08;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, -s * 0.1);
  ctx.lineTo(s * 0.95, -s * 0.45);
  ctx.stroke();
  ctx.fillStyle = '#7fb2ec';
  ctx.beginPath();
  ctx.arc(s * 0.95, -s * 0.45, s * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a6bb0';
  ctx.beginPath();
  ctx.arc(-s * 0.55, 0, s * 0.28, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#eaf4ff';
  ctx.fillRect(-s * 0.28, -s * 0.22, s * 0.2, s * 0.14);
  ctx.restore();
}

function drawSeedPouch(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#b98a4e';
  ctx.beginPath();
  ctx.moveTo(-s * 0.45, s * 0.1);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.4, 0, -s * 0.45);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.4, s * 0.45, s * 0.1);
  ctx.quadraticCurveTo(s * 0.4, s * 0.5, 0, s * 0.5);
  ctx.quadraticCurveTo(-s * 0.4, s * 0.5, -s * 0.45, s * 0.1);
  ctx.fill();
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = s * 0.06;
  ctx.beginPath();
  ctx.moveTo(-s * 0.4, -s * 0.28);
  ctx.quadraticCurveTo(0, -s * 0.12, s * 0.4, -s * 0.28);
  ctx.stroke();
  ctx.fillStyle = '#5b3a22';
  ctx.beginPath();
  ctx.arc(-s * 0.12, -s * 0.5, s * 0.07, 0, Math.PI * 2);
  ctx.arc(s * 0.1, -s * 0.55, s * 0.07, 0, Math.PI * 2);
  ctx.arc(0, -s * 0.42, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasketIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.1);
  ctx.lineTo(s * 0.5, -s * 0.1);
  ctx.lineTo(s * 0.38, s * 0.45);
  ctx.lineTo(-s * 0.38, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = s * 0.06;
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.1);
  ctx.quadraticCurveTo(0, -s * 0.7, s * 0.5, -s * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath();
  ctx.arc(-s * 0.15, -s * 0.2, s * 0.14, 0, Math.PI * 2);
  ctx.arc(s * 0.18, -s * 0.22, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7cc24a';
  ctx.beginPath();
  ctx.arc(0, -s * 0.28, s * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.topBar;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  text(ctx, '🌱 Sunnypatch Garden', 24, 36, 'bold 27px Georgia, serif', PALETTE.topBarText);
  text(ctx, `🪙 ${state.coins}c`, 330, 36, 'bold 22px Georgia, serif', '#ffd94d');
  text(ctx, `earned ${state.earned}c`, 330, 58, '13px Georgia, serif', '#cfe3b0');

  // Goal progress: 250 coins by the end of Autumn.
  const goalX = 470, goalW = 220;
  text(ctx, `Goal: ${GOAL_COINS}c by Autumn's end`, goalX, 22, 'bold 14px Georgia, serif', PALETTE.topBarText);
  ctx.fillStyle = '#1e3d22';
  roundRect(ctx, goalX, 32, goalW, 14, 7);
  ctx.fill();
  const frac = Math.min(1, state.earned / GOAL_COINS);
  ctx.fillStyle = state.goalMet ? '#7cc24a' : '#e8a91c';
  if (frac > 0) { roundRect(ctx, goalX, 32, goalW * frac, 14, 7); ctx.fill(); }
  text(ctx, state.goalMet ? '✓ Goal reached!' : `${state.earned}/${GOAL_COINS}c`, goalX + goalW / 2, 56, '13px Georgia, serif', '#cfe3b0', 'center');

  // The season's calendar: season name, day cells, star crop.
  const season = seasonOf(state);
  const calX = 730;
  text(ctx, `${season} · Day ${state.dayInSeason}/${DAYS_PER_SEASON}`, calX, 22, 'bold 15px Georgia, serif', PALETTE.topBarText);
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const cx = calX + d * 34;
    const isToday = d + 1 === state.dayInSeason;
    const isPast = d + 1 < state.dayInSeason;
    ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#5c7a4a' : '#3c5a3e';
    roundRect(ctx, cx, 32, 28, 20, 5);
    ctx.fill();
    text(ctx, String(d + 1), cx + 14, 43, 'bold 12px Georgia, serif', isToday ? '#3a2a18' : '#e8f5c8', 'center');
  }
  const star = starCropOfSeason(season);
  text(ctx, star ? `★ ${star.name} pays double` : 'No star crop', calX, 62, '13px Georgia, serif', '#ffd94d');
  text(ctx, `Day ${state.day}`, 1236, 36, 'bold 15px Georgia, serif', PALETTE.topBarText, 'right');
}

function drawPlot(ctx, state, bed, plot, t, ui) {
  const rect = plotRect(bed, plot);
  const p = state.beds[bed].plots[plot];
  const wet = p.moisture > 0;
  ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const fy = rect.y + (rect.h / 4) * i;
    ctx.beginPath(); ctx.moveTo(rect.x + 8, fy); ctx.lineTo(rect.x + rect.w - 8, fy); ctx.stroke();
  }
  // Moisture dots along the bottom edge.
  if (wet) {
    ctx.fillStyle = 'rgba(120,180,255,0.85)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(rect.x + 16 + i * 14, rect.y + rect.h - 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2 + 6;
  if (p.cropId) {
    const crop = cropById(p.cropId);
    if (p.withered) {
      // Withered: grey, drooping, unmistakable.
      ctx.strokeStyle = '#8a7a5f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 8); ctx.lineTo(cx - 4, cy - 14);
      ctx.moveTo(cx + 14, cy + 8); ctx.lineTo(cx + 4, cy - 12);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy - 18);
      ctx.stroke();
      text(ctx, '🥀 withered', cx, cy + 26, 'bold 12px Georgia, serif', '#d8cbb2', 'center');
    } else {
      const stage = stageOf(crop, p.progress);
      drawCrop(ctx, crop, stage, cx, cy, 44, t);
      // Growth progress bar.
      const barW = 64;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, cx - barW / 2, rect.y + rect.h - 24, barW, 7, 3.5);
      ctx.fill();
      ctx.fillStyle = stage === 4 ? '#ffd94d' : '#7cc24a';
      roundRect(ctx, cx - barW / 2, rect.y + rect.h - 24, barW * Math.min(1, p.progress / crop.days), 7, 3.5);
      ctx.fill();
      text(ctx, stage === 4 ? 'READY!' : GROWTH_STAGES[stage], cx, rect.y + 16, 'bold 12px Georgia, serif', stage === 4 ? '#ffd94d' : '#f3e6c8', 'center');
      // A growing crop on dry soil is thirsty: flag it before it withers.
      if (p.moisture === 0 && stage < 4) {
        text(ctx, '💧 dry', rect.x + rect.w - 8, rect.y + 16, 'bold 11px Georgia, serif', '#ffb347', 'right');
      }
    }
  } else if (p.moisture <= 0) {
    text(ctx, 'empty', cx, cy, 'italic 13px Georgia, serif', 'rgba(255,244,220,0.55)', 'center');
  }
  // Hover highlight and keyboard cursor.
  const hover = ui.mouse.inside && ui.hoverPlot && ui.hoverPlot.bed === bed && ui.hoverPlot.plot === plot;
  const kb = state.cursor.bed === bed && state.cursor.plot === plot;
  if (hover) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 10);
    ctx.stroke();
  }
  if (kb) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    roundRect(ctx, rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
function drawPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.stroke();

  // Tools.
  const tools = PANEL_SECTIONS.tools;
  text(ctx, 'TOOLS — click or press a key', tools.x, tools.y + 10, 'bold 12px Georgia, serif', PALETTE.muted);
  const toolIds = ['water', 'seed', 'harvest'];
  toolIds.forEach((id, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === id;
    ctx.fillStyle = active ? '#2f5d34' : '#efe3c2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.stroke();
    }
    const label = TOOL_LABELS[id];
    text(ctx, label.icon, r.x + r.w / 2, r.y + 16, '18px Georgia, serif', '#3a2a18', 'center');
    text(ctx, label.name, r.x + r.w / 2, r.y + 36, 'bold 11px Georgia, serif', active ? '#fdf6d8' : PALETTE.ink, 'center');
    text(ctx, `key ${label.key}`, r.x + r.w / 2, r.y + 48, '10px Georgia, serif', active ? '#cfe3b0' : PALETTE.muted, 'center');
  });

  // Seed inventory: what you can plant, what each costs, and a buy button.
  const seeds = PANEL_SECTIONS.seeds;
  text(ctx, 'SEED BOX — click a row to plant it', seeds.x, seeds.y + 10, 'bold 12px Georgia, serif', PALETTE.muted);
  CROPS.forEach((crop, i) => {
    const row = seedRowRect(i);
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#dcebc0';
      roundRect(ctx, row.x, row.y, row.w, row.h, 6);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(row.x + 12, row.y + row.h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, row.x + 24, row.y + row.h / 2, 'bold 13px Georgia, serif', PALETTE.ink);
    const star = crop.starSeason === seasonOf(state) ? ' ★2x' : '';
    text(ctx, `x${state.seeds[crop.id]}`, row.x + 148, row.y + row.h / 2, '13px Georgia, serif', state.seeds[crop.id] > 0 ? PALETTE.ink : PALETTE.red);
    text(ctx, `${crop.cost}c${star}`, row.x + 178, row.y + row.h / 2, '12px Georgia, serif', PALETTE.muted);
    const buy = seedBuyRect(i);
    ctx.fillStyle = state.coins >= crop.cost ? '#2f5d34' : '#b9ac93';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 5);
    ctx.fill();
    text(ctx, '+', buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, 'bold 16px Georgia, serif', '#fdf6d8', 'center');
  });

  // Harvest basket: what you have picked, and what it is worth today.
  const basket = PANEL_SECTIONS.basket;
  text(ctx, 'HARVEST BASKET', basket.x, basket.y + 10, 'bold 12px Georgia, serif', PALETTE.muted);
  CROPS.forEach((crop, i) => {
    const row = basketRowRect(i);
    const n = state.basket[crop.id];
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(row.x + 8, row.y + row.h / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, row.x + 18, row.y + row.h / 2, '12px Georgia, serif', n > 0 ? PALETTE.ink : PALETTE.muted);
    text(ctx, n > 0 ? `x${n} · ${salePrice(state, crop)}c each` : '—', row.x + 150, row.y + row.h / 2, '12px Georgia, serif', n > 0 ? PALETTE.ink : PALETTE.muted);
  });
  text(ctx, `Basket value: ${basketValue(state)}c  (${basketTotal(state)} items)`, basket.x + 6, basket.y + basket.h - 8, 'bold 12px Georgia, serif', PALETTE.ink);

  // Well and sell.
  const well = PANEL_SECTIONS.well;
  ctx.fillStyle = '#d6ecff';
  roundRect(ctx, well.x, well.y, well.w, well.h, 9);
  ctx.fill();
  ctx.strokeStyle = '#7fb2ec';
  ctx.lineWidth = 2;
  roundRect(ctx, well.x, well.y, well.w, well.h, 9);
  ctx.stroke();
  text(ctx, '💧 Well', well.x + well.w / 2, well.y + 14, 'bold 13px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, `Can: ${state.canWater}/${CAN_CAPACITY}`, well.x + well.w / 2, well.y + 34, '12px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, 'click / R to refill', well.x + well.w / 2, well.y + 50, '10px Georgia, serif', PALETTE.muted, 'center');

  const sell = PANEL_SECTIONS.sell;
  ctx.fillStyle = basketTotal(state) > 0 ? '#e8a91c' : '#b9ac93';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 9);
  ctx.fill();
  text(ctx, '💰 Sell', sell.x + sell.w / 2, sell.y + 18, 'bold 15px Georgia, serif', '#3a2a18', 'center');
  text(ctx, basketTotal(state) > 0 ? `+${basketValue(state)}c` : 'basket empty', sell.x + sell.w / 2, sell.y + 40, '12px Georgia, serif', '#3a2a18', 'center');

  // End day.
  const end = PANEL_SECTIONS.endDay;
  ctx.fillStyle = '#2f5d34';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  text(ctx, '🌙 End Day  (Space)', end.x + end.w / 2, end.y + end.h / 2, 'bold 17px Georgia, serif', '#fdf6d8', 'center');
}

function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  ctx.fillStyle = '#d9c49a';
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, 2);
  const tool = TOOL_LABELS[state.tool];
  const hand = state.tool === 'seed'
    ? `${tool.icon} ${cropById(state.selectedSeed)?.name ?? ''} seeds`
    : `${tool.icon} ${tool.name}`;
  text(ctx, `In hand: ${hand}`, 24, BOTTOM_BAR.y + 22, 'bold 16px Georgia, serif', PALETTE.ink);
  text(ctx, state.message, 24, BOTTOM_BAR.y + 52, '14px Georgia, serif', '#5a4a30');
  const ready = readyCrops(state);
  text(ctx, ready > 0 ? `✨ ${ready} crop(s) ready to harvest!` : 'Water every day — two dry days wither a crop.', 1256, BOTTOM_BAR.y + 22, '14px Georgia, serif', ready > 0 ? '#2f7a1e' : PALETTE.muted, 'right');
  text(ctx, 'Arrows move the plot cursor · Enter uses the tool · H help · M mute', 1256, BOTTOM_BAR.y + 52, '12px Georgia, serif', PALETTE.muted, 'right');
}

function drawCursor(ctx, state, ui) {
  if (!ui.mouse.inside || ui.showDaySummary || ui.showHelp || (state.gameOver && !state.freePlay)) return;
  const { x, y } = ui.mouse;
  ctx.save();
  if (state.tool === 'water') drawWateringCan(ctx, x, y - 6, 34);
  else if (state.tool === 'seed') drawSeedPouch(ctx, x, y - 6, 30);
  else drawBasketIcon(ctx, x, y - 6, 32);
  ctx.restore();
}

function drawDaySummary(ctx, state) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560, h = 340, x = (CANVAS_W - w) / 2, y = 190;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, `🌙 Day ${state.day} — ${seasonOf(state)} ${state.dayInSeason}`, x + w / 2, y + 36, 'bold 20px Georgia, serif', PALETTE.ink, 'center');
  const events = state.lastEvents.length > 0 ? state.lastEvents : ['A quiet night. Nothing grew, nothing withered.'];
  events.slice(0, 6).forEach((e, i) => {
    text(ctx, `• ${e}`, x + 30, y + 78 + i * 28, '15px Georgia, serif', PALETTE.ink);
  });
  text(ctx, `${readyCrops(state)} crop(s) ready · basket worth ${basketValue(state)}c`, x + w / 2, y + 268, 'bold 14px Georgia, serif', '#2f5d34', 'center');
  ctx.fillStyle = '#2f5d34';
  roundRect(ctx, x + w / 2 - 90, 560, 180, 46, 10);
  ctx.fill();
  text(ctx, 'Keep gardening →', x + w / 2, 584, 'bold 16px Georgia, serif', '#fdf6d8', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 620, h = 420, x = (CANVAS_W - w) / 2, y = 150;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  text(ctx, 'How to play Sunnypatch Garden', x + w / 2, y + 36, 'bold 21px Georgia, serif', PALETTE.ink, 'center');
  const lines = [
    '1. Pick a seed in the seed box (keys 1–5), then click a plot to plant it.',
    '2. Water it with the can (W) — a crop only grows on a day its soil was wet.',
    '3. Two dry days in a row wither a crop. Clear withered plants with the hand (H).',
    '4. Harvest ripe crops (H), then sell the basket (S) for coins.',
    '5. Buy more seeds with the + buttons. Each season has a star crop that pays double:',
    '    Spring ★ Sunny Radish · Summer ★ Sun Tomato · Autumn ★ Moon Pumpkin · Winter ★ Butter Lettuce.',
    '6. The Golden Carrot pays steadily in every season — the safe choice.',
    '7. Reach 250c earned by the end of Autumn (Day 24) to meet the goal.',
    '8. The watering can holds 6 waterings. Refill it free at the well (R).',
    '',
    'Mouse: click plots, seeds, tools and buttons. Keyboard: arrows + Enter, Space ends the day.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, x + 28, y + 76 + i * 26, '14px Georgia, serif', PALETTE.ink);
  });
  ctx.fillStyle = '#2f5d34';
  roundRect(ctx, x + w / 2 - 90, 600, 180, 46, 10);
  ctx.fill();
  text(ctx, 'Got it →', x + w / 2, 624, 'bold 16px Georgia, serif', '#fdf6d8', 'center');
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560, h = 380, x = (CANVAS_W - w) / 2, y = 180;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  text(ctx, state.goalMet ? '🎉 Goal reached!' : '🍂 Autumn has ended', x + w / 2, y + 40, 'bold 24px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, state.goalMet
    ? `You earned ${state.earned}c — past the ${GOAL_COINS}c goal!`
    : `You earned ${state.earned}c of the ${GOAL_COINS}c goal.`, x + w / 2, y + 82, '16px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, `Coins: ${state.coins}c · Harvested: ${state.harvested} crops`, x + w / 2, y + 122, '15px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, `Best season crop: ${starCropOfSeason('Autumn')?.name ?? ''} paid double all Autumn.`, x + w / 2, y + 152, '14px Georgia, serif', PALETTE.muted, 'center');
  text(ctx, 'Winter is coming — keep gardening in free play,', x + w / 2, y + 200, '15px Georgia, serif', PALETTE.ink, 'center');
  text(ctx, 'or start a new garden and beat your score.', x + w / 2, y + 226, '15px Georgia, serif', PALETTE.ink, 'center');
  ctx.fillStyle = '#2f5d34';
  roundRect(ctx, x + w / 2 - 130, 560, 260, 52, 10);
  ctx.fill();
  text(ctx, 'Keep playing →', x + w / 2, 587, 'bold 17px Georgia, serif', '#fdf6d8', 'center');
}

/** Draw one frame of the game. */
export function drawGame(ctx, state, ui, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);
  for (let bed = 0; bed < 4; bed++) {
    const r = bedRect(bed);
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 10);
    ctx.fill();
    // The bed's name sits in the gap above it, never clipped by its edge.
    text(ctx, `Bed ${bed + 1}`, r.x + 8, r.y - 9, 'bold 12px Georgia, serif', '#4d6b3a');
    for (let plot = 0; plot < 6; plot++) drawPlot(ctx, state, bed, plot, t, ui);
  }
  drawPanel(ctx, state);
  drawBottomBar(ctx, state, ui);
  drawCursor(ctx, state, ui);

  if (ui.showDaySummary) drawDaySummary(ctx, state);
  if (ui.showHelp) drawHelp(ctx);
  if (state.gameOver && !state.freePlay) drawGameOver(ctx, state);
}
