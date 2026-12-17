"use client";

import type { RefObject } from "react";

type MenuButtonProps = {
  open: boolean;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  className?: string;
};

export function MenuButton({ open, onClick, buttonRef, className = "" }: MenuButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls="site-menu"
      className={`inline-flex h-11 min-w-[96px] items-center justify-center gap-2.5 rounded-[6px] border border-ink/10 bg-mist px-5 text-[11px] font-bold uppercase tracking-[0.18em] text-ink transition-[background-color,color,transform] duration-300 hover:bg-ink hover:text-bone active:scale-[0.97] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${open ? "bg-orange" : "bg-royal"}`}
      />
      {open ? "CLOSE" : "MENU"}
    </button>
  );
}
