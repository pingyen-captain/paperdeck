"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const CANVAS_W = 1920;
const CANVAS_H = 1080;

export function Canvas({
  children,
  bg = "#F2F4EE",
  fontFamily,
}: {
  children: ReactNode;
  bg?: string;
  fontFamily?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const compute = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) return;
      setScale(Math.min(w / CANVAS_W, h / CANVAS_H));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, []);

  const outer: CSSProperties = {
    width: "100%",
    height: "100%",
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    background: bg,
    fontFamily,
  };

  const inner: CSSProperties = {
    width: CANVAS_W,
    height: CANVAS_H,
    transform: `scale(${scale})`,
    transformOrigin: "center",
    background: bg,
    color: "#1B1B1B",
    flexShrink: 0,
  };

  return (
    <div ref={ref} style={outer}>
      <div style={inner}>{children}</div>
    </div>
  );
}

export const CANVAS_SIZE = { w: CANVAS_W, h: CANVAS_H };
