import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Hotspot } from './Hotspot';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';

export function InnRoom() {
  const findClue = useNotebookStore((s) => s.findClue);
  const addItem = useInventoryStore((s) => s.add);
  const has = useNotebookStore((s) => s.hasClue);

  const advance = () => {
    if (!has('reassembled_photo') || !has('matchbook_cannery')) {
      EventBus.emit('toast', { message: "Find the photo and the matchbook first.", tone: 'warn' });
      return;
    }
    useGameStore.getState().completeChapter('ch1_inn');
    useGameStore.getState().setChapter('ch2_library');
    useGameStore.getState().setScene('ch2_library');
  };

  return (
    <group>
      <RoomShell />
      <StormWindow />
      <OilLamp />
      <Bed />
      <Painting />
      <BedsideTable />
      <Door />

      {/* Hotspots */}
      <Hotspot position={[1.4, 0.95, -0.85]} label="A matchbook" radius={0.16} onClick={() => {
        findClue('matchbook_cannery');
        addItem('matchbook_cannery');
        EventBus.emit('toast', { message: '"The Cannery." Vivian left this.', tone: 'success' });
      }} available={!has('matchbook_cannery')} />

      <Hotspot position={[0, 1.4, -0.92]} label="A crooked painting" radius={0.32} onClick={() => {
        findClue('torn_photo_pieces');
        addItem('torn_photo_a');
        addItem('torn_photo_b');
        EventBus.emit('toast', { message: 'Two torn photo halves. Combine them.', tone: 'info' });
      }} available={!has('torn_photo_pieces')} />

      <Hotspot position={[-1.6, 0.85, -0.85]} label="A library receipt" radius={0.16} onClick={() => {
        findClue('library_receipt');
        addItem('library_receipt');
      }} available={!has('library_receipt')} />

      <Hotspot position={[3.4, 1.4, -0.7]} label="Door — listen" radius={0.22} onClick={() => {
        EventBus.emit('dialogue:start', { nodeId: 'vivian_intro' });
      }} />

      <Hotspot position={[0, 0.05, 0.8]} label="Pieces on the floor" radius={0.22} onClick={() => {
        if (!has('torn_photo_pieces')) {
          EventBus.emit('examine:open', { title: 'Floorboards', body: 'Salt-stained pine. Nothing here. Yet.' });
          return;
        }
        EventBus.emit('puzzle:open', { puzzleId: 'sliding_tile', chapterId: 'ch1_inn' });
      }} />

      {/* Continue text in 3D world */}
      <ContinueButton onClick={advance} />
    </group>
  );
}

function RoomShell() {
  return (
    <group>
      {/* Wood-panel back wall */}
      <mesh position={[0, 1.5, -1]}>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#2a1d14" roughness={0.85} />
      </mesh>
      {/* vertical plank lines */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh key={i} position={[-4.7 + i * 0.7, 1.5, -0.998]}>
          <planeGeometry args={[0.02, 5]} />
          <meshBasicMaterial color="#0e0805" />
        </mesh>
      ))}
      {/* chair-rail */}
      <mesh position={[0, 1.0, -0.99]}>
        <boxGeometry args={[10, 0.06, 0.04]} />
        <meshStandardMaterial color="#4a3220" />
      </mesh>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#241910" roughness={0.85} />
      </mesh>
      {/* plank lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -1 + i * 0.5]}>
          <planeGeometry args={[10, 0.02]} />
          <meshBasicMaterial color="#0a0604" />
        </mesh>
      ))}
      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.5, 0]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#1a1208" roughness={1} />
      </mesh>
    </group>
  );
}

function StormWindow() {
  return (
    <group position={[-2.8, 1.6, -0.98]}>
      {/* frame */}
      <mesh>
        <boxGeometry args={[1.4, 1.7, 0.08]} />
        <meshStandardMaterial color="#3a2618" roughness={0.7} />
      </mesh>
      {/* glass with sea hint */}
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[1.2, 1.5]} />
        <meshStandardMaterial color="#0a131a" transparent opacity={0.6} roughness={0.1} />
      </mesh>
      {/* lighthouse blink */}
      <LightBlink />
      {/* mullion */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.04, 1.5, 0.03]} />
        <meshStandardMaterial color="#3a2618" />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[1.2, 0.04, 0.03]} />
        <meshStandardMaterial color="#3a2618" />
      </mesh>
    </group>
  );
}

function LightBlink() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.max(0, Math.sin(t * 0.7) * 0.7);
  });
  return (
    <mesh ref={ref} position={[0.4, -0.3, -1.5]}>
      <circleGeometry args={[0.04, 16]} />
      <meshBasicMaterial color="#d9a86c" transparent opacity={0.6} />
    </mesh>
  );
}

function OilLamp() {
  const flame = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!flame.current) return;
    const t = state.clock.elapsedTime;
    flame.current.scale.y = 1 + Math.sin(t * 14) * 0.06;
    (flame.current.material as THREE.MeshBasicMaterial).opacity = 0.85 + Math.sin(t * 11) * 0.1;
  });
  return (
    <group position={[2.0, 1.05, -0.7]}>
      {/* base */}
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[0.18, 0.14, 8]} />
        <meshStandardMaterial color="#b8843a" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* chimney */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.22, 16, 1, true]} />
        <meshStandardMaterial color="#f1e7d3" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* flame */}
      <mesh ref={flame} position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshBasicMaterial color="#d9a86c" transparent opacity={0.95} />
      </mesh>
      <pointLight position={[0, 0.18, 0]} intensity={2.5} color="#d9a86c" distance={4} decay={1.4} castShadow />
    </group>
  );
}

function Bed() {
  return (
    <group position={[2.0, 0, 0.4]}>
      {/* mattress */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.3, 1.0]} />
        <meshStandardMaterial color="#6e3a2a" roughness={0.85} />
      </mesh>
      {/* pillow */}
      <mesh position={[-0.5, 0.62, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.4]} />
        <meshStandardMaterial color="#f1e7d3" roughness={0.95} />
      </mesh>
      {/* headboard */}
      <mesh position={[0.85, 0.7, 0]} castShadow>
        <boxGeometry args={[0.06, 1.0, 1.0]} />
        <meshStandardMaterial color="#2a1810" />
      </mesh>
    </group>
  );
}

function Painting() {
  return (
    <group position={[0, 1.4, -0.93]}>
      {/* gold frame */}
      <mesh castShadow>
        <boxGeometry args={[0.65, 0.85, 0.06]} />
        <meshStandardMaterial color="#b8843a" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.031]}>
        <planeGeometry args={[0.55, 0.75]} />
        <meshStandardMaterial color="#3b3024" roughness={0.95} />
      </mesh>
      {/* abstract harbor */}
      <mesh position={[0, -0.15, 0.032]}>
        <planeGeometry args={[0.5, 0.18]} />
        <meshStandardMaterial color="#2a3640" />
      </mesh>
      <mesh position={[0.08, 0.05, 0.033]}>
        <circleGeometry args={[0.06, 16]} />
        <meshStandardMaterial color="#d9a86c" emissive="#d9a86c" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function BedsideTable() {
  return (
    <group position={[1.4, 0, -0.65]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial color="#3a2818" />
      </mesh>
      {[
        [-0.2, 0.27, -0.2],
        [0.2, 0.27, -0.2],
        [-0.2, 0.27, 0.2],
        [0.2, 0.27, 0.2],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.04, 0.55, 0.04]} />
          <meshStandardMaterial color="#1a1208" />
        </mesh>
      ))}
      {/* matchbook */}
      <group position={[0, 0.6, 0]}>
        <mesh rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.1]} />
          <meshStandardMaterial color="#884a2e" />
        </mesh>
      </group>
    </group>
  );
}

function Door() {
  return (
    <group position={[3.6, 1.4, -0.7]}>
      <mesh castShadow>
        <boxGeometry args={[0.7, 2.4, 0.08]} />
        <meshStandardMaterial color="#3a2618" roughness={0.7} />
      </mesh>
      {/* knob */}
      <mesh position={[0.25, -0.1, 0.05]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#b8843a" metalness={0.85} />
      </mesh>
      {/* light leak */}
      <mesh position={[0, -1.2, 0.041]}>
        <planeGeometry args={[0.7, 0.02]} />
        <meshBasicMaterial color="#d9a86c" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function ContinueButton({ onClick }: { onClick: () => void }) {
  return (
    <Hotspot position={[3.5, 0.4, 0.8]} label="Catch the train" radius={0.2} onClick={onClick} />
  );
}
