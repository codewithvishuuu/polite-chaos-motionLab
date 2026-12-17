import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { TransitionLink } from "@/components/site/TransitionLink";
import { projects } from "@/lib/data";

const cardLayout = [
  { span: "md:col-span-7", offset: "", aspect: "aspect-[4/3]" },
  { span: "md:col-span-5", offset: "md:mt-24", aspect: "aspect-[4/5]" },
  { span: "md:col-span-5", offset: "md:mt-4", aspect: "aspect-[4/5]" },
  { span: "md:col-span-7", offset: "md:mt-28", aspect: "aspect-[16/11]" },
  { span: "md:col-span-7", offset: "md:mt-8", aspect: "aspect-[4/3]" },
  { span: "md:col-span-5", offset: "md:mt-24", aspect: "aspect-[4/5]" },
];

export function FeaturedWork() {
  return (
    <section
      id="work"
      aria-labelledby="featured-work-title"
      className="relative bg-bone px-4 pb-24 pt-24 sm:px-6 md:px-8 md:pb-36 md:pt-36"
    >
      <div className="mx-auto max-w-[1480px]">
        <Reveal className="flex flex-col items-center text-center">
          <h2
            id="featured-work-title"
            className="display text-[clamp(3.2rem,9vw,9rem)] leading-[0.85]"
          >
            FEATURED WORK
          </h2>
          <span aria-hidden="true" className="mt-4 text-orange md:mt-5">
            <ArrowDown size={30} strokeWidth={1.4} />
          </span>
          <p className="mt-5 max-w-[38rem] text-balance text-[15px] leading-[1.6] text-ink/75 md:text-[17px]">
            From motion to concept, pieces born from quiet sketches, late nights, and just the right
            amount of chaos.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-x-5 gap-y-12 md:mt-20 md:grid-cols-12 md:gap-x-6 md:gap-y-6 lg:gap-x-8">
          {projects.map((project, index) => {
            const layout = cardLayout[index];
            return (
              <Reveal
                key={project.slug}
                className={`${layout.span} ${layout.offset}`}
                delay={(index % 2) * 0.08}
              >
                <TransitionLink
                  href={`/work/${project.slug}`}
                  aria-label={`Open ${project.title} project`}
                  className="group block"
                >
                  <div className={`relative overflow-hidden rounded-2xl bg-mist ${layout.aspect}`}>
                    <Image
                      src={project.image}
                      alt={`${project.title} character artwork`}
                      fill
                      sizes="(max-width: 767px) 100vw, 58vw"
                      className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.055]"
                    />
                    <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-bone/95 px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur-sm transition-colors duration-300 group-hover:bg-orange md:left-4 md:top-4">
                      {project.title}
                    </span>
                    <span className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-bone opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:bg-orange group-hover:text-ink group-hover:opacity-100 md:right-4 md:top-4">
                      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted md:mt-4">
                    <span>
                      {project.index} / {project.category}
                    </span>
                    <span>{project.year}</span>
                  </div>
                </TransitionLink>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
