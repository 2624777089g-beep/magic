import Cube from 'cubejs';
import { cubeStateToSolverString } from '../domain/cubeTransforms';
import { validateCubeState } from '../domain/cubeValidation';
import type { CubeState, Move } from '../domain/cubeTypes';
import { parseSolutionText } from '../domain/moveNotation';

let solverReady = false;

export type SolveResult =
  | { ok: true; moves: Move[]; raw: string }
  | { ok: false; error: string };

export function solveCube(state: CubeState): SolveResult {
  const validation = validateCubeState(state);

  if (!validation.ok) {
    return {
      ok: false,
      error: validation.errors.join('；'),
    };
  }

  try {
    if (!solverReady) {
      Cube.initSolver();
      solverReady = true;
    }

    const facelets = cubeStateToSolverString(state);
    const raw = Cube.fromString(facelets).solve();

    return {
      ok: true,
      raw,
      moves: parseSolutionText(raw),
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? `求解失败：${error.message}`
          : '求解失败：当前魔方状态可能不是一个合法状态',
    };
  }
}
