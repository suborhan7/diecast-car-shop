import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/CartProvider";
import { ChatButtons } from "@/components/ChatButtons";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import { Header } from "@/components/Header";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SearchOverlay } from "@/components/SearchOverlay";
import { THEME_SCRIPT } from "@/components/ThemeToggle";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/siteUrl";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "@fontsource/instrument-sans/latin-400.css";
import "@fontsource/instrument-sans/latin-500.css";
import "@fontsource/instrument-sans/latin-600.css";
import "@fontsource/instrument-sans/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: "Hot Wheels, die-cast cars, collectibles and RC toys in Bangladesh. Real photos of every car, condition graded, cash on delivery, bKash and Nagad.",
  appleWebApp: { capable: true, title: "BDC", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff8ec" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <BackToTop />
          <ChatButtons />
          <MobileTabBar />
          <SearchOverlay />
        </CartProvider>
      </body>
    </html>
  );
}
