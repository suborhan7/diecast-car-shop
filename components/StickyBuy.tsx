"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/site";
import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

/** On phones, keeps the price and an Add to cart button in reach once the main button scrolls away. */
export function StickyBuy({ product }: { product: Product }) {
  const { add, lines, available: live } = useCart();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = document.getElementById("buy-main");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stock = live(product.id, product.stock);
  const inCart = lines.find((l) => l.id === product.id)?.qty ?? 0;
  const soldOut = product.status === "sold-out" || stock <= 0;
  const full = stock - inCart <= 0;

  return (
    <div className={`sticky-buy ${show ? "show" : ""}`} aria-hidden={!show}>
      <div className="sticky-buy-text">
        <strong>{formatPrice(product.price)}</strong>
        {product.compareAtPrice && <s>{formatPrice(product.compareAtPrice)}</s>}
        <span>{product.name}</span>
      </div>
      <button
        className="btn btn-primary"
        tabIndex={show ? 0 : -1}
        disabled={soldOut || full}
        onClick={() => add(product.id, 1, stock)}
      >
        {soldOut ? (product.status === "preorder" ? "Preorders closed" : "Sold out") : full ? "In your cart" : product.status === "preorder" ? "Preorder" : "Add to cart"}
      </button>
    </div>
  );
}
