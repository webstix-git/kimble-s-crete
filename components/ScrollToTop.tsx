"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Home is much taller than the legal pages. On client navigation Next can keep
 * the previous scroll offset, which clamps to the bottom of the new page (the
 * footer). `html { scroll-behavior: smooth }` then animates up from there, so
 * footer links look like they open at the footer. Force an instant top reset
 * and briefly disable smooth scrolling while Next finishes its own scroll.
 */
export default function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) return;

    const html = document.documentElement;
    html.style.setProperty("scroll-behavior", "auto", "important");

    const toTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };

    toTop();
    const raf = requestAnimationFrame(toTop);
    const unlock = window.setTimeout(() => {
      html.style.removeProperty("scroll-behavior");
    }, 300);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(unlock);
      html.style.removeProperty("scroll-behavior");
    };
  }, [pathname]);

  return null;
}
