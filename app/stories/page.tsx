import type { Metadata } from "next";
import { StoriesViewer } from "@/components/stories/StoriesViewer";
import { StudioStory } from "@/components/studio/StudioStory";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "A creative index of Polite Chaos features across Behance, Dribbble, Awwwards, Adobe, and beyond — plus 9:16 Studio Story previews.",
};

type StoriesPageProps = {
  searchParams: Promise<{ mode?: string }>;
};

export default async function StoriesPage({ searchParams }: StoriesPageProps) {
  const { mode } = await searchParams;
  return (
    <main id="main-content" className="bg-ink">
      {mode === "studio" ? <StudioStory /> : <StoriesViewer />}
    </main>
  );
}
