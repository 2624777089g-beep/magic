import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { CubeScene } from '../cube-3d/CubeScene';
import { CubeNetEditor } from '../cube-input/CubeNetEditor';
import { SolvePanel } from '../solution/SolvePanel';

const MIN_LEFT_PANEL_WIDTH = 360;
const MAX_LEFT_PANEL_WIDTH = 760;
const MIN_RIGHT_PANEL_WIDTH = 320;
const MAX_RIGHT_PANEL_WIDTH = 560;

type WorkspaceStyle = CSSProperties & {
  '--left-panel-width': string;
  '--right-panel-width': string;
};

export function MainLayout() {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(560);
  const [rightPanelWidth, setRightPanelWidth] = useState(390);
  const [isInputPanelHidden, setIsInputPanelHidden] = useState(false);

  function startResize(target: 'left' | 'right', event: ReactPointerEvent<HTMLButtonElement>) {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    event.preventDefault();

    const workspaceRect = workspace.getBoundingClientRect();

    function handlePointerMove(moveEvent: PointerEvent) {
      if (target === 'left') {
        const nextWidth = moveEvent.clientX - workspaceRect.left;
        setLeftPanelWidth(clamp(nextWidth, MIN_LEFT_PANEL_WIDTH, MAX_LEFT_PANEL_WIDTH));
        return;
      }

      const nextWidth = workspaceRect.right - moveEvent.clientX;
      setRightPanelWidth(clamp(nextWidth, MIN_RIGHT_PANEL_WIDTH, MAX_RIGHT_PANEL_WIDTH));
    }

    function stopResize() {
      document.body.classList.remove('is-resizing-panels');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopResize);
    }

    document.body.classList.add('is-resizing-panels');
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', stopResize);
  }

  const workspaceStyle: WorkspaceStyle = {
    '--left-panel-width': `${leftPanelWidth}px`,
    '--right-panel-width': `${rightPanelWidth}px`,
  };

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

      <div className="workspace-toolbar">
        <button
          className="secondary-button panel-toggle-button"
          onClick={() => setIsInputPanelHidden((current) => !current)}
          type="button"
        >
          {isInputPanelHidden ? '显示六面录入' : '隐藏六面录入'}
        </button>
        <p className="hint">拖动分隔条可以调整六面状态、魔方模型和求解引导的宽度。</p>
      </div>

      <div
        className={`workspace-grid ${isInputPanelHidden ? 'is-input-hidden' : ''}`}
        ref={workspaceRef}
        style={workspaceStyle}
      >
        {!isInputPanelHidden ? (
          <>
            <aside className="left-panel">
              <CubeNetEditor />
            </aside>

            <button
              aria-label="调整六面录入和魔方模型宽度"
              className="panel-resizer"
              onPointerDown={(event) => startResize('left', event)}
              title="拖动调整宽度"
              type="button"
            />
          </>
        ) : null}

        <CubeScene />

        <button
          aria-label="调整魔方模型和求解引导宽度"
          className="panel-resizer"
          onPointerDown={(event) => startResize('right', event)}
          title="拖动调整宽度"
          type="button"
        />

        <aside className="right-panel">
          <SolvePanel />
        </aside>
      </div>
    </main>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
