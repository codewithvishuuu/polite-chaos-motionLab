"use client";

import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { useSite } from "./site-context";

export function Header() {
  const { menuOpen, setMenuOpen } = useSite();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="flex h-[72px] items-center justify-between px-4 sm:px-6 md:h-[84px] md:px-8">
        <div className="pointer-events-auto">
          <Logo />
        </div>
        <div className="pointer-events-auto">
          <MenuButton open={menuOpen} onClick={() => setMenuOpen(!menuOpen)} />
        </div>
      </div>
    </header>
  );
}
