// Sunny Plot tuning: canvas size, bed grid, crops and seasons.
// Every number here is a design choice for this garden, not a copy.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const BED_GAP = 14;
export const BED_TOP = 150;
export const BED_LEFT = 90;
export const BED_WIDTH = 178;
export const BED_HEIGHT = 108;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;
export const WATER_PER_DAY = 12;
export const START_HEARTS = 3;
export const START_SEEDS = { bean: 6, tomato: 4, pumpkin: 2 };

// cropKey: days of watering to ripen, points at harvest, seed cost, colour, label
export const CROPS = {
  bean: { days: 2, points: 6, seeds: 1, colour: '#7ec850', ripeColour: '#4da62e', label: 'Bean', sprout: '🌱' },
  tomato: { days: 3, points: 12, seeds: 1, colour: '#e85d3d', ripeColour: '#d63a1e', label: 'Tomato', sprout: '🍅' },
  pumpkin: { days: 5, points: 25, seeds: 1, colour: '#f2a541', ripeColour: '#e8861a', label: 'Pumpkin', sprout: '🎃' },
};

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_SHOO = 'shoo';
