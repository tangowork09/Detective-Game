import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Three.js cinematic main-menu backdrop — silhouette lighthouse on a cliff,
 * sweeping beam, volumetric fog, animated rain, distant flickering lamps.
 * Pure procedural — no textures or 3D model files required.
 */

function Lighthouse() {
  const lampRef = useRef<THREE.PointLight>(null);
  const beamRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (lampRef.current) {
      lampRef.current.intensity = 4 + Math.sin(t * 6) * 0.3 + Math.sin(t * 13) * 0.1;
    }
    if (beamRef.current && targetRef.current) {
      const sweep = Math.sin(t * 0.35);
      targetRef.current.position.x = sweep * 60;
      targetRef.current.position.z = -40 - Math.cos(t * 0.35) * 20;
      beamRef.current.target = targetRef.current;
    }
  });

  return (
    <group position={[6, -2, -8]}>
      {/* Tower base */}
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[1.0, 1.4, 4, 16]} />
        <meshStandardMaterial color="#1a2226" roughness={0.9} />
      </mesh>
      {/* Tower mid */}
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.85, 1.0, 2.5, 16]} />
        <meshStandardMaterial color="#202b30" roughness={0.85} />
      </mesh>
      {/* Lamp room */}
      <mesh position={[0, 6.7, 0]}>
        <cylinderGeometry args={[1.1, 0.85, 1.0, 16]} />
        <meshStandardMaterial color="#0e1418" roughness={0.6} />
      </mesh>
      {/* Glass band */}
      <mesh position={[0, 7.1, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.8, 16, 1, true]} />
        <meshStandardMaterial
          color="#d9a86c"
          emissive="#d9a86c"
          emissiveIntensity={1.4}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Cap */}
      <mesh position={[0, 7.8, 0]}>
        <coneGeometry args={[1.15, 0.7, 16]} />
        <meshStandardMaterial color="#0a0f12" roughness={0.95} />
      </mesh>
      {/* Lamp light */}
      <pointLight ref={lampRef} position={[0, 7.1, 0]} color="#d9a86c" intensity={4} distance={28} decay={1.6} />
      {/* Sweeping beam */}
      <object3D ref={targetRef} position={[0, 6, -50]} />
      <spotLight
        ref={beamRef}
        position={[0, 7.1, 0]}
        color="#d9a86c"
        intensity={6}
        angle={0.18}
        penumbra={0.6}
        distance={120}
        decay={1.2}
      />
    </group>
  );
}

function Cliff() {
  return (
    <mesh position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200, 1, 1]} />
      <meshStandardMaterial color="#0c1315" roughness={1} />
    </mesh>
  );
}

function Sea() {
  const ref = useRef<THREE.Mesh>(null);
  const geom = useMemo(() => new THREE.PlaneGeometry(400, 400, 64, 64), []);
  const positions = useMemo(() => {
    const arr = (geom.attributes.position as THREE.BufferAttribute).array as Float32Array;
    return Float32Array.from(arr);
  }, [geom]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (geom.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = positions[i] ?? 0;
      const y = positions[i + 1] ?? 0;
      arr[i + 2] = Math.sin(x * 0.06 + t * 0.6) * 0.25 + Math.cos(y * 0.04 + t * 0.5) * 0.18;
    }
    (geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <mesh ref={ref} position={[0, -9, -30]} rotation={[-Math.PI / 2.1, 0, 0]} geometry={geom}>
      <meshStandardMaterial color="#0a1416" metalness={0.6} roughness={0.4} />
    </mesh>
  );
}

function Rain({ count = 1500 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 60;
      arr[i * 3 + 1] = Math.random() * 30;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40 - 5;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    if (!ref.current) return;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 1; i < arr.length; i += 3) {
      const cur = arr[i] ?? 0;
      arr[i] = cur < -10 ? 30 : cur - 0.4 - Math.random() * 0.3;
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

function Fog() {
  const { scene } = useThree();
  useMemo(() => {
    scene.fog = new THREE.FogExp2('#070b0d', 0.045);
    scene.background = new THREE.Color('#06090b');
  }, [scene]);
  return null;
}

function CameraDrift() {
  const { camera } = useThree();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    camera.position.x = Math.sin(t * 0.08) * 1.2;
    camera.position.y = 2 + Math.sin(t * 0.05) * 0.4;
    camera.lookAt(4, 2, -10);
  });
  return null;
}

function Stars() {
  const positions = useMemo(() => {
    const arr = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      const r = 80;
      arr[i * 3] = (Math.random() - 0.5) * r * 2;
      arr[i * 3 + 1] = 12 + Math.random() * 10;
      arr[i * 3 + 2] = -40 - Math.random() * 30;
    }
    return arr;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={120} />
      </bufferGeometry>
      <pointsMaterial color="#f1e7d3" size={0.18} sizeAttenuation transparent opacity={0.45} />
    </points>
  );
}

export function MenuScene() {
  return (
    <Canvas
      camera={{ position: [0, 2, 8], fov: 55, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
      className="!absolute !inset-0"
    >
      <Suspense fallback={null}>
        <Fog />
        <ambientLight intensity={0.08} color="#5e8a90" />
        <directionalLight position={[-10, 8, -5]} intensity={0.25} color="#5e8a90" />
        <Stars />
        <Lighthouse />
        <Cliff />
        <Sea />
        <Rain />
        <CameraDrift />
      </Suspense>
    </Canvas>
  );
}
