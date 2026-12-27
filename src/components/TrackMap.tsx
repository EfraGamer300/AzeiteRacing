import { buildTrack } from "@/engine/core";

export default function TrackMap({ path, className = "", color = "#f3f4f6", width = 2.5 }: { path: number[][]; className?: string; color?: string; width?: number }) {
  const t = buildTrack(path);
  const pad = Math.max(t.w, t.h) * 0.06;
  const d = t.pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join("") + "Z";
  const s = Math.max(t.w, t.h) / 100;
  return (
    <svg viewBox={`${t.minX - pad} ${t.minY - pad} ${t.w + pad * 2} ${t.h + pad * 2}`} className={className}>
      <path d={d} fill="none" stroke={color} strokeWidth={width * s} strokeLinejoin="round" />
      <circle cx={t.pts[0][0]} cy={t.pts[0][1]} r={s * 3} fill="#facc15" />
    </svg>
  );
}
