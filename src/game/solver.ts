import { applyMove, canMoveBall, isBoardSolved, isTubeComplete } from './levels';
import { HintMove, TUBE_CAPACITY, TubeState } from './types';

function canonicalKey(tubes: TubeState[]): string {
  return tubes
    .map((t) => t.join(','))
    .sort()
    .join('|');
}

function heuristic(tubes: TubeState[]): number {
  let h = 0;
  for (const t of tubes) {
    if (t.length === 0) continue;
    let uniform = true;
    for (let i = 1; i < t.length; i++) {
      if (t[i] !== t[i - 1]) {
        h += 2;
        uniform = false;
      }
    }
    if (!uniform) h += 1;
    else if (t.length < TUBE_CAPACITY) h += 0.2;
  }
  return h;
}

function isRedundantMove(tubes: TubeState[], from: number, to: number): boolean {
  const src = tubes[from];
  const dst = tubes[to];
  if (src.length === 0 || isTubeComplete(src)) return true;

  // Never move a uniform stack into an empty tube (no progress)
  const srcUniform = src.every((b) => b === src[0]);
  if (srcUniform && dst.length === 0) return true;

  // Avoid splitting a uniform pair if moving to a smaller matching stack creates a loop
  if (srcUniform && dst.length > 0 && dst.every((b) => b === dst[0])) {
    // Only beneficial if dst is strictly >= src length (consolidating into fuller tube!)
    if (dst.length < src.length) return true;
  }

  return false;
}

function scoreHeuristicMove(tubes: TubeState[], from: number, to: number): number {
  const src = tubes[from];
  const dst = tubes[to];
  const ball = src[src.length - 1];
  let score = 0;

  // Top run length of same color in src
  let run = 0;
  for (let i = src.length - 1; i >= 0 && src[i] === ball; i--) run++;

  // Does this complete a tube?
  const dstUniform = dst.length === 0 || dst.every((b) => b === ball);
  if (dst.length > 0 && dstUniform && dst.length + 1 === TUBE_CAPACITY) {
    score += 120;
  }

  // Stacking onto a uniform matching tube is great
  if (dst.length > 0 && dstUniform) {
    score += 40 + dst.length * 14;
  } else if (dst.length > 0) {
    score += 20;
  }

  // Revealing a different color underneath in src is great
  if (src.length > run) {
    score += 18;
    // Penalize breaking a big run unless dst has room for whole run
    const freeSpace = TUBE_CAPACITY - dst.length;
    if (run > freeSpace) score -= 25;
  } else if (src.length === 1 && dst.length > 0) {
    // Emptying a tube is super valuable!
    score += 55;
  }

  // Moving to empty tube is last-resort helper (better when src is mixed)
  if (dst.length === 0) {
    score += src.every((b) => b === ball) ? -100 : 12;
  }

  return score;
}

/**
 * Finds the best legal hint move using a fast bounded best-first search.
 * Falls back cleanly to a smart constructive heuristic if the board is very deep.
 */
export function findHintMove(tubes: TubeState[], lastMove?: { from: number; to: number } | null): HintMove | null {
  if (isBoardSolved(tubes)) return null;

  // Bounded greedy best-first search for a guaranteed solution step
  interface Node {
    tubes: TubeState[];
    firstMove: HintMove | null;
    depth: number;
    score: number;
  }

  const visited = new Set<string>();
  const startKey = canonicalKey(tubes);
  visited.add(startKey);

  const queue: Node[] = [{ tubes, firstMove: null, depth: 0, score: heuristic(tubes) }];
  const MAX_NODES = 1200;
  let expanded = 0;

  while (queue.length > 0 && expanded < MAX_NODES) {
    // Pop lowest heuristic score node
    let bestIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].score < queue[bestIdx].score) bestIdx = i;
    }
    const curr = queue.splice(bestIdx, 1)[0];
    expanded++;

    if (curr.depth >= 24) continue;

    for (let i = 0; i < curr.tubes.length; i++) {
      if (curr.tubes[i].length === 0) continue;
      for (let j = 0; j < curr.tubes.length; j++) {
        if (!canMoveBall(curr.tubes, i, j)) continue;
        if (isRedundantMove(curr.tubes, i, j)) continue;

        const next = applyMove(curr.tubes, i, j);
        const firstMove = curr.firstMove ?? { from: i, to: j };

        if (isBoardSolved(next)) {
          return firstMove;
        }

        const key = canonicalKey(next);
        if (visited.has(key)) continue;
        visited.add(key);

        queue.push({
          tubes: next,
          firstMove,
          depth: curr.depth + 1,
          score: heuristic(next) + (curr.depth + 1) * 0.28,
        });
      }
    }
  }

  // Fallback: pick highest-scoring valid non-redundant move (avoiding immediate undo)
  const fallback: Array<{ move: HintMove; score: number }> = [];
  for (let i = 0; i < tubes.length; i++) {
    for (let j = 0; j < tubes.length; j++) {
      if (!canMoveBall(tubes, i, j)) continue;
      if (isRedundantMove(tubes, i, j)) continue;
      let sc = scoreHeuristicMove(tubes, i, j);
      if (lastMove && i === lastMove.to && j === lastMove.from) {
        sc -= 60;
      }
      fallback.push({ move: { from: i, to: j }, score: sc });
    }
  }

  if (fallback.length > 0) {
    fallback.sort((a, b) => b.score - a.score);
    return fallback[0].move;
  }

  // Last resort: any legal non-complete-tube move
  for (let i = 0; i < tubes.length; i++) {
    if (isTubeComplete(tubes[i])) continue;
    for (let j = 0; j < tubes.length; j++) {
      if (canMoveBall(tubes, i, j)) {
        return { from: i, to: j };
      }
    }
  }

  return null;
}
