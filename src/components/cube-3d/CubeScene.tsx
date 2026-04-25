import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Group } from 'three';
import { isCubeletInMoveLayer } from '../../domain/cubeTransforms';
import { moveToRotation } from '../../domain/moveNotation';
import { useCubeStore } from '../../store/cubeStore';
import { CubeletMesh } from './Cubelet';

const quarterTurnDurationMs = 720;

export function CubeScene() {
  return (
    <section className="card cube-scene-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">3D 引导</p>
          <h2>魔方模型</h2>
        </div>
      </div>

      <div className="cube-canvas">
        <Canvas camera={{ position: [5.2, 4.4, 6], fov: 42 }}>
          <color attach="background" args={['#0f172a']} />
          <ambientLight intensity={1.8} />
          <directionalLight intensity={2.4} position={[5, 8, 5]} />
          <CubeModel />
          <OrbitControls enablePan={false} minDistance={4.8} maxDistance={9} />
        </Canvas>
      </div>
    </section>
  );
}

function CubeModel() {
  const cubelets = useCubeStore((state) => state.cubelets);
  const activeMove = useCubeStore((state) => state.activeMove);
  const completeActiveMove = useCubeStore((state) => state.completeActiveMove);
  const animatedGroupRef = useRef<Group>(null);
  const progressRef = useRef(0);
  const completedQuarterTurnsRef = useRef(0);

  const rotation = useMemo(() => (activeMove ? moveToRotation(activeMove) : null), [activeMove]);

  const activeCubelets = useMemo(
    () => (activeMove ? cubelets.filter((cubelet) => isCubeletInMoveLayer(cubelet, activeMove)) : []),
    [activeMove, cubelets],
  );

  const staticCubelets = useMemo(
    () => (activeMove ? cubelets.filter((cubelet) => !isCubeletInMoveLayer(cubelet, activeMove)) : cubelets),
    [activeMove, cubelets],
  );

  useEffect(() => {
    progressRef.current = 0;
    completedQuarterTurnsRef.current = 0;
    if (animatedGroupRef.current) {
      animatedGroupRef.current.rotation.set(0, 0, 0);
    }
  }, [activeMove]);

  useFrame((_, delta) => {
    if (!activeMove || !rotation || !animatedGroupRef.current) {
      return;
    }

    progressRef.current = Math.min(1, progressRef.current + (delta * 1000) / quarterTurnDurationMs);
    const eased = easeOutCubic(progressRef.current);
    const singleQuarterTurn = rotation.quarterTurns / activeMove.turns;
    const angle = (completedQuarterTurnsRef.current + eased) * singleQuarterTurn * (Math.PI / 2);
    animatedGroupRef.current.rotation[rotation.axis] = angle;

    if (progressRef.current >= 1) {
      completedQuarterTurnsRef.current += 1;

      if (completedQuarterTurnsRef.current >= activeMove.turns) {
        completeActiveMove();
        return;
      }

      progressRef.current = 0;
    }
  });

  return (
    <group rotation={[0.15, -0.55, 0]}>
      <group>
        {staticCubelets.map((cubelet) => (
          <CubeletMesh cubelet={cubelet} key={cubelet.id} />
        ))}
      </group>

      {activeMove ? (
        <group ref={animatedGroupRef}>
          {activeCubelets.map((cubelet) => (
            <CubeletMesh cubelet={cubelet} key={cubelet.id} />
          ))}
        </group>
      ) : null}
    </group>
  );
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3);
}
