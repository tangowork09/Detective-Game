import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real 3D item viewer. Each prop is built from primitives (boxes, cylinders,
 * tori, extruded shapes) — no models, no textures. Items idle-rotate and
 * tilt to the cursor for tactile feel.
 */

interface Props {
  id: string;
  size?: number;
}

export function ItemViewer({ id, size = 280 }: Props) {
  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 35 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <Lighting />
          <Item id={id} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.35} color="#5e8a90" />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#d9a86c" castShadow />
      <directionalLight position={[-3, -1, -2]} intensity={0.45} color="#5e8a90" />
      <pointLight position={[0, 2, 1]} intensity={0.6} color="#f1e7d3" distance={6} />
    </>
  );
}

function Item({ id }: { id: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = Math.sin(t * 0.4) * 0.5 + t * 0.15;
    ref.current.rotation.x = Math.sin(t * 0.3) * 0.12;
    ref.current.position.y = Math.sin(t * 0.6) * 0.05;
  });
  return (
    <group ref={ref} scale={1.1}>
      {pickItem(id)}
    </group>
  );
}

function pickItem(id: string) {
  switch (id) {
    case 'letter_clara':
    case 'coded_letter':
    case 'decoded_letter':
    case 'mayors_safe_note':
      return <Letter accent={id === 'coded_letter' ? '#5e8a90' : '#b8413a'} />;
    case 'matchbook_cannery':
      return <Matchbook />;
    case 'reassembled_photo':
    case 'torn_photo_a':
    case 'torn_photo_b':
    case 'photo':
      return <Photo />;
    case 'inn_room_key':
    case 'iron_key':
    case 'music_box_key':
      return <Key />;
    case 'library_receipt':
    case 'parking_ticket':
    case 'train_ticket':
      return <Ticket />;
    case 'cipher_wheel':
    case 'founding_cipher':
      return <CipherWheel />;
    case 'cassette_tape':
    case 'cleaned_tape':
      return <CassetteTape />;
    case 'society_medallion':
      return <Medallion />;
    case 'star_chart':
      return <StarChart />;
    case 'pipe_wrench':
      return <Wrench />;
    case 'servers_uniform':
      return <Uniform />;
    default:
      return <Letter accent="#d9a86c" />;
  }
}

// -------------------- ITEMS --------------------

function Letter({ accent }: { accent: string }) {
  return (
    <group>
      {/* paper body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.0, 0.04]} />
        <meshStandardMaterial color="#f1e7d3" roughness={0.85} />
      </mesh>
      {/* fold flap */}
      <mesh position={[0, 0.05, 0.025]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.85, 0.45, 3]} />
        <meshStandardMaterial color="#d9c89d" roughness={0.85} />
      </mesh>
      {/* wax seal */}
      <mesh position={[0, -0.05, 0.06]}>
        <cylinderGeometry args={[0.13, 0.13, 0.04, 24]} />
        <meshStandardMaterial color={accent} roughness={0.4} metalness={0.1} emissive={accent} emissiveIntensity={0.15} />
      </mesh>
      {/* postmark */}
      <mesh position={[0.55, 0.25, 0.03]}>
        <torusGeometry args={[0.12, 0.012, 12, 24]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* ink lines */}
      {[-0.2, -0.32, -0.44].map((y, i) => (
        <mesh key={i} position={[-0.35, y, 0.025]}>
          <boxGeometry args={[0.7 - i * 0.1, 0.015, 0.001]} />
          <meshStandardMaterial color="#1a2226" />
        </mesh>
      ))}
    </group>
  );
}

function Matchbook() {
  return (
    <group rotation={[0.1, 0.2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.7, 0.18]} />
        <meshStandardMaterial color="#884a2e" roughness={0.7} />
      </mesh>
      {/* gold band */}
      <mesh position={[0, 0.18, 0.092]}>
        <boxGeometry args={[1.0, 0.1, 0.001]} />
        <meshStandardMaterial color="#d9a86c" emissive="#d9a86c" emissiveIntensity={0.3} />
      </mesh>
      {/* strike strip */}
      <mesh position={[0, -0.28, 0.092]}>
        <boxGeometry args={[1.2, 0.1, 0.002]} />
        <meshStandardMaterial color="#1a1410" roughness={1.0} />
      </mesh>
      {/* matches sticking out */}
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.32, 8]} />
            <meshStandardMaterial color="#f1e7d3" />
          </mesh>
          <mesh position={[x, 0.6, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#b8413a" emissive="#b8413a" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Photo() {
  return (
    <group>
      {/* gold frame */}
      <mesh castShadow>
        <boxGeometry args={[1.5, 1.1, 0.08]} />
        <meshStandardMaterial color="#b8843a" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* matte */}
      <mesh position={[0, 0, 0.041]}>
        <boxGeometry args={[1.3, 0.95, 0.005]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
      {/* photo: sky */}
      <mesh position={[0, 0.1, 0.045]}>
        <boxGeometry args={[1.15, 0.55, 0.002]} />
        <meshStandardMaterial color="#3a4a55" />
      </mesh>
      {/* sea */}
      <mesh position={[0, -0.25, 0.045]}>
        <boxGeometry args={[1.15, 0.25, 0.002]} />
        <meshStandardMaterial color="#0a1418" />
      </mesh>
      {/* lighthouse */}
      <mesh position={[0, -0.05, 0.05]}>
        <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
      <mesh position={[0, 0.18, 0.05]}>
        <coneGeometry args={[0.07, 0.1, 8]} />
        <meshStandardMaterial color="#1a1208" />
      </mesh>
      <mesh position={[0, 0.13, 0.06]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#d9a86c" emissive="#d9a86c" emissiveIntensity={0.8} />
      </mesh>
      {/* glass shine */}
      <mesh position={[-0.3, 0.3, 0.05]}>
        <planeGeometry args={[0.4, 0.4]} />
        <meshStandardMaterial color="#f1e7d3" transparent opacity={0.08} />
      </mesh>
    </group>
  );
}

function Key() {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      {/* bow */}
      <mesh castShadow>
        <torusGeometry args={[0.32, 0.08, 16, 32]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* shaft */}
      <mesh position={[-0.5, 0, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 12]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* teeth */}
      <mesh position={[-0.78, -0.1, 0]} castShadow>
        <boxGeometry args={[0.08, 0.18, 0.06]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[-0.68, -0.1, 0]} castShadow>
        <boxGeometry args={[0.08, 0.12, 0.06]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Ticket() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.6, 0.7, 0.02]} />
        <meshStandardMaterial color="#f1e7d3" roughness={0.85} />
      </mesh>
      {/* perforation */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-0.5, -0.3 + (i / 11) * 0.6, 0.015]}>
          <cylinderGeometry args={[0.015, 0.015, 0.025, 8]} />
          <meshStandardMaterial color="#1a1410" />
        </mesh>
      ))}
      {/* type bars */}
      <mesh position={[0.1, 0.18, 0.012]}>
        <boxGeometry args={[0.7, 0.06, 0.001]} />
        <meshStandardMaterial color="#1a2226" />
      </mesh>
      <mesh position={[0.05, 0, 0.012]}>
        <boxGeometry args={[0.6, 0.04, 0.001]} />
        <meshStandardMaterial color="#1a2226" />
      </mesh>
      {/* red stamp */}
      <mesh position={[0.5, -0.18, 0.012]}>
        <torusGeometry args={[0.12, 0.012, 12, 24]} />
        <meshStandardMaterial color="#b8413a" emissive="#b8413a" emissiveIntensity={0.2} />
      </mesh>
    </group>
  );
}

function CipherWheel() {
  return (
    <group rotation={[Math.PI / 12, 0, 0]}>
      {/* outer ring */}
      <mesh castShadow>
        <torusGeometry args={[0.7, 0.08, 24, 64]} />
        <meshStandardMaterial color="#b8843a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* outer disc backing */}
      <mesh>
        <cylinderGeometry args={[0.7, 0.7, 0.06, 64]} />
        <meshStandardMaterial color="#6e4a1c" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* inner disc */}
      <mesh position={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 64]} />
        <meshStandardMaterial color="#d9a86c" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* center pin */}
      <mesh position={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
        <meshStandardMaterial color="#1a1410" metalness={0.8} roughness={0.4} />
      </mesh>
      {/* index marks */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = (i / 26) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.62, 0.05, Math.sin(a) * 0.62]} rotation={[Math.PI / 2, 0, -a]}>
            <boxGeometry args={[0.015, 0.015, 0.06]} />
            <meshStandardMaterial color="#1a1410" />
          </mesh>
        );
      })}
    </group>
  );
}

function CassetteTape() {
  return (
    <group rotation={[0.15, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.95, 0.18]} />
        <meshStandardMaterial color="#1a1410" roughness={0.7} />
      </mesh>
      {/* clear window */}
      <mesh position={[0, 0.05, 0.092]}>
        <boxGeometry args={[1.05, 0.4, 0.001]} />
        <meshStandardMaterial color="#5e8a90" transparent opacity={0.4} />
      </mesh>
      {/* spools */}
      {[-0.3, 0.3].map((x) => (
        <group key={x} position={[x, 0.05, 0.094]}>
          <mesh>
            <torusGeometry args={[0.13, 0.02, 12, 24]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, 0.005, 12]} />
            <meshStandardMaterial color="#5e3a1c" />
          </mesh>
        </group>
      ))}
      {/* label */}
      <mesh position={[0, -0.3, 0.092]}>
        <boxGeometry args={[1.3, 0.25, 0.001]} />
        <meshStandardMaterial color="#f1e7d3" />
      </mesh>
      <mesh position={[-0.4, -0.3, 0.094]}>
        <boxGeometry args={[0.45, 0.04, 0.001]} />
        <meshStandardMaterial color="#1a2226" />
      </mesh>
    </group>
  );
}

function Medallion() {
  return (
    <group rotation={[Math.PI / 8, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 7]} />
        <meshStandardMaterial color="#b8843a" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* rim */}
      <mesh>
        <torusGeometry args={[0.55, 0.04, 16, 7]} />
        <meshStandardMaterial color="#6e4a1c" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* central star */}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.25, 0.045, Math.sin(a) * 0.25]} rotation={[0, -a, 0]}>
            <coneGeometry args={[0.05, 0.18, 4]} />
            <meshStandardMaterial color="#1a1410" />
          </mesh>
        );
      })}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
        <meshStandardMaterial color="#b8413a" emissive="#b8413a" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function StarChart() {
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[1.6, 1.1, 0.02]} />
        <meshStandardMaterial color="#f1e7d3" roughness={0.95} />
      </mesh>
      {/* stars */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = ((i * 173) % 100) / 100 - 0.5;
        const y = ((i * 89) % 80) / 100 - 0.4;
        return (
          <mesh key={i} position={[x * 1.4, y * 0.9, 0.012]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#1a1410" />
          </mesh>
        );
      })}
      {/* traced lines */}
      {[
        [-0.4, 0.1, 0.1, 0.3],
        [0.1, 0.3, 0.4, 0.0],
        [0.4, 0.0, 0.5, -0.3],
      ].map((coords, i) => {
        const [x1, y1, x2, y2] = coords as [number, number, number, number];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        return (
          <mesh key={i} position={[(x1 + x2) / 2, (y1 + y2) / 2, 0.014]} rotation={[0, 0, angle]}>
            <boxGeometry args={[len, 0.008, 0.001]} />
            <meshStandardMaterial color="#b8413a" emissive="#b8413a" emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function Wrench() {
  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.4, 12]} />
        <meshStandardMaterial color="#5b6d75" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* head */}
      <mesh position={[0, 0.7, 0]}>
        <torusGeometry args={[0.18, 0.07, 16, 24]} />
        <meshStandardMaterial color="#5b6d75" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.16, 12]} />
        <meshStandardMaterial color="#1a1410" />
      </mesh>
      {/* grip wrap */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0, -0.3 - i * 0.08, 0]}>
          <torusGeometry args={[0.085, 0.012, 8, 16]} />
          <meshStandardMaterial color="#1a1410" />
        </mesh>
      ))}
    </group>
  );
}

function Uniform() {
  return (
    <group>
      {/* hanger */}
      <mesh position={[0, 0.6, 0]}>
        <torusGeometry args={[0.3, 0.02, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#5b6d75" metalness={0.5} />
      </mesh>
      {/* coat */}
      <mesh castShadow>
        <coneGeometry args={[0.6, 1.4, 4]} />
        <meshStandardMaterial color="#1a1208" roughness={0.85} />
      </mesh>
      {/* lapel */}
      <mesh position={[0, 0.2, 0.15]}>
        <boxGeometry args={[0.5, 0.6, 0.01]} />
        <meshStandardMaterial color="#0a0606" />
      </mesh>
      {/* buttons */}
      {[0.3, 0.1, -0.1, -0.3].map((y, i) => (
        <mesh key={i} position={[0, y, 0.16]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshStandardMaterial color="#d9a86c" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
