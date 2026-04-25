import { useCubeStore } from '../../store/cubeStore';

export function SolutionSteps() {
  const solutionMoves = useCubeStore((state) => state.solutionMoves);
  const currentStepIndex = useCubeStore((state) => state.currentStepIndex);

  return (
    <ol className="solution-list">
      {solutionMoves.map((move, index) => (
        <li
          className={[
            index === currentStepIndex ? 'is-current' : '',
            index < currentStepIndex ? 'is-done' : '',
          ].join(' ')}
          key={`${move.raw}-${index}`}
        >
          <span className="move-code">{move.raw}</span>
          <span>{move.label}</span>
        </li>
      ))}
    </ol>
  );
}
