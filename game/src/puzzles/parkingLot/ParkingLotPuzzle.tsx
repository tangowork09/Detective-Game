import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';
import { LEVELS, type Car } from './levels';

/**
 * Rush-Hour-style sliding car puzzle. Drag a car along its axis. Soft timer:
 * a "truck" slowly approaches; if it arrives, the puzzle fails (rage net
 * still applies). Red Mustang must exit east.
 */

const TRUCK_DURATION_MS: Record<string, number> = { detective: 90_000, sleuth: 75_000, phantom: 60_000 };

const ParkingLotPuzzle = memo(function ParkingLotPuzzle({ difficulty, onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const level = useMemo(() => structuredClone(LEVELS[difficulty]), [difficulty]);
  const [cars, setCars] = useState<Car[]>(level.cars);
  const [truckPct, setTruckPct] = useState(0);
  const startedAt = useRef(performance.now());
  const dragRef = useRef<{ id: string; pointerStart: number; cellSize: number } | null>(null);
  const [solved, setSolved] = useState(false);

  const size = level.size;

  // Truck timer
  useEffect(() => {
    if (solved) return;
    const total = TRUCK_DURATION_MS[difficulty] ?? 60_000;
    const id = window.setInterval(() => {
      const elapsed = performance.now() - startedAt.current;
      const pct = Math.min(100, (elapsed / total) * 100);
      setTruckPct(pct);
      if (pct >= 100) {
        onFail();
        startedAt.current = performance.now();
        setTruckPct(0);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [difficulty, onFail, solved]);

  // Detect solved: red exits east
  useEffect(() => {
    const red = cars.find((c) => c.isPlayer);
    if (!red) return;
    if (red.x + red.len >= size + 1) {
      setSolved(true);
      const t = window.setTimeout(onSolve, 500);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [cars, size, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      // Snap red off the right
      setCars((cs) =>
        cs.map((c) => (c.isPlayer ? { ...c, x: size } : c))
      );
    }
  }, [autoSolveSignal, size]);

  const isOccupied = useCallback(
    (x: number, y: number, except: string): boolean => {
      for (const c of cars) {
        if (c.id === except) continue;
        for (let i = 0; i < c.len; i++) {
          const cx = c.axis === 'h' ? c.x + i : c.x;
          const cy = c.axis === 'v' ? c.y + i : c.y;
          if (cx === x && cy === y) return true;
        }
      }
      return false;
    },
    [cars]
  );

  const tryMove = useCallback(
    (id: string, dx: number, dy: number) => {
      setCars((cs) => {
        const car = cs.find((c) => c.id === id);
        if (!car) return cs;
        const stepX = car.axis === 'h' ? Math.sign(dx) : 0;
        const stepY = car.axis === 'v' ? Math.sign(dy) : 0;
        if (!stepX && !stepY) return cs;
        const distance = car.axis === 'h' ? Math.abs(dx) : Math.abs(dy);
        let nx = car.x;
        let ny = car.y;
        for (let s = 0; s < distance; s++) {
          const tx = nx + stepX;
          const ty = ny + stepY;
          // Special case: red car can exit east beyond grid bounds
          const exitingEast = car.isPlayer && car.axis === 'h' && stepX > 0 && car.y === level.exitRow;
          if (!exitingEast) {
            if (tx < 0 || tx + (car.axis === 'h' ? car.len : 1) > size) break;
            if (ty < 0 || ty + (car.axis === 'v' ? car.len : 1) > size) break;
          }
          // Collision check on leading cell
          const headX = car.axis === 'h' ? tx + (stepX > 0 ? car.len - 1 : 0) : tx;
          const headY = car.axis === 'v' ? ty + (stepY > 0 ? car.len - 1 : 0) : ty;
          if (headX >= 0 && headX < size && headY >= 0 && headY < size) {
            if (isOccupied(headX, headY, id)) break;
          }
          nx = tx;
          ny = ty;
        }
        return cs.map((c) => (c.id === id ? { ...c, x: nx, y: ny } : c));
      });
    },
    [isOccupied, size, level.exitRow]
  );

  const onPointerDown = (e: React.PointerEvent, id: string, axis: 'h' | 'v', cellSize: number) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = { id, pointerStart: axis === 'h' ? e.clientX : e.clientY, cellSize };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const car = cars.find((c) => c.id === drag.id);
    if (!car) return;
    const cur = car.axis === 'h' ? e.clientX : e.clientY;
    const cells = Math.round((cur - drag.pointerStart) / drag.cellSize);
    if (cells === 0) return;
    if (car.axis === 'h') tryMove(car.id, cells, 0);
    else tryMove(car.id, 0, cells);
    drag.pointerStart = cur;
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const cellSize = `min(${Math.floor(80 / size)}vw, ${Math.floor(560 / size)}px)`;

  return (
    <div className="grid gap-4">
      <p className="font-body text-sm text-noir-paper/80">
        Drag cars along their axis. Get the <span className="text-noir-blood">red Mustang</span> to the east exit before the truck arrives.
      </p>
      <div className="mx-auto h-2 w-[min(80vw,560px)] overflow-hidden rounded bg-noir-fog">
        <div className="h-full bg-noir-blood transition-[width] duration-200" style={{ width: `${truckPct}%` }} />
      </div>
      <div
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="relative mx-auto rounded-lg border-2 border-noir-fog bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.4)_0%,rgba(0,0,0,0.9)_100%)]"
        style={{
          width: `calc(${cellSize} * ${size})`,
          height: `calc(${cellSize} * ${size})`,
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
          display: 'grid',
        }}
      >
        {Array.from({ length: size * size }).map((_, i) => (
          <div key={i} className="border border-noir-fog/30" />
        ))}
        {/* exit slot */}
        <div
          aria-hidden
          className="pointer-events-none absolute h-[calc(100%/var(--n))] -right-3 border-l-2 border-dashed border-noir-amber"
          style={
            {
              top: `calc(100% / ${size} * ${level.exitRow})`,
              ['--n' as never]: size,
            } as React.CSSProperties
          }
        />
        {cars.map((c) => {
          const isH = c.axis === 'h';
          return (
            <button
              key={c.id}
              onPointerDown={(e) => {
                const grid = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
                const cs = grid.width / size;
                onPointerDown(e, c.id, c.axis, cs);
              }}
              aria-label={`car ${c.id}`}
              className={`absolute touch-none select-none rounded ${
                c.isPlayer ? 'bg-noir-blood' : 'bg-noir-teal/60'
              } shadow-md ring-1 ring-black/40 transition-[left,top] duration-150 ease-out`}
              style={{
                left: `calc(100% / ${size} * ${c.x})`,
                top: `calc(100% / ${size} * ${c.y})`,
                width: isH ? `calc(100% / ${size} * ${c.len})` : `calc(100% / ${size})`,
                height: isH ? `calc(100% / ${size})` : `calc(100% / ${size} * ${c.len})`,
                cursor: 'grab',
              }}
            >
              <span className="block w-full text-center font-display text-sm tracking-widest text-noir-paper/90">
                {c.isPlayer ? '⛟ MUSTANG' : c.id.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>
      {solved && <p className="text-center font-display tracking-widest text-noir-amber">YOU'RE OUT</p>}
    </div>
  );
});

export default ParkingLotPuzzle;
