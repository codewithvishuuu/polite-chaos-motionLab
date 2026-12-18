"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/site/TransitionLink";
import { useSite } from "@/components/site/site-context";
import { UseStyleButton } from "@/components/studio/UseStyleButton";
import { projects } from "@/lib/data";
import { isStyleEngineId, styleEngineById } from "@/lib/studio-presets";

gsap.registerPlugin(ScrollTrigger);

const folderColors = ["#D8C8AA", "#D1BE9C", "#DCCDB2", "#CDB893", "#D9C6A4", "#D4C09B"];

export function WorkFolders() {
  const { sound } = useSite();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const folders = gsap.utils.toArray<HTMLElement>(".folder");
      gsap.fromTo(
        folders,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top 82%",
            once: true,
          },
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  function handleBlur(event: FocusEvent<HTMLDivElement>, index: number) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setActive((current) => (current === index ? null : current));
    }
  }

  return (
    <div ref={rootRef} className="folders relative mx-auto max-w-[1600px] px-3 pb-24 sm:px-5 md:px-8 md:pb-36 md:pt-20">
      {projects.map((project, index) => {
        const isActive = active === index;
        const styleId = isStyleEngineId(project.slug) ? project.slug : "citychild";
        const styleEngine = styleEngineById(styleId);
        return (
          <div
            key={project.slug}
            className={`folder ${isActive ? "is-active" : ""}`}
            style={{
              zIndex: isActive ? 60 : index + 1,
              ["--folder-bg" as string]: folderColors[index],
              ["--folder-fg" as string]: "#141211",
            }}
            onMouseEnter={() => { setActive(index); sound("tick"); }}
            onMouseLeave={() => setActive((current) => (current === index ? null : current))}
            onFocus={() => setActive(index)}
            onBlur={(event) => handleBlur(event, index)}
          >
            <div aria-hidden="true" className="folder-peeks">
              {project.previews.map((preview, previewIndex) => (
                <div key={`${project.slug}-peek-${previewIndex}`} className={`peek peek-${previewIndex}`}>
                  <Image
                    src={preview}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 150px, 200px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="folder-body">
              <div className="folder-ear">
                <span className="font-bold text-orange">0{index + 1}</span>
                <span className="hidden sm:inline">/ {project.slug.replace(/-/g, " ")}</span>
              </div>

              <div className="folder-content">
                <h2 className="folder-title">{project.folderTitle}</h2>

                <div className="folder-meta">
                  <div className="text-right font-mono text-[10px] uppercase leading-[1.6] tracking-[0.14em] opacity-65">
                    <p>{project.category}</p>
                    <p>{project.year} — OSLO</p>
                  </div>
                  <span className="folder-arrow" aria-hidden="true">
                    <ArrowUpRight size={19} strokeWidth={1.8} />
                  </span>
                </div>
              </div>

              <div aria-hidden="true" className="folder-mobile-thumb">
                <Image
                  src={project.previews[0]}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            </div>

            <UseStyleButton
              styleId={styleId}
              prompt={styleEngine.starterPrompt}
              className="folder-style-cta"
            />

            <TransitionLink
              href={`/work/${project.slug}`}
              aria-label={`Open ${project.title} project`}
              className="folder-link"
            />
          </div>
        );
      })}
    </div>
  );
}
