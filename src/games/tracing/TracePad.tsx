"use client";

import { useEffect, useRef } from "react";
import { playSfx } from "@/audio/engine";
import type { Glyph } from "@/lib/glyphs";
import { advanceSegment, isStrokeDone, type Point } from "@/lib/tracing";

type Props = {
  glyph: Glyph;
  level: number;
  demo: boolean;
  onDone: () => void;
  /** Called after several strokes that did not follow the guide */
  onStruggle: () => void;
};

const PAD = 6;
// Levels 1-3: full guide, tighter each time. 4: dots only. 5: the guide fades and is traced from memory.
const TOLERANCE = [14, 12, 10.5, 10.5, 10.5];
const PEEK_MS = 4000;
const INK = ["#ff6b8b", "#3a9bf0", "#4cc366", "#b255e0"];

export function TracePad({ glyph, level, demo, onDone, onStruggle }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    stroke: 0,
    progress: 0,
    trail: [] as Point[],
    last: null as Point | null,
    pointer: -1,
    startProgress: 0,
    startStroke: 0,
    misses: 0,
    idleSince: 0,
    done: false,
    finishedAt: 0,
  });
  const callbacks = useRef({ onDone, onStruggle });
  callbacks.current = { onDone, onStruggle };

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const s = state.current;
    s.idleSince = performance.now();
    const shown = s.idleSince;
    let frame = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const size = cv.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(size * dpr)) cv.width = cv.height = Math.round(size * dpr);
      const scale = cv.width / (100 + PAD * 2);
      g.setTransform(scale, 0, 0, scale, PAD * scale, PAD * scale);
      g.clearRect(-PAD, -PAD, 100 + PAD * 2, 100 + PAD * 2);
      g.lineCap = g.lineJoin = "round";

      const line = (pts: Point[], width: number, color: string, dash: number[] = []) => {
        if (!pts.length) return;
        g.beginPath();
        g.setLineDash(dash);
        g.moveTo(pts[0].x, pts[0].y);
        for (const p of pts) g.lineTo(p.x, p.y);
        g.lineWidth = width;
        g.strokeStyle = color;
        g.stroke();
        g.setLineDash([]);
      };
      const circle = (p: Point, r: number, color: string) => {
        g.beginPath();
        g.arc(p.x, p.y, r, 0, Math.PI * 2);
        g.fillStyle = color;
        g.fill();
      };

      const hidden = level === 5 && now - shown > PEEK_MS && s.misses < 2 && !s.done;
      if (level <= 3) glyph.strokes.forEach((st) => line(st, 11, "#ece6f8"));
      if (!hidden) glyph.strokes.forEach((st, i) => line(st, 1.6, i === s.stroke ? "#7a63b0" : "#b7a9da", [0.1, 4]));
      else {
        // a small model in the corner to check against
        g.save();
        g.translate(78, -4);
        g.scale(0.22, 0.22);
        glyph.strokes.forEach((st) => line(st, 7, "#b7a9da"));
        g.restore();
      }
      glyph.strokes.forEach((st, i) => {
        if (i < s.stroke || s.done) line(st, 9, INK[i % INK.length]);
        else if (i === s.stroke && s.progress > 0) line(st.slice(0, s.progress), 9, INK[i % INK.length]);
      });
      line(s.trail, 2.5, "rgba(255,170,0,.65)");

      if (s.done) return;
      const current = glyph.strokes[s.stroke];
      const at = current[Math.min(s.progress, current.length - 1)];
      const calm = document.documentElement.dataset.reducedMotion === "true";
      const pulse = calm ? 0 : Math.sin(now / 250) * 0.8;
      circle(at, 6 + pulse, "#4cc366");
      circle(current[current.length - 1], 2.6, "#ff4d5e");
      g.fillStyle = "#fff";
      g.font = "bold 7px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(s.stroke + 1), at.x, at.y + 0.3);

      // Demonstration: a dot travels the rest of the stroke.
      const idle = now - s.idleSince > 7000 || s.misses >= 2;
      if (s.pointer === -1 && (idle || (demo && s.stroke === 0 && s.progress === 0))) {
        const rest = current.slice(s.progress);
        const i = Math.floor(now / 45) % (rest.length + 8);
        const p = rest[Math.min(i, rest.length - 1)];
        circle(p, 4.5, "rgba(255,200,40,.95)");
        g.font = "11px sans-serif";
        g.fillText("👆", p.x + 3, p.y + 9);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [glyph, demo, level]);

  const toBox = (e: { clientX: number; clientY: number }): Point => {
    const r = canvas.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * (100 + PAD * 2) - PAD,
      y: ((e.clientY - r.top) / r.height) * (100 + PAD * 2) - PAD,
    };
  };

  function move(to: Point) {
    const s = state.current;
    if (s.done) return;
    const stroke = glyph.strokes[s.stroke];
    const before = s.progress;
    s.progress = advanceSegment(stroke, s.progress, s.last ?? to, to, TOLERANCE[level - 1]);
    s.last = to;
    s.trail.push(to);
    if (s.trail.length > 60) s.trail.shift();
    if (s.progress !== before && s.progress % 4 === 0) playSfx("step");
    if (isStrokeDone(stroke, s.progress)) {
      playSfx("pop");
      s.stroke++;
      s.progress = 0;
      s.misses = 0;
      s.trail = [];
      if (s.stroke >= glyph.strokes.length) {
        s.done = true;
        callbacks.current.onDone();
      }
    }
  }

  function release() {
    const s = state.current;
    if (s.pointer === -1) return;
    s.pointer = -1;
    s.last = null;
    s.trail = [];
    s.idleSince = performance.now();
    if (!s.done && s.stroke === s.startStroke && s.progress === s.startProgress) {
      s.misses++;
      if (s.misses % 3 === 0) callbacks.current.onStruggle();
    }
  }

  return (
    <canvas
      ref={canvas}
      className="trace-canvas"
      role="img"
      aria-label={`Jiplak ${glyph.say}`}
      onPointerDown={(e) => {
        const s = state.current;
        if (s.pointer !== -1) return; // ignore a resting palm
        e.currentTarget.setPointerCapture(e.pointerId);
        s.pointer = e.pointerId;
        s.startStroke = s.stroke;
        s.startProgress = s.progress;
        s.last = null;
        move(toBox(e));
      }}
      onPointerMove={(e) => e.pointerId === state.current.pointer && move(toBox(e))}
      onPointerUp={(e) => e.pointerId === state.current.pointer && release()}
      onPointerCancel={(e) => e.pointerId === state.current.pointer && release()}
    />
  );
}
