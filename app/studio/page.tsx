import type { Metadata } from "next";
import { DisciplinesMarquee } from "@/components/studio/DisciplinesMarquee";
import { MindsAtWork } from "@/components/studio/MindsAtWork";
import { StudioHero } from "@/components/studio/StudioHero";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "We are Polite. We are Chaos. Meet the five minds shaping digital worlds through motion, color, and story at our Oslo studio.",
};

export default function StudioPage() {
  return (
    <>
      <main id="main-content" className="bg-bone">
        <StudioHero />
        <MindsAtWork />
        <DisciplinesMarquee />
      </main>
      <Footer />
    </>
  );
}
