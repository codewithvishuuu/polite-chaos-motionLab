import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ProjectGallery } from "@/components/project/ProjectGallery";
import { ProjectLabCard } from "@/components/project/ProjectLabCard";
import { Footer } from "@/components/site/Footer";
import { Reveal } from "@/components/site/Reveal";
import { TransitionLink } from "@/components/site/TransitionLink";
import { UseStyleButton } from "@/components/studio/UseStyleButton";
import { projects } from "@/lib/projects";
import { isStyleEngineId, styleEngineById } from "@/lib/studio-presets";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return { title: project.metaTitle, description: project.description };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const accentStart = project.statement.lastIndexOf(project.accent);
  const statementLead = project.statement.slice(0, accentStart);
  const styleId = isStyleEngineId(project.slug) ? project.slug : "citychild";
  const styleEngine = styleEngineById(styleId);

  return (
    <>
      <main id="main-content" className="bg-bone">
        <section className="pt-28 md:pt-36">
          <div className="px-4 text-center">
            <p className="flex items-center justify-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/65">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-orange" />
              {project.tagline}
            </p>
            <h1 className="display mt-3 whitespace-nowrap text-[clamp(2.6rem,13.2vw,13rem)] leading-[0.82] tracking-[-0.025em]">
              {project.title}
            </h1>
          </div>

          <div className="relative mt-8 h-[58vh] min-h-[380px] w-full overflow-hidden md:mt-12 md:h-[86vh] md:min-h-[560px]">
            <Image
              src={project.image}
              alt={project.heroAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/85 md:p-8">
              <span>FIG. 01 — {project.tagline.toUpperCase()}</span>
              <span>OSLO / {project.year}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 px-4 md:mt-7 md:justify-end md:px-8">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              STYLE ENGINE / {styleEngine.name} — {styleEngine.styleLabel.toUpperCase()}
            </span>
            <UseStyleButton styleId={styleId} prompt={styleEngine.starterPrompt} />
          </div>
        </section>

        <section aria-labelledby="project-concept" className="mx-auto max-w-[1240px] px-5 pt-24 md:px-8 md:pt-36">
          <Reveal>
            <p
              id="project-concept"
              className="display text-center text-[clamp(1.7rem,3.45vw,3.6rem)] leading-[1.02]"
            >
              {statementLead}
              <span className="text-orange">{project.accent}</span>
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <dl className="mx-auto mt-14 flex max-w-[520px] flex-col items-center gap-7 text-center md:mt-20 md:gap-8">
              {project.specs.map((spec) => (
                <div key={spec.label} className="flex flex-col items-center gap-1.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    {spec.label}
                  </dt>
                  <dd className="display text-[clamp(1.7rem,2.8vw,2.7rem)] leading-none">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <ProjectLabCard />
        </section>

        <section aria-label={`${project.metaTitle} gallery`} className="mt-20 md:mt-28">
          <ProjectGallery frames={project.gallery} />
        </section>

        <section aria-label="Credits" className="px-5 pb-4 pt-24 md:pt-36">
          <Reveal className="flex flex-col items-center justify-center gap-8 text-center md:flex-row md:gap-16">
            {project.credits.map((credit, creditIndex) => (
              <div key={credit.role} className="contents">
                {creditIndex > 0 ? (
                  <span aria-hidden="true" className="hidden h-12 w-px bg-ink/15 md:block" />
                ) : null}
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {credit.role}
                  </p>
                  <p className="display mt-2 text-[clamp(1.8rem,3vw,2.8rem)]">{credit.name}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </section>

        <section aria-label="Next project" className="px-4 pb-24 pt-16 sm:px-6 md:px-8 md:pb-36 md:pt-24">
          <TransitionLink
            href={`/work/${next.slug}`}
            aria-label={`Next project: ${next.metaTitle}`}
            className="group mx-auto block max-w-[1480px]"
          >
            <div className="flex items-center justify-between border-t border-ink/15 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/65">
              <span>
                {next.index} / {String(projects.length).padStart(2, "0")}
              </span>
              <span>NEXT PROJECT</span>
            </div>
            <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
              <h2 className="display text-[clamp(7rem,29vw,26rem)] leading-[0.72] tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3 md:group-hover:translate-x-6">
                NEXT
              </h2>
              <div className="w-full md:mb-4 md:w-[clamp(240px,30vw,420px)] md:flex-none">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
                  <Image
                    src={next.image}
                    alt={`${next.metaTitle}, the next project from Polite Chaos`}
                    fill
                    sizes="(max-width: 767px) 100vw, 420px"
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-bone/95 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
                    {next.title}
                  </span>
                  <span className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange text-ink transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.8} />
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <span>
                    {next.index} / {next.category}
                  </span>
                  <span>{next.year}</span>
                </div>
              </div>
            </div>
          </TransitionLink>
        </section>
      </main>
      <Footer />
    </>
  );
}
