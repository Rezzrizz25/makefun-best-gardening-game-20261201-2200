// main.js — the bootstrap and the game loop. One job: wire the modules
// together, run the frame loop, and hand input to input.js.

import { CANVAS_W, CANVAS_H, plotAt } from './layout.js';
import { newGardenState } from './garden.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const ui = {
  mouse: { x: CANVAS_W / 2, y: CANVAS_H / 2, inside: false },
  hoverPlot: null,
  showDaySummary: false,
  showHelp: false,
  summaryEvents: [],
};

let state;
if (shotName) {
  const shot = shotState(shotName);
  state = shot.state;
  ui.mouse = { ...shot.mouse };
  if (shot.showDaySummary) {
    ui.showDaySummary = true;
    state.lastEvents = [
      '5 crop(s) grew overnight.',
      'A Moon Pumpkin is ripe and ready to pick!',
      'A Sun Tomato is ripe and ready to pick!',
      'A new season begins: Autumn!',
      'Moon Pumpkin pays double this season.',
    ];
  }
} else {
  state = newGardenState();
  ui.mouse = { x: 300, y: 250, inside: false };
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_W / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  ui.mouse.x = p.x;
  ui.mouse.y = p.y;
  ui.mouse.inside = true;
});

canvas.addEventListener('mouseleave', () => {
  ui.mouse.inside = false;
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(state, ui, p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
  }
  handleKey(state, ui, event.key);
});

// Hovered plot, for the highlight. Recomputed every frame from the mouse.
function frame(t) {
  ui.hoverPlot = ui.mouse.inside ? plotAt(ui.mouse.x, ui.mouse.y) : null;
  drawGame(ctx, state, ui, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
