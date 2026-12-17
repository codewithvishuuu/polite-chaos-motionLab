import type { Metadata } from "next";
import { StoriesViewer } from "@/components/stories/StoriesViewer";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "A creative index of Polite Chaos features across Behance, Dribbble, Awwwards, Adobe, and beyond.",
};

export default function StoriesPage() {
  return (
    <main id="main-content" className="bg-ink">
      <StoriesViewer />
    </main>
  );
}
