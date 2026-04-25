import { create } from 'zustand';
import { solvedCubeState } from '../domain/cubeConstants';
import {
  applyMoveToCubelets,
  cloneCubeState,
  cubeStateToCubelets,
} from '../domain/cubeTransforms';
import type { CubeColor, CubeFace, CubeState, Cubelet, Move } from '../domain/cubeTypes';

type CubeAppState = {
  cubeState: CubeState;
  cubelets: Cubelet[];
  selectedFace: CubeFace;
  selectedColor: CubeColor;
  solutionMoves: Move[];
  currentStepIndex: number;
  activeMove: Move | null;
  activeMoveMode: 'apply' | 'preview' | null;
  isAnimating: boolean;
  solveError: string | null;
  setStickerColor: (face: CubeFace, index: number, color: CubeColor) => void;
  resetFace: (face: CubeFace) => void;
  setSelectedFace: (face: CubeFace) => void;
  setSelectedColor: (color: CubeColor) => void;
  setSolution: (moves: Move[], error?: string | null) => void;
  requestNextStep: () => void;
  requestCurrentStepPreview: () => void;
  completeActiveMove: () => void;
  resetCube: () => void;
};

export const useCubeStore = create<CubeAppState>((set, get) => ({
  cubeState: cloneCubeState(solvedCubeState),
  cubelets: cubeStateToCubelets(solvedCubeState),
  selectedFace: 'F',
  selectedColor: 'green',
  solutionMoves: [],
  currentStepIndex: 0,
  activeMove: null,
  activeMoveMode: null,
  isAnimating: false,
  solveError: null,

  setStickerColor: (face, index, color) => {
    const nextCubeState = cloneCubeState(get().cubeState);
    nextCubeState[face][index] = color;

    set({
      cubeState: nextCubeState,
      cubelets: cubeStateToCubelets(nextCubeState),
      solutionMoves: [],
      currentStepIndex: 0,
      activeMove: null,
      activeMoveMode: null,
      isAnimating: false,
      solveError: null,
    });
  },

  resetFace: (face) => {
    const nextCubeState = cloneCubeState(get().cubeState);
    nextCubeState[face] = [...solvedCubeState[face]];

    set({
      cubeState: nextCubeState,
      cubelets: cubeStateToCubelets(nextCubeState),
      selectedFace: face,
      solutionMoves: [],
      currentStepIndex: 0,
      activeMove: null,
      activeMoveMode: null,
      isAnimating: false,
      solveError: null,
    });
  },

  setSelectedFace: (face) => set({ selectedFace: face }),

  setSelectedColor: (color) => set({ selectedColor: color }),

  setSolution: (moves, error = null) =>
    set({
      solutionMoves: moves,
      currentStepIndex: 0,
      activeMove: null,
      activeMoveMode: null,
      isAnimating: false,
      solveError: error,
      cubelets: cubeStateToCubelets(get().cubeState),
    }),

  requestNextStep: () => {
    const { currentStepIndex, isAnimating, solutionMoves } = get();
    if (isAnimating || currentStepIndex >= solutionMoves.length) {
      return;
    }

    set({
      activeMove: solutionMoves[currentStepIndex],
      activeMoveMode: 'apply',
      isAnimating: true,
    });
  },

  requestCurrentStepPreview: () => {
    const { currentStepIndex, isAnimating, solutionMoves } = get();
    if (isAnimating || currentStepIndex >= solutionMoves.length) {
      return;
    }

    set({
      activeMove: solutionMoves[currentStepIndex],
      activeMoveMode: 'preview',
      isAnimating: true,
    });
  },

  completeActiveMove: () => {
    const { activeMove, activeMoveMode, cubelets, currentStepIndex } = get();
    if (!activeMove) return;

    if (activeMoveMode === 'preview') {
      set({
        activeMove: null,
        activeMoveMode: null,
        isAnimating: false,
      });
      return;
    }

    set({
      cubelets: applyMoveToCubelets(cubelets, activeMove),
      currentStepIndex: currentStepIndex + 1,
      activeMove: null,
      activeMoveMode: null,
      isAnimating: false,
    });
  },

  resetCube: () => {
    const nextCubeState = cloneCubeState(solvedCubeState);
    set({
      cubeState: nextCubeState,
      cubelets: cubeStateToCubelets(nextCubeState),
      selectedFace: 'F',
      selectedColor: 'green',
      solutionMoves: [],
      currentStepIndex: 0,
      activeMove: null,
      activeMoveMode: null,
      isAnimating: false,
      solveError: null,
    });
  },
}));
