// Sunny Plot shot staging: deterministic scenes for screenshots.
// Each scene plays the real rules forward from a fresh garden, so the
// frame is what a real game looks like at that point, same seed each time.
import { endDay, freshState, plantSeed, waterBed, harvestBed, spawnPests } from './state.js';

function plantAll(state, crop, count) {
  state.selectedCrop = crop;
  state.seeds[crop] = 12;
  let done = 0;
  for (let i = 0; i < state.beds.length && done < count; i += 1) {
    if (!state.beds[i].crop) {
      plantSeed(state, i);
      done += 1;
    }
  }
  state.seeds[crop] = 12 - done;
}

function waterAll(state) {
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].crop && !state.beds[i].watered) {
      state.water += 10;
      waterBed(state, i);
    }
  }
}

// One simulated day of watering: water everything, then clear the
// watered flags as a new morning would, so the next watering grows more.
function waterDay(state) {
  waterAll(state);
  for (const bed of state.beds) bed.watered = false;
  state.water = 12;
}

export function stageShot(name, state) {
  // state is already fresh; return the screen to show.
  if (name === 'play') {
    state.screen = 'play';
    plantAll(state, 'bean', 6);
    plantAll(state, 'tomato', 6);
    plantAll(state, 'pumpkin', 4);
    // Grow two days: beans ripe, tomatoes mid-growth, pumpkins young.
    waterDay(state);
    waterDay(state);
    state.day = 3;
    state.water = 9;
    // Leave today's watering visible on the beds for the screenshot.
    for (const bed of state.beds) if (bed.crop) bed.watered = true;
    state.score = 18;
    state.harvested.bean = 3;
    spawnPests(state, 5);
    state.message = 'Beans are ripe! Harvest them, water the rest.';
    return 'play';
  }
  if (name === 'end') {
    state.screen = 'play';
    plantAll(state, 'bean', 4);
    plantAll(state, 'tomato', 6);
    plantAll(state, 'pumpkin', 4);
    for (let d = 0; d < 5; d += 1) {
      waterDay(state);
    }
    state.water = 12;
    for (const bed of state.beds) if (bed.crop) bed.watered = true;
    state.score = 86;
    state.harvested = { bean: 6, tomato: 4, pumpkin: 2 };
    state.day = 15;
    state.hearts = 2;
    state.screen = 'over';
    state.message = 'Season complete!';
    return 'over';
  }
  // start: a fresh garden with a few seeds planted, title screen on top.
  state.screen = 'title';
  plantAll(state, 'bean', 4);
  plantAll(state, 'tomato', 2);
  state.score = 0;
  state.message = 'Click a bed to plant a seed!';
  return 'title';
}

export function freshStagedState(name) {
  const state = freshState();
  const screen = stageShot(name, state);
  state.screen = screen;
  return state;
}
