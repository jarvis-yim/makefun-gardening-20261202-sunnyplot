// Sunny Plot boot: find the canvas, build a fresh garden, draw it,
// and wire up input. A ?shot=start|play|end URL stages a deterministic
// scene instead, for screenshots, using the same real rules.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { freshState, plantSeed } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { freshStagedState } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

const canvas = document.getElementById('garden');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

let state;
if (shot) {
  state = freshStagedState(shot);
} else {
  state = freshState();
  // A little life on the title screen: a few beds already planted.
  state.selectedCrop = 'bean';
  state.seeds.bean += 10;
  plantSeed(state, 0);
  plantSeed(state, 7);
  state.selectedCrop = 'tomato';
  state.seeds.tomato += 10;
  plantSeed(state, 13);
  state.screen = 'title';
}

const ctx = canvas.getContext('2d');
function redraw() {
  draw(ctx, state);
}
redraw();
attachInput(canvas, state, redraw);

// Keep the canvas fresh once a second so the calendar and water read live.
setInterval(redraw, 1000);
console.log('Sunny Plot ready, seed ' + seed + ', shot ' + (shot || 'none'));
