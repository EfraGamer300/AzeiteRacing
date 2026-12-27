"use client";
import { useEffect, useRef } from "react";
import { pointAt, type Track } from "@/engine/core";

export interface Dot { id: number; frac: number; lane: number; color: string; color2: string; number: number; label: string; position: number; warn?: boolean }
export interface Scene { dots: Dot[]; rain: number; wetness: number; sc: number | null; yellow: number | null; flag: string; length: number }

/** Desenha o circuito real e os carros. `scene` é lido a cada quadro. */
export default function RaceCanvas({ track, scene, selected, onSelect, labels }: { track: Track; scene: () => Scene | null; selected: number | null; onSelect: (id: number) => void; labels: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ scene, selected, labels });
  const hits = useRef<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => { live.current = { scene, selected, labels }; });

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0, W = 0, H = 0;
    let base: HTMLCanvasElement | null = null;
    let tf = { k: 1, ox: 0, oy: 0 };
    const X = (x: number) => x * tf.k + tf.ox, Y = (y: number) => y * tf.k + tf.oy;
    // lado interno (para os boxes) relativo à reta principal
    const s0 = pointAt(track, 0);
    const inward = (track.cx - s0.x) * s0.nx + (track.cy - s0.y) * s0.ny > 0 ? 1 : -1;
    const at = (frac: number, lane: number) => {
      const p = pointAt(track, frac);
      return { x: X(p.x) + p.nx * lane, y: Y(p.y) + p.ny * lane };
    };
    const line = (c: CanvasRenderingContext2D, from: number, to: number, lane: number) => {
      c.beginPath();
      for (let i = 0; i <= 200; i++) {
        const p = at(from + ((to - from) * i) / 200, lane);
        if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y);
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 38;
      const bottom = 96; // área reservada para a narração
      const k = Math.min((W - pad * 2) / track.w, (H - pad - bottom) / track.h);
      tf = { k, ox: (W - track.w * k) / 2 - track.minX * k, oy: pad + (H - pad - bottom - track.h * k) / 2 - track.minY * k };
      base = document.createElement("canvas");
      base.width = cv.width; base.height = cv.height;
      const c = base.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.lineJoin = c.lineCap = "round";
      const road = () => { c.beginPath(); track.pts.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])))); c.closePath(); };
      road(); c.strokeStyle = "#e5e7eb"; c.lineWidth = 19; c.stroke();
      road(); c.strokeStyle = "#3a3f4a"; c.lineWidth = 16; c.stroke();
      // zebras nas curvas
      for (let i = 0; i < track.pts.length; i += 3) if (track.profile[i] < 0.55) {
        const p = at(i / track.pts.length, i % 2 ? 9 : -9);
        c.fillStyle = i % 2 ? "#facc15" : "#fff"; c.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
      return c;
    };
    const drawBase = () => {
      const c = resize();
      const len = live.current.scene()?.length ?? 5000;
      const pit = 230 / len;
      c.setLineDash([6, 4]); c.strokeStyle = "#60a5fa"; c.lineWidth = 3;
      line(c, -pit, pit, inward * 17); c.stroke(); c.setLineDash([]);
      const a = at(0, -10), b = at(0, 10);
      c.strokeStyle = "#fff"; c.lineWidth = 4; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
      const box = at(0, inward * 28);
      c.fillStyle = "#60a5fa"; c.font = "bold 10px sans-serif"; c.textAlign = "center"; c.fillText("BOXES", box.x, box.y + 3);
    };

    const ro = new ResizeObserver(drawBase);
    ro.observe(cv);
    drawBase();

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const sc = live.current.scene();
      ctx.clearRect(0, 0, W, H);
      if (base) ctx.drawImage(base, 0, 0, W, H);
      if (!sc) return;
      if (sc.wetness > 0.05) {
        ctx.strokeStyle = `rgba(59,130,246,${sc.wetness * 0.45})`; ctx.lineWidth = 15; line(ctx, 0, 1, 0); ctx.stroke();
      }
      if (sc.yellow != null) { ctx.strokeStyle = "rgba(250,204,21,.85)"; ctx.lineWidth = 6; line(ctx, sc.yellow - 300 / sc.length, sc.yellow + 80 / sc.length, 0); ctx.stroke(); }
      hits.current = [];
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const sel = live.current.selected;
      const dots = [...sc.dots].sort((a, b) => (a.id === sel ? 1 : b.id === sel ? -1 : b.position - a.position));
      for (const d of dots) {
        const lane = Math.abs(d.lane) === 99 ? inward * 17 : d.lane;
        const p = at(d.frac, lane);
        hits.current.push({ id: d.id, x: p.x, y: p.y });
        const r = d.id === sel ? 11 : 8.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = d.color; ctx.fill();
        ctx.lineWidth = d.id === sel ? 3.5 : 2; ctx.strokeStyle = d.id === sel ? "#fff" : d.color2; ctx.stroke();
        const n = parseInt(d.color.slice(1), 16);
        ctx.fillStyle = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? "#000" : "#fff";
        ctx.font = "bold 9px sans-serif"; ctx.fillText(String(d.number), p.x, p.y + 0.5);
        if (d.warn) { ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(p.x + 8, p.y - 8, 3.5, 0, 7); ctx.fill(); }
        if (d.id === sel || d.position <= 3 || live.current.labels) {
          const text = `P${d.position} ${d.label}`;
          ctx.font = "bold 10px sans-serif";
          const w = ctx.measureText(text).width + 8;
          ctx.fillStyle = "rgba(0,0,0,.8)"; ctx.fillRect(p.x + 10, p.y - 20, w, 13);
          ctx.fillStyle = d.color; ctx.fillRect(p.x + 10, p.y - 20, 2, 13);
          ctx.fillStyle = "#fff"; ctx.fillText(text, p.x + 11 + w / 2, p.y - 13);
        }
      }
      if (sc.sc != null) {
        const p = at(sc.sc, 0);
        ctx.fillStyle = Date.now() % 600 < 300 ? "#facc15" : "#f97316"; ctx.fillRect(p.x - 13, p.y - 8, 26, 16);
        ctx.fillStyle = "#000"; ctx.font = "bold 10px sans-serif"; ctx.fillText("SC", p.x, p.y + 0.5);
      }
      if (sc.rain > 0.02) {
        ctx.strokeStyle = "rgba(147,197,253,.45)"; ctx.lineWidth = 1;
        const t = Date.now() / 3;
        ctx.beginPath();
        for (let i = 0; i < sc.rain * 260; i++) {
          const x = (i * 97.3) % W, y = (i * 53.9 + t) % H;
          ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 9);
        }
        ctx.stroke();
      }
      if (sc.flag === "red") { ctx.strokeStyle = "#e10600"; ctx.lineWidth = 8; ctx.strokeRect(0, 0, W, H); }
    };
    frame();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [track]);

  return (
    <canvas
      ref={ref}
      className="h-full w-full cursor-pointer"
      onClick={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const hit = [...hits.current].reverse().find((h) => Math.hypot(h.x - x, h.y - y) < 13);
        if (hit) onSelect(hit.id);
      }}
    />
  );
}
