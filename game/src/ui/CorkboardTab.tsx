import { useCallback, useMemo, useRef, useState } from 'react';
import { useNotebookStore } from '@/state/notebookStore';
import { CLUES } from '@/data/clues';
import { CHARACTERS } from '@/data/characters';
import { EventBus } from '@/core/EventBus';

interface NodePos {
  id: string;
  x: number; // 0..1
  y: number; // 0..1
  kind: 'clue' | 'character';
  label: string;
}

const CHAR_POS: Record<string, [number, number]> = {
  vivian: [0.18, 0.18],
  pike: [0.82, 0.18],
  reed: [0.5, 0.18],
  mayor: [0.18, 0.82],
  curator: [0.82, 0.82],
};

/**
 * Draw red string between any two pinned items. Correct edges turn blue and
 * persist; wrong edges stay red and visually clutter the board (no penalty).
 */
export function CorkboardTab() {
  const found = useNotebookStore((s) => s.foundClues);
  const links = useNotebookStore((s) => s.links);
  const addLink = useNotebookStore((s) => s.addLink);

  const containerRef = useRef<HTMLDivElement>(null);
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  const nodes = useMemo<NodePos[]>(() => {
    const characterIds = ['vivian', 'pike', 'reed', 'mayor', 'curator'];
    const charNodes: NodePos[] = characterIds
      .filter((id) => CHARACTERS[id])
      .map((id) => {
        const pos = CHAR_POS[id]!;
        return { id, x: pos[0], y: pos[1], kind: 'character', label: CHARACTERS[id]!.name };
      });
    const clueNodes: NodePos[] = found.map((id, i) => {
      const cols = 4;
      const r = Math.floor(i / cols);
      const c = i % cols;
      return {
        id,
        kind: 'clue',
        label: CLUES[id]?.title ?? id,
        x: 0.18 + (c / (cols - 1)) * 0.64,
        y: 0.40 + r * 0.16,
      };
    });
    return [...charNodes, ...clueNodes];
  }, [found]);

  const nodeById = useMemo(() => {
    const m = new Map<string, NodePos>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  const onPick = useCallback(
    (id: string) => {
      if (!pendingFrom) {
        setPendingFrom(id);
        return;
      }
      if (pendingFrom === id) {
        setPendingFrom(null);
        return;
      }
      const edge = addLink(pendingFrom, id);
      if (edge) {
        EventBus.emit('toast', { message: edge.reveal, tone: 'success' });
      } else {
        EventBus.emit('toast', { message: 'Hmm. The connection doesn’t hold.', tone: 'info' });
      }
      setPendingFrom(null);
    },
    [pendingFrom, addLink]
  );

  const onMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoverPos({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={onMouseMove}
      onMouseLeave={() => setHoverPos(null)}
      className="relative h-full w-full overflow-hidden rounded-lg border border-noir-fog"
      style={{ background: 'radial-gradient(circle at 50% 30%, #2a3640 0%, #0b1418 70%)' }}
    >
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {links.map((l, i) => {
          const a = nodeById.get(String(l.from));
          const b = nodeById.get(String(l.to));
          if (!a || !b) return null;
          return (
            <line
              key={i}
              className="corkboard-string"
              x1={`${a.x * 100}%`}
              y1={`${a.y * 100}%`}
              x2={`${b.x * 100}%`}
              y2={`${b.y * 100}%`}
              stroke={l.correct ? 'var(--color-noir-teal)' : 'var(--color-noir-blood)'}
              strokeWidth={3}
            />
          );
        })}
        {pendingFrom && hoverPos && (() => {
          const a = nodeById.get(pendingFrom);
          if (!a) return null;
          return (
            <line
              className="corkboard-string"
              x1={`${a.x * 100}%`}
              y1={`${a.y * 100}%`}
              x2={`${hoverPos.x * 100}%`}
              y2={`${hoverPos.y * 100}%`}
              stroke="var(--color-noir-blood)"
              strokeOpacity={0.5}
              strokeWidth={2}
              strokeDasharray="4 4"
            />
          );
        })()}
      </svg>

      {nodes.map((n) => (
        <button
          key={n.id}
          onClick={() => onPick(n.id)}
          aria-pressed={pendingFrom === n.id}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded border px-2 py-1 text-center font-body text-xs leading-tight ${
            pendingFrom === n.id
              ? 'border-noir-amber bg-noir-amber/20'
              : n.kind === 'character'
                ? 'border-noir-paper bg-noir-paper/95 text-noir-ink'
                : 'border-noir-paper bg-noir-paper/95 text-noir-ink'
          }`}
          style={{
            left: `${n.x * 100}%`,
            top: `${n.y * 100}%`,
            width: 'min(18vw, 140px)',
            transform: `translate(-50%, -50%) rotate(${(hashCode(n.id) % 7) - 3}deg)`,
            boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
          }}
        >
          <div className="font-display text-[10px] tracking-widest text-noir-blood">
            {n.kind === 'character' ? 'PERSON' : 'CLUE'}
          </div>
          {n.label}
        </button>
      ))}

      <div className="pointer-events-none absolute bottom-2 left-2 font-handwriting text-base text-noir-paper/60">
        {pendingFrom ? 'Pick another to draw a string. Click the same card to cancel.' : 'Click a card, then another, to connect them.'}
      </div>
    </div>
  );
}

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return Math.abs(h);
}
