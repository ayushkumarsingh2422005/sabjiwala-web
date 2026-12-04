"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CartProvider } from "@/components/store/CartProvider";
import { StoreFooter } from "@/components/store/StoreFooter";
import { StoreHeader } from "@/components/store/StoreHeader";
import { TopStrip } from "@/components/store/TopStrip";

export function StoreChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isShop = pathname === "/shop";
  const shellRef = useRef<HTMLDivElement>(null);
  const lastY = useRef(0);
  const [prHidden, setPrHidden] = useState(false);

  useEffect(() => {
    setPrHidden(false);
    lastY.current = 0;
  }, [pathname]);

  useEffect(() => {
    const root = shellRef.current;
    if (!root) return;

    let nodes: HTMLElement[] = [];

    const onScroll = (event: Event) => {
      const target = event.currentTarget;
      if (!(target instanceof HTMLElement)) return;

      const y = target.scrollTop;
      const prev = lastY.current;

      if (y < 24) {
        setPrHidden(false);
      } else if (y > prev + 6) {
        setPrHidden(true);
      } else if (y < prev - 6) {
        setPrHidden(false);
      }

      lastY.current = y;
    };

    const bind = () => {
      for (const node of nodes) {
        node.removeEventListener("scroll", onScroll);
      }
      nodes = Array.from(
        root.querySelectorAll<HTMLElement>(".overlay-scroll"),
      );
      for (const node of nodes) {
        node.addEventListener("scroll", onScroll, { passive: true });
      }
    };

    bind();
    const observer = new MutationObserver(bind);
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      for (const node of nodes) {
        node.removeEventListener("scroll", onScroll);
      }
    };
  }, [pathname, isShop]);

  return (
    <CartProvider>
      <div
        ref={shellRef}
        className="store-shell flex h-dvh flex-col overflow-hidden"
      >
        <TopStrip hidden={prHidden} />
        <StoreHeader />
        {isShop ? (
          <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
        ) : (
          <div className="overlay-scroll min-h-0 flex-1">
            <main>{children}</main>
            <StoreFooter />
          </div>
        )}
      </div>
    </CartProvider>
  );
}
