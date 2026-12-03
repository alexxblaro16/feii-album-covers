// Monitor de plató (1979), igual que el de 1982 (StudioFeed.jsx): enseña en
// directo lo que graba la cámara del trípode, con un piloto rojo de grabación.
// En móvil se repinta menos a menudo. Es imagen de la propia escena 3D.

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BoxGeometry,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  SphereGeometry,
  WebGLRenderTarget,
} from 'three';

const LITE = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse), (max-width: 720px)').matches;
/** La cámara del trípode y hacia dónde mira: Michael de pie. */
const TRIPOD = { position: [0.84, 1.05, 3.62], target: [0.0, 1.0, 0.1] };

const SCREEN = 0.62;
// Junto a la cámara del trípode, fuera del encuadre de la portada y girado
// hacia quien mira el plató (sin tapar a Michael desde ninguna vista).
const POSITION = [-0.95, 0, 4.25];
const ROT_Y = -0.73;

export default function LiveMonitor() {
  const res = useMemo(() => {
    const live = new WebGLRenderTarget(512, 512);
    live.texture.colorSpace = SRGBColorSpace;
    const tripod = new PerspectiveCamera(30, 1, 0.05, 30);
    tripod.position.set(...TRIPOD.position);
    tripod.lookAt(...TRIPOD.target);
    return {
      live,
      tripod,
      screenMat: new MeshBasicMaterial({ map: live.texture, toneMapped: false }),
      body: new MeshStandardMaterial({ color: '#18181b', roughness: 0.5, metalness: 0.4 }),
      rec: new MeshBasicMaterial({ color: '#ff2a1f', toneMapped: false }),
      geo: {
        screen: new PlaneGeometry(SCREEN, SCREEN),
        case: new BoxGeometry(SCREEN + 0.06, SCREEN + 0.06, 0.07),
        pole: new CylinderGeometry(0.018, 0.022, 1.0, 10),
        foot: new CylinderGeometry(0.22, 0.24, 0.03, 20),
        dot: new SphereGeometry(0.014, 10, 8),
      },
    };
  }, []);
  useEffect(
    () => () => {
      res.live.dispose();
      res.screenMat.dispose();
      res.body.dispose();
      res.rec.dispose();
      Object.values(res.geo).forEach((g) => g.dispose());
    },
    [res],
  );

  const dot = useRef(/** @type {import('three').Mesh | null} */ (null));
  const screen = useRef(/** @type {import('three').Mesh | null} */ (null));
  const tick = useRef(0);
  useFrame(({ gl, scene, clock }) => {
    // Piloto de grabación: parpadea una vez por segundo.
    if (dot.current) dot.current.visible = clock.elapsedTime % 1 < 0.6;
    // El directo: cada 6 fotogramas (15 en móvil), sin el propio monitor.
    tick.current += 1;
    if (tick.current % (LITE ? 15 : 6) !== 0) return;
    if (screen.current) screen.current.visible = false;
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(res.live);
    gl.render(scene, res.tripod);
    gl.setRenderTarget(prev);
    if (screen.current) screen.current.visible = true;
  });

  return (
    <group position={POSITION} rotation={[0, ROT_Y, 0]}>
      <mesh geometry={res.geo.foot} material={res.body} position={[0, 0.015, 0]} />
      <mesh geometry={res.geo.pole} material={res.body} position={[0, 0.5, 0]} />
      <group position={[0, 1.32, 0]} rotation={[-0.06, 0, 0]}>
        <mesh geometry={res.geo.case} material={res.body} position={[0, 0, -0.04]} />
        <mesh ref={screen} geometry={res.geo.screen} material={res.screenMat} />
        {/* Piloto "REC" en la esquina del marco. */}
        <mesh ref={dot} geometry={res.geo.dot} material={res.rec} position={[-SCREEN / 2 + 0.035, SCREEN / 2 + 0.012, 0.001]} />
      </group>
    </group>
  );
}
