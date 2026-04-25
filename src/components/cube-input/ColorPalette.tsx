import type { CSSProperties } from 'react';
import { COLOR_HEX, COLOR_LABELS, CUBE_COLORS } from '../../domain/cubeConstants';
import { useCubeStore } from '../../store/cubeStore';

export function ColorPalette() {
  const selectedColor = useCubeStore((state) => state.selectedColor);
  const setSelectedColor = useCubeStore((state) => state.setSelectedColor);

  return (
    <section className="card">
      <h2>选择颜色</h2>
      <div className="color-palette">
        {CUBE_COLORS.map((color) => (
          <button
            className={`color-swatch ${selectedColor === color ? 'is-active' : ''}`}
            key={color}
            onClick={() => setSelectedColor(color)}
            style={{ '--swatch-color': COLOR_HEX[color] } as CSSProperties}
            type="button"
          >
            <span />
            {COLOR_LABELS[color]}
          </button>
        ))}
      </div>
    </section>
  );
}
