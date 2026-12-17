"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { recipes, type RecipeId } from "@/lib/motion-recipes";
import { useSite } from "./site-context";

export function InspectLayer() {
  const { inspectMode, setActiveRecipeId } = useSite();
  const pathname = usePathname();
  const [targets, setTargets] = useState<Array<{ id: RecipeId; element: Element }>>([]);

  useEffect(() => {
    if (!inspectMode || pathname === "/stories") return;
    const matches = recipes.flatMap((recipe) =>
      recipe.selector ? [...document.querySelectorAll(recipe.selector)].slice(0, 1).map((element) => ({ id: recipe.id, element })) : [],
    );
    matches.forEach(({ element }) => element.setAttribute("data-lab-target", ""));
    setTargets(matches);
    return () => {
      matches.forEach(({ element }) => element.removeAttribute("data-lab-target"));
      setTargets([]);
    };
  }, [inspectMode, pathname]);

  if (!inspectMode || pathname === "/stories") return null;
  return (
    <>
      <button data-inspect-tag type="button" onClick={() => setActiveRecipeId("wave")} className="fixed bottom-5 left-4 z-[70] rounded-full border border-[var(--accent)] bg-ink px-3 py-2 font-mono text-[10px] text-bone shadow-lg" aria-label="Inspect Organic Wave transition">
        [WaveTransition · 0.64s · power3.inOut]
      </button>
      {targets.map(({ id, element }, index) => {
        const recipe = recipes.find((item) => item.id === id);
        if (!recipe) return null;
        return createPortal(
          <button data-inspect-tag key={`${id}-${index}`} type="button" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setActiveRecipeId(id); }}
            className="absolute right-2 top-2 z-40 max-w-[90%] rounded-sm border border-[var(--accent)] bg-ink px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-bone shadow-lg"
            aria-label={`Inspect ${recipe.title} recipe`}>
            [{recipe.title} · {recipe.detail}]
          </button>,
          element,
        );
      })}
    </>
  );
}
