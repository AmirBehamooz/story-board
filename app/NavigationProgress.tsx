"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Thin bar at the top of the page while the next page is loading.
// Starts on any click on an internal link (or a Back) and finishes when the URL changes.
export default function NavigationProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function start() {
      if (timer.current) clearTimeout(timer.current);
      // Only show it if the page does not appear almost at once.
      timer.current = setTimeout(() => setState("loading"), 80);
    }
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    }
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", start);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", start);
    };
  }, []);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    setState((s) => (s === "loading" ? "done" : "idle"));
    const t = setTimeout(() => setState("idle"), 300);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <div
      aria-hidden
      className="fixed top-0 left-0 right-0 z-[60] h-[3px] pointer-events-none"
    >
      <div
        className={`h-full bg-gradient-to-r from-tertiary to-quaternary shadow-[0_0_8px] shadow-quaternary ${
          state === "loading"
            ? "w-[85%] opacity-100 transition-[width] duration-[2500ms] ease-out"
            : state === "done"
            ? "w-full opacity-0 transition-[width,opacity] duration-300"
            : "w-0 opacity-0 transition-none"
        }`}
      />
    </div>
  );
}
