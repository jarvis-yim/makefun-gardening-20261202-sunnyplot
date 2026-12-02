// Sunny Plot drawing: HUD, beds, crops, gardener and screens on one canvas.
// All art is drawn shapes and text, no images, no network.
import { BED_GAP, BED_HEIGHT, BED_LEFT, BED_TOP, BED_WIDTH, CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, GRID_COLS, GRID_ROWS, SEASONS } from './config.js';
import { cropOf, isRipe, seasonName } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function bedRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: BED_LEFT + col * (BED_WIDTH + BED_GAP),
    y: BED_TOP + row * (BED_HEIGHT + BED_GAP),
    w: BED_WIDTH,
    h: BED_HEIGHT,
  };
}

function drawHud(ctx, state) {
  ctx.fillStyle = '#2e6b34';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 96);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + state.score, 24, 62);
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  const season = seasonName(state);
  const seasonIndex = SEASONS.indexOf(season) + 1;
  ctx.fillText(season + '  Day ' + Math.min(state.day, 14) + ' / 14', 640, 42);
  ctx.font = '22px sans-serif';
  const calendar = SEASONS.map((s, i) => (i + 1 === seasonIndex ? '[' + s + ']' : s)).join('  >  ');
  ctx.fillText(calendar, 640, 76);
  ctx.textAlign = 'right';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('💧 ' + state.water + '   ♥'.repeat(state.hearts) + '♥'.repeat(0), 1256, 42);
  ctx.font = '22px sans-serif';
  ctx.fillText('Water left: ' + state.water + '   Hearts: ' + state.hearts, 1256, 76);
}

function drawCrop(ctx, bed, rect) {
  const crop = cropOf(bed);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2 + 8;
  if (!crop) {
    ctx.fillStyle = '#8a6b4a';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, cy);
    return;
  }
  const stage = Math.min(1, bed.growth / crop.days);
  const size = 18 + stage * 34;
  ctx.font = size + 'px sans-serif';
  ctx.textAlign = 'center';
  const face = isRipe(bed) ? crop.sprout : (stage < 0.5 ? '🌱' : '🌿');
  ctx.fillText(face, cx, cy + 6);
  ctx.fillStyle = isRipe(bed) ? '#fff3b0' : '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(crop.label + (isRipe(bed) ? ' RIPE!' : ' ' + bed.growth + '/' + crop.days), cx, rect.y + 24);
  if (bed.watered) {
    ctx.fillStyle = '#7ec8f2';
    ctx.font = '18px sans-serif';
    ctx.fillText('💧 watered', cx, rect.y + rect.h - 8);
  }
}

function drawBeds(ctx, state) {
  for (let i = 0; i < state.beds.length; i += 1) {
    const rect = bedRect(i);
    const bed = state.beds[i];
    ctx.fillStyle = bed.pest ? '#7a3b2e' : '#6b4a2f';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = '#8a6b4a';
    ctx.fillRect(rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8);
    drawCrop(ctx, bed, rect);
    if (bed.pest) {
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('🐛', rect.x + rect.w - 8, rect.y + 30);
      ctx.fillStyle = '#ffdddd';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('PEST!', rect.x + rect.w - 8, rect.y + 50);
    }
    const selected = state.gardener.col + state.gardener.row * GRID_COLS === i;
    if (selected) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 4;
      ctx.strokeRect(rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6);
    }
  }
}

function drawGardener(ctx, state) {
  // The gardener walks the strip between the HUD and the beds, watering
  // can in hand, above the selected bed so no bed label is covered.
  const rect = bedRect(state.gardener.col + state.gardener.row * GRID_COLS);
  const gx = rect.x + rect.w / 2;
  ctx.font = '30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🧑‍🌾💧', gx, 140);
  ctx.fillStyle = '#2e6b34';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('gardener', gx, 112);
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(0, 620, CANVAS_WIDTH, 100);
  ctx.fillStyle = '#333333';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  const tools = [
    '[1] Plant 🌱  [2] Water 💧  [3] Harvest 🧺  [4] Shoo 🐛',
    'Tool: ' + state.tool + '  |  Seed: ' + CROPS[state.selectedCrop].label + ' (keys Z/X/C to pick seed)',
  ];
  ctx.fillText(tools[0], 24, 652);
  ctx.fillText(tools[1], 24, 684);
  ctx.textAlign = 'right';
  ctx.fillText('Seeds 🌱 bean ' + state.seeds.bean + '  🍅 tomato ' + state.seeds.tomato + '  🎃 pumpkin ' + state.seeds.pumpkin, 1256, 652);
  const totalHarvest = state.harvested.bean + state.harvested.tomato + state.harvested.pumpkin;
  ctx.fillText('Harvest 🧺 ' + totalHarvest + '  (bean ' + state.harvested.bean + ' / tomato ' + state.harvested.tomato + ' / pumpkin ' + state.harvested.pumpkin + ')', 1256, 684);
  ctx.textAlign = 'center';
  ctx.font = '20px sans-serif';
  ctx.fillText(state.message + '   —   Space: End Day   •   Click a bed to use the tool', 640, 712);
}

export function draw(ctx, state) {
  ctx.fillStyle = '#a8d98a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(0, 96, CANVAS_WIDTH, 14);
  drawHud(ctx, state);
  if (state.screen === 'title') {
    drawBeds(ctx, state);
    ctx.fillStyle = 'rgba(20, 60, 20, 0.82)';
    ctx.fillRect(180, 130, 920, 420);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUNNY PLOT', 640, 220);
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px sans-serif';
    ctx.fillText('A tiny garden game — plant, water, harvest!', 640, 272);
    ctx.font = '24px sans-serif';
    ctx.fillText('Plant seeds, water them, harvest when ripe.', 640, 322);
    ctx.fillText('Shoo aphids before nightfall or lose a heart.', 640, 356);
    ctx.fillText('Finish 14 days of Spring + Summer for your final score.', 640, 390);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('Click or press Enter to start', 640, 470);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Arrows / WASD move  •  1-4 tools  •  Z/X/C seeds  •  Space ends the day', 640, 512);
    return;
  }
  drawBeds(ctx, state);
  drawGardener(ctx, state);
  drawToolbar(ctx, state);
  if (state.screen === 'over') {
    ctx.fillStyle = 'rgba(20, 60, 20, 0.85)';
    ctx.fillRect(240, 150, 800, 380);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 56px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.day > 14 ? 'SEASON COMPLETE!' : 'GAME OVER', 640, 240);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('FINAL SCORE: ' + state.score, 640, 320);
    ctx.font = '26px sans-serif';
    const totalHarvest = state.harvested.bean + state.harvested.tomato + state.harvested.pumpkin;
    ctx.fillText('Harvested ' + totalHarvest + ' crops  •  Hearts left: ' + state.hearts, 640, 372);
    ctx.fillText(state.message, 640, 412);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('Press R to play again', 640, 478);
  }
}
