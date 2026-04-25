import cubeCoreSource from 'cubejs/lib/cube.js?raw';
import cubeSolveSource from 'cubejs/lib/solve.js?raw';
import { cubeStateToSolverString } from '../domain/cubeTransforms';
import { validateCubeState } from '../domain/cubeValidation';
import type { CubeState, Move } from '../domain/cubeTypes';
import { parseSolutionText } from '../domain/moveNotation';

let solverReady = false;

type CubeConstructor = {
  initSolver(): void;
  fromString(facelets: string): {
    solve(): string;
  };
};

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
      const Cube = loadCubejs();
      Cube.initSolver();
      solverReady = true;
    }

    const facelets = cubeStateToSolverString(state);
    const raw = getCubeConstructor().fromString(facelets).solve();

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

function loadCubejs(): CubeConstructor {
  if (getCubeConstructorOrNull()) {
    return getCubeConstructor();
  }

  runCubejsSource(cubeCoreSource);
  runCubejsSource(cubeSolveSource);

  return getCubeConstructor();
}

function getCubeConstructor(): CubeConstructor {
  const Cube = getCubeConstructorOrNull();

  if (!Cube) {
    throw new Error('求解器初始化失败');
  }

  return Cube;
}

function getCubeConstructorOrNull(): CubeConstructor | null {
  return (globalThis as typeof globalThis & { Cube?: CubeConstructor }).Cube ?? null;
}

function runCubejsSource(source: string) {
  const patchedSource = source.replaceAll('.call(this);', '.call(globalThis);');
  const execute = new Function('globalThis', patchedSource);
  execute(globalThis);
}
