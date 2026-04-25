import { COLOR_HEX, COLOR_LABELS, FACE_LABELS } from '../../domain/cubeConstants';
import { useCubeStore } from '../../store/cubeStore';
import { FaceSelector } from './FaceSelector';

export function FaceEditor() {
  const cubeState = useCubeStore((state) => state.cubeState);
  const selectedColor = useCubeStore((state) => state.selectedColor);
  const selectedFace = useCubeStore((state) => state.selectedFace);
  const setStickerColor = useCubeStore((state) => state.setStickerColor);

  return (
    <section className="card face-editor-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">手动录入</p>
          <h2>{FACE_LABELS[selectedFace]}</h2>
        </div>
        <span className="selected-color-pill">
          当前颜色：{COLOR_LABELS[selectedColor]}
        </span>
      </div>

      <FaceSelector />

      <div className="face-grid" aria-label={`${FACE_LABELS[selectedFace]}九宫格`}>
        {cubeState[selectedFace].map((color, index) => (
          <button
            aria-label={`${FACE_LABELS[selectedFace]}第 ${index + 1} 格，当前 ${COLOR_LABELS[color]}`}
            className="sticker-button"
            key={`${selectedFace}-${index}`}
            onClick={() => setStickerColor(selectedFace, index, selectedColor)}
            style={{ backgroundColor: COLOR_HEX[color] }}
            type="button"
          />
        ))}
      </div>

      <p className="hint">先选择颜色，再点击九宫格。中心块决定该面的颜色映射。</p>
    </section>
  );
}
