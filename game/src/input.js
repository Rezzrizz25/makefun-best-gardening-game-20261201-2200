// input.js — mouse and keyboard, turned into garden actions. One job:
// input. It never draws and never changes the rules; it asks garden.js
// to act and audio.js to answer.

import { plotRect } from './layout.js';
import { CROPS } from './crops.js';
import { plantSeed, waterPlot, harvestPlot, buySeed, refillCan, sellBasket, endDay } from './garden.js';
import { hitTest } from './render.js';
import { ensureAudio, playPlant, playWater, playHarvest, playCoin, playBuy, playError, playDay, playWither, toggleMute } from './audio.js';

const TOOL_ORDER = ['water', 'seed', 'harvest'];

/** Use the current tool on one plot. Returns true when it did something. */
export function useToolOnPlot(state, bed, plot) {
  let ok = false;
  if (state.tool === 'water') { ok = waterPlot(state, bed, plot); if (ok) playWater(); }
  else if (state.tool === 'seed') { ok = plantSeed(state, bed, plot); if (ok) playPlant(); }
  else {
    const result = harvestPlot(state, bed, plot);
    if (result === 'harvested') { ok = true; playHarvest(); }
    else if (result === 'cleared') { ok = true; playWither(); }
  }
  if (!ok) playError();
  return ok;
}

function doEndDay(state, ui) {
  const events = endDay(state);
  playDay();
  ui.showDaySummary = true;
  ui.summaryEvents = events;
}

/** Act on a click at canvas coordinates (x, y). */
export function handleClick(state, ui, x, y) {
  ensureAudio();
  if (state.gameOver && !state.freePlay) {
    state.freePlay = true;
    state.gameOver = false;
    state.message = 'Free play — Winter is yours. Garden on!';
    return;
  }
  if (ui.showDaySummary || ui.showHelp) {
    ui.showDaySummary = false;
    ui.showHelp = false;
    return;
  }
  const hit = hitTest(state, ui, x, y);
  if (!hit) return;
  switch (hit.kind) {
    case 'plot':
      state.cursor = { bed: hit.bed, plot: hit.plot };
      useToolOnPlot(state, hit.bed, hit.plot);
      break;
    case 'tool':
      state.tool = hit.tool;
      state.message = hit.tool === 'water'
        ? 'Watering can in hand — click a plot to water it.'
        : hit.tool === 'seed'
          ? 'Seed pouch in hand — click a plot to plant.'
          : 'Harvest hand in hand — click a ripe crop to pick it.';
      break;
    case 'seed':
      state.selectedSeed = hit.cropId;
      state.tool = 'seed';
      state.message = `${CROPS.find((c) => c.id === hit.cropId).name} selected. Click a plot to plant.`;
      break;
    case 'buy': {
      const ok = buySeed(state, hit.cropId);
      if (ok) playBuy(); else playError();
      break;
    }
    case 'well':
      if (refillCan(state)) playWater();
      else playError();
      break;
    case 'sell':
      if (sellBasket(state)) playCoin();
      else playError();
      break;
    case 'endDay':
      doEndDay(state, ui);
      break;
    default:
      break;
  }
}

/** Act on a key press. `key` is the KeyboardEvent key, lowercased where useful. */
export function handleKey(state, ui, key) {
  ensureAudio();
  if (ui.showDaySummary || ui.showHelp) {
    if (key === ' ' || key === 'enter' || key === 'escape') {
      ui.showDaySummary = false;
      ui.showHelp = false;
    }
    return;
  }
  if (state.gameOver && !state.freePlay) {
    if (key === 'enter' || key === ' ') {
      state.freePlay = true;
      state.gameOver = false;
      state.message = 'Free play — Winter is yours. Garden on!';
    }
    return;
  }
  const k = key.toLowerCase();
  if (k >= '1' && k <= '5') {
    const crop = CROPS[Number(k) - 1];
    state.selectedSeed = crop.id;
    state.tool = 'seed';
    state.message = `${crop.name} selected. Click a plot, or use arrows + Enter.`;
    return;
  }
  if (k === 'w') { state.tool = 'water'; state.message = 'Watering can in hand.'; return; }
  if (k === 'h') { state.tool = 'harvest'; state.message = 'Harvest hand in hand.'; return; }
  if (k === 'r') { if (refillCan(state)) playWater(); else playError(); return; }
  if (k === 's') { if (sellBasket(state)) playCoin(); else playError(); return; }
  if (k === 'm') {
    const muted = toggleMute();
    state.message = muted ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (k === '?') { ui.showHelp = true; return; }
  if (key === ' ' || key === 'Enter') {
    if (key === ' ') { doEndDay(state, ui); return; }
    useToolOnPlot(state, state.cursor.bed, state.cursor.plot);
    return;
  }
  const cur = state.cursor;
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    const bed = cur.bed;
    let plot = cur.plot;
    if (key === 'ArrowLeft') plot = plot % 3 === 0 ? plot + 2 : plot - 1;
    if (key === 'ArrowRight') plot = plot % 3 === 2 ? plot - 2 : plot + 1;
    if (key === 'ArrowUp') plot = plot < 3 ? plot + 3 : plot - 3;
    if (key === 'ArrowDown') plot = plot >= 3 ? plot - 3 : plot + 3;
    state.cursor = { bed, plot };
    // Keep the on-screen mouse in step with the keyboard cursor.
    const r = plotRect(bed, plot);
    ui.mouse.x = r.x + r.w / 2;
    ui.mouse.y = r.y + r.h / 2;
    ui.mouse.inside = true;
  }
}
