"use client";

import type { RefObject } from "react";

// Two organic edge states with identical path structure so GSAP can morph `d`.
// Local units: 10 units = 1vw on the 130vw panel. Leading (right) edge stays in
// [1135, 1265], trailing (left) edge in [-265, -150]: at xPercent 0 the solid
// torso covers 0..100vw with >= 15vw bleed on both sides, and the waves stay
// entirely off-screen unless the panel is mid-sweep.
export const WAVE_PATH_A = `M 1265 -140
C 1265 -45 1150 60 1150 155
C 1150 250 1265 355 1265 450
C 1265 545 1150 650 1150 745
C 1150 840 1265 945 1265 1040
L -265 1040
C -265 945 -150 840 -150 745
C -150 650 -265 545 -265 450
C -265 355 -150 250 -150 155
C -150 60 -265 -45 -265 -140
Z`;

export const WAVE_PATH_B = `M 1245 -140
C 1245 -35 1135 70 1135 175
C 1135 263 1250 352 1250 440
C 1250 548 1140 657 1140 765
C 1140 857 1240 948 1240 1040
L -255 1040
C -255 957 -150 873 -150 790
C -150 683 -260 577 -260 470
C -260 360 -150 250 -150 140
C -150 47 -260 -47 -260 -140
Z`;

type WaveTransitionProps = {
  panelRef: RefObject<HTMLDivElement | null>;
  pathRef: RefObject<SVGPathElement | null>;
};

export function WaveTransition({ panelRef, pathRef }: WaveTransitionProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[99999]">
      <div
        ref={panelRef}
        className="absolute inset-y-0 left-0 w-[130vw] will-change-transform"
        style={{ transform: "translateX(-100%)" }}
      >
        <svg
          className="h-full w-full overflow-visible"
          viewBox="0 0 1300 900"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path ref={pathRef} fill="var(--accent, #FF5A00)" d={WAVE_PATH_A} />
        </svg>
      </div>
    </div>
  );
}
