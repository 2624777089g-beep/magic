export type CubeFace = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

export type CubeColor = 'white' | 'yellow' | 'red' | 'orange' | 'blue' | 'green';

export type CubeState = Record<CubeFace, CubeColor[]>;

export type MoveFace = CubeFace;

export type MoveDirection = 'clockwise' | 'counterclockwise';

export type Move = {
  raw: string;
  face: MoveFace;
  turns: 1 | 2;
  direction: MoveDirection;
  label: string;
};

export type Axis = 'x' | 'y' | 'z';

export type CubeletPosition = {
  x: -1 | 0 | 1;
  y: -1 | 0 | 1;
  z: -1 | 0 | 1;
};

export type StickerDirection = 'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz';

export type Cubelet = {
  id: string;
  position: CubeletPosition;
  stickers: Partial<Record<StickerDirection, CubeColor>>;
};

export type MoveRotation = {
  axis: Axis;
  layer: -1 | 0 | 1;
  quarterTurns: number;
};
