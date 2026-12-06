import { skills, type Skill } from "@/data/skills";
import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * A stack como adesivos de patrocínio de carro de corrida:
 * cada logo fica dentro de um pneu, que gira quando o mouse passa.
 */
export function Skills() {
  return (
    <section id="stack" className="paper relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="01">Stack</SectionLabel>
            <h2 className="display mt-5 text-[clamp(2.6rem,6.4vw,6rem)]">
              <MaskLines lines={["Patrocínio", <span key="p" className="text-signal">da pista</span>]} />
            </h2>
          </div>
          <p className="label max-w-[16rem] text-ink/60">As ferramentas que levam cada projeto até a linha de chegada.</p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6 lg:gap-y-8">
          {skills.map((s, i) => (
            <li key={s.name}>
              <Reveal y={18} delay={(i % 5) * 0.05}>
                <Decal skill={s} n={i + 1} tilt={i % 2 ? 1.2 : -1.4} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const SLANT = "[clip-path:polygon(12px_0,100%_0,calc(100%-12px)_100%,0_100%)]";

function Decal({ skill, n, tilt }: { skill: Skill; n: number; tilt: number }) {
  const hot = skill.highlight;
  return (
    <div
      className="group relative transition-transform duration-300 hover:-translate-y-1"
      style={{ rotate: `${tilt}deg` }}
      title={skill.name}
    >
      {/* camada de baixo do adesivo */}
      <div aria-hidden="true" className={`absolute inset-0 translate-x-1.5 translate-y-1.5 ${SLANT} ${hot ? "bg-ink" : "bg-signal"}`} />
      <div className={`relative flex flex-col items-start gap-2.5 py-3 pl-5 pr-4 sm:flex-row sm:items-center sm:gap-3 ${SLANT} ${hot ? "bg-signal text-white" : "bg-white text-ink"}`}>
        <Tire skill={skill} hot={hot} />
        <div className="min-w-0">
          <p className="display text-[0.95rem] leading-[0.95] [transform:skewX(-8deg)] sm:text-[1.05rem]">{skill.name}</p>
          <p className={`label mt-1 whitespace-nowrap text-[0.5rem] tracking-[0.1em] ${hot ? "text-white/75" : "text-ink/50"}`}>
            {String(n).padStart(2, "0")} <span className={hot ? "text-white" : "text-signal"}>/</span> {skill.kind}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Pneu: borracha com sulcos, aro claro e o logo no centro. */
function Tire({ skill, hot }: { skill: Skill; hot?: boolean }) {
  return (
    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink transition-transform duration-700 ease-out group-hover:rotate-[360deg] sm:h-14 sm:w-14">
      <span aria-hidden="true" className="absolute inset-[3px] rounded-full border-[2.5px] border-dashed border-bone/25" />
      <span className={`relative flex h-[62%] w-[62%] items-center justify-center rounded-full ${hot ? "bg-white" : "bg-bone"}`}>
        <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" role="img" aria-label={skill.icon.title}>
          {/* logo em preto; ganha a cor da marca quando o pneu gira */}
          <path
            d={skill.icon.path}
            fill="currentColor"
            className="text-ink transition-colors duration-500 group-hover:text-[var(--brand)]"
            style={{ ["--brand" as string]: `#${skill.icon.hex}` }}
          />
        </svg>
      </span>
    </span>
  );
}
