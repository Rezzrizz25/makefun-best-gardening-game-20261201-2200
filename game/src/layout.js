// layout.js — where everything on the 1280x800 garden screen lives.
// One job: geometry. Every hit-test and every draw call reads these rects,
// so the beds, the side panel and the toolbar never drift apart.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Top bar: title, coins, goal, and the season calendar.
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 70 };

// Four beds in a 2x2 grid, three plots across and two down each.
export const BED_W = 440;
export const BED_H = 290;
export const BED_GAP = 24;
export const BED_ORIGIN_X = 24;
export const BED_ORIGIN_Y = 90;
export const PLOT_COLS = 3;
export const PLOT_ROWS = 2;
export const PLOT_PAD = 14;
export const PLOT_GAP = 12;

export function bedRect(bedIndex) {
  const col = bedIndex % 2;
  const row = Math.floor(bedIndex / 2);
  return {
    x: BED_ORIGIN_X + col * (BED_W + BED_GAP),
    y: BED_ORIGIN_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function plotRect(bedIndex, plotIndex) {
  const bed = bedRect(bedIndex);
  const col = plotIndex % PLOT_COLS;
  const row = Math.floor(plotIndex / PLOT_COLS);
  const plotW = (BED_W - PLOT_PAD * 2 - PLOT_GAP * (PLOT_COLS - 1)) / PLOT_COLS;
  const plotH = (BED_H - PLOT_PAD * 2 - PLOT_GAP * (PLOT_ROWS - 1)) / PLOT_ROWS;
  return {
    x: bed.x + PLOT_PAD + col * (plotW + PLOT_GAP),
    y: bed.y + PLOT_PAD + row * (plotH + PLOT_GAP),
    w: plotW,
    h: plotH,
  };
}

// Right panel: tools, seeds, harvest basket, the well and the day buttons.
export const PANEL = { x: 960, y: 90, w: 296, h: 610 };
export const PANEL_SECTIONS = {
  tools: { x: 972, y: 100, w: 272, h: 96 },
  seeds: { x: 972, y: 206, w: 272, h: 168 },
  basket: { x: 972, y: 384, w: 272, h: 140 },
  well: { x: 972, y: 534, w: 132, h: 62 },
  sell: { x: 1112, y: 534, w: 132, h: 62 },
  endDay: { x: 972, y: 606, w: 272, h: 52 },
};

// Bottom bar: what is in hand, and the controls.
export const BOTTOM_BAR = { x: 0, y: 716, w: 1280, h: 84 };

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Which plot, if any, sits under a canvas point. Returns {bed, plot} or null. */
export function plotAt(x, y) {
  for (let bed = 0; bed < 4; bed++) {
    for (let plot = 0; plot < PLOT_COLS * PLOT_ROWS; plot++) {
      if (pointIn(plotRect(bed, plot), x, y)) return { bed, plot };
    }
  }
  return null;
}
