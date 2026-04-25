import type { CSSProperties } from 'react';
import { COLOR_HEX, COLOR_LABELS, CUBE_COLORS } from '../../domain/cubeConstants';
import { useCubeStore } from '../../store/cubeStore';

type ColorPaletteProps = {
  compact?: boolean;
};

export function ColorPalette({ compact = false }: ColorPaletteProps) {
  const selectedColor = useCubeStore((state) => state.selectedColor);
  const setSelectedColor = useCubeStore((state) => state.setSelectedColor);

  const palette = (
    <div className={`color-palette ${compact ? 'is-compact' : ''}`} aria-label="选择颜色">
      {CUBE_COLORS.map((color) => (
        <button
          aria-label={COLOR_LABELS[color]}
          className={`color-swatch ${compact ? 'is-compact' : ''} ${
            selectedColor === color ? 'is-active' : ''
          }`}
          key={color}
          onClick={() => setSelectedColor(color)}
          style={{ '--swatch-color': COLOR_HEX[color] } as CSSProperties}
          title={COLOR_LABELS[color]}
          type="button"
        >
          <span />
          {compact ? null : COLOR_LABELS[color]}
        </button>
      ))}
    </div>
  );

  if (compact) {
    return palette;
  }

  return (
    <section className="card">
      <h2>选择颜色</h2>
      {palette}
    </section>
  );
}
