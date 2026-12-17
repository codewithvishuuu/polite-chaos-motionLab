import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "./TransitionLink";

type CircleCtaProps = {
  href: string;
  label: string;
  tone?: "light" | "dark";
  size?: "md" | "lg";
  className?: string;
};

export function CircleCta({
  href,
  label,
  tone = "light",
  size = "md",
  className = "",
}: CircleCtaProps) {
  const dark = tone === "dark";

  return (
    <TransitionLink
      href={href}
      className={`group inline-flex w-fit items-center gap-3.5 ${className}`}
    >
      <span
        className={`relative whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.18em] transition-colors duration-300 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-[cubic-bezier(.16,1,.3,1)] group-hover:after:origin-left group-hover:after:scale-x-100 ${
          dark ? "text-bone" : "text-ink"
        }`}
      >
        {label}
      </span>
      <span
        className={`relative flex flex-none items-center justify-center overflow-hidden rounded-full transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-45 group-hover:bg-orange ${
          size === "lg" ? "h-14 w-14" : "h-12 w-12"
        } ${
          dark
            ? "bg-bone text-ink group-hover:text-ink"
            : "bg-ink text-bone group-hover:text-ink"
        }`}
      >
        <ArrowUpRight
          aria-hidden="true"
          size={size === "lg" ? 22 : 19}
          strokeWidth={1.8}
          className="transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-6 group-hover:-translate-y-6"
        />
        <ArrowUpRight
          aria-hidden="true"
          size={size === "lg" ? 22 : 19}
          strokeWidth={1.8}
          className="absolute -translate-x-6 translate-y-6 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0 group-hover:translate-y-0"
        />
      </span>
    </TransitionLink>
  );
}
