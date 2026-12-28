import type { Metadata } from "next";
import { CapabilitiesMarquee } from "@/components/home/CapabilitiesMarquee";
import { Collective } from "@/components/home/Collective";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { Hero } from "@/components/home/Hero";
import { SecretDepartment } from "@/components/home/SecretDepartment";
import { Showreel } from "@/components/home/Showreel";
import { Testimonials } from "@/components/home/Testimonials";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "Polite Chaos — Motion & Design Studio",
  description:
    "Crafting digital worlds with a bit of mischief. Motion, character, and brand worlds from Polite Chaos, Oslo.",
};

export default function HomePage() {
  return (
    <>
      <main id="main-content" className="bg-bone">
        <Hero />
        <Showreel />
        <FeaturedWork />
        <Testimonials />
        <CapabilitiesMarquee />
        <Collective />
        <SecretDepartment />
      </main>
      <Footer />
    </>
  );
}
