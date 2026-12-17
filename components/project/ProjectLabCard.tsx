"use client";

import { useSite } from "@/components/site/site-context";
import { recipes } from "@/lib/motion-recipes";

export function ProjectLabCard() {
  const { setActiveRecipeId } = useSite();
  return (
    <div className="mx-auto mt-16 max-w-[560px] rounded-xl border border-ink/20 bg-bone p-5 text-center md:mt-20">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">INTERACTIVE MOTION LAB / REMIX THE MECHANICS</p>
      <p className="mt-3 text-sm text-ink/75">Explore a live recipe, tune its timing, and copy the code or prompt.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {recipes.slice(0, 6).map((recipe) => (
          <button key={recipe.id} type="button" onClick={() => setActiveRecipeId(recipe.id)}
            className="min-h-11 rounded-full border border-ink/25 px-3 font-mono text-[10px] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]">
            {recipe.title}
          </button>
        ))}
      </div>
    </div>
  );
}
