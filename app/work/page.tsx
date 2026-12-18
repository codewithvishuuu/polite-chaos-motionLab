import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { StudioVault } from "@/components/studio/StudioVault";
import { WorkFolders } from "@/components/work/WorkFolders";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Featured work case files — Citychild, Chrome Saint, G-Dream, Stoneface, Amber Cloak, and Paper Blade — plus an SFW anime illustration reference vault.",
};

export default function WorkPage() {
  return (
    <>
      <main id="main-content" className="bg-bone">
        <section className="px-5 pb-8 pt-32 sm:px-8 md:pb-12 md:pt-40">
          <div className="mx-auto max-w-[1600px]">
            <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>(FEATURED WORK / SFW REFERENCE VAULT)</span>
              <span>STYLE ENGINE / REFERENCE / REMIX</span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-8 border-b border-ink/15 pb-4 md:mt-8 md:pb-6">
              <h1 className="display text-[clamp(5rem,17vw,17rem)] leading-[0.76] tracking-[-0.025em]">
                WORK
              </h1>
              <p className="hidden max-w-[260px] pb-1 text-right text-[13px] leading-[1.55] text-ink/70 sm:block">
                Load a reference into the Studio, remix a prompt, or open a style engine from the
                six featured case files below.
              </p>
            </div>
          </div>
        </section>

        <StudioVault />

        <section className="px-5 pb-4 pt-8 sm:px-8 md:pt-12">
          <div className="mx-auto max-w-[1600px]">
            <div className="flex items-center justify-between gap-4 border-t border-ink/15 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>(CLIENT CASE FILES / 06 FOLDERS)</span>
              <span>USE STYLE IN STUDIO →</span>
            </div>
          </div>
        </section>

        <WorkFolders />
      </main>
      <Footer />
    </>
  );
}
