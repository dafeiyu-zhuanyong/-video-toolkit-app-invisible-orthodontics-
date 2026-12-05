import React, { useEffect, useMemo, useState } from 'react';
import {
  AbsoluteFill,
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

// ---------------------------------------------------------------------------
// Invisible-orthodontics "principle" sample scene.
//
// The Dundee (CC BY) per-tooth GLBs for UL1/UL2/UL3/UL5/UL6/UL7 all live in one
// shared scan coordinate space: they already form the left half of a real,
// aligned upper arch (midline at glb x ~= -0.28, arch front at glb y ~= -8.2,
// tooth long axis along glb z). So:
//   aligned state  = the models' own positions (identity transform per tooth)
//   crooked state  = a hand-set perturbation per tooth around its own centre
//   right half     = mirror of the left half across the midline plane
// A wrapper group rotates glb z-up into three.js y-up and recentres the arch
// at the origin.
//
// NOTE: the GLBs are loaded *outside* the ThreeCanvas (plain GLTFLoader) and
// the canvas is only mounted once the geometries are ready. Mounting the
// canvas first and filling it via async state races with Remotion's
// screenshot and produces empty frames.
// ---------------------------------------------------------------------------

const MIDLINE_X = -0.28;

type ToothDef = {
  file: string;
  key: string;
  // crooked perturbation, per side (L = as modelled, R = mirrored twin)
  crooked: Record<
    'L' | 'R',
    { pos: [number, number, number]; rot: [number, number, number] }
  >;
};

const DEG = Math.PI / 180;

// pos deltas are in glb units (~cm): [along-arch x, depth y, vertical z]
// rot deltas are Euler angles in glb space (z = tooth long axis / spin)
const TEETH: ToothDef[] = [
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
  geometry: THREE.BufferGeometry; // recentred on the tooth's own bbox centre
  center: THREE.Vector3; // bbox centre in glb arch space
  size: THREE.Vector3; // bbox size in glb arch space
};

const toothMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color('#f3ecdd'),
  roughness: 0.34,
  metalness: 0,
  clearcoat: 0.5,
  clearcoatRoughness: 0.5,
  side: THREE.DoubleSide, // mirrored (negative-scale) teeth need this
});

function useLoadedTeeth(): LoadedTooth[] | null {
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
        // we render with our own material; drop the embedded textures' data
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

function CameraRig() {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const dist = interpolate(frame, [0, 240], [11.6, 8.6], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const y = interpolate(frame, [0, 240], [1.5, 0.6], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x = interpolate(frame, [0, 240], [-0.7, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  camera.position.set(x, y, dist);
  camera.lookAt(0, -0.15, 0);
  return null;
}

function Arch({ teeth }: { teeth: LoadedTooth[] }) {
  const frame = useCurrentFrame();

  // Wrapper transform: rotate glb z-up -> y-up, i.e. (x, y, z) -> (x, z, -y),
  // then shift so the whole arch's bbox centre lands on the origin. Computed
  // analytically from the per-tooth bboxes (modelled left side + mirror).
  const { groupProps, perTooth } = useMemo(() => {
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
    return {
      groupProps: {
        position: new THREE.Vector3(-c.x, -c.y, -c.z),
      },
      perTooth: centers,
    };
  }, [teeth]);

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
      position={[
        groupProps.position.x,
        groupProps.position.y,
        groupProps.position.z,
      ]}
    >
      {teeth.map((t, ti) => {
        const sides: Array<'L' | 'R'> = ['L', 'R'];
        return sides.map((side) => {
          const idx = ti * 2 + (side === 'L' ? 0 : 1);
          const center = perTooth[idx];
          const cr = t.def.crooked[side];
          // staggered ease per tooth
          const local = interpolate(frame, [18 + idx * 4, 168 + idx * 4], [0, 1], {
            easing: Easing.inOut(Easing.cubic),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const k = (1 - local) * 1.3; // 1.3x = fully crooked, 0 = aligned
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

export const PrincipleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = height / 1080; // UI scale relative to the 1080p master
  const teeth = useLoadedTeeth();
  const titleOpacity = interpolate(frame, [8, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const captionOpacity = interpolate(frame, [165, 195], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(1250px 720px at 50% 40%, #26313f 0%, #141a21 58%, #0a0e13 100%)',
        fontFamily: '"Noto Sans CJK SC", "Noto Sans SC", sans-serif',
      }}
    >
      {teeth ? (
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
          <CameraRig />
          <Arch teeth={teeth} />
        </ThreeCanvas>
      ) : null}

      <div
        style={{
          position: 'absolute',
          top: 54 * s,
          width: '100%',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.82)',
          fontSize: 34 * s,
          letterSpacing: 14 * s,
          opacity: titleOpacity,
        }}
      >
        隐形矫正 · 原理演示
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 64 * s,
          width: '100%',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.92)',
          fontSize: 40 * s,
          letterSpacing: 3 * s,
          opacity: captionOpacity,
        }}
      >
        一副副牙套接力，把牙齿一步步推到目标位置
      </div>
    </AbsoluteFill>
  );
};
