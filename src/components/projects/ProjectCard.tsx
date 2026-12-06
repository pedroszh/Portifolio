import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Ref } from "react";
import type { Project } from "@/data/projects";
import { GithubIcon } from "@/components/ui/BrandIcons";

type ProjectCardProps = {
  project: Project;
  index: number;
  ref?: Ref<HTMLElement>;
};

/** Card de projeto. Começa "apagado" e acende quando o carro passa (atributo data-lit). */
export function ProjectCard({ project, index, ref }: ProjectCardProps) {
  const n = String(index + 1).padStart(2, "0");
  return (
    <article
      ref={ref}
      data-lit="false"
      className="track-card paper relative text-ink"
      style={{ ["--tilt" as string]: index % 2 ? "1.1deg" : "-1.1deg" }}
    >
      <span className="absolute -top-3 left-8 z-10 h-6 w-20 -rotate-6 bg-bone/80 shadow-sm" aria-hidden="true" />

      <div className="relative aspect-[2/1] overflow-hidden bg-ink">
        {project.image ? (
          <Image
            src={project.image}
            alt={`Captura do projeto ${project.title}`}
            fill
            sizes="(max-width: 768px) 90vw, 560px"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,#1b1b1b_0_14px,#141414_14px_28px)]">
            <span className="display-wide text-outline absolute -bottom-6 -right-2 text-[9rem] leading-none text-bone/15">
              {n}
            </span>
            <span className="label absolute left-4 top-4 text-bone/50">Imagem do projeto · 2:1</span>
            <span className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 border border-bone/30" />
          </div>
        )}
      </div>

      <div className="p-5 sm:p-7">
        <div className="label flex items-center justify-between text-ink/60">
          <span>
            {project.category}
          </span>
          <span className="display text-3xl italic text-signal">{n}</span>
        </div>
        <h3 className="display mt-3 text-4xl sm:text-5xl">{project.title}</h3>
        <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/75">{project.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <li key={s} className="label border border-ink px-2 py-1 text-[0.6rem]">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-5 border-t border-ink/20 pt-4">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="label group inline-flex items-center gap-1 font-bold hover:text-signal"
            >
              Ver site no ar
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="label group inline-flex items-center gap-1.5 font-bold hover:text-signal"
            >
              <GithubIcon className="h-4 w-4" /> Ver código
            </a>
          )}
        </div>
      </div>

      <span className="flash pointer-events-none absolute inset-0 bg-[#fff3d6] mix-blend-screen" aria-hidden="true" />
    </article>
  );
}
