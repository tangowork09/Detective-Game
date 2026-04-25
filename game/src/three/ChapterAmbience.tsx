import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Three.js layer that sits *over* the Phaser canvas with pointer-events
 * disabled. Adds chapter-specific volumetric atmosphere — rain, dust, fog,
 * embers, eclipse particles. Pure cosmetic; lazy-loaded.
 */

type Mood = 'apartment' | 'inn' | 'library' | 'cannery' | 'gala' | 'lighthouse' | 'vault' | 'eclipse' | 'epilogue';

const PROFILE: Record<Mood, {
  rain?: number;
  dust?: number;
  fog?: number;
  embers?: number;
  godRay?: { x: number; tone: string };
  tint: string;
}> = {
  apartment:  { dust: 220, godRay: { x: 0.78, tone: '#d9a86c' }, tint: '#0e1418' },
  inn:        { dust: 180, godRay: { x: 0.16, tone: '#5e8a90' }, tint: '#0e1418' },
  library:    { dust: 320, godRay: { x: 0.5,  tone: '#5e8a90' }, tint: '#100c08' },
  cannery:    { fog: 600, dust: 100, tint: '#0a1014' },
  gala:       { dust: 240, godRay: { x: 0.5, tone: '#d9a86c' }, tint: '#1a1208' },
  lighthouse: { dust: 220, godRay: { x: 0.5, tone: '#d9a86c' }, tint: '#0e1418' },
  vault:      { embers: 80, dust: 80, tint: '#0a0608' },
  eclipse:    { embers: 240, fog: 200, tint: '#0a0610' },
  epilogue:   { fog: 300, tint: '#0a1014' },
};

export function ChapterAmbience({ mood }: { mood: Mood }) {
  const profile = PROFILE[mood];
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 5 }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        style={{ pointerEvents: 'none' }}
      >
        <Suspense fallback={null}>
          {profile.rain && <Rain count={profile.rain} />}
          {profile.dust && <Dust count={profile.dust} tint={profile.tint} />}
          {profile.fog && <Fog count={profile.fog} />}
          {profile.embers && <Embers count={profile.embers} />}
          {profile.godRay && <GodRay x={profile.godRay.x} tone={profile.godRay.tone} />}
        </Suspense>
      </Canvas>
    </div>
  );
}

function Dust({ count, tint }: { count: number; tint: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = -Math.random() * 6;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      arr[ix] = (arr[ix] ?? 0) + Math.sin(t * 0.3 + i) * 0.0015;
      arr[iy] = (arr[iy] ?? 0) + 0.0012 + Math.cos(t * 0.5 + i) * 0.0008;
      if ((arr[iy] ?? 0) > 6) arr[iy] = -6;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color={tint === '#100c08' ? '#d9a86c' : '#f1e7d3'} size={0.03} sizeAttenuation transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

function Rain({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = Math.random() * 16;
      arr[i * 3 + 2] = -Math.random() * 8;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 1; i < arr.length; i += 3) {
      const cur = arr[i] ?? 0;
      arr[i] = cur < -8 ? 16 : cur - 0.45;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color="#a3b6bd" size={0.05} sizeAttenuation transparent opacity={0.55} />
    </points>
  );
}

function Fog({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = -3 + (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = -Math.random() * 4;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      arr[ix] = (arr[ix] ?? 0) + Math.sin(t * 0.15 + i) * 0.004 + 0.01;
      if ((arr[ix] ?? 0) > 12) arr[ix] = -12;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color="#5e6a70" size={0.6} sizeAttenuation transparent opacity={0.18} depthWrite={false} />
    </points>
  );
}

function Embers({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = -4 + Math.random() * 8;
      arr[i * 3 + 2] = -Math.random() * 4;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      arr[ix] = (arr[ix] ?? 0) + Math.sin(t + i) * 0.004;
      arr[iy] = (arr[iy] ?? 0) + 0.012 + Math.cos(t * 0.6 + i) * 0.004;
      if ((arr[iy] ?? 0) > 6) arr[iy] = -4;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color="#d9a86c" size={0.06} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

function GodRay({ x, tone }: { x: number; tone: string }) {
  // a tilted plane with a soft gradient material — fakes a volumetric shaft.
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(t * 0.3) * 0.04;
  });
  const u = (x - 0.5) * 8;
  return (
    <mesh ref={ref} position={[u, 0, -2]} rotation={[0, 0, -0.25]}>
      <planeGeometry args={[3.2, 8]} />
      <meshBasicMaterial color={tone} transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}
