"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { CarArt } from "./CarArt";

type Pt = { x: number; y: number };
const dist = (a: { clientX: number; clientY: number }, b: { clientX: number; clientY: number }) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/** Full-screen photo viewer: swipe between photos, pinch or double-tap to zoom, drag to look around. */
function Lightbox({ product, start, onClose }: { product: Product; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<Pt>({ x: 0, y: 0 });
  const g = useRef<{ d0: number; s0: number; p0: Pt; t0: Pt; lastTap: number; moved: boolean }>({
    d0: 0, s0: 1, p0: { x: 0, y: 0 }, t0: { x: 0, y: 0 }, lastTap: 0, moved: false,
  });
  const n = product.images.length;
  const go = (d: number) => {
    setI((c) => (c + d + n) % n);
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("no-scroll");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("no-scroll");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${product.name} photos`}>
      <button className="lightbox-close" onClick={onClose} aria-label="Close photos">
        ✕
      </button>
      <div
        className="lightbox-stage"
        onTouchStart={(e) => {
          const s = g.current;
          s.moved = false;
          if (e.touches.length === 2) {
            s.d0 = dist(e.touches[0], e.touches[1]);
            s.s0 = scale;
          } else {
            s.t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            s.p0 = pan;
          }
        }}
        onTouchMove={(e) => {
          const s = g.current;
          s.moved = true;
          if (e.touches.length === 2 && s.d0) {
            setScale(Math.min(4, Math.max(1, (s.s0 * dist(e.touches[0], e.touches[1])) / s.d0)));
          } else if (e.touches.length === 1 && scale > 1) {
            setPan({ x: s.p0.x + e.touches[0].clientX - s.t0.x, y: s.p0.y + e.touches[0].clientY - s.t0.y });
          }
        }}
        onTouchEnd={(e) => {
          const s = g.current;
          if (e.touches.length > 0) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - s.t0.x;
          if (s.d0) {
            s.d0 = 0;
            if (scale <= 1.05) {
              setScale(1);
              setPan({ x: 0, y: 0 });
            }
            return;
          }
          if (scale === 1 && s.moved && Math.abs(dx) > 50 && n > 1) return go(dx < 0 ? 1 : -1);
          if (!s.moved) {
            const now = Date.now();
            if (now - s.lastTap < 300) {
              setScale((c) => (c > 1 ? 1 : 2.5));
              setPan({ x: 0, y: 0 });
              s.lastTap = 0;
            } else s.lastTap = now;
          }
        }}
        onDoubleClick={() => {
          setScale((c) => (c > 1 ? 1 : 2.5));
          setPan({ x: 0, y: 0 });
        }}
      >
        <div className="lightbox-img" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}>
          <CarArt product={product} index={i} sizes="100vw" priority />
        </div>
      </div>
      {n > 1 && (
        <>
          <button className="lightbox-nav prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
          <button className="lightbox-nav next" onClick={() => go(1)} aria-label="Next photo">›</button>
        </>
      )}
      <p className="lightbox-hint">
        {n > 1 ? `${i + 1} / ${n} · ` : ""}Pinch or double-tap to zoom
      </p>
    </div>
  );
}

export function Gallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const touch = useRef<Pt | null>(null);
  const hasPhoto = product.images.length > 0;
  const n = product.images.length;
  return (
    <div className="gallery">
      <div
        className={`pdp-media ${hasPhoto ? "has-photo" : ""} ${zoom ? "zoomed" : ""}`}
        onMouseMove={(e) => {
          if (!hasPhoto) return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const t0 = touch.current;
          touch.current = null;
          if (!t0 || !hasPhoto) return;
          const dx = e.changedTouches[0].clientX - t0.x;
          const dy = e.changedTouches[0].clientY - t0.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && n > 1) {
            setI((c) => (c + (dx < 0 ? 1 : -1) + n) % n);
          } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
            setFull(true);
          }
        }}
        style={zoom ? ({ "--zx": `${zoom.x}%`, "--zy": `${zoom.y}%` } as React.CSSProperties) : undefined}
      >
        <CarArt product={product} index={i} className="pdp-art" sizes="(max-width: 900px) 100vw, 50vw" priority={i === 0} />
        {hasPhoto && <span className="real-photo">Real photo of this exact car</span>}
        {n > 1 && (
          <div className="gallery-dots" aria-hidden="true">
            {product.images.map((src, k) => (
              <i key={src} className={k === i ? "on" : ""} />
            ))}
          </div>
        )}
        {hasPhoto && (
          <button className="gallery-expand" onClick={() => setFull(true)} aria-label="Open photos full screen">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        )}
      </div>
      {n > 1 && (
        <div className="thumbs">
          {product.images.map((src, k) => (
            <button key={src} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              <Image src={src} alt="" width={1000} height={1250} sizes="72px" />
            </button>
          ))}
        </div>
      )}
      {full && <Lightbox product={product} start={i} onClose={() => setFull(false)} />}
    </div>
  );
}
