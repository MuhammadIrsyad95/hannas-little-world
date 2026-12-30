"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { playSfx } from "@/audio/engine";

export type Piece = { id: string; label: string; node: ReactNode };

type Props = {
  pieces: Piece[];
  /** Order in which pieces appear in the tray */
  trayOrder: string[];
  /** Render the drop zones. Spread `zone(id)` on each, where id is the matching piece id. */
  renderTargets: (zone: (id: string) => Record<string, unknown>, placed: Set<string>) => ReactNode;
  demo: boolean;
  onSuccess: () => void;
  onMistake: () => void;
};

type Drag = { id: string; x: number; y: number; startX: number; startY: number };

/** Drag and drop, or (for little fingers) tap the piece and then tap its place. */
export function DragBoard({ pieces, trayOrder, renderTargets, demo, onSuccess, onMistake }: Props) {
  const [placed, setPlaced] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);

  const next = trayOrder.find((id) => !placed.has(id));
  const showGhost = !!next && !drag && ((demo && placed.size === 0) || misses >= 2);

  // Animated hand from the next piece to its place.
  useEffect(() => {
    const el = root.current;
    if (!showGhost || !el) return setGhost(null);
    const from = el.querySelector(`[data-piece="${next}"]`)?.getBoundingClientRect();
    const to = zonePoint(el, next!);
    if (!from || !to) return;
    const base = el.getBoundingClientRect();
    const x = from.left + from.width / 2 - base.left;
    const y = from.top + from.height / 2 - base.top;
    setGhost({ x, y, dx: to.x - base.left - x, dy: to.y - base.top - y });
  }, [showGhost, next]);

  function attempt(piece: string, zone: string | null) {
    setSelected(null);
    if (!zone) return;
    if (zone === piece) {
      const s = new Set(placed).add(piece);
      setPlaced(s);
      setMisses(0);
      playSfx("pop");
      if (s.size === pieces.length) onSuccess();
    } else {
      setMisses((m) => m + 1);
      onMistake();
    }
  }

  const zoneAt = (x: number, y: number) =>
    document.elementsFromPoint(x, y).map((e) => e.getAttribute("data-zone")).find(Boolean) ?? null;

  const zone = (id: string) => ({
    "data-zone": id,
    onClick: () => selected && attempt(selected, id),
  });

  return (
    <div className="board" ref={root}>
      <div className="targets">{renderTargets(zone, placed)}</div>
      <div className="tray">
        {trayOrder.map((id) => {
          const p = pieces.find((x) => x.id === id)!;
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
                if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 12) setSelected(id);
                else attempt(id, zoneAt(e.clientX, e.clientY));
              }}
              onPointerCancel={() => setDrag(null)}
              onClick={(e) => e.detail === 0 && setSelected(id) /* keyboard */}
            >
              {p.node}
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

/** A screen point that is really on the zone (arcs do not cover their bounding-box centre). */
function zonePoint(root: Element, id: string) {
  const el = root.querySelector(`[data-zone="${id}"]`);
  if (!el) return null;
  if (el instanceof SVGPathElement) {
    const p = el.getPointAtLength(el.getTotalLength() / 2);
    const m = el.getScreenCTM();
    return m ? new DOMPoint(p.x, p.y).matrixTransform(m) : null;
  }
  const r = el.getBoundingClientRect();
  return new DOMPoint(r.left + r.width / 2, r.top + r.height / 2);
}
