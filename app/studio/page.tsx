import type { Metadata } from "next";
import { StudioEditor } from "@/components/studio/StudioEditor";

export const metadata: Metadata = {
  title: "Creative Studio",
  description:
    "Generate art, remix editorial templates, edit copy on the canvas, and export print-ready PNGs in the Polite Chaos Creative Studio.",
};

export default function StudioPage() {
  return (
    <main id="main-content" className="min-h-[100dvh] bg-bone px-4 pb-24 pt-28 sm:px-6 md:px-8 md:pt-32">
      <StudioEditor />
    </main>
  );
}
