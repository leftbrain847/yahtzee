// Pure game logic for a five-dice scoring game. No DOM; tested in tests/game.test.mjs and inlined into the page by scripts/build.mjs.
export const CONFIG = {
  dice: 5,
  faces: 6,
  rollsPerTurn: 3,
  upperBonusThreshold: 63,
  upperBonus: 35,
  fullHouse: 25,
  smallStraight: 30,
  largeStraight: 40,
  fiveKind: 50,
};

export const CATEGORIES = [
  { id: 'ones', label: 'Ones', upper: true, face: 1 },
  { id: 'twos', label: 'Twos', upper: true, face: 2 },
  { id: 'threes', label: 'Threes', upper: true, face: 3 },
  { id: 'fours', label: 'Fours', upper: true, face: 4 },
  { id: 'fives', label: 'Fives', upper: true, face: 5 },
  { id: 'sixes', label: 'Sixes', upper: true, face: 6 },
  { id: 'threeKind', label: 'Three of a kind' },
  { id: 'fourKind', label: 'Four of a kind' },
  { id: 'fullHouse', label: 'Full house' },
  { id: 'smallStraight', label: 'Small straight' },
  { id: 'largeStraight', label: 'Large straight' },
  { id: 'fiveKind', label: 'Five of a kind' },
  { id: 'chance', label: 'Chance' },
];

const counts = (dice) => dice.reduce((c, d) => ((c[d] = (c[d] || 0) + 1), c), {});
const sum = (dice) => dice.reduce((a, b) => a + b, 0);
const hasRun = (dice, len) => {
  const s = new Set(dice);
  for (let start = 1; start + len - 1 <= CONFIG.faces; start++) {
    let ok = true;
    for (let f = start; f < start + len; f++) if (!s.has(f)) ok = false;
    if (ok) return true;
  }
  return false;
};

export function score(id, dice, cfg = CONFIG) {
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) throw new Error(`unknown category ${id}`);
  if (cat.upper) return dice.filter((d) => d === cat.face).length * cat.face;
  const n = Object.values(counts(dice)).sort((a, b) => b - a);
  switch (id) {
    case 'threeKind': return n[0] >= 3 ? sum(dice) : 0;
    case 'fourKind': return n[0] >= 4 ? sum(dice) : 0;
    case 'fullHouse': return n[0] === 3 && n[1] === 2 ? cfg.fullHouse : 0;
    case 'smallStraight': return hasRun(dice, 4) ? cfg.smallStraight : 0;
    case 'largeStraight': return hasRun(dice, 5) ? cfg.largeStraight : 0;
    case 'fiveKind': return n[0] === 5 ? cfg.fiveKind : 0;
    case 'chance': return sum(dice);
  }
}

export function totals(card, cfg = CONFIG) {
  const upper = CATEGORIES.filter((c) => c.upper).reduce((a, c) => a + (card[c.id] ?? 0), 0);
  const lower = CATEGORIES.filter((c) => !c.upper).reduce((a, c) => a + (card[c.id] ?? 0), 0);
  const bonus = upper >= cfg.upperBonusThreshold ? cfg.upperBonus : 0;
  return { upper, bonus, lower, total: upper + bonus + lower };
}

export function newGame() {
  return { dice: Array(CONFIG.dice).fill(1), held: Array(CONFIG.dice).fill(false), rollsLeft: CONFIG.rollsPerTurn, card: {}, turn: 1 };
}

export function roll(state, rng = Math.random) {
  if (state.rollsLeft <= 0) return state;
  const dice = state.dice.map((d, i) => (state.held[i] && state.rollsLeft < CONFIG.rollsPerTurn ? d : 1 + Math.floor(rng() * CONFIG.faces)));
  return { ...state, dice, rollsLeft: state.rollsLeft - 1 };
}

export function toggleHold(state, i) {
  if (state.rollsLeft === CONFIG.rollsPerTurn) return state; // nothing rolled yet
  const held = state.held.slice();
  held[i] = !held[i];
  return { ...state, held };
}

export function choose(state, id) {
  if (state.rollsLeft === CONFIG.rollsPerTurn || id in state.card) return state;
  const card = { ...state.card, [id]: score(id, state.dice) };
  return { ...newGame(), card, turn: state.turn + 1 };
}

export const isOver = (state) => CATEGORIES.every((c) => c.id in state.card);
