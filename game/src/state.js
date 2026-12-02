// Sunny Plot garden state: beds, crops, water, hearts, days and score.
// A bed is empty, or holds one crop with a growth count and a watered flag
// for today. Pests are bed indexes that appeared this morning.
import { CROPS, GRID_COLS, GRID_ROWS, START_HEARTS, START_SEEDS, TOTAL_DAYS, WATER_PER_DAY } from './config.js';

export function freshState() {
  const beds = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    beds.push({ crop: null, growth: 0, watered: false, pest: false });
  }
  return {
    screen: 'title',
    day: 1,
    score: 0,
    hearts: START_HEARTS,
    water: WATER_PER_DAY,
    seeds: { ...START_SEEDS },
    harvested: { bean: 0, tomato: 0, pumpkin: 0 },
    beds,
    selectedCrop: 'bean',
    tool: 'plant',
    message: 'Click a bed to plant a seed!',
    cursor: { x: 640, y: 360 },
    gardener: { col: 2, row: 1 },
    dayLog: [],
  };
}

export function seasonName(state) {
  return state.day <= 7 ? 'Spring' : 'Summer';
}

export function cropOf(bed) {
  return bed.crop ? CROPS[bed.crop] : null;
}

export function isRipe(bed) {
  const crop = cropOf(bed);
  return crop !== null && bed.growth >= crop.days;
}

export function plantSeed(state, index) {
  const bed = state.beds[index];
  if (!bed || bed.crop) return 'That bed is already planted.';
  const key = state.selectedCrop;
  if (state.seeds[key] <= 0) return 'No ' + CROPS[key].label + ' seeds left!';
  state.seeds[key] -= 1;
  bed.crop = key;
  bed.growth = 0;
  bed.watered = false;
  return 'Planted a ' + CROPS[key].label + ' seed.';
}

export function waterBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return 'Nothing to water there.';
  if (bed.watered) return 'Already watered today.';
  if (state.water <= 0) return 'Water can is empty! End the day to refill.';
  state.water -= 1;
  bed.watered = true;
  bed.growth += 1;
  return 'Splashed! ' + CROPS[bed.crop].label + ' is growing.';
}

export function harvestBed(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.crop) return 'Nothing to harvest there.';
  if (!isRipe(bed)) return 'Not ripe yet - water it more.';
  const key = bed.crop;
  state.score += CROPS[key].points;
  state.harvested[key] += 1;
  state.beds[index] = { crop: null, growth: 0, watered: false, pest: false };
  return 'Harvested ' + CROPS[key].label + ' +' + CROPS[key].points + '!';
}

export function shooPest(state, index) {
  const bed = state.beds[index];
  if (!bed || !bed.pest) return 'No pest on that bed.';
  bed.pest = false;
  return 'Shooed the aphid away!';
}

export function actOnBed(state, index) {
  if (state.screen !== 'play') return;
  let note = '';
  if (state.tool === 'plant') note = plantSeed(state, index);
  else if (state.tool === 'water') note = waterBed(state, index);
  else if (state.tool === 'harvest') note = harvestBed(state, index);
  else note = shooPest(state, index);
  state.message = note;
}

// Deterministic morning pests: a seeded pick of two beds, never the same twice in a row.
export function spawnPests(state, seed) {
  let a = (seed * 7 + state.day * 5) % state.beds.length;
  let b = (seed * 11 + state.day * 3 + 4) % state.beds.length;
  if (b === a) b = (b + 5) % state.beds.length;
  state.beds[a].pest = true;
  state.beds[b].pest = true;
}

export function endDay(state) {
  if (state.screen !== 'play') return;
  let lost = 0;
  for (const bed of state.beds) {
    if (bed.pest && bed.crop) {
      bed.crop = null;
      bed.growth = 0;
      bed.pest = false;
      lost += 1;
    } else {
      bed.pest = false;
    }
    bed.watered = false;
  }
  if (lost > 0) {
    state.hearts -= 1;
    state.message = 'Aphids ate ' + lost + ' crop' + (lost > 1 ? 's' : '') + '! Lost a heart.';
  } else {
    state.message = 'A quiet night. The garden rests.';
  }
  state.water = WATER_PER_DAY;
  state.seeds.bean += 2;
  state.seeds.tomato += 1;
  if (state.day % 3 === 0) state.seeds.pumpkin += 1;
  state.day += 1;
  if (state.hearts <= 0) {
    state.hearts = 0;
    state.screen = 'over';
    state.message = 'The garden wilted...';
  } else if (state.day > TOTAL_DAYS) {
    state.screen = 'over';
    state.message = 'Season complete!';
  } else {
    spawnPests(state, 3);
  }
}
