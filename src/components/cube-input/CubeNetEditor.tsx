import type { CSSProperties } from 'react';
import { COLOR_HEX, COLOR_LABELS, FACE_LABELS } from '../../domain/cubeConstants';
import type { CubeFace } from '../../domain/cubeTypes';
import { useCubeStore } from '../../store/cubeStore';
import { ColorPalette } from './ColorPalette';

const NET_FACE_LAYOUT: Record<CubeFace, string> = {
  U: 'net-u',
  L: 'net-l',
  F: 'net-f',
  R: 'net-r',
  B: 'net-b',
  D: 'net-d',
};

const NET_FACES: CubeFace[] = ['U', 'L', 'F', 'R', 'B', 'D'];

export function CubeNetEditor() {
  const cubeState = useCubeStore((state) => state.cubeState);
  const selectedColor = useCubeStore((state) => state.selectedColor);
  const selectedFace = useCubeStore((state) => state.selectedFace);
  const resetFace = useCubeStore((state) => state.resetFace);
  const setSelectedFace = useCubeStore((state) => state.setSelectedFace);
  const setStickerColor = useCubeStore((state) => state.setStickerColor);

  function handleStickerClick(face: CubeFace, index: number) {
    setSelectedFace(face);
    setStickerColor(face, index, selectedColor);
  }

  return (
    <section className="card cube-net-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">展开图录入</p>
          <h2>六面状态</h2>
        </div>
        <ColorPalette compact />
      </div>

      <div className="cube-net" aria-label="六面展开图">
        {NET_FACES.map((face) => (
          <div
            className={`net-face ${selectedFace === face ? 'is-active' : ''}`}
            key={face}
            style={{ gridArea: NET_FACE_LAYOUT[face] } as CSSProperties}
          >
            <div className="net-face-toolbar">
              <button
                className="net-face-label"
                onClick={() => setSelectedFace(face)}
                type="button"
              >
                {FACE_LABELS[face]}
              </button>
              <button
                aria-label={`恢复${FACE_LABELS[face]}默认颜色`}
                className="net-face-reset"
                onClick={() => resetFace(face)}
                type="button"
              >
                恢复
              </button>
            </div>

            <div className="net-face-grid" aria-label={`${FACE_LABELS[face]}九宫格`}>
              {cubeState[face].map((color, index) => (
                <button
                  aria-label={`${FACE_LABELS[face]}第 ${index + 1} 格，当前 ${COLOR_LABELS[color]}`}
                  className="sticker-button net-sticker-button"
                  key={`${face}-${index}`}
                  onClick={() => handleStickerClick(face, index)}
                  style={{ backgroundColor: COLOR_HEX[color] }}
                  type="button"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="hint">
        先选择颜色，再直接点击展开图中的色块。六个中心块决定求解器的颜色映射。
      </p>
    </section>
  );
}
