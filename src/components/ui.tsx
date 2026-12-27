"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { COMPOUNDS, type Compound } from "@/engine/types";

export function Header({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="border-l-4 border-f1 pl-3">
        <h1 className="text-2xl font-black uppercase italic tracking-wide">{title}</h1>
        {sub && <p className="text-sm text-gray-400">{sub}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
export function Card({ title, children, className = "", right }: { title?: ReactNode; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <section className={`fade-up min-w-0 rounded-xl border border-line bg-panel p-4 ${className}`}>
      {title && <div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">{title}</h2>{right}</div>}
      {children}
    </section>
  );
}
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "ghost" | "danger" | "active"; small?: boolean };
export function Btn({ tone = "ghost", small, className = "", ...p }: BtnProps) {
  const tones = { primary: "bg-f1 text-white border-f1 hover:brightness-110", ghost: "bg-panel2 border-line text-gray-200 hover:border-gray-500", danger: "bg-transparent border-red-900 text-red-400 hover:bg-red-950", active: "bg-white text-black border-white" };
  return <button type="button" {...p} className={`rounded-lg border font-bold transition disabled:cursor-not-allowed disabled:opacity-35 ${small ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"} ${tones[tone]} ${className}`} />;
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-xs font-semibold text-gray-400"><span className="mb-1 block">{label}</span>{children}</label>;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`fade-up my-6 w-full rounded-2xl border border-line bg-panel p-5 ${wide ? "max-w-4xl" : "max-w-xl"}`}>
        <div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-black uppercase italic">{title}</h3><Btn small onClick={onClose}>✕</Btn></div>
        {children}
      </div>
    </div>
  );
}
export const Bar = ({ color }: { color: string }) => <span className="mr-2 inline-block h-3.5 w-1 rounded align-middle" style={{ background: color }} />;
export function Tyre({ c }: { c: Compound }) {
  return <span title={COMPOUNDS[c].label} className="inline-grid h-5 w-5 place-items-center rounded-full border-[3px] bg-black text-[9px] font-black" style={{ borderColor: COMPOUNDS[c].color }}>{COMPOUNDS[c].short}</span>;
}
export function Avatar({ name, photo, color = "#555", size = 40 }: { name: string; photo?: string; color?: string; size?: number }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt={name} width={size} height={size} className="shrink-0 rounded-full border-2 object-cover" style={{ borderColor: color, width: size, height: size }} />
  ) : (
    <span className="inline-grid shrink-0 place-items-center rounded-full border-2 bg-panel2 font-black" style={{ borderColor: color, width: size, height: size, fontSize: size * 0.34 }}>{initials}</span>
  );
}
export const Empty = ({ children }: { children: ReactNode }) => <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-gray-500">{children}</div>;

/** Lê uma imagem local e devolve um data URL reduzido (salvo no banco). */
export function readImage(file: File, max = 160): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
