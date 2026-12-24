import { BALL_COLOR_ORDER } from './data';
import {
  BallColorId,
  DifficultyTier,
  GameMode,
  LevelConfig,
  MAX_LEVELS,
  TUBE_CAPACITY,
  TubeState,
} from './types';

// Deterministic Mulberry32 PRNG
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(level: number, mode: GameMode): number {
  const modeSalt: Record<GameMode, number> = {
    classic: 1009,
    time: 2749,
    moves: 4517,
    christmas: 6323,
    relax: 8191,
  };
  return (level * 7919 + modeSalt[mode] * 31) >>> 0;
}

export function getTierForLevel(level: number): DifficultyTier {
  if (level <= 10) return 'Easy';
  if (level <= 50) return 'Normal';
  if (level <= 100) return 'Medium';
  if (level <= 200) return 'Hard';
  if (level <= 350) return 'Expert';
  return 'Master';
}

export function getLevelStructure(level: number, mode: GameMode): {
  numColors: number;
  numEmpty: number;
  scrambleSteps: number;
  tier: DifficultyTier;
} {
  const clamped = Math.max(1, Math.min(MAX_LEVELS, level));
  const tier = getTierForLevel(clamped);

  if (mode === 'christmas') {
    // Festive curve starting friendly and growing up to 12 colors
    if (clamped <= 3) return { numColors: 3, numEmpty: 2, scrambleSteps: 14 + clamped * 4, tier };
    if (clamped <= 10) return { numColors: 4, numEmpty: 2, scrambleSteps: 22 + clamped * 3, tier };
    if (clamped <= 25) return { numColors: 5 + Math.floor((clamped - 11) / 8), numEmpty: 2, scrambleSteps: 40 + clamped, tier };
    if (clamped <= 60) return { numColors: 7 + Math.floor((clamped - 26) / 18), numEmpty: 2, scrambleSteps: 65 + Math.floor(clamped * 0.7), tier };
    return { numColors: Math.min(12, 9 + Math.floor((clamped - 61) / 40)), numEmpty: 2, scrambleSteps: 95 + Math.floor(clamped * 0.4), tier };
  }

  // Standard 500-level progression matching the specification:
  // 1-10: Easy (3-4 tubes total at start, growing to 4 colors)
  // 11-50: Normal (5-6 colors)
  // 51-100: Medium (7-8 colors)
  // 101-200: Hard (9-10 colors)
  // 201-350: Expert (11-12 colors)
  // 351-500: Master (13-15 colors)
  if (clamped === 1) return { numColors: 2, numEmpty: 1, scrambleSteps: 10, tier }; // 3 tubes total
  if (clamped === 2) return { numColors: 3, numEmpty: 1, scrambleSteps: 14, tier }; // 4 tubes total
  if (clamped <= 4) return { numColors: 3, numEmpty: 2, scrambleSteps: 18 + clamped * 2, tier };
  if (clamped <= 10) return { numColors: 4, numEmpty: 2, scrambleSteps: 24 + clamped * 2, tier };
  if (clamped <= 30) return { numColors: 5, numEmpty: 2, scrambleSteps: 42 + (clamped - 10), tier };
  if (clamped <= 50) return { numColors: 6, numEmpty: 2, scrambleSteps: 58 + (clamped - 30), tier };
  if (clamped <= 75) return { numColors: 7, numEmpty: 2, scrambleSteps: 76 + Math.floor((clamped - 50) * 0.8), tier };
  if (clamped <= 100) return { numColors: 8, numEmpty: 2, scrambleSteps: 92 + Math.floor((clamped - 75) * 0.8), tier };
  if (clamped <= 150) return { numColors: 9, numEmpty: 2, scrambleSteps: 112 + Math.floor((clamped - 100) * 0.6), tier };
  if (clamped <= 200) return { numColors: 10, numEmpty: 2, scrambleSteps: 132 + Math.floor((clamped - 150) * 0.6), tier };
  if (clamped <= 275) return { numColors: 11, numEmpty: 2, scrambleSteps: 152 + Math.floor((clamped - 200) * 0.5), tier };
  if (clamped <= 350) return { numColors: 12, numEmpty: 2, scrambleSteps: 170 + Math.floor((clamped - 275) * 0.5), tier };
  if (clamped <= 400) return { numColors: 13, numEmpty: 2, scrambleSteps: 188 + Math.floor((clamped - 350) * 0.4), tier };
  if (clamped <= 450) return { numColors: 14, numEmpty: 2, scrambleSteps: 204 + Math.floor((clamped - 400) * 0.4), tier };
  return { numColors: 15, numEmpty: 2, scrambleSteps: 220 + Math.floor((clamped - 450) * 0.4), tier };
}

export function isTubeComplete(tube: TubeState): boolean {
  if (tube.length !== TUBE_CAPACITY) return false;
  const first = tube[0];
  return tube.every((b) => b === first);
}

export function isTubeEmpty(tube: TubeState): boolean {
  return tube.length === 0;
}

export function isBoardSolved(tubes: TubeState[]): boolean {
  return tubes.every((tube) => tube.length === 0 || isTubeComplete(tube));
}

export function canMoveBall(tubes: TubeState[], from: number, to: number): boolean {
  if (from === to) return false;
  const src = tubes[from];
  const dst = tubes[to];
  if (!src || !dst) return false;
  if (src.length === 0) return false;
  if (dst.length >= TUBE_CAPACITY) return false;
  const ball = src[src.length - 1];
  if (dst.length === 0) return true;
  return dst[dst.length - 1] === ball;
}

export function applyMove(tubes: TubeState[], from: number, to: number): TubeState[] {
  const next = tubes.map((t) => [...t]);
  const ball = next[from].pop();
  if (ball !== undefined) {
    next[to].push(ball);
  }
  return next;
}

export function getAllValidMoves(tubes: TubeState[]): Array<{ from: number; to: number }> {
  const moves: Array<{ from: number; to: number }> = [];
  for (let i = 0; i < tubes.length; i++) {
    if (tubes[i].length === 0) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (canMoveBall(tubes, i, j)) {
        moves.push({ from: i, to: j });
      }
    }
  }
  return moves;
}

export function hasAnyUsefulMove(tubes: TubeState[]): boolean {
  for (let i = 0; i < tubes.length; i++) {
    const src = tubes[i];
    if (src.length === 0 || isTubeComplete(src)) continue;
    const isUniform = src.every((b) => b === src[0]);
    for (let j = 0; j < tubes.length; j++) {
      if (i === j) continue;
      if (!canMoveBall(tubes, i, j)) continue;
      // Moving a uniform tube into an empty tube doesn't make progress
      if (isUniform && tubes[j].length === 0) continue;
      return true;
    }
  }
  return false;
}

function selectColors(numColors: number, mode: GameMode, rng: () => number): BallColorId[] {
  if (mode === 'christmas') {
    const festiveOrder: BallColorId[] = [
      'red',
      'green',
      'golden',
      'white',
      'darkBlue',
      'lightGreen',
      'yellow',
      'pink',
      'purple',
      'cyan',
      'orange',
      'rainbow',
    ];
    return festiveOrder.slice(0, numColors);
  }

  // First 10 levels use the most iconic high-contrast colors cleanly;
  // higher levels pick deterministic shuffled subsets so every level feels fresh
  // and Master levels (351-500) showcase all 15 colors including Golden & Rainbow!
  const pool = [...BALL_COLOR_ORDER];
  if (numColors >= 13) {
    return pool.slice(0, numColors);
  }
  // Keep first few levels super intuitive
  if (numColors <= 4 && rng() > 0.65) {
    return pool.slice(0, numColors);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, numColors);
}

/**
 * Generates a 100% mathematically guaranteed solvable puzzle via valid reverse-moves
 * from the solved state.
 *
 * Invariant: Moving top ball from `src` to `dst` in reverse is reversible by a legal
 * forward move `dst -> src` iff after removing the top ball from `src`, `src` is either
 * empty OR its new top ball has the SAME color as the moved ball.
 */
function buildReverseScrambledBoard(
  colors: BallColorId[],
  numEmpty: number,
  scrambleSteps: number,
  rng: () => number
): { tubes: TubeState[]; reverseCount: number } {
  const tubes: TubeState[] = colors.map((c) => Array(TUBE_CAPACITY).fill(c));
  for (let e = 0; e < numEmpty; e++) {
    tubes.push([]);
  }

  // First, seed empty tubes smoothly so reverse moves can freely distribute colors.
  // Actually, under strict single-ball reverse rule, from a solved state:
  // popping 1 ball from tube A leaves 3 balls of color A, so moving back dst -> A IS ALWAYS LEGAL!
  let lastFrom = -1;
  let lastTo = -1;
  let reverseCount = 0;
  let stalled = 0;

  for (let step = 0; step < scrambleSteps && stalled < 40; step++) {
    const candidates: Array<{ from: number; to: number; weight: number }> = [];

    for (let from = 0; from < tubes.length; from++) {
      const src = tubes[from];
      if (src.length === 0) continue;
      const moved = src[src.length - 1];
      const belowSameOrEmpty = src.length === 1 || src[src.length - 2] === moved;
      if (!belowSameOrEmpty) continue;

      for (let to = 0; to < tubes.length; to++) {
        if (from === to) continue;
        const dst = tubes[to];
        if (dst.length >= TUBE_CAPACITY) continue;

        // Avoid immediate trivial undo
        if (from === lastTo && to === lastFrom) continue;

        let weight = 1;
        // Strongly prefer placing onto a DIFFERENT color to mix the puzzle!
        if (dst.length > 0 && dst[dst.length - 1] !== moved) {
          weight += 6;
        }
        // Prefer emptying/mixing complete mono-color tubes early
        if (src.length === TUBE_CAPACITY && isTubeComplete(src)) {
          weight += 5;
        }
        // Slight preference for placing onto non-empty tubes so empty tubes remain usable
        if (dst.length > 0 && dst.length < TUBE_CAPACITY) {
          weight += 2;
        }
        // Avoid filling a tube completely with mixed balls only to block everything, still allow it occasionally
        if (dst.length === TUBE_CAPACITY - 1 && dst.every((b) => b === moved)) {
          weight = 0.2;
        }

        candidates.push({ from, to, weight });
      }
    }

    if (candidates.length === 0) {
      stalled++;
      break;
    }

    const totalWeight = candidates.reduce((acc, c) => acc + c.weight, 0);
    let pick = rng() * totalWeight;
    let chosen = candidates[0];
    for (const c of candidates) {
      pick -= c.weight;
      if (pick <= 0) {
        chosen = c;
        break;
      }
    }

    const ball = tubes[chosen.from].pop()!;
    tubes[chosen.to].push(ball);
    lastFrom = chosen.from;
    lastTo = chosen.to;
    reverseCount++;
  }

  // Final tidy pass: make sure NO tube is left completely solved at start
  // and try to ensure the empty tubes are empty (optional, looks cleaner like Google Play Ball Sort!)
  // Wait: swapping full tubes to the front keeps board presentation crisp.
  const fullTubes = tubes.filter((t) => t.length > 0);
  const emptyTubes = tubes.filter((t) => t.length === 0);

  // If a color accidentally stayed completely solved (4 of same color), do a quick valid swap
  for (let i = 0; i < fullTubes.length; i++) {
    if (isTubeComplete(fullTubes[i])) {
      for (let j = 0; j < fullTubes.length; j++) {
        if (i === j || isTubeComplete(fullTubes[j])) continue;
        if (fullTubes[j].length < TUBE_CAPACITY) {
          const moved = fullTubes[i].pop()!;
          fullTubes[j].push(moved);
          reverseCount++;
          break;
        }
      }
    }
  }

  // Shuffle order of tubes so the colors are visually scattered across rows
  const ordered = [...fullTubes, ...emptyTubes];
  for (let i = fullTubes.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }

  return { tubes: ordered, reverseCount };
}

export function generateLevel(level: number, mode: GameMode): LevelConfig {
  const clamped = Math.max(1, Math.min(MAX_LEVELS, Math.floor(level)));
  const rng = createRng(hashSeed(clamped, mode));
  const { numColors, numEmpty, scrambleSteps, tier } = getLevelStructure(clamped, mode);
  const colors = selectColors(numColors, mode, rng);

  // Retry once if somehow solved or too trivial
  let result = buildReverseScrambledBoard(colors, numEmpty, scrambleSteps, rng);
  let tries = 0;
  while ((isBoardSolved(result.tubes) || countMixedTubes(result.tubes) < Math.min(2, numColors)) && tries < 6) {
    result = buildReverseScrambledBoard(colors, numEmpty, scrambleSteps + tries * 12, rng);
    tries++;
  }

  // Estimate fair par moves based on actual color transitions & reverse scramble
  const transitions = countTransitions(result.tubes);
  const parMoves = Math.max(
    numColors * 3,
    Math.round(Math.min(result.reverseCount, transitions * 2.4 + numColors * 2.2))
  );

  let timeLimit: number | undefined;
  let moveLimit: number | undefined;

  if (mode === 'time') {
    // Generous yet exciting countdown scaling with number of colors
    timeLimit = Math.round(40 + numColors * 18 + (clamped > 100 ? 15 : 0));
  } else if (mode === 'moves') {
    // Playable strict move budget giving smart players a real challenge
    moveLimit = Math.round(parMoves * 1.45 + 6);
  }

  return {
    level: clamped,
    mode,
    tier,
    numColors,
    numEmpty,
    tubes: result.tubes,
    parMoves,
    timeLimit,
    moveLimit,
  };
}

function countTransitions(tubes: TubeState[]): number {
  let count = 0;
  for (const t of tubes) {
    for (let i = 1; i < t.length; i++) {
      if (t[i] !== t[i - 1]) count++;
    }
  }
  return count;
}

function countMixedTubes(tubes: TubeState[]): number {
  let count = 0;
  for (const t of tubes) {
    if (t.length === 0) continue;
    const first = t[0];
    if (t.some((b) => b !== first)) count++;
  }
  return count;
}

export function cloneTubes(tubes: TubeState[]): TubeState[] {
  return tubes.map((t) => [...t]);
}

export function computeStars(moves: number, parMoves: number): number {
  if (moves <= parMoves * 1.25) return 3;
  if (moves <= parMoves * 1.75) return 2;
  return 1;
}

export function computeScore(
  moves: number,
  parMoves: number,
  numColors: number,
  stars: number,
  mode: GameMode,
  timeLeft?: number
): number {
  const base = numColors * 120;
  const efficiencyBonus = Math.max(0, Math.round((parMoves * 2 - moves) * 18));
  const starBonus = stars * 150;
  const timeBonus = mode === 'time' && timeLeft ? timeLeft * 12 : 0;
  return base + efficiencyBonus + starBonus + timeBonus;
}
