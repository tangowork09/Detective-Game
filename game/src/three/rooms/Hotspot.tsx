import { useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface Props {
  position: [number, number, number];
  radius?: number;
  label: string;
  onClick: () => void;
  available?: boolean;
  children?: React.ReactNode;
}

/**
 * 3D hotspot ring + tooltip. Floats above interactable mesh, pulses softly,
 * grows on hover, fires onClick. Disabled state still shows but greys out.
 */
export function Hotspot({ position, radius = 0.18, label, onClick, available = true, children }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.scale.setScalar(1 + Math.sin(t * 2.5) * 0.08 + (hovered ? 0.18 : 0));
    groupRef.current.rotation.z = t * 0.5;
  });

  const handleEnter = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };
  const handleLeave = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = '';
  };
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!available) return;
    document.body.style.cursor = '';
    onClick();
  };

  const color = available ? '#d9a86c' : '#5e8a90';

  return (
    <group position={position}>
      {children}
      <group
        ref={groupRef}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        onClick={handleClick}
      >
        <mesh>
          <torusGeometry args={[radius, radius * 0.06, 12, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} />
        </mesh>
        <mesh>
          <torusGeometry args={[radius * 1.3, radius * 0.04, 8, 24]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} />
        </mesh>
        <mesh>
          <circleGeometry args={[radius * 0.9, 24]} />
          <meshBasicMaterial color={color} transparent opacity={hovered ? 0.18 : 0.05} />
        </mesh>
      </group>
      {hovered && (
        <Billboard position={[0, radius + 0.18, 0]}>
          <Tooltip label={label} />
        </Billboard>
      )}
    </group>
  );
}

function Billboard({ children, position }: { children: React.ReactNode; position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    ref.current.quaternion.copy(camera.quaternion);
  });
  return <group ref={ref} position={position}>{children}</group>;
}

function Tooltip({ label }: { label: string }) {
  const w = Math.min(2.2, Math.max(0.6, label.length * 0.07));
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[w, 0.18]} />
        <meshBasicMaterial color="#0b1418" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <ringGeometry args={[w / 2 + 0.005, w / 2 + 0.012, 4]} />
        <meshBasicMaterial color="#d9a86c" transparent opacity={0.6} />
      </mesh>
      <TooltipText label={label} />
    </group>
  );
}

function TooltipText({ label }: { label: string }) {
  // very lightweight text via canvas texture, cached
  const tex = textTexture(label);
  return (
    <mesh position={[0, 0, 0.002]}>
      <planeGeometry args={[Math.min(2.0, Math.max(0.5, label.length * 0.06)), 0.14]} />
      <meshBasicMaterial map={tex} transparent />
    </mesh>
  );
}

const textCache = new Map<string, THREE.Texture>();
function textTexture(label: string): THREE.Texture {
  const cached = textCache.get(label);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'transparent';
  ctx.clearRect(0, 0, 512, 64);
  ctx.font = '600 30px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#f1e7d3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  textCache.set(label, tex);
  return tex;
}
