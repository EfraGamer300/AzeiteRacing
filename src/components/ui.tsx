"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { COMPOUNDS, type Compound } from "@/engine/types";

export function Header({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="relative pl-4">
        <span className="absolute left-0 top-0.5 h-full w-1 rounded-full bg-gradient-to-b from-f1 via-yellow-400 to-transparent" />
        <h1 className="text-3xl font-black uppercase italic leading-none tracking-tight md:text-4xl">{title}</h1>
        {sub && <p className="mt-1.5 text-sm text-gray-400">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ title, children, className = "", right }: { title?: ReactNode; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <section
      className={`fade-up relative min-w-0 rounded-2xl border border-line/80 bg-gradient-to-b from-panel to-[#0d1015] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_20px_45px_-30px_rgba(0,0,0,0.95)] ${className}`}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400">
            <span className="h-1 w-4 rounded-full bg-f1" />
            {title}
          </h2>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "ghost" | "danger" | "active"; small?: boolean };
export function Btn({ tone = "ghost", small, className = "", ...p }: BtnProps) {
  const tones = {
    primary:
      "border-transparent bg-gradient-to-b from-yellow-300 via-yellow-400 to-amber-500 text-black shadow-[0_6px_20px_-8px_rgba(250,204,21,0.85),inset_0_1px_0_rgba(255,255,255,0.35)] hover:from-yellow-200 hover:to-amber-400",
    ghost:
      "border-line bg-panel2/80 text-gray-200 hover:border-gray-500 hover:bg-panel2 hover:text-white",
    danger:
      "border-red-900/80 bg-red-950/20 text-red-400 hover:border-red-500 hover:bg-red-950/60 hover:text-red-300",
    active: "border-white bg-white text-black hover:bg-gray-100",
  };
  const size = small ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm";
  return (
    <button
      type="button"
      {...p}
      className={`cursor-pointer rounded-lg border font-bold transition-all duration-150 hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-f1/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${size} ${tones[tone]} ${className}`}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
      <span className="mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`fade-up my-8 w-full rounded-2xl border border-line bg-gradient-to-b from-panel to-[#0c0f14] p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] ${wide ? "max-w-4xl" : "max-w-xl"}`}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line/70 pb-3">
          <h3 className="flex items-center gap-2 text-lg font-black uppercase italic">
            <span className="h-1 w-4 rounded-full bg-f1" />
            {title}
          </h3>
          <Btn small onClick={onClose} aria-label="Fechar">✕</Btn>
        </div>
        {children}
      </div>
    </div>
  );
}

export const Bar = ({ color }: { color: string }) => (
  <span className="mr-2 inline-block h-3.5 w-1 rounded-full align-middle shadow-[0_0_8px_currentColor]" style={{ background: color }} />
);

export function Tyre({ c }: { c: Compound }) {
  return (
    <span
      title={COMPOUNDS[c].label}
      className="inline-grid h-5 w-5 place-items-center rounded-full border-[3px] bg-black text-[9px] font-black shadow-[inset_0_0_0_1px_rgba(0,0,0,0.6)]"
      style={{ borderColor: COMPOUNDS[c].color }}
    >
      {COMPOUNDS[c].short}
    </span>
  );
}

export function Avatar({ name, photo, color = "#555", size = 40 }: { name: string; photo?: string; color?: string; size?: number }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border-2 object-cover shadow-lg"
      style={{ borderColor: color, width: size, height: size }}
    />
  ) : (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full border-2 bg-panel2 font-black shadow-inner"
      style={{ borderColor: color, width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials}
    </span>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="rounded-2xl border border-dashed border-line bg-panel/40 p-8 text-center text-sm text-gray-500">{children}</div>
);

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
