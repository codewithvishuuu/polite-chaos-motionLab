"use client";

import Image from "next/image";
import { TransitionLink } from "./TransitionLink";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <TransitionLink
      href="/"
      aria-label="Polite Chaos, back to home"
      className={`inline-flex rounded-[8px] outline-offset-4 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-rotate-2 hover:scale-[1.06] active:scale-95 ${className}`}
    >
      {/* Crops the badge out of the full-canvas site-logo.png (badge bbox 751,279 1218x975 of 2720x1530). */}
      <span className="relative block h-[51.23px] w-16 overflow-hidden rounded-[8px] md:h-[56.03px] md:w-[70px]">
        <Image
          src="/site-logo.png"
          alt=""
          width={2720}
          height={1530}
          sizes="120px"
          className="pointer-events-none absolute left-[-61.66%] top-[-28.62%] h-auto w-[223.32%] max-w-none select-none"
        />
      </span>
    </TransitionLink>
  );
}
