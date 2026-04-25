import type { CubeColor, CubeFace, CubeState, StickerDirection } from './cubeTypes';

export const CUBE_FACES: CubeFace[] = ['U', 'R', 'F', 'D', 'L', 'B'];

export const CUBE_COLORS: CubeColor[] = [
  'white',
  'yellow',
  'red',
  'orange',
  'blue',
  'green',
];

export const FACE_LABELS: Record<CubeFace, string> = {
  U: '上面',
  R: '右面',
  F: '前面',
  D: '下面',
  L: '左面',
  B: '后面',
};

export const COLOR_LABELS: Record<CubeColor, string> = {
  white: '白',
  yellow: '黄',
  red: '红',
  orange: '橙',
  blue: '蓝',
  green: '绿',
};

export const COLOR_HEX: Record<CubeColor, string> = {
  white: '#f8fafc',
  yellow: '#facc15',
  red: '#ef4444',
  orange: '#f97316',
  blue: '#2563eb',
  green: '#22c55e',
};

export const FACE_TO_DIRECTION: Record<CubeFace, StickerDirection> = {
  U: 'py',
  D: 'ny',
  R: 'px',
  L: 'nx',
  F: 'pz',
  B: 'nz',
};

export const solvedCubeState: CubeState = {
  U: Array(9).fill('white') as CubeColor[],
  R: Array(9).fill('red') as CubeColor[],
  F: Array(9).fill('green') as CubeColor[],
  D: Array(9).fill('yellow') as CubeColor[],
  L: Array(9).fill('orange') as CubeColor[],
  B: Array(9).fill('blue') as CubeColor[],
};
