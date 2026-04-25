import { CubeScene } from '../cube-3d/CubeScene';
import { ColorPalette } from '../cube-input/ColorPalette';
import { FaceEditor } from '../cube-input/FaceEditor';
import { SolvePanel } from '../solution/SolvePanel';

export function MainLayout() {
  return (
    <main className="app-shell">
      <header className="hero-header">
        <div>
          <p className="eyebrow">Rubik's Magic Solver</p>
          <h1>三阶魔方还原工具</h1>
        </div>
        <p>
          第一版支持手动录入六面颜色、浏览器内求解，并通过 3D 动画逐步引导用户还原。
        </p>
      </header>

      <div className="workspace-grid">
        <aside className="left-panel">
          <FaceEditor />
          <ColorPalette />
        </aside>

        <CubeScene />

        <aside className="right-panel">
          <SolvePanel />
        </aside>
      </div>
    </main>
  );
}
