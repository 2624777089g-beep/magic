import { useCubeStore } from '../../store/cubeStore';

export function StepControls() {
  const currentStepIndex = useCubeStore((state) => state.currentStepIndex);
  const solutionMoves = useCubeStore((state) => state.solutionMoves);
  const isAnimating = useCubeStore((state) => state.isAnimating);
  const requestNextStep = useCubeStore((state) => state.requestNextStep);
  const requestCurrentStepPreview = useCubeStore((state) => state.requestCurrentStepPreview);
  const activeMove = useCubeStore((state) => state.activeMove);
  const activeMoveMode = useCubeStore((state) => state.activeMoveMode);
  const isDone = currentStepIndex >= solutionMoves.length;
  const nextMove = solutionMoves[currentStepIndex];

  return (
    <div className="step-controls">
      <div>
        <p className="step-progress">
          {isDone ? '已完成' : `第 ${currentStepIndex + 1} / ${solutionMoves.length} 步`}
        </p>
        <p className="next-step-label">
          {activeMove
            ? `${activeMoveMode === 'preview' ? '正在回看' : '正在执行'}：${activeMove.raw} ${activeMove.label}`
            : nextMove?.label ?? '魔方已还原'}
        </p>
      </div>
      <div className="step-button-row">
        <button
          className="secondary-button"
          disabled={isAnimating || isDone}
          onClick={requestCurrentStepPreview}
          type="button"
        >
          回看当前步骤
        </button>
        <button
          className="primary-button"
          disabled={isAnimating || isDone}
          onClick={requestNextStep}
          type="button"
        >
          {isAnimating ? '动画中...' : isDone ? '完成' : '下一步动画'}
        </button>
      </div>
    </div>
  );
}
