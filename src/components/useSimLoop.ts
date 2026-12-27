"use client";
import { useEffect, useRef } from "react";

/** Executa o motor em passo fixo: o multiplicador acelera a simulação inteira, não apenas o desenho. */
export function useSimLoop(running: boolean, speed: number, dt: number, step: () => void, paint: () => void) {
  const fn = useRef({ step, paint });
  useEffect(() => { fn.current = { step, paint }; });
  useEffect(() => {
    if (!running) return;
    let raf = 0, last = performance.now(), acc = 0, painted = 0;
    const loop = (now: number) => {
      acc += Math.min(0.25, (now - last) / 1000) * speed;
      last = now;
      let guard = 0;
      while (acc >= dt && guard++ < 400) { fn.current.step(); acc -= dt; }
      if (now - painted > 180) { painted = now; fn.current.paint(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, speed, dt]);
}

export const SPEEDS = [1, 2, 4, 8, 16];
