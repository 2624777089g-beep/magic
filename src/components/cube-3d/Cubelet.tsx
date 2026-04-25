import { COLOR_HEX } from '../../domain/cubeConstants';
import type { Cubelet, StickerDirection } from '../../domain/cubeTypes';

type CubeletProps = {
  cubelet: Cubelet;
};

const stickerTransforms: Record<StickerDirection, {
  position: [number, number, number];
  rotation: [number, number, number];
}> = {
  px: { position: [0.471, 0, 0], rotation: [0, Math.PI / 2, 0] },
  nx: { position: [-0.471, 0, 0], rotation: [0, -Math.PI / 2, 0] },
  py: { position: [0, 0.471, 0], rotation: [-Math.PI / 2, 0, 0] },
  ny: { position: [0, -0.471, 0], rotation: [Math.PI / 2, 0, 0] },
  pz: { position: [0, 0, 0.471], rotation: [0, 0, 0] },
  nz: { position: [0, 0, -0.471], rotation: [0, Math.PI, 0] },
};

export function CubeletMesh({ cubelet }: CubeletProps) {
  return (
    <group position={[cubelet.position.x, cubelet.position.y, cubelet.position.z]}>
      <mesh>
        <boxGeometry args={[0.94, 0.94, 0.94]} />
        <meshStandardMaterial color="#111827" roughness={0.65} />
      </mesh>

      {Object.entries(cubelet.stickers).map(([direction, color]) => {
        const transform = stickerTransforms[direction as StickerDirection];

        return (
          <mesh
            key={direction}
            position={transform.position}
            rotation={transform.rotation}
          >
            <planeGeometry args={[0.72, 0.72]} />
            <meshStandardMaterial color={COLOR_HEX[color]} roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
}
