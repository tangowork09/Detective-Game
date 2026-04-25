import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight three.js layer that sits behind the Phaser canvas, adding
 * depth: drifting fog particles + a soft amber rim light. The Phaser scene
 * still drives gameplay; this is purely atmospheric polish.
 */

function FogParticles({ count = 40, tone }: { count?: number; tone: 'amber' | 'teal' }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = -8 - Math.random() * 8;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix] = ((arr[ix] ?? 0) + 0.01 + Math.sin(t * 0.2 + i) * 0.005) % 40;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  const color = tone === 'amber' ? '#d9a86c' : '#5e8a90';
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={color} size={2.4} sizeAttenuation transparent opacity={0.10} depthWrite={false} />
    </points>
  );
}

export function SceneBackdrop({ tone = 'amber' }: { tone?: 'amber' | 'teal' }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 55 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      dpr={[1, 1.25]}
      className="!absolute !inset-0 !pointer-events-none"
      style={{ pointerEvents: 'none' }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.2} />
        <FogParticles tone={tone} />
      </Suspense>
    </Canvas>
  );
}
