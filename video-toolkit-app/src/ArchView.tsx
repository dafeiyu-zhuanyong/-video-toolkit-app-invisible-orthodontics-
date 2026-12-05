import React, { useEffect, useMemo, useState } from 'react';
import {
  delayRender,
  continueRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Shared 3D dental-arch view, generalized from the approved PrincipleScene.
// The Dundee (CC BY) per-tooth GLBs share one scan coordinate space and
// already form the left half of an aligned upper arch; the right half is a
// mirror across the midline. `kFor(frame, toothIndex)` returns the crookedness
// multiplier per tooth: 1.3 = fully crooked (the sample's hand-set offsets),
// 0 = aligned.
//
// NOTE: GLBs are loaded outside the ThreeCanvas and the canvas mounts only
// once geometries are ready (same fix as the sample — async loading inside
// the canvas races Remotion's screenshot and yields empty frames).

export const MIDLINE_X = -0.28;
const DEG = Math.PI / 180;

type ToothDef = {
  file: string;
  key: string;
  crooked: Record<
    'L' | 'R',
    { pos: [number, number, number]; rot: [number, number, number] }
  >;
};

export const TEETH: ToothDef[] = [
  {
    file: 'UL1.glb',
    key: 'central',
    crooked: {
      L: { pos: [0.02, -0.07, -0.05], rot: [4 * DEG, 2 * DEG, -13 * DEG] },
      R: { pos: [-0.03, -0.04, 0.04], rot: [-5 * DEG, -2 * DEG, 11 * DEG] },
    },
  },
  {
    file: 'UL2.glb',
    key: 'lateral',
    crooked: {
      L: { pos: [0.05, 0.11, 0.15], rot: [6 * DEG, -4 * DEG, 16 * DEG] },
      R: { pos: [-0.04, -0.09, -0.06], rot: [-3 * DEG, 5 * DEG, -18 * DEG] },
    },
  },
  {
    file: 'UL3.glb',
    key: 'canine',
    crooked: {
      L: { pos: [0.09, -0.03, 0.1], rot: [-8 * DEG, 3 * DEG, 10 * DEG] },
      R: { pos: [-0.07, -0.02, 0.02], rot: [-6 * DEG, -3 * DEG, -12 * DEG] },
    },
  },
  {
    file: 'UL5.glb',
    key: 'premolar2',
    crooked: {
      L: { pos: [0.03, 0.05, -0.04], rot: [2 * DEG, 0, -8 * DEG] },
      R: { pos: [-0.03, 0.04, 0.03], rot: [0, 2 * DEG, 9 * DEG] },
    },
  },
  {
    file: 'UL6.glb',
    key: 'molar1',
    crooked: {
      L: { pos: [0.02, -0.04, 0.02], rot: [3 * DEG, 0, 6 * DEG] },
      R: { pos: [-0.02, -0.03, -0.02], rot: [-2 * DEG, 0, -7 * DEG] },
    },
  },
  {
    file: 'UL7.glb',
    key: 'molar2',
    crooked: {
      L: { pos: [0.0, 0.03, -0.03], rot: [0, -2 * DEG, -5 * DEG] },
      R: { pos: [0.0, -0.02, 0.05], rot: [2 * DEG, 0, 5 * DEG] },
    },
  },
];

type LoadedTooth = {
  def: ToothDef;
  geometry: THREE.BufferGeometry;
  center: THREE.Vector3;
  size: THREE.Vector3;
};

const toothMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#f3ecdd'),
  roughness: 0.34,
  metalness: 0,
  clearcoat: 0.5,
  clearcoatRoughness: 0.5,
  side: THREE.DoubleSide,
});

export function useLoadedTeeth(): LoadedTooth[] | null {
  const [handle] = useState(() => delayRender('Loading tooth models'));
  const [teeth, setTeeth] = useState<LoadedTooth[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    Promise.all(
      TEETH.map(async (def) => {
        const gltf = await loader.loadAsync(staticFile(`teeth/${def.file}`));
        let mesh: THREE.Mesh | null = null;
        gltf.scene.traverse((o) => {
          if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
        });
        if (!mesh) throw new Error(`No mesh in ${def.file}`);
        const geom = (mesh as THREE.Mesh).geometry.clone();
        geom.computeBoundingBox();
        const bb = geom.boundingBox!;
        const center = bb.getCenter(new THREE.Vector3());
        const size = bb.getSize(new THREE.Vector3());
        geom.translate(-center.x, -center.y, -center.z);
        return { def, geometry: geom, center, size } as LoadedTooth;
      }),
    )
      .then((loaded) => {
        if (cancelled) return;
        setTeeth(loaded);
        continueRender(handle);
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Tooth loading failed', err);
        if (!cancelled) continueRender(handle);
      });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return teeth;
}

function CameraRig({
  dur,
  camFrom,
  camTo,
}: {
  dur: number;
  camFrom: [number, number, number];
  camTo: [number, number, number];
}) {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const opts = {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp' as const,
    extrapolateRight: 'clamp' as const,
  };
  const dist = interpolate(frame, [0, dur], [camFrom[2], camTo[2]], opts);
  const y = interpolate(frame, [0, dur], [camFrom[1], camTo[1]], opts);
  const x = interpolate(frame, [0, dur], [camFrom[0], camTo[0]], opts);
  camera.position.set(x, y, dist);
  camera.lookAt(0, -0.15, 0);
  return null;
}

function Arch({
  teeth,
  kFor,
}: {
  teeth: LoadedTooth[];
  kFor: (frame: number, idx: number) => number;
}) {
  const frame = useCurrentFrame();

  const { groupPos, perTooth } = useMemo(() => {
    const box = new THREE.Box3();
    const centers: THREE.Vector3[] = [];
    const pushCorners = (c: THREE.Vector3, s: THREE.Vector3) => {
      for (const dx of [-0.5, 0.5])
        for (const dy of [-0.5, 0.5])
          for (const dz of [-0.5, 0.5]) {
            const gx = c.x + dx * s.x;
            const gy = c.y + dy * s.y;
            const gz = c.z + dz * s.z;
            box.expandByPoint(new THREE.Vector3(gx, gz, -gy));
          }
    };
    for (const t of teeth) {
      centers.push(t.center);
      pushCorners(t.center, t.size);
      const mc = new THREE.Vector3(
        2 * MIDLINE_X - t.center.x,
        t.center.y,
        t.center.z,
      );
      centers.push(mc);
      pushCorners(mc, t.size);
    }
    const c = box.getCenter(new THREE.Vector3());
    return { groupPos: new THREE.Vector3(-c.x, -c.y, -c.z), perTooth: centers };
  }, [teeth]);

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={[groupPos.x, groupPos.y, groupPos.z]}
    >
      {teeth.map((t, ti) => {
        const sides: Array<'L' | 'R'> = ['L', 'R'];
        return sides.map((side) => {
          const idx = ti * 2 + (side === 'L' ? 0 : 1);
          const center = perTooth[idx];
          const cr = t.def.crooked[side];
          const k = kFor(frame, idx);
          const mirror = side === 'R' ? -1 : 1;
          return (
            <group
              key={t.def.key + side}
              position={[
                center.x + cr.pos[0] * k,
                center.y + cr.pos[1] * k,
                center.z + cr.pos[2] * k,
              ]}
              rotation={[cr.rot[0] * k, cr.rot[1] * k, cr.rot[2] * k]}
            >
              <group scale={[mirror, 1, 1]}>
                <mesh geometry={t.geometry} material={toothMaterial} />
              </group>
            </group>
          );
        });
      })}
    </group>
  );
}

export const ArchCanvas: React.FC<{
  dur: number;
  kFor: (frame: number, idx: number) => number;
  camFrom?: [number, number, number];
  camTo?: [number, number, number];
}> = ({ dur, kFor, camFrom = [-0.7, 1.5, 11.6], camTo = [0, 0.6, 8.6] }) => {
  const { width, height } = useVideoConfig();
  const teeth = useLoadedTeeth();
  if (!teeth) return null;
  return (
    <ThreeCanvas
      width={width}
      height={height}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 38, near: 0.1, far: 120, position: [0, 1.7, 12.4] }}
    >
      <hemisphereLight args={['#e8efff', '#14171c', 0.85]} />
      <directionalLight position={[6, 9, 7]} intensity={1.7} color="#ffffff" />
      <directionalLight position={[-7, 4, -5]} intensity={0.55} color="#bcd3ff" />
      <pointLight position={[0, -3, 6]} intensity={12} color="#ffe9c9" />
      <CameraRig dur={dur} camFrom={camFrom} camTo={camTo} />
      <Arch teeth={teeth} kFor={kFor} />
    </ThreeCanvas>
  );
};
