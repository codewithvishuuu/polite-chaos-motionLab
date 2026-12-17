"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useSite } from "@/components/site/site-context";

type Body = { x: number; y: number; vx: number; vy: number; rotation: number; spin: number; drag: boolean; lastX: number; lastY: number };

export function GravityField() {
  const { sound } = useSite();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const size = 70;
    const bodies: Body[] = refs.current.map((_, i) => ({
      x: (i % 5 + 0.5) * ((innerWidth - size) / 5),
      y: -80 - Math.floor(i / 5) * 115,
      vx: (i % 2 ? -1 : 1) * (1 + i % 3),
      vy: 0, rotation: i * 20, spin: i % 2 ? 1.5 : -1.5,
      drag: false, lastX: 0, lastY: 0,
    }));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) bodies.forEach((body, i) => { body.y = innerHeight * (0.18 + Math.floor(i / 5) * 0.3); });
    let frame = 0;
    let last = performance.now();
    let lastPop = 0;
    const paint = (now: number) => {
      const step = Math.min((now - last) / 16.67, 2);
      last = now;
      bodies.forEach((body, index) => {
        if (!body.drag && !reduce) {
          body.vy += 0.38 * step;
          body.x += body.vx * step;
          body.y += body.vy * step;
          body.rotation += body.spin * step;
          if (body.x < 0 || body.x > innerWidth - size) {
            body.x = Math.max(0, Math.min(body.x, innerWidth - size));
            body.vx *= -0.72;
            if (now - lastPop > 500) { sound("pop"); lastPop = now; }
          }
          if (body.y > innerHeight - size) {
            body.y = innerHeight - size;
            body.vy *= -0.65;
            body.vx *= 0.97;
            if (Math.abs(body.vy) < 1) body.vy = 0;
            if (now - lastPop > 500) { sound("pop"); lastPop = now; }
          }
        }
        const el = refs.current[index];
        if (el) el.style.transform = `translate3d(${body.x}px, ${body.y}px, 0) rotate(${body.rotation}deg)`;
      });
      if (!reduce) frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    const down = (event: PointerEvent) => {
      const index = refs.current.findIndex((el) => el === event.currentTarget);
      if (index < 0) return;
      const body = bodies[index];
      body.drag = true; body.lastX = event.clientX; body.lastY = event.clientY;
      refs.current[index]?.setPointerCapture(event.pointerId);
      sound("pop");
    };
    const move = (event: PointerEvent) => {
      bodies.forEach((body) => {
        if (!body.drag) return;
        body.vx = (event.clientX - body.lastX) * 0.6;
        body.vy = (event.clientY - body.lastY) * 0.6;
        body.x = Math.max(0, Math.min(innerWidth - size, body.x + event.clientX - body.lastX));
        body.y = Math.max(0, Math.min(innerHeight - size, body.y + event.clientY - body.lastY));
        body.lastX = event.clientX; body.lastY = event.clientY;
        const index = bodies.indexOf(body);
        const el = refs.current[index];
        if (el) el.style.transform = `translate3d(${body.x}px, ${body.y}px, 0) rotate(${body.rotation}deg)`;
      });
    };
    const up = () => bodies.forEach((body) => { body.drag = false; });
    refs.current.forEach((el) => el?.addEventListener("pointerdown", down));
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(frame);
      refs.current.forEach((el) => el?.removeEventListener("pointerdown", down));
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [sound]);

  return (
    <div aria-label="Gravity sticker playground" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: 10 }, (_, i) => (
        <button key={i} ref={(element) => { refs.current[i] = element; }} type="button" aria-label={`Drag sticker ${i + 1}`}
          className="pointer-events-auto absolute left-0 top-0 h-[70px] w-[70px] touch-none rounded-full focus-visible:outline"
          style={{ transform: "translate3d(-100px,-100px,0)" }}>
          <Image src={`/objects/obj-${i + 1}.png`} alt="" fill sizes="70px" draggable={false} className="select-none object-contain" />
        </button>
      ))}
    </div>
  );
}
