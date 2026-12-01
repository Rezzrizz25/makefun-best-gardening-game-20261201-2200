// shots.js — the four staged garden states the screenshots are taken from.
// One job: demo states. A ?shot= URL asks for one, and the game opens
// already in that state — the same code, the same rendering, no special path.
// The states are fixed layouts, never random, so every screenshot is stable.

import { newGardenState, endDay, plantSeed, waterPlot, harvestPlot, sellBasket } from './garden.js';
import { cropById } from './crops.js';

function setPlot(state, bed, plot, cropId, progress, moisture) {
  const p = state.beds[bed].plots[plot];
  p.cropId = cropId;
  p.progress = progress;
  p.moisture = moisture;
  p.dryDays = 0;
  p.withered = false;
}

function setSeeds(state, seeds) {
  for (const [id, n] of Object.entries(seeds)) state.seeds[id] = n;
}

function setBasket(state, basket) {
  for (const [id, n] of Object.entries(basket)) state.basket[id] = n;
}

/**
 * Build the state for a screenshot. `name` is one of cover, water, harvest,
 * autumn. Returns { state, mouse } — mouse is where the watering can rests.
 */
export function shotState(name) {
  const state = newGardenState();
  const mouse = { x: 640, y: 400, inside: true };

  if (name === 'cover') {
    // The cover: beds at several stages at once, can in hand over a bed,
    // seed and harvest inventory stocked, Spring calendar on screen.
    state.day = 5;
    state.dayInSeason = 5;
    state.seasonIndex = 0;
    state.coins = 86;
    state.earned = 132;
    state.canWater = 4;
    state.tool = 'water';
    setSeeds(state, { radish: 4, lettuce: 3, carrot: 5, tomato: 2, pumpkin: 1 });
    setBasket(state, { radish: 3, lettuce: 2, carrot: 0, tomato: 1, pumpkin: 0 });
    // Bed 1: a radish ready, a lettuce leafy, a carrot budding.
    setPlot(state, 0, 0, 'radish', 2, 80);
    setPlot(state, 0, 1, 'lettuce', 1, 60);
    setPlot(state, 0, 2, 'carrot', 2, 90);
    setPlot(state, 0, 3, 'tomato', 1, 40);
    setPlot(state, 0, 4, 'radish', 0, 100);
    // Bed 2: tomato nearly ripe, pumpkin sprouting, lettuce ready.
    setPlot(state, 1, 0, 'tomato', 4, 70);
    setPlot(state, 1, 1, 'pumpkin', 1, 55);
    setPlot(state, 1, 2, 'lettuce', 3, 85);
    setPlot(state, 1, 4, 'carrot', 3, 65);
    setPlot(state, 1, 5, 'radish', 1, 75);
    // Bed 3: mixed growth, one withered plot to show the stakes.
    setPlot(state, 2, 0, 'carrot', 4, 50);
    setPlot(state, 2, 1, 'pumpkin', 3, 60);
    setPlot(state, 2, 2, 'tomato', 2, 30);
    setPlot(state, 2, 3, 'lettuce', 2, 95);
    const w = state.beds[2].plots[4];
    w.cropId = 'radish'; w.progress = 1; w.moisture = 0; w.dryDays = 2; w.withered = true;
    setPlot(state, 2, 5, 'radish', 2, 100);
    // Bed 4: freshly sown and sprouting.
    setPlot(state, 3, 0, 'pumpkin', 0, 100);
    setPlot(state, 3, 1, 'carrot', 1, 80);
    setPlot(state, 3, 2, 'tomato', 0, 90);
    setPlot(state, 3, 4, 'lettuce', 1, 70);
    mouse.x = 300;
    mouse.y = 250;
    state.cursor = { bed: 0, plot: 0 };
    state.message = 'Spring, Day 5 — the garden is coming alive. Water the thirsty beds!';
    return { state, mouse };
  }

  if (name === 'water') {
    // Mid-growth watering: the can over a dry tomato bed, droplets implied
    // by the freshly wet soil, Summer calendar with the tomato star.
    state.day = 12;
    state.dayInSeason = 4;
    state.seasonIndex = 1; // Summer
    state.coins = 120;
    state.earned = 168;
    state.canWater = 3;
    state.tool = 'water';
    setSeeds(state, { radish: 2, lettuce: 2, carrot: 4, tomato: 3, pumpkin: 2 });
    setBasket(state, { radish: 5, lettuce: 1, carrot: 2, tomato: 0, pumpkin: 0 });
    setPlot(state, 0, 0, 'tomato', 3, 100);
    setPlot(state, 0, 1, 'tomato', 2, 0);
    setPlot(state, 0, 2, 'carrot', 2, 100);
    setPlot(state, 0, 3, 'radish', 2, 0);
    setPlot(state, 0, 4, 'lettuce', 2, 60);
    setPlot(state, 1, 0, 'tomato', 4, 90);
    setPlot(state, 1, 1, 'pumpkin', 2, 40);
    setPlot(state, 1, 2, 'carrot', 3, 100);
    setPlot(state, 1, 3, 'radish', 1, 0);
    setPlot(state, 2, 0, 'lettuce', 3, 70);
    setPlot(state, 2, 1, 'tomato', 1, 100);
    setPlot(state, 2, 2, 'carrot', 1, 30);
    setPlot(state, 3, 0, 'pumpkin', 4, 80);
    setPlot(state, 3, 1, 'tomato', 2, 60);
    mouse.x = 620;
    mouse.y = 220;
    state.cursor = { bed: 0, plot: 1 };
    state.message = 'Summer, Day 4 — Sun Tomatoes pay double. Water the dry bed before night!';
    return { state, mouse };
  }

  if (name === 'harvest') {
    // Harvest morning: ripe crops everywhere, a full basket, day-end summary open.
    state.day = 9;
    state.dayInSeason = 1;
    state.seasonIndex = 2; // Autumn
    state.coins = 210;
    state.earned = 238;
    state.canWater = 6;
    state.tool = 'harvest';
    setSeeds(state, { radish: 3, lettuce: 1, carrot: 2, tomato: 1, pumpkin: 1 });
    setBasket(state, { radish: 4, lettuce: 3, carrot: 2, tomato: 2, pumpkin: 1 });
    setPlot(state, 0, 0, 'pumpkin', 7, 60);
    setPlot(state, 0, 1, 'radish', 2, 40);
    setPlot(state, 0, 2, 'carrot', 4, 50);
    setPlot(state, 0, 3, 'tomato', 5, 70);
    setPlot(state, 0, 4, 'lettuce', 3, 30);
    setPlot(state, 1, 0, 'pumpkin', 6, 80);
    setPlot(state, 1, 1, 'carrot', 4, 60);
    setPlot(state, 1, 2, 'radish', 2, 90);
    setPlot(state, 1, 4, 'tomato', 5, 40);
    setPlot(state, 2, 0, 'lettuce', 3, 55);
    setPlot(state, 2, 1, 'pumpkin', 7, 65);
    setPlot(state, 2, 2, 'carrot', 3, 45);
    setPlot(state, 3, 0, 'tomato', 4, 75);
    setPlot(state, 3, 1, 'radish', 2, 85);
    mouse.x = 300;
    mouse.y = 200;
    state.cursor = { bed: 0, plot: 0 };
    state.message = 'Autumn, Day 1 — Moon Pumpkins are ripe and pay double. Harvest them!';
    return { state, mouse, showDaySummary: true };
  }

  if (name === 'autumn') {
    // A later season: the garden deep in Autumn, pumpkins everywhere,
    // the goal nearly met, the calendar showing Day 7 of 8.
    state.day = 23;
    state.dayInSeason = 7;
    state.seasonIndex = 2; // Autumn
    state.coins = 310;
    state.earned = 246;
    state.goalMet = true;
    state.canWater = 5;
    state.tool = 'water';
    setSeeds(state, { radish: 6, lettuce: 4, carrot: 3, tomato: 2, pumpkin: 3 });
    setBasket(state, { radish: 2, lettuce: 2, carrot: 4, tomato: 1, pumpkin: 2 });
    setPlot(state, 0, 0, 'pumpkin', 7, 70);
    setPlot(state, 0, 1, 'pumpkin', 5, 60);
    setPlot(state, 0, 2, 'carrot', 4, 80);
    setPlot(state, 0, 3, 'tomato', 5, 50);
    setPlot(state, 0, 4, 'radish', 2, 90);
    setPlot(state, 0, 5, 'lettuce', 3, 40);
    setPlot(state, 1, 0, 'pumpkin', 6, 75);
    setPlot(state, 1, 1, 'carrot', 3, 65);
    setPlot(state, 1, 2, 'pumpkin', 4, 85);
    setPlot(state, 1, 3, 'lettuce', 2, 55);
    setPlot(state, 1, 4, 'tomato', 3, 45);
    setPlot(state, 1, 5, 'radish', 1, 95);
    setPlot(state, 2, 0, 'carrot', 4, 70);
    setPlot(state, 2, 1, 'pumpkin', 7, 60);
    setPlot(state, 2, 2, 'radish', 2, 80);
    setPlot(state, 2, 3, 'tomato', 5, 50);
    setPlot(state, 2, 4, 'lettuce', 3, 90);
    setPlot(state, 2, 5, 'carrot', 2, 40);
    setPlot(state, 3, 0, 'pumpkin', 3, 65);
    setPlot(state, 3, 1, 'radish', 2, 75);
    setPlot(state, 3, 2, 'carrot', 4, 85);
    setPlot(state, 3, 3, 'pumpkin', 5, 55);
    setPlot(state, 3, 4, 'tomato', 4, 95);
    setPlot(state, 3, 5, 'lettuce', 1, 60);
    mouse.x = 700;
    mouse.y = 560;
    state.cursor = { bed: 2, plot: 1 };
    state.message = 'Autumn, Day 7 — one day left. The goal is met; the pumpkins are glorious.';
    return { state, mouse };
  }

  return { state, mouse };
}
