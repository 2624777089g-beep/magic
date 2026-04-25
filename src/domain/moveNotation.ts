import { FACE_LABELS } from './cubeConstants';
import type { Move, MoveFace, MoveRotation } from './cubeTypes';

const movePattern = /^([URFDLB])(['2]?)$/;

export function parseMove(rawMove: string): Move {
  const raw = rawMove.trim();
  const match = raw.match(movePattern);

  if (!match) {
    throw new Error(`不支持的魔方公式：${rawMove}`);
  }

  const face = match[1] as MoveFace;
  const suffix = match[2];
  const turns = suffix === '2' ? 2 : 1;
  const direction = suffix === "'" ? 'counterclockwise' : 'clockwise';

  return {
    raw,
    face,
    turns,
    direction,
    label: buildMoveLabel(face, turns, direction),
  };
}

export function parseSolutionText(solution: string): Move[] {
  return solution
    .split(/\s+/)
    .map((move) => move.trim())
    .filter(Boolean)
    .map(parseMove);
}

export function invertMove(move: Move): Move {
  if (move.turns === 2) {
    return move;
  }

  const raw = move.direction === 'clockwise' ? `${move.face}'` : move.face;
  return parseMove(raw);
}

export function moveToRotation(move: Move): MoveRotation {
  const base = getBaseQuarterTurns(move.face);
  const directionMultiplier = move.direction === 'clockwise' ? 1 : -1;

  return {
    ...getMoveLayer(move.face),
    quarterTurns: base * directionMultiplier * move.turns,
  };
}

function buildMoveLabel(face: MoveFace, turns: 1 | 2, direction: Move['direction']) {
  if (turns === 2) {
    return `${FACE_LABELS[face]}旋转 180°`;
  }

  return `${FACE_LABELS[face]}${direction === 'clockwise' ? '顺时针' : '逆时针'}转 90°`;
}

function getMoveLayer(face: MoveFace): Omit<MoveRotation, 'quarterTurns'> {
  switch (face) {
    case 'R':
      return { axis: 'x', layer: 1 };
    case 'L':
      return { axis: 'x', layer: -1 };
    case 'U':
      return { axis: 'y', layer: 1 };
    case 'D':
      return { axis: 'y', layer: -1 };
    case 'F':
      return { axis: 'z', layer: 1 };
    case 'B':
      return { axis: 'z', layer: -1 };
  }
}

function getBaseQuarterTurns(face: MoveFace) {
  switch (face) {
    case 'R':
    case 'U':
    case 'F':
      return -1;
    case 'L':
    case 'D':
    case 'B':
      return 1;
  }
}
