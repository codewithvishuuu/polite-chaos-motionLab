import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { WorkFolders } from "@/components/work/WorkFolders";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Six worlds filed under beautiful accidents: Citychild, Chrome Saint, G-Dream, Stoneface, Amber Cloak, and Paper Blade.",
};

export default function WorkPage() {
  return (
    <>
      <main id="main-content" className="bg-bone">
        <section className="px-5 pb-8 pt-32 sm:px-8 md:pb-12 md:pt-40">
          <div className="mx-auto max-w-[1600px]">
            <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>(SELECTED WORK)</span>
              <span>06 FOLDERS / 2024—2025</span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-8 border-b border-ink/15 pb-4 md:mt-8 md:pb-6">
              <h1 className="display text-[clamp(5rem,17vw,17rem)] leading-[0.76] tracking-[-0.025em]">
                WORK
              </h1>
              <p className="hidden max-w-[240px] pb-1 text-right text-[13px] leading-[1.55] text-ink/70 sm:block">
                Six worlds, filed under beautiful accidents. Hover a folder, peek inside, then click
                to open.
              </p>
            </div>
          </div>
        </section>

        <WorkFolders />
      </main>
      <Footer />
    </>
  );
}
