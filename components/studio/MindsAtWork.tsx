"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { team } from "@/lib/data";

const tilts = [-3.5, 3, -2, 3.5, -2.5];

export function MindsAtWork() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, startLeft: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    event.preventDefault();
    const card = (event.target as HTMLElement).closest<HTMLElement>(".badge-card");
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startLeft: scroller.scrollLeft,
    };
    scroller.setPointerCapture(event.pointerId);
    setDragIndex(card ? Number(card.dataset.index) : null);
    setDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag.active || !scroller) return;
    scroller.scrollLeft = drag.startLeft - (event.clientX - drag.startX);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (scroller?.hasPointerCapture(event.pointerId)) {
      scroller.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    setDragIndex(null);
  }

  return (
    <section aria-labelledby="minds-title" className="relative overflow-hidden bg-bone py-20 md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center"
      >
        <span className="display whitespace-nowrap text-[19vw] leading-none text-ink/[0.08]">
          MINDS AT WORK
        </span>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/65 sm:px-8">
        <h2 id="minds-title" className="flex items-center gap-2.5 font-bold text-ink">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
          MINDS AT WORK
        </h2>
        <span className="sm:hidden">SWIPE TO MEET THEM →</span>
        <span className="hidden sm:inline">DRAG TO MEET THEM →</span>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label="Polite Chaos team members. Drag or scroll horizontally."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(event) => event.preventDefault()}
        className={`no-scrollbar relative z-10 mt-8 select-none overflow-x-auto px-5 pb-10 pt-24 sm:px-8 md:mt-10 md:pb-14 md:pt-28 ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div className="flex w-max items-center gap-6 px-1 md:gap-10 md:px-12">
          {team.map((member, index) => (
            <article
              key={member.name}
              data-index={index}
              className={`badge-card relative w-[248px] flex-none cursor-grab rounded-[22px] p-3.5 active:cursor-grabbing sm:w-[272px] md:w-[300px] md:rounded-[26px] md:p-4 ${
                dragging && dragIndex === index ? "is-dragging" : ""
              }`}
              style={{
                background: member.color,
                color: member.fg,
                ["--tilt" as string]: `${tilts[index]}deg`,
              }}
            >
              <div className="badge-slot" aria-hidden="true" />

              <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-bone/20">
                <Image
                  src={member.image}
                  alt={`Portrait of ${member.name}`}
                  fill
                  draggable={false}
                  sizes="(max-width: 767px) 250px, 300px"
                  className="pointer-events-none object-cover"
                />
              </div>

              <div className="mt-5 px-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="display text-[clamp(1.8rem,2.3vw,2.25rem)] leading-[0.88]">
                    {member.name}
                  </h3>
                  <span className="mt-1 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.12em] opacity-75">
                    {member.code}
                  </span>
                </div>
                <p className="mt-3 inline-flex rounded-full bg-ink/85 px-3 py-1.5 font-mono text-[9px] uppercase leading-[1.4] tracking-[0.1em] text-bone">
                  {member.role}
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between gap-3 px-1 pb-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] opacity-75">
                  POLITE CHAOS / CREW PASS
                </span>
                <span className="badge-barcode" aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
