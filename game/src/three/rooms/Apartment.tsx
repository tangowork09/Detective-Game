import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Hotspot } from './Hotspot';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { EventBus } from '@/core/EventBus';

export function ApartmentRoom() {
  const findClue = useNotebookStore((s) => s.findClue);
  const addItem = useInventoryStore((s) => s.add);
  const hasLetter = useNotebookStore((s) => s.hasClue('letter_clara'));

  return (
    <group>
      <RoomShell />
      <Window />
      <CitySkylineThroughWindow />
      <FloorRug />
      <Desk />
      <PhotoFrame />
      <Radiator />
      <Telephone />
      <FloorLamp />
      {!hasLetter && (
        <FallenLetter />
      )}
      <DustMotes count={120} />

      {/* Hotspots */}
      <Hotspot position={[-2.6, 0.05, 0.6]} label="A letter on the floor" radius={0.22} onClick={() => {
        findClue('letter_clara');
        addItem('letter_clara');
        EventBus.emit('dialogue:start', { nodeId: 'intro_letter' });
      }} available={!hasLetter} />

      <Hotspot position={[0.4, 1.18, -0.9]} label="A framed photo" radius={0.18} onClick={() => {
        findClue('photo_lighthouse');
        EventBus.emit('examine:open', {
          title: 'Clara at the Lighthouse',
          body: 'Last summer. She\'s smiling at someone behind the camera.\n\nThat smile says she knows something the photographer doesn\'t.',
          iconKey: 'photo',
        });
      }} />

      <Hotspot position={[1.8, 1.0, -0.9]} label="Train ticket" radius={0.16} onClick={() => {
        findClue('train_ticket');
        addItem('library_receipt');
        EventBus.emit('toast', { message: 'Train ticket — 8:14 from Penn.', tone: 'success' });
      }} />

      <Hotspot position={[-3.4, 0.9, -0.9]} label="The radiator" radius={0.22} onClick={() => {
        if (!hasLetter) {
          EventBus.emit('examine:open', {
            title: 'The Radiator',
            body: 'Cold. Pipes silent. There\'s something on the floor by the door.',
          });
          return;
        }
        EventBus.emit('puzzle:open', { puzzleId: 'pipe', chapterId: 'ch0_apartment' });
      }} />

      <Hotspot position={[3.1, 1.4, -0.9]} label="The phone" radius={0.18} onClick={() => {
        findClue('static_call');
        EventBus.emit('toast', { message: 'A whisper through static…', tone: 'warn' });
        EventBus.emit('examine:open', {
          title: 'The Telephone',
          body: 'You pick up. Static, then a woman\'s voice — not Clara\'s.\n\n"They saw the letter."\n\nClick.',
        });
      }} />
    </group>
  );
}

function RoomShell() {
  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, 1.5, -1]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#1a1410" roughness={0.95} />
      </mesh>
      {/* Wallpaper damask pattern faint */}
      <mesh position={[0, 1.5, -0.999]}>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#3a2818" roughness={1} transparent opacity={0.18} />
      </mesh>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#1a1208" roughness={0.85} />
      </mesh>
      {/* Floor planks line texture */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -1 + i * 0.5]}>
          <planeGeometry args={[10, 0.02]} />
          <meshBasicMaterial color="#0a0604" />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.5, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#0a0604" roughness={1} />
      </mesh>
      {/* Crown molding */}
      <mesh position={[0, 3.4, -0.99]}>
        <boxGeometry args={[10, 0.08, 0.08]} />
        <meshStandardMaterial color="#3a2818" roughness={0.7} />
      </mesh>
      {/* Baseboard */}
      <mesh position={[0, 0.06, -0.99]}>
        <boxGeometry args={[10, 0.12, 0.08]} />
        <meshStandardMaterial color="#3a2818" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Window() {
  return (
    <group position={[3.0, 1.6, -0.98]}>
      {/* frame */}
      <mesh>
        <boxGeometry args={[1.6, 1.9, 0.08]} />
        <meshStandardMaterial color="#3a2818" roughness={0.7} />
      </mesh>
      {/* glass (semi-transparent) */}
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[1.4, 1.7]} />
        <meshStandardMaterial color="#0a131a" transparent opacity={0.4} roughness={0.1} />
      </mesh>
      {/* mullion */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.05, 1.7, 0.04]} />
        <meshStandardMaterial color="#3a2818" />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[1.4, 0.05, 0.04]} />
        <meshStandardMaterial color="#3a2818" />
      </mesh>
    </group>
  );
}

function CitySkylineThroughWindow() {
  return (
    <group position={[3.0, 1.6, -2.5]}>
      {/* night sky */}
      <mesh>
        <planeGeometry args={[3, 3]} />
        <meshBasicMaterial color="#0a131a" />
      </mesh>
      {/* far buildings */}
      {Array.from({ length: 16 }).map((_, i) => {
        const x = (i / 15 - 0.5) * 1.6;
        const h = 0.3 + ((i * 73) % 10) / 14;
        return (
          <group key={i}>
            <mesh position={[x, h / 2 - 0.4, 0.05]}>
              <planeGeometry args={[0.12, h]} />
              <meshBasicMaterial color="#040709" />
            </mesh>
            {/* lit windows */}
            {Array.from({ length: 4 }).map((__, j) => (
              <mesh key={j} position={[x + (j % 2 === 0 ? -0.025 : 0.025), -0.4 + j * 0.1, 0.06]}>
                <planeGeometry args={[0.014, 0.018]} />
                <meshBasicMaterial color={(i * j) % 5 === 0 ? '#d9a86c' : '#1a1410'} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* moon */}
      <mesh position={[0.5, 0.6, 0.04]}>
        <circleGeometry args={[0.08, 24]} />
        <meshBasicMaterial color="#f1e7d3" />
      </mesh>
    </group>
  );
}

function FloorRug() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.6]}>
      <planeGeometry args={[3.4, 1.8]} />
      <meshStandardMaterial color="#3a1818" roughness={0.95} />
    </mesh>
  );
}

function Desk() {
  return (
    <group position={[1.0, 0, -0.5]}>
      {/* top */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.06, 0.9]} />
        <meshStandardMaterial color="#3a2818" roughness={0.6} />
      </mesh>
      {/* legs */}
      {[
        [-1.0, 0.4, -0.4],
        [1.0, 0.4, -0.4],
        [-1.0, 0.4, 0.4],
        [1.0, 0.4, 0.4],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow>
          <boxGeometry args={[0.08, 0.78, 0.08]} />
          <meshStandardMaterial color="#1a1208" />
        </mesh>
      ))}
      {/* drawer */}
      <mesh position={[-0.7, 0.55, 0.4]}>
        <boxGeometry args={[0.6, 0.3, 0.05]} />
        <meshStandardMaterial color="#2a1810" />
      </mesh>
      <mesh position={[-0.7, 0.55, 0.43]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} />
      </mesh>
    </group>
  );
}

function PhotoFrame() {
  return (
    <group position={[0.4, 1.18, -0.92]}>
      <mesh>
        <boxGeometry args={[0.45, 0.55, 0.04]} />
        <meshStandardMaterial color="#b8843a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.36, 0.46]} />
        <meshStandardMaterial color="#1a2226" />
      </mesh>
      {/* lighthouse silhouette */}
      <mesh position={[0, 0.05, 0.024]}>
        <boxGeometry args={[0.05, 0.16, 0.001]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      <mesh position={[0, 0.16, 0.025]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#d9a86c" emissive="#d9a86c" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function Radiator() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    (ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.05 + Math.sin(state.clock.elapsedTime * 1.5) * 0.02;
  });
  return (
    <group position={[-3.4, 0, -0.85]}>
      <mesh ref={ref} position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.7, 1.2, 0.18]} />
        <meshStandardMaterial color="#3b4a52" roughness={0.5} metalness={0.4} emissive="#b8413a" emissiveIntensity={0.05} />
      </mesh>
      {/* ribs */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-0.3 + i * 0.07, 0.6, 0.01]}>
          <boxGeometry args={[0.04, 1.18, 0.22]} />
          <meshStandardMaterial color="#2a3a44" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
      {/* valve */}
      <mesh position={[-0.32, 1.2, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#b8843a" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Telephone() {
  return (
    <group position={[3.1, 1.4, -0.92]}>
      <mesh>
        <boxGeometry args={[0.35, 0.45, 0.18]} />
        <meshStandardMaterial color="#1a1410" roughness={0.5} />
      </mesh>
      {/* dial */}
      <mesh position={[0, -0.05, 0.092]}>
        <cylinderGeometry args={[0.12, 0.12, 0.02, 24]} />
        <meshStandardMaterial color="#f1e7d3" />
      </mesh>
      {/* receiver */}
      <mesh position={[0, 0.27, 0.08]} rotation={[0, 0, Math.PI / 18]}>
        <cylinderGeometry args={[0.04, 0.04, 0.45, 16]} />
        <meshStandardMaterial color="#0a0606" />
      </mesh>
    </group>
  );
}

function FloorLamp() {
  return (
    <group position={[-2.0, 0, 0.3]}>
      <mesh position={[0, 1.8, 0]}>
        <coneGeometry args={[0.3, 0.4, 16, 1, true]} />
        <meshStandardMaterial color="#4a3220" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* bulb glow */}
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#d9a86c" />
      </mesh>
      <pointLight position={[0, 1.7, 0]} intensity={2.5} color="#d9a86c" distance={5} decay={1.6} castShadow />
      {/* pole */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.02, 0.025, 1.7, 8]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
      {/* base */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.05, 16]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
    </group>
  );
}

function FallenLetter() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = 0.025 + Math.sin(state.clock.elapsedTime * 1.5) * 0.008;
  });
  return (
    <group ref={ref} position={[-2.6, 0.025, 0.6]} rotation={[-Math.PI / 2, 0, 0.4]}>
      <mesh castShadow>
        <boxGeometry args={[0.45, 0.28, 0.005]} />
        <meshStandardMaterial color="#f1e7d3" roughness={0.85} />
      </mesh>
      {/* postmark */}
      <mesh position={[0.13, 0.08, 0.003]}>
        <ringGeometry args={[0.025, 0.032, 24]} />
        <meshBasicMaterial color="#b8413a" />
      </mesh>
    </group>
  );
}

function DustMotes({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 1] = Math.random() * 3;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
  }
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const arr = (ref.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3 + 1;
      arr[ix] = (arr[ix] ?? 0) + 0.001 + Math.sin(t + i) * 0.0005;
      if ((arr[ix] ?? 0) > 3) arr[ix] = 0;
    }
    (ref.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial color="#d9a86c" size={0.025} sizeAttenuation transparent opacity={0.55} />
    </points>
  );
}
