import { CUBE_FACES, FACE_TO_DIRECTION } from './cubeConstants';
import type {
  Axis,
  CubeColor,
  CubeFace,
  Cubelet,
  CubeletPosition,
  CubeState,
  Move,
  StickerDirection,
} from './cubeTypes';
import { moveToRotation } from './moveNotation';

type Vector = { x: number; y: number; z: number };

const directionVectors: Record<StickerDirection, Vector> = {
  px: { x: 1, y: 0, z: 0 },
  nx: { x: -1, y: 0, z: 0 },
  py: { x: 0, y: 1, z: 0 },
  ny: { x: 0, y: -1, z: 0 },
  pz: { x: 0, y: 0, z: 1 },
  nz: { x: 0, y: 0, z: -1 },
};

export function cloneCubeState(state: CubeState): CubeState {
  return {
    U: [...state.U],
    R: [...state.R],
    F: [...state.F],
    D: [...state.D],
    L: [...state.L],
    B: [...state.B],
  };
}

export function cubeStateToSolverString(state: CubeState): string {
  const colorToFace = new Map<CubeColor, CubeFace>();

  for (const face of CUBE_FACES) {
    colorToFace.set(state[face][4], face);
  }

  return CUBE_FACES.map((face) =>
    state[face].map((color) => colorToFace.get(color) ?? '?').join(''),
  ).join('');
}

export function cubeStateToCubelets(state: CubeState): Cubelet[] {
  const cubelets = new Map<string, Cubelet>();

  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        const position = { x, y, z } as CubeletPosition;
        cubelets.set(positionKey(position), {
          id: positionKey(position),
          position,
          stickers: {},
        });
      }
    }
  }

  for (const face of CUBE_FACES) {
    state[face].forEach((color, index) => {
      const position = faceIndexToPosition(face, index);
      const cubelet = cubelets.get(positionKey(position));
      if (!cubelet) return;

      cubelet.stickers[FACE_TO_DIRECTION[face]] = color;
    });
  }

  return [...cubelets.values()];
}

export function applyMoveToCubelets(cubelets: Cubelet[], move: Move): Cubelet[] {
  const rotation = moveToRotation(move);

  return cubelets.map((cubelet) => {
    if (cubelet.position[rotation.axis] !== rotation.layer) {
      return cubelet;
    }

    const nextPosition = rotatePosition(cubelet.position, rotation.axis, rotation.quarterTurns);
    const nextStickers = rotateStickers(cubelet.stickers, rotation.axis, rotation.quarterTurns);

    return {
      ...cubelet,
      id: positionKey(nextPosition),
      position: nextPosition,
      stickers: nextStickers,
    };
  });
}

export function positionKey(position: CubeletPosition) {
  return `${position.x}:${position.y}:${position.z}`;
}

export function isCubeletInMoveLayer(cubelet: Cubelet, move: Move) {
  const rotation = moveToRotation(move);
  return cubelet.position[rotation.axis] === rotation.layer;
}

function faceIndexToPosition(face: CubeFace, index: number): CubeletPosition {
  const row = Math.floor(index / 3);
  const col = index % 3;

  switch (face) {
    case 'U':
      return { x: (col - 1) as -1 | 0 | 1, y: 1, z: (row - 1) as -1 | 0 | 1 };
    case 'D':
      return { x: (col - 1) as -1 | 0 | 1, y: -1, z: (1 - row) as -1 | 0 | 1 };
    case 'F':
      return { x: (col - 1) as -1 | 0 | 1, y: (1 - row) as -1 | 0 | 1, z: 1 };
    case 'B':
      return { x: (1 - col) as -1 | 0 | 1, y: (1 - row) as -1 | 0 | 1, z: -1 };
    case 'R':
      return { x: 1, y: (1 - row) as -1 | 0 | 1, z: (1 - col) as -1 | 0 | 1 };
    case 'L':
      return { x: -1, y: (1 - row) as -1 | 0 | 1, z: (col - 1) as -1 | 0 | 1 };
  }
}

function rotatePosition(position: CubeletPosition, axis: Axis, quarterTurns: number): CubeletPosition {
  const vector = rotateVector(position, axis, quarterTurns);
  return {
    x: normalizeCoord(vector.x),
    y: normalizeCoord(vector.y),
    z: normalizeCoord(vector.z),
  };
}

function rotateStickers(
  stickers: Cubelet['stickers'],
  axis: Axis,
  quarterTurns: number,
): Cubelet['stickers'] {
  const next: Cubelet['stickers'] = {};

  for (const [direction, color] of Object.entries(stickers) as [StickerDirection, CubeColor][]) {
    const vector = rotateVector(directionVectors[direction], axis, quarterTurns);
    next[vectorToDirection(vector)] = color;
  }

  return next;
}

function rotateVector(vector: Vector, axis: Axis, quarterTurns: number): Vector {
  const normalizedTurns = ((quarterTurns % 4) + 4) % 4;
  let current = { ...vector };

  for (let i = 0; i < normalizedTurns; i += 1) {
    current = rotateVectorOnce(current, axis);
  }

  return current;
}

function rotateVectorOnce(vector: Vector, axis: Axis): Vector {
  switch (axis) {
    case 'x':
      return { x: vector.x, y: -vector.z, z: vector.y };
    case 'y':
      return { x: vector.z, y: vector.y, z: -vector.x };
    case 'z':
      return { x: -vector.y, y: vector.x, z: vector.z };
  }
}

function vectorToDirection(vector: Vector): StickerDirection {
  const key = Object.entries(directionVectors).find(
    ([, directionVector]) =>
      directionVector.x === vector.x && directionVector.y === vector.y && directionVector.z === vector.z,
  )?.[0];

  if (!key) {
    throw new Error('无法转换贴纸方向');
  }

  return key as StickerDirection;
}

function normalizeCoord(value: number): -1 | 0 | 1 {
  if (value > 0) return 1;
  if (value < 0) return -1;
  return 0;
}
