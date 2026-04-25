import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

/**
 * Procedural 3D character "portraits" — each character is a stylized bust
 * built from primitives so the cast renders without 3D models. Idle breathing
 * + slight head turn give them life.
 */

interface Profile {
  skin: string;
  hair: string;
  hairShape: 'short' | 'long' | 'cap' | 'bald' | 'newsboy' | 'bun';
  coat: string;
  accent: string;
  eyeColor: string;
}

const PROFILES: Record<string, Profile> = {
  adrian:  { skin: '#caa78b', hair: '#1a1410', hairShape: 'short',    coat: '#3a2618', accent: '#b8413a', eyeColor: '#5e8a90' },
  clara:   { skin: '#e0baa0', hair: '#6e3a1f', hairShape: 'long',     coat: '#6e3a2a', accent: '#d9a86c', eyeColor: '#5e8a90' },
  vivian:  { skin: '#d4a888', hair: '#2a1810', hairShape: 'bun',      coat: '#1a2226', accent: '#d9a86c', eyeColor: '#3a2818' },
  pike:    { skin: '#d6c0a8', hair: '#c8c0a8', hairShape: 'bun',      coat: '#1a1410', accent: '#d9a86c', eyeColor: '#5e8a90' },
  mayor:   { skin: '#c9a780', hair: '#5a4a3a', hairShape: 'short',    coat: '#1a1208', accent: '#b8843a', eyeColor: '#3a2818' },
  reed:    { skin: '#b88e6e', hair: '#1a1410', hairShape: 'cap',      coat: '#1a2226', accent: '#5e8a90', eyeColor: '#3a2818' },
  fox:     { skin: '#caa78b', hair: '#3a2818', hairShape: 'newsboy',  coat: '#3a4a55', accent: '#d9a86c', eyeColor: '#3a2818' },
  curator: { skin: '#888', hair: '#000', hairShape: 'bald',     coat: '#0a0606', accent: '#b8413a', eyeColor: '#000' },
  narrator:{ skin: '#caa78b', hair: '#3a2818', hairShape: 'short',    coat: '#1a1410', accent: '#d9a86c', eyeColor: '#5e8a90' },
};

export function CharacterAvatar({ id, size = 84, speaking = false }: { id: string; size?: number; speaking?: boolean }) {
  const profile = PROFILES[id] ?? PROFILES.narrator!;
  return (
    <div style={{ width: size, height: size, position: 'relative', borderRadius: '50%', overflow: 'hidden' }}>
      <Canvas
        camera={{ position: [0, 0.05, 1.6], fov: 30 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.45} color="#5e8a90" />
          <directionalLight position={[2, 3, 4]} intensity={1.4} color="#d9a86c" />
          <directionalLight position={[-2, -1, -1]} intensity={0.3} color="#5e8a90" />
          <pointLight position={[0, 0, 1]} intensity={0.5} color="#f1e7d3" />
          <Bust profile={profile} speaking={speaking} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function Bust({ profile, speaking }: { profile: Profile; speaking: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const jawRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = Math.sin(t * 0.4) * 0.18;
      ref.current.position.y = Math.sin(t * 1.3) * 0.01;
    }
    if (jawRef.current) {
      jawRef.current.position.y = speaking ? -0.005 - Math.abs(Math.sin(t * 14)) * 0.012 : 0;
    }
  });
  return (
    <group ref={ref} position={[0, -0.18, 0]}>
      {/* coat shoulders */}
      <mesh position={[0, -0.35, 0]}>
        <coneGeometry args={[0.5, 0.5, 5]} />
        <meshStandardMaterial color={profile.coat} roughness={0.85} />
      </mesh>
      {/* lapel accent */}
      <mesh position={[0, -0.25, 0.05]}>
        <boxGeometry args={[0.06, 0.18, 0.02]} />
        <meshStandardMaterial color={profile.accent} emissive={profile.accent} emissiveIntensity={0.2} />
      </mesh>
      {/* neck */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.08, 0.1, 0.2, 16]} />
        <meshStandardMaterial color={profile.skin} roughness={0.5} />
      </mesh>
      {/* head */}
      <group ref={jawRef} position={[0, 0.15, 0]}>
        <mesh>
          <sphereGeometry args={[0.18, 32, 32]} />
          <meshStandardMaterial color={profile.skin} roughness={0.55} />
        </mesh>
        {/* eyes */}
        <mesh position={[-0.06, 0.04, 0.155]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color={profile.eyeColor} emissive={profile.eyeColor} emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0.06, 0.04, 0.155]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color={profile.eyeColor} emissive={profile.eyeColor} emissiveIntensity={0.2} />
        </mesh>
        {/* brow */}
        <mesh position={[-0.06, 0.07, 0.16]}>
          <boxGeometry args={[0.05, 0.012, 0.005]} />
          <meshStandardMaterial color={profile.hair} />
        </mesh>
        <mesh position={[0.06, 0.07, 0.16]}>
          <boxGeometry args={[0.05, 0.012, 0.005]} />
          <meshStandardMaterial color={profile.hair} />
        </mesh>
        {/* nose */}
        <mesh position={[0, 0, 0.18]}>
          <coneGeometry args={[0.018, 0.06, 8]} />
          <meshStandardMaterial color={profile.skin} roughness={0.5} />
        </mesh>
        {/* mouth */}
        <mesh position={[0, -0.06, 0.16]}>
          <boxGeometry args={[0.05, 0.008, 0.005]} />
          <meshStandardMaterial color="#6a3030" />
        </mesh>
        {/* hair */}
        <Hair profile={profile} />
      </group>
    </group>
  );
}

function Hair({ profile }: { profile: Profile }) {
  switch (profile.hairShape) {
    case 'bald':
      return null;
    case 'short':
      return (
        <mesh position={[0, 0.06, -0.02]}>
          <sphereGeometry args={[0.19, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color={profile.hair} roughness={0.9} />
        </mesh>
      );
    case 'long':
      return (
        <>
          <mesh position={[0, 0.04, -0.02]}>
            <sphereGeometry args={[0.20, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={profile.hair} roughness={0.9} />
          </mesh>
          <mesh position={[-0.16, -0.03, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.06, 0.22, 0.06]} />
            <meshStandardMaterial color={profile.hair} roughness={0.9} />
          </mesh>
          <mesh position={[0.16, -0.03, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.06, 0.22, 0.06]} />
            <meshStandardMaterial color={profile.hair} roughness={0.9} />
          </mesh>
        </>
      );
    case 'bun':
      return (
        <>
          <mesh position={[0, 0.05, -0.02]}>
            <sphereGeometry args={[0.19, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
            <meshStandardMaterial color={profile.hair} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.18, -0.04]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color={profile.hair} roughness={0.9} />
          </mesh>
        </>
      );
    case 'cap':
      return (
        <>
          <mesh position={[0, 0.07, -0.03]}>
            <cylinderGeometry args={[0.19, 0.19, 0.1, 24]} />
            <meshStandardMaterial color="#1a2226" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.05, 0.18]}>
            <boxGeometry args={[0.28, 0.04, 0.16]} />
            <meshStandardMaterial color="#1a2226" />
          </mesh>
          {/* badge */}
          <mesh position={[0, 0.12, -0.02]}>
            <cylinderGeometry args={[0.04, 0.04, 0.005, 12]} />
            <meshStandardMaterial color="#d9a86c" emissive="#d9a86c" emissiveIntensity={0.4} />
          </mesh>
        </>
      );
    case 'newsboy':
      return (
        <>
          <mesh position={[0, 0.09, -0.04]} rotation={[0.1, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.20, 0.09, 16]} />
            <meshStandardMaterial color={profile.coat} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.05, 0.18]}>
            <boxGeometry args={[0.32, 0.04, 0.14]} />
            <meshStandardMaterial color={profile.coat} />
          </mesh>
        </>
      );
    default:
      return null;
  }
}
