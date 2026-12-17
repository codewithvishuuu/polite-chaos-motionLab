"use client";

import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { MenuButton } from "./MenuButton";
import { useSite } from "./site-context";
import { LabControls } from "./LabControls";

export function Header() {
  const { menuOpen, setMenuOpen } = useSite();
  const pathname = usePathname();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="flex h-[72px] items-center justify-between px-4 sm:px-6 md:h-[84px] md:px-8">
        <div className="pointer-events-auto">
          <Logo />
        </div>
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          {pathname !== "/stories" ? <LabControls /> : null}
          <MenuButton open={menuOpen} onClick={() => setMenuOpen(!menuOpen)} />
        </div>
      </div>
    </header>
  );
}
