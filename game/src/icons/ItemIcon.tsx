import { motion } from 'framer-motion';

/**
 * Procedural SVG icons for inventory items. No PNG/JPG assets — every glyph
 * is drawn from primitives so the game ships completely textureless.
 */

export function ItemIcon({ id, size = 56 }: { id: string; size?: number }) {
  switch (id) {
    case 'letter_clara':
      return <Letter size={size} />;
    case 'pipe_wrench':
      return <Wrench size={size} />;
    case 'matchbook_cannery':
      return <Matchbook size={size} />;
    case 'torn_photo_a':
      return <TornPhoto size={size} side="left" />;
    case 'torn_photo_b':
      return <TornPhoto size={size} side="right" />;
    case 'reassembled_photo':
      return <ReassembledPhoto size={size} />;
    case 'inn_room_key':
      return <Key size={size} />;
    case 'library_receipt':
      return <Receipt size={size} />;
    default:
      return <Generic size={size} />;
  }
}

function svgFrame(size: number, children: React.ReactNode) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))' }}
    >
      {children}
    </svg>
  );
}

function Letter({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <defs>
        <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f1e7d3" />
          <stop offset="100%" stopColor="#d9c89d" />
        </linearGradient>
      </defs>
      <rect x="6" y="14" width="52" height="36" rx="2" fill="url(#paper)" stroke="#a49677" />
      <path d="M6 14 L32 32 L58 14" fill="none" stroke="#a49677" strokeWidth="1" />
      <circle cx="32" cy="36" r="4" fill="#b8413a" />
      <line x1="14" y1="44" x2="34" y2="44" stroke="#1a2226" strokeWidth="0.6" />
      <circle cx="48" cy="22" r="5" fill="none" stroke="#b8413a" strokeWidth="0.8" />
    </>
  );
}

function Wrench({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <path
        d="M14 50 L48 16 a8 8 0 1 1 -10 -10 L4 40 a4 4 0 0 0 0 6 L14 50 Z"
        fill="#5b6d75"
        stroke="#1a2226"
        strokeWidth="1"
      />
      <circle cx="42" cy="22" r="4" fill="#16100a" />
      <path d="M14 50 L20 56 L26 50 L20 44 Z" fill="#3a4850" />
    </>
  );
}

function Matchbook({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <rect x="8" y="14" width="48" height="36" rx="3" fill="#884a2e" stroke="#d9a86c" />
      <rect x="12" y="20" width="40" height="3" fill="#d9a86c" />
      <rect x="12" y="28" width="32" height="2" fill="#f1e7d3" opacity="0.7" />
      <rect x="12" y="34" width="28" height="2" fill="#f1e7d3" opacity="0.5" />
      <rect x="8" y="44" width="48" height="6" fill="#1a1410" />
      <text x="32" y="25" textAnchor="middle" fontSize="6" fill="#1a1410" fontFamily="monospace" fontWeight="bold">
        CANNERY
      </text>
    </>
  );
}

function TornPhoto({ size, side }: { size: number; side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return svgFrame(
    size,
    <>
      <defs>
        <linearGradient id={`sky-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4a55" />
          <stop offset="100%" stopColor="#1a2632" />
        </linearGradient>
      </defs>
      <rect x="6" y="10" width="52" height="44" fill="#f1e7d3" />
      {/* photo content masked half */}
      {isLeft ? (
        <>
          <rect x="8" y="12" width="22" height="20" fill={`url(#sky-${side})`} />
          <rect x="8" y="32" width="22" height="20" fill="#0e1a20" />
          <circle cx="20" cy="36" r="3" fill="#000" />
          {/* ragged tear edge */}
          <path d="M30 12 L32 16 L29 20 L33 24 L29 28 L32 32 L29 36 L33 40 L29 44 L32 48 L30 52 L28 52 L28 12 Z" fill="#f1e7d3" stroke="#a49677" strokeWidth="0.6" />
        </>
      ) : (
        <>
          <rect x="34" y="12" width="22" height="20" fill={`url(#sky-${side})`} />
          <rect x="34" y="32" width="22" height="20" fill="#0e1a20" />
          <circle cx="44" cy="36" r="3" fill="#000" />
          <path d="M34 12 L32 16 L35 20 L31 24 L35 28 L32 32 L35 36 L31 40 L35 44 L32 48 L34 52 L36 52 L36 12 Z" fill="#f1e7d3" stroke="#a49677" strokeWidth="0.6" />
        </>
      )}
    </>
  );
}

function ReassembledPhoto({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <defs>
        <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4a55" />
          <stop offset="100%" stopColor="#1a2632" />
        </linearGradient>
      </defs>
      <rect x="6" y="10" width="52" height="44" fill="#f1e7d3" stroke="#a49677" />
      <rect x="9" y="13" width="46" height="30" fill="url(#rsky)" />
      <rect x="9" y="42" width="46" height="11" fill="#0e1a20" />
      {/* lighthouse silhouette */}
      <rect x="30" y="22" width="3" height="14" fill="#000" />
      <polygon points="29,22 34,22 31.5,18" fill="#000" />
      <circle cx="31.5" cy="20" r="1.5" fill="#d9a86c" />
      {/* six figures */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <circle cx={14 + i * 6} cy={45} r="1.6" fill="#000" />
          <rect x={12.7 + i * 6} y={46.6} width="2.6" height="5" fill="#000" />
        </g>
      ))}
      {/* red circle around face #4 (Pike) */}
      <circle cx={14 + 3 * 6} cy={45} r="3.4" fill="none" stroke="#b8413a" strokeWidth="1.2" />
      {/* tear seam barely visible */}
      <line x1="32" y1="11" x2="32" y2="53" stroke="#a49677" strokeWidth="0.4" strokeDasharray="1,1" />
    </>
  );
}

function Key({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <circle cx="20" cy="32" r="10" fill="none" stroke="#b8843a" strokeWidth="3" />
      <circle cx="20" cy="32" r="4" fill="#1a2226" />
      <rect x="28" y="30" width="28" height="4" fill="#b8843a" />
      <rect x="48" y="34" width="3" height="6" fill="#b8843a" />
      <rect x="42" y="34" width="3" height="4" fill="#b8843a" />
    </>
  );
}

function Receipt({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <rect x="10" y="8" width="44" height="48" fill="#f1e7d3" stroke="#a49677" />
      {[14, 20, 26, 32, 38].map((y) => (
        <rect key={y} x="14" y={y} width={32 - (y - 14) * 0.5} height="2" fill="#1a2226" opacity="0.7" />
      ))}
      <rect x="14" y="44" width="20" height="3" fill="#b8413a" opacity="0.85" />
      <circle cx="44" cy="50" r="4" fill="none" stroke="#b8413a" strokeWidth="0.8" />
    </>
  );
}

function Generic({ size }: { size: number }) {
  return svgFrame(
    size,
    <>
      <rect x="14" y="14" width="36" height="36" rx="3" fill="#2a3640" stroke="#5e8a90" />
      <text x="32" y="40" textAnchor="middle" fontSize="22" fill="#d9a86c" fontFamily="monospace">?</text>
    </>
  );
}

/** Animated wrapper that adds a slight idle sway. */
export function AnimatedItemIcon({ id, size }: { id: string; size?: number }) {
  return (
    <motion.div
      animate={{ rotate: [-1.5, 1.5, -1.5], y: [0, -1, 0] }}
      transition={{ duration: 4 + (id.charCodeAt(0) % 4), repeat: Infinity, ease: 'easeInOut' }}
      style={{ display: 'inline-block' }}
    >
      <ItemIcon id={id} size={size} />
    </motion.div>
  );
}
