"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { CarArt } from "./CarArt";

type Pt = { x: number; y: number };
type View = { s: number; x: number; y: number };
const MAX = 4;
const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const gap = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const pts = (l: React.TouchList): Pt[] => Array.from({ length: l.length }, (_, k) => ({ x: l[k].clientX, y: l[k].clientY }));

/**
 * Full-screen photo viewer: swipe between photos, pinch (around your fingers) or double-tap to zoom,
 * drag to look around. Moves are written straight to the image's transform, so they track the finger
 * without lag, and ease into place when you let go.
 */
function Lightbox({ product, start, onClose }: { product: Product; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  const v = useRef<View>({ s: 1, x: 0, y: 0 });
  const g = useRef({ mode: "" as "" | "pan" | "pinch" | "swipe", from: { s: 1, x: 0, y: 0 } as View, p0: [] as Pt[], lastTap: 0, tapAt: { x: 0, y: 0 }, moved: false });
  const n = product.images.length;

  const paint = (eased: boolean) => {
    const el = img.current;
    if (!el) return;
    el.style.transition = eased ? "transform .28s cubic-bezier(.2,.8,.2,1)" : "none";
    el.style.transform = `translate3d(${v.current.x}px, ${v.current.y}px, 0) scale(${v.current.s})`;
  };
  // Keep the zoomed photo from sliding off screen.
  const clamp = (t: View): View => {
    const st = stage.current?.getBoundingClientRect();
    const im = img.current;
    if (!st || !im) return t;
    const w = im.offsetWidth * t.s;
    const h = im.offsetHeight * t.s;
    const mx = Math.max(0, (w - st.width) / 2);
    const my = Math.max(0, (h - st.height) / 2);
    return { s: t.s, x: Math.min(mx, Math.max(-mx, t.x)), y: Math.min(my, Math.max(-my, t.y)) };
  };
  // Zoom to scale s while keeping the screen point c fixed under the finger.
  const zoomAt = (from: View, s: number, c: Pt): View => {
    const st = stage.current!.getBoundingClientRect();
    const cx = c.x - (st.left + st.width / 2);
    const cy = c.y - (st.top + st.height / 2);
    const k = s / from.s;
    return { s, x: cx - (cx - from.x) * k, y: cy - (cy - from.y) * k };
  };
  const reset = (eased = true) => {
    v.current = { s: 1, x: 0, y: 0 };
    paint(eased);
  };
  const go = (d: number) => {
    setI((c) => (c + d + n) % n);
    reset(false);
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

  const toggleZoom = (c: Pt) => {
    v.current = v.current.s > 1.05 ? { s: 1, x: 0, y: 0 } : clamp(zoomAt(v.current, 2.5, c));
    paint(true);
  };

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${product.name} photos`}>
      <button className="lightbox-close" onClick={onClose} aria-label="Close photos">
        ✕
      </button>
      <div
        ref={stage}
        className="lightbox-stage"
        onTouchStart={(e) => {
          const s = g.current;
          const p = pts(e.touches);
          s.from = { ...v.current };
          s.p0 = p;
          s.moved = false;
          s.mode = p.length >= 2 ? "pinch" : v.current.s > 1.01 ? "pan" : "swipe";
          if (img.current) img.current.style.transition = "none";
        }}
        onTouchMove={(e) => {
          const s = g.current;
          const p = pts(e.touches);
          if (p.length >= 2 && s.mode !== "pinch") {
            s.mode = "pinch";
            s.from = { ...v.current };
            s.p0 = p;
          }
          // Ignore the tiny wobble of a finger during a tap.
          if (s.mode !== "pinch" && !s.moved && p.length === 1 && s.p0.length && gap(p[0], s.p0[0]) < 8) return;
          s.moved = true;
          if (s.mode === "pinch" && p.length >= 2 && s.p0.length >= 2) {
            const ratio = gap(p[0], p[1]) / gap(s.p0[0], s.p0[1]);
            // A little give past the limits, settled on release.
            const raw = s.from.s * ratio;
            const sc = raw > MAX ? MAX + (raw - MAX) * 0.25 : raw < 1 ? 1 - (1 - raw) * 0.4 : raw;
            const c0 = mid(s.p0[0], s.p0[1]);
            const c1 = mid(p[0], p[1]);
            const z = zoomAt(s.from, sc, c0);
            v.current = { s: sc, x: z.x + c1.x - c0.x, y: z.y + c1.y - c0.y };
            paint(false);
          } else if (s.mode === "pan" && p.length === 1) {
            v.current = { s: s.from.s, x: s.from.x + p[0].x - s.p0[0].x, y: s.from.y + p[0].y - s.p0[0].y };
            paint(false);
          } else if (s.mode === "swipe" && p.length === 1 && n > 1) {
            v.current = { s: 1, x: (p[0].x - s.p0[0].x) * 0.6, y: 0 };
            paint(false);
          }
        }}
        onTouchEnd={(e) => {
          const s = g.current;
          if (e.touches.length > 0) {
            // One finger lifted mid-pinch: carry on as a pan from here.
            s.mode = "pan";
            s.from = { ...v.current };
            s.p0 = pts(e.touches);
            return;
          }
          const t = e.changedTouches[0];
          const dx = s.p0.length ? t.clientX - s.p0[0].x : 0;
          if (!s.moved) {
            const now = Date.now();
            const here = { x: t.clientX, y: t.clientY };
            if (now - s.lastTap < 300 && gap(here, s.tapAt) < 40) {
              toggleZoom(here);
              s.lastTap = 0;
            } else {
              s.lastTap = now;
              s.tapAt = here;
            }
            return;
          }
          if (s.mode === "swipe") {
            if (Math.abs(dx) > 60 && n > 1) go(dx < 0 ? 1 : -1);
            else reset();
            return;
          }
          const sc = Math.min(MAX, Math.max(1, v.current.s));
          v.current = sc <= 1.02 ? { s: 1, x: 0, y: 0 } : clamp({ ...v.current, s: sc });
          paint(true);
        }}
        onDoubleClick={(e) => toggleZoom({ x: e.clientX, y: e.clientY })}
      >
        <div ref={img} className="lightbox-img">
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
