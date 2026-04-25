import { CUBE_COLORS } from './cubeConstants';
import type { CubeColor, CubeFace, CubeState } from './cubeTypes';

export type ValidationResult = {
  ok: boolean;
  errors: string[];
};

export function validateCubeState(state: CubeState): ValidationResult {
  const errors: string[] = [];
  const counts = new Map<CubeColor, number>();
  const centers = new Set<CubeColor>();

  for (const color of CUBE_COLORS) {
    counts.set(color, 0);
  }

  for (const [face, stickers] of Object.entries(state) as [CubeFace, CubeColor[]][]) {
    if (stickers.length !== 9) {
      errors.push(`${face} 面必须正好有 9 个色块`);
      continue;
    }

    centers.add(stickers[4]);

    for (const color of stickers) {
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
  }

  if (centers.size !== 6) {
    errors.push('六个中心块颜色不能重复');
  }

  for (const color of CUBE_COLORS) {
    const count = counts.get(color) ?? 0;
    if (count !== 9) {
      errors.push(`${color} 颜色当前有 ${count} 个，必须正好 9 个`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}
