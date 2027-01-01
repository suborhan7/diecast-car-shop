"use client";

import type { Product } from "@/lib/types";
import { useCart } from "./CartProvider";

/** Stock line on the product page, kept up to date with other customers' orders. */
export function LiveStock({ product }: { product: Product }) {
  const left = useCart().available(product.id, product.stock);
  const soldOut = product.status === "sold-out" || left <= 0;
  return (
    <div className={`stock ${soldOut ? "out" : "ok"}`}>
      {soldOut ? "Sold out" : left > 1 ? `${left} in stock` : product.stock === 1 ? "Only 1 in stock, this exact car" : "Only 1 left"}
    </div>
  );
}

/** "Only 1 left" on a product card. */
export function LastOne({ product }: { product: Product }) {
  const left = useCart().available(product.id, product.stock);
  if (product.status !== "in-stock" || left !== 1) return null;
  return <div className="card-last">Only 1 left</div>;
}
