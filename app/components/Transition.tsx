"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Phase = "reveal" | "idle" | "cover";
const Ctx = createContext<(href: string) => void>(() => {});

export function Transition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [phase, setPhase] = useState<Phase>("reveal"); // starts as the intro: curtain lifts on first load
  const target = useRef<string | null>(null);

  // new page is in place, so lift the curtain
  useEffect(() => {
    if (phase === "cover" && target.current === path) {
      target.current = null;
      setPhase("reveal");
    }
  }, [path, phase]);

  useEffect(() => {
    if (phase === "reveal") {
      const t = setTimeout(() => setPhase("idle"), 1300);
      return () => clearTimeout(t);
    }
    if (phase === "cover") {
      const t = setTimeout(() => setPhase("reveal"), 4000); // safety: never get stuck
      return () => clearTimeout(t);
    }
  }, [phase]);

  const go = useCallback(
    (href: string) => {
      if (href === path || phase !== "idle") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      target.current = href;
      setPhase("cover");
      setTimeout(() => router.push(href), 800);
    },
    [path, phase, router]
  );

  return (
    <Ctx.Provider value={go}>
      {children}
      <div className={`curtain ${phase}`} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} style={{ ["--i" as string]: i }} />
        ))}
        <div className="mark">
          <Image src="/inspiria-logo-light.png" alt="" width={676} height={586} loading="eager" />
        </div>
      </div>
    </Ctx.Provider>
  );
}

export function TLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const go = useContext(Ctx);
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        go(href);
      }}
    >
      {children}
    </Link>
  );
}