import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '@/state/gameStore';
import { ApartmentRoom } from './rooms/Apartment';
import { InnRoom } from './rooms/Inn';

const ROOMS_3D: Record<string, () => React.ReactElement> = {
  ch0_apartment: () => <ApartmentRoom />,
  ch1_inn: () => <InnRoom />,
};

export function Scene3D() {
  const sceneId = useGameStore((s) => s.sceneId);
  const Room = ROOMS_3D[sceneId];
  if (!Room) return null;

  return (
    <div className="absolute inset-0" style={{ zIndex: 4 }}>
      <Canvas
        shadows
        camera={{ position: [0, 1.6, 4], fov: 55, near: 0.1, far: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#06090b']} />
        <fog attach="fog" args={['#06090b', 6, 22]} />
        <Suspense fallback={null}>
          <Lighting />
          <CameraDrift />
          <Room />
        </Suspense>
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.7} luminanceThreshold={0.4} luminanceSmoothing={0.4} radius={0.7} mipmapBlur />
          <ChromaticAberration offset={[0.0008, 0.0008] as unknown as [number, number]} radialModulation={false} modulationOffset={0} />
          <Noise opacity={0.06} premultiply />
          <Vignette eskil={false} offset={0.25} darkness={0.95} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.25} color="#5e8a90" />
      <directionalLight
        position={[5, 5, 3]}
        intensity={0.7}
        color="#d9a86c"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-3, 2, -1]} intensity={0.25} color="#5e8a90" />
    </>
  );
}

function CameraDrift() {
  const { camera, pointer } = useThree();
  const target = useRef({ x: 0, y: 1.6 });
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    target.current.x = pointer.x * 0.6 + Math.sin(t * 0.18) * 0.12;
    target.current.y = 1.55 + pointer.y * 0.25 + Math.sin(t * 0.12) * 0.04;
    camera.position.x += (target.current.x - camera.position.x) * Math.min(1, delta * 3);
    camera.position.y += (target.current.y - camera.position.y) * Math.min(1, delta * 3);
    camera.lookAt(0, 1.4, -1);
  });
  return null;
}
