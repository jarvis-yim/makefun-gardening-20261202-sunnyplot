// Sunny Plot input: keyboard moves the gardener and picks tools/seeds,
// mouse clicks beds and the End Day area. No external input library.
import { BED_GAP, BED_HEIGHT, BED_LEFT, BED_TOP, BED_WIDTH, GRID_COLS, GRID_ROWS } from './config.js';
import { actOnBed, endDay } from './state.js';

export function bedAtPoint(x, y) {
  const col = Math.floor((x - BED_LEFT) / (BED_WIDTH + BED_GAP));
  const row = Math.floor((y - BED_TOP) / (BED_HEIGHT + BED_GAP));
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return -1;
  const withinX = x - (BED_LEFT + col * (BED_WIDTH + BED_GAP));
  const withinY = y - (BED_TOP + row * (BED_HEIGHT + BED_GAP));
  if (withinX < 0 || withinX > BED_WIDTH || withinY < 0 || withinY > BED_HEIGHT) return -1;
  return row * GRID_COLS + col;
}

export function attachInput(canvas, state, onRedraw) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    state.cursor = { x, y };
    if (state.screen === 'title') {
      state.screen = 'play';
      state.message = 'Click a bed to plant a seed!';
      onRedraw();
      return;
    }
    if (state.screen === 'over') {
      onRedraw();
      return;
    }
    const index = bedAtPoint(x, y);
    if (index >= 0) {
      state.gardener.col = index % GRID_COLS;
      state.gardener.row = Math.floor(index / GRID_COLS);
      actOnBed(state, index);
    }
    onRedraw();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
      state.screen = 'play';
      onRedraw();
      return;
    }
    if (state.screen === 'over' && key === 'r') {
      window.location.reload();
      return;
    }
    if (state.screen !== 'play') return;
    if (key === 'arrowleft' || key === 'a') state.gardener.col = Math.max(0, state.gardener.col - 1);
    else if (key === 'arrowright' || key === 'd') state.gardener.col = Math.min(GRID_COLS - 1, state.gardener.col + 1);
    else if (key === 'arrowup' || key === 'w') state.gardener.row = Math.max(0, state.gardener.row - 1);
    else if (key === 'arrowdown' || key === 's') state.gardener.row = Math.min(GRID_ROWS - 1, state.gardener.row + 1);
    else if (key === '1') state.tool = 'plant';
    else if (key === '2') state.tool = 'water';
    else if (key === '3') state.tool = 'harvest';
    else if (key === '4') state.tool = 'shoo';
    else if (key === 'z') state.selectedCrop = 'bean';
    else if (key === 'x') state.selectedCrop = 'tomato';
    else if (key === 'c') state.selectedCrop = 'pumpkin';
    else if (key === ' ') {
      endDay(state);
      onRedraw();
      return;
    } else if (key === 'enter') {
      const index = state.gardener.row * GRID_COLS + state.gardener.col;
      actOnBed(state, index);
    } else {
      return;
    }
    onRedraw();
  });
}
