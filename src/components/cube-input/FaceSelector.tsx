import { CUBE_FACES, FACE_LABELS } from '../../domain/cubeConstants';
import { useCubeStore } from '../../store/cubeStore';

export function FaceSelector() {
  const selectedFace = useCubeStore((state) => state.selectedFace);
  const setSelectedFace = useCubeStore((state) => state.setSelectedFace);

  return (
    <div className="face-tabs" role="tablist" aria-label="选择魔方面">
      {CUBE_FACES.map((face) => (
        <button
          className={selectedFace === face ? 'is-active' : ''}
          key={face}
          onClick={() => setSelectedFace(face)}
          role="tab"
          type="button"
        >
          {FACE_LABELS[face]}
        </button>
      ))}
    </div>
  );
}
