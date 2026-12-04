"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type Phase = "reveal" | "idle" | "cover";

const Ctx = createContext<(href: string) => void>(() => {});

export function Transition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();

  const [phase, setPhase] = useState<Phase>("reveal");
  const target = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === "reveal") {
      timer.current = setTimeout(() => {
        setPhase("idle");
        timer.current = null;
      }, 1250);
    }

    if (phase === "cover") {
      timer.current = setTimeout(() => {
        target.current = null;
        setPhase("reveal");
        timer.current = null;
      }, 4000);
    }

    return clearTimer;
  }, [phase, clearTimer]);

  useEffect(() => {
    if (phase === "cover" && target.current === path) {
      target.current = null;
      clearTimer();
      setPhase("reveal");
    }
  }, [path, phase, clearTimer]);

  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  const go = useCallback(
    (href: string) => {
      if (phase !== "idle") return;

      const destination = new URL(href, window.location.href);

      if (destination.origin !== window.location.origin) {
        window.location.assign(href);
        return;
      }

      if (destination.pathname === path) {
        if (destination.hash) {
          window.location.assign(href);
        }
        return;
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }

      target.current = destination.pathname;
      setPhase("cover");

      timer.current = setTimeout(() => {
        router.push(href);
        timer.current = null;
      }, 740);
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
          <Image
            src="/inspiria-logo-light.png"
            alt=""
            width={676}
            height={586}
            priority
          />
        </div>
      </div>
    </Ctx.Provider>
  );
}

type TLinkProps = {
  href: string;
  className?: string;
  children: React.ReactNode;
};

export function TLink({ href, className, children }: TLinkProps) {
  const go = useContext(Ctx);

  return (
    <Link
      href={href}
      className={className}
      onClick={(event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }

        event.preventDefault();
        go(href);
      }}
    >
      {children}
    </Link>
  );
}