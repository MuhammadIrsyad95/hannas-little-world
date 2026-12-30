"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { playSfx } from "@/audio/engine";

export type Piece = {
  id: string;
  label: string;
  node: ReactNode;
  /** Zone key this piece belongs in (default: its id). `null` marks a distractor. */
  target?: string | null;
  /** Rotatable pieces: starting rotation in steps of `step` degrees. A tap turns the piece. */
  turns?: number;
  step?: number;
  /** Degrees after which the piece looks the same again (90 for a square) */
  symmetry?: number;
};

type Props = {
  pieces: Piece[];
  /** Order in which pieces appear in the tray */
  trayOrder: string[];
  /** Render the drop zones. Spread `zone(key)` on each. */
  renderTargets: (zone: (key: string) => Record<string, unknown>, placed: Set<string>) => ReactNode;
  demo: boolean;
  onSuccess: () => void;
  onMistake: () => void;
  onPlace?: (pieceId: string) => void;
};

type Drag = { id: string; x: number; y: number; startX: number; startY: number };

/** How close (px) a drop must be to the right place to count, for small hands. */
const FORGIVE = 56;

const targetOf = (p: Piece) => (p.target === undefined ? p.id : p.target);

/** Drag and drop, or (for little fingers) tap the piece and then tap its place. */
export function DragBoard({ pieces, trayOrder, renderTargets, demo, onSuccess, onMistake, onPlace }: Props) {
  const [placed, setPlaced] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [turns, setTurns] = useState<Record<string, number>>(() =>
    Object.fromEntries(pieces.map((p) => [p.id, p.turns ?? 0])),
  );
  const root = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);

  const byId = (id: string) => pieces.find((p) => p.id === id)!;
  const needed = pieces.filter((p) => targetOf(p) !== null);
  const next = trayOrder.find((id) => !placed.has(id) && targetOf(byId(id)) !== null);
  const showGhost = !!next && !drag && ((demo && placed.size === 0) || misses >= 2);
  const upright = (p: Piece) => ((((turns[p.id] ?? 0) * (p.step ?? 90)) % (p.symmetry ?? 360)) + 360) % 360 === 0;

  // Animated hand from the next piece to its place.
  useEffect(() => {
    const el = root.current;
    if (!showGhost || !el) return setGhost(null);
    const from = el.querySelector(`[data-piece="${next}"]`)?.getBoundingClientRect();
    const to = zonePoints(el, targetOf(byId(next!))!)[0];
    if (!from || !to) return;
    const base = el.getBoundingClientRect();
    const x = from.left + from.width / 2 - base.left;
    const y = from.top + from.height / 2 - base.top;
    setGhost({ x, y, dx: to.x - base.left - x, dy: to.y - base.top - y });
    // byId only reads props that never change within a round
  }, [showGhost, next]); // eslint-disable-line react-hooks/exhaustive-deps

  function turn(p: Piece) {
    playSfx("tap");
    setTurns((t) => ({ ...t, [p.id]: (t[p.id] ?? 0) + 1 }));
  }

  function attempt(id: string, zone: string | null) {
    setSelected(null);
    if (!zone) return;
    const p = byId(id);
    if (zone === targetOf(p) && upright(p)) {
      const s = new Set(placed).add(id);
      setPlaced(s);
      setMisses(0);
      playSfx("pop");
      onPlace?.(id);
      if (needed.every((n) => s.has(n.id))) onSuccess();
    } else {
      setMisses((m) => m + 1);
      onMistake();
    }
  }

  function zoneAt(x: number, y: number, want: string | null) {
    const hit = document
      .elementsFromPoint(x, y)
      .map((e) => e.getAttribute("data-zone"))
      .filter(Boolean) as string[];
    if (want && hit.includes(want)) return want;
    const el = root.current;
    if (want && el && zonePoints(el, want).some((p) => Math.hypot(p.x - x, p.y - y) < FORGIVE)) return want;
    return hit[0] ?? null;
  }

  const zone = (key: string) => ({
    "data-zone": key,
    onClick: () => selected && attempt(selected, key),
  });

  const rotatable = pieces.some((p) => p.step);

  return (
    <div className="board" ref={root}>
      <div className="targets">{renderTargets(zone, placed)}</div>
      {rotatable && <p className="hint-text">👆 Ketuk untuk memutar, lalu geser</p>}
      <div className="tray">
        {trayOrder.map((id) => {
          const p = byId(id);
          if (placed.has(id)) return <div key={id} className="piece gone" />;
          const d = drag?.id === id ? drag : null;
          return (
            <button
              key={id}
              data-piece={id}
              aria-label={p.label}
              className={`piece ${d ? "dragging" : ""} ${selected === id ? "selected" : ""}`}
              style={d ? { transform: `translate(${d.x - d.startX}px, ${d.y - d.startY}px) scale(1.12)` } : undefined}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                playSfx("tap");
                setDrag({ id, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY });
              }}
              onPointerMove={(e) => d && setDrag({ ...d, x: e.clientX, y: e.clientY })}
              onPointerUp={(e) => {
                if (!d) return;
                setDrag(null);
                const moved = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
                if (moved < 12) {
                  if (p.step) turn(p);
                  else setSelected(id);
                } else attempt(id, zoneAt(e.clientX, e.clientY, targetOf(p)));
              }}
              onPointerCancel={() => setDrag(null)}
              onClick={(e) => e.detail === 0 && (p.step ? turn(p) : setSelected(id)) /* keyboard */}
            >
              <span className="piece-art" style={p.step ? { transform: `rotate(${(turns[id] ?? 0) * p.step}deg)` } : undefined}>
                {p.node}
              </span>
            </button>
          );
        })}
      </div>
      {ghost && (
        <span
          className="ghost-hand"
          style={{ left: ghost.x, top: ghost.y, ["--dx" as string]: `${ghost.dx}px`, ["--dy" as string]: `${ghost.dy}px` }}
        >
          👆
        </span>
      )}
    </div>
  );
}

/** Screen points that are really on the zones with this key. */
function zonePoints(root: Element, key: string) {
  return [...root.querySelectorAll(`[data-zone="${key}"]`)].flatMap((el) => {
    if (el instanceof SVGGraphicsElement) {
      const m = el.getScreenCTM();
      if (!m) return [];
      let p: { x: number; y: number };
      const anchor = el.getAttribute("data-anchor");
      if (anchor) {
        const [x, y] = anchor.split(",").map(Number);
        p = { x, y };
      } else if (el instanceof SVGPathElement) p = el.getPointAtLength(el.getTotalLength() / 2);
      else {
        const b = el.getBBox();
        p = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      }
      return [new DOMPoint(p.x, p.y).matrixTransform(m)];
    }
    const r = el.getBoundingClientRect();
    return [new DOMPoint(r.left + r.width / 2, r.top + r.height / 2)];
  });
}
