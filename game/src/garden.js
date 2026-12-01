// garden.js — the garden's state and its rules. One job: what a garden is
// and how a day changes it. Nothing here draws anything or listens to input.

import { CROPS, cropById } from './crops.js';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 8;
export const GOAL_COINS = 250;
export const GOAL_DAY = 24; // end of Autumn: the season the goal is judged on
export const CAN_CAPACITY = 6;
export const WITHER_AFTER_DRY_DAYS = 2;

/** A fresh garden: four beds, six plots each, all empty and dry. */
export function newGardenState() {
  const beds = [];
  for (let b = 0; b < 4; b++) {
    const plots = [];
    for (let p = 0; p < 6; p++) {
      plots.push({ cropId: null, progress: 0, moisture: 0, dryDays: 0, withered: false });
    }
    beds.push({ plots });
  }
  const seeds = {};
  const basket = {};
  for (const c of CROPS) {
    seeds[c.id] = 0;
    basket[c.id] = 0;
  }
  seeds.radish = 6;
  seeds.lettuce = 4;
  seeds.carrot = 3;
  seeds.tomato = 2;
  seeds.pumpkin = 1;
  return {
    beds,
    seeds,
    basket,
    coins: 40,
    earned: 0,
    harvested: 0,
    day: 1, // absolute day, 1-based
    seasonIndex: 0,
    dayInSeason: 1,
    canWater: CAN_CAPACITY,
    tool: 'water',
    selectedSeed: 'radish',
    message: 'Welcome to Sunnypatch! Plant a seed, water it, harvest it.',
    lastEvents: [],
    goalMet: false,
    gameOver: false,
    freePlay: false,
    cursor: { bed: 1, plot: 1 },
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function starCropOfSeason(season) {
  const crop = CROPS.find((c) => c.starSeason === season);
  return crop ?? null;
}

/** Sale price of one unit, doubled when it is the season's star crop. */
export function salePrice(state, crop) {
  return crop.starSeason === seasonOf(state) ? crop.price * 2 : crop.price;
}

export function plotOf(state, bed, plot) {
  return state.beds[bed].plots[plot];
}

export function readyCrops(state) {
  let n = 0;
  for (const bed of state.beds) {
    for (const p of bed.plots) {
      if (p.cropId && !p.withered) {
        const crop = cropById(p.cropId);
        if (p.progress >= crop.days) n++;
      }
    }
  }
  return n;
}

export function basketTotal(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  let total = 0;
  for (const c of CROPS) total += state.basket[c.id] * salePrice(state, c);
  return total;
}

// ---- actions: each returns true when it did something, false when refused.

export function plantSeed(state, bed, plot) {
  const p = plotOf(state, bed, plot);
  const crop = cropById(state.selectedSeed);
  if (!crop) return false;
  if (p.cropId) { state.message = 'That plot is already planted.'; return false; }
  if (state.seeds[crop.id] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the seed box.`;
    return false;
  }
  state.seeds[crop.id]--;
  p.cropId = crop.id;
  p.progress = 0;
  p.dryDays = 0;
  p.withered = false;
  p.moisture = Math.max(p.moisture, 30);
  state.message = `Planted ${crop.name}. Water it so it grows!`;
  return true;
}

export function waterPlot(state, bed, plot) {
  const p = plotOf(state, bed, plot);
  if (state.canWater <= 0) {
    state.message = 'The can is empty — refill at the well (R).';
    return false;
  }
  if (!p.cropId && p.moisture >= 100) {
    state.message = 'That soil is already soaked.';
    return false;
  }
  state.canWater--;
  p.moisture = 100;
  p.dryDays = 0;
  state.message = p.cropId
    ? `Watered the ${cropById(p.cropId).name}.`
    : 'Watered bare soil — plant a seed here!';
  return true;
}

export function harvestPlot(state, bed, plot) {
  const p = plotOf(state, bed, plot);
  if (!p.cropId) { state.message = 'Nothing grows here yet.'; return false; }
  if (p.withered) {
    const name = cropById(p.cropId).name;
    p.cropId = null;
    p.progress = 0;
    p.moisture = 0;
    p.dryDays = 0;
    p.withered = false;
    state.message = `Cleared the withered ${name}. The plot is free again.`;
    return 'cleared';
  }
  const crop = cropById(p.cropId);
  if (p.progress < crop.days) {
    state.message = `${crop.name} is not ripe yet — ${crop.days - p.progress} watered day(s) to go.`;
    return false;
  }
  state.basket[crop.id]++;
  state.harvested++;
  p.cropId = null;
  p.progress = 0;
  p.moisture = 40; // harvested soil keeps some moisture for the next sowing
  p.dryDays = 0;
  state.message = `Harvested a ${crop.name}! Sell it from the basket.`;
  return 'harvested';
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.cost) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.cost}c).`;
    return false;
  }
  state.coins -= crop.cost;
  state.seeds[crop.id]++;
  state.message = `Bought a ${crop.name} seed for ${crop.cost}c.`;
  return true;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) {
    state.message = 'The watering can is already full.';
    return false;
  }
  state.canWater = CAN_CAPACITY;
  state.message = 'Can refilled at the well. Six waterings ready.';
  return true;
}

export function sellBasket(state) {
  const total = basketTotal(state);
  if (total === 0) {
    state.message = 'The basket is empty — harvest something first.';
    return false;
  }
  const value = basketValue(state);
  for (const c of CROPS) state.basket[c.id] = 0;
  state.coins += value;
  state.earned += value;
  state.message = `Sold ${total} harvest for ${value}c!`;
  if (!state.goalMet && state.earned >= GOAL_COINS) {
    state.goalMet = true;
    state.message += ` Goal reached — ${GOAL_COINS}c earned!`;
  }
  return true;
}

/**
 * End the day. Water carries: a plot that was watered grows one day, a dry
 * plot stalls, and two dry days in a row wither the crop. Moisture falls
 * overnight. Returns the list of what happened, for the day-end summary.
 */
export function endDay(state) {
  const events = [];
  let grown = 0;
  let withered = 0;
  let stalled = 0;
  const ripeCounts = new Map();
  for (const bed of state.beds) {
    for (const p of bed.plots) {
      if (!p.cropId || p.withered) {
        p.moisture = Math.max(0, p.moisture - 35);
        continue;
      }
      const crop = cropById(p.cropId);
      if (p.moisture > 0) {
        p.progress += 1;
        grown++;
        if (p.progress >= crop.days) {
          // One line per crop kind, however many ripened overnight.
          ripeCounts.set(crop.name, (ripeCounts.get(crop.name) ?? 0) + 1);
        }
      } else {
        p.dryDays += 1;
        stalled++;
        if (p.dryDays >= WITHER_AFTER_DRY_DAYS) {
          p.withered = true;
          withered++;
          events.push(`A ${crop.name} withered — two dry days.`);
        }
      }
      p.moisture = Math.max(0, p.moisture - 35);
    }
  }
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    events.push(`A new season begins: ${seasonOf(state)}!`);
    const star = starCropOfSeason(seasonOf(state));
    if (star) events.push(`${star.name} pays double this season.`);
  }
  if (grown > 0) events.unshift(`${grown} crop(s) grew overnight.`);
  for (const [name, n] of ripeCounts) {
    events.push(n === 1 ? `A ${name} is ripe and ready to pick!` : `${n}x ${name} are ripe and ready to pick!`);
  }
  if (stalled > 0 && withered === 0) events.push(`${stalled} crop(s) stalled — dry soil.`);
  state.lastEvents = events;
  state.message = `Day ${state.day} — ${seasonOf(state)} ${state.dayInSeason}. ${events[0] ?? 'A quiet morning in the garden.'}`;
  if (!state.freePlay && state.day > GOAL_DAY) {
    state.gameOver = true;
  }
  return events;
}
