import type { Metadata } from "next";
import { StudioEditor } from "@/components/studio/StudioEditor";

export const metadata: Metadata = {
  title: "Creative Studio",
  description:
    "Generate high-detail character artwork with six featured-work style engines, match a reference, refine the prompt, and export HD PNGs in the Polite Chaos Creative Studio.",
};

export default function StudioPage() {
  return (
    <main id="main-content" className="min-h-[100dvh] bg-bone px-4 pb-24 pt-28 sm:px-6 md:px-8 md:pt-32">
      <StudioEditor />
    </main>
  );
}
