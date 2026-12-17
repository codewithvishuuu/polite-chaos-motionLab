import { Asterisk } from "lucide-react";

const disciplines = [
  "BRAND IDENTITY",
  "MOTION DESIGN",
  "3D & CGI",
  "ART DIRECTION",
  "WEB EXPERIENCES",
  "CREATIVE CODE",
];

function MarqueeGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {disciplines.map((discipline) => (
        <span key={discipline} className="flex flex-none items-center gap-[clamp(1.4rem,3vw,3rem)]">
          <span className="display whitespace-nowrap text-[clamp(2.8rem,7.2vw,7rem)] leading-[0.84]">
            {discipline}
          </span>
          <Asterisk
            aria-hidden="true"
            size={36}
            strokeWidth={1.8}
            className="animate-spin-slow flex-none text-orange"
          />
        </span>
      ))}
    </div>
  );
}

export function DisciplinesMarquee() {
  return (
    <section
      aria-label="Disciplines"
      className="marquee-shell overflow-hidden border-t border-ink/10 bg-bone py-10 md:py-14"
    >
      <div className="mx-auto mb-6 flex max-w-[1600px] items-center justify-between gap-4 px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60 sm:px-8 md:mb-8">
        <span>DISCIPLINES</span>
        <span>(06 WAYS TO MAKE A MESS)</span>
      </div>
      <div className="marquee-track">
        <MarqueeGroup />
        <MarqueeGroup hidden />
      </div>
    </section>
  );
}
