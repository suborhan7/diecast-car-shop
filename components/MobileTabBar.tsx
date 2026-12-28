"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { openSearch } from "./SearchOverlay";

const icon = (d: string) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const HOME = "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10";
const SHOP = "M4 7h16l-1 13H5zM9 7a3 3 0 016 0";
const SEARCH = "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-3.5-3.5";
const HEART = "M12 21s-7.5-4.6-9.5-9.3C1.2 8.4 3.3 5 6.8 5c2 0 3.4 1.1 4.2 2.4h2C13.8 6.1 15.2 5 17.2 5c3.5 0 5.6 3.4 4.3 6.7C19.5 16.4 12 21 12 21z";
const CART = "M6 6h15l-1.5 9h-12zM6 6L5 3H2M9 20a1 1 0 100-2 1 1 0 000 2zM18 20a1 1 0 100-2 1 1 0 000 2z";

/** App-style bottom bar on phones. Hidden on wider screens by CSS. */
export function MobileTabBar() {
  const path = usePathname();
  const { count, ready, wishlist } = useCart();
  const on = (href: string) => (href === "/" ? path === "/" : path.startsWith(href)) ? "on" : "";
  if (path.startsWith("/admin") || path.startsWith("/checkout")) return null;
  return (
    <nav className="tabbar" aria-label="Quick links">
      <Link href="/" className={on("/")}>
        {icon(HOME)}
        <span>Home</span>
      </Link>
      <Link href="/shop" className={on("/shop")}>
        {icon(SHOP)}
        <span>Shop</span>
      </Link>
      <button type="button" onClick={openSearch}>
        {icon(SEARCH)}
        <span>Search</span>
      </button>
      <Link href="/wishlist" className={on("/wishlist")}>
        {icon(HEART)}
        {ready && wishlist.length > 0 && <b className="tab-count">{wishlist.length}</b>}
        <span>Saved</span>
      </Link>
      <Link href="/cart" className={on("/cart")}>
        {icon(CART)}
        {ready && count > 0 && <b className="tab-count">{count}</b>}
        <span>Cart</span>
      </Link>
    </nav>
  );
}
