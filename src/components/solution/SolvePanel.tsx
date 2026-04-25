import { solveCube } from '../../solver/kociembaAdapter';
import { useCubeStore } from '../../store/cubeStore';
import { SolutionSteps } from './SolutionSteps';
import { StepControls } from './StepControls';

export function SolvePanel() {
  const cubeState = useCubeStore((state) => state.cubeState);
  const solutionMoves = useCubeStore((state) => state.solutionMoves);
  const solveError = useCubeStore((state) => state.solveError);
  const setSolution = useCubeStore((state) => state.setSolution);
  const resetCube = useCubeStore((state) => state.resetCube);

  function handleSolve() {
    const result = solveCube(cubeState);

    if (!result.ok) {
      setSolution([], result.error);
      return;
    }

    setSolution(result.moves);
  }

  return (
    <section className="card solve-panel">
      <div className="card-heading">
        <div>
          <p className="eyebrow">求解路线</p>
          <h2>步骤引导</h2>
        </div>
      </div>

      <div className="actions">
        <button className="primary-button" onClick={handleSolve} type="button">
          生成还原步骤
        </button>
        <button className="secondary-button" onClick={resetCube} type="button">
          重置魔方
        </button>
      </div>

      {solveError ? <p className="error-message">{solveError}</p> : null}

      {solutionMoves.length > 0 ? (
        <>
          <StepControls />
          <SolutionSteps />
        </>
      ) : (
        <p className="empty-state">录入状态后点击求解。步骤会同时显示标准公式和中文说明。</p>
      )}
    </section>
  );
}
