"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { carMake } from "@/lib/make";
import { products } from "@/lib/products";
import { formatPrice } from "@/lib/site";
import { CarArt } from "./CarArt";

export const OPEN_SEARCH = "bdc:open-search";

/** Opens the search sheet from anywhere on the page. */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_SEARCH));
}

const haystack = products.map((p) => ({
  p,
  text: `${p.name} ${p.color} ${p.series} ${p.subseries ?? ""} ${p.year} ${p.brand} ${carMake(p)}`.toLowerCase(),
}));

export function SearchOverlay() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_SEARCH, show);
    return () => window.removeEventListener(OPEN_SEARCH, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => input.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("no-scroll");
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("no-scroll");
    };
  }, [open]);

  const hits = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return haystack.filter((h) => words.every((w) => h.text.includes(w))).slice(0, 6).map((h) => h.p);
  }, [q]);

  if (!open) return null;
  const close = () => setOpen(false);

  return (
    <div className="search-sheet" role="dialog" aria-modal="true" aria-label="Search the shop" onClick={close}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <form
          className="search-form"
          onSubmit={(e) => {
            e.preventDefault();
            const term = q.trim();
            close();
            router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={input}
            type="search"
            enterKeyHint="search"
            placeholder="Search Supra, Porsche, Batmobile…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
          />
          <button type="button" className="search-close" onClick={close}>
            Close
          </button>
        </form>
        {q.trim() && (
          <ul className="search-hits">
            {hits.map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`} onClick={close}>
                  <span className="mini-thumb">
                    <CarArt product={p} sizes="48px" />
                  </span>
                  <span className="search-hit-name">
                    <strong>{p.name}</strong>
                    <small>
                      {carMake(p)} · {p.year}
                      {p.color ? ` · ${p.color}` : ""}
                    </small>
                  </span>
                  <span className="search-hit-price">{formatPrice(p.price)}</span>
                </Link>
              </li>
            ))}
            {hits.length === 0 && <li className="search-none">No cars match “{q.trim()}”.</li>}
            {hits.length > 0 && (
              <li>
                <Link href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={close} className="search-all">
                  See all results in the shop →
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
