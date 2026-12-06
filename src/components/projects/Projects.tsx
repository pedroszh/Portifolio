import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Chevrons } from "@/components/ui/Glyphs";
import { RaceTrack } from "./RaceTrack";

export function Projects() {
  return (
    <section
      id="projetos"
      className="paper-dark relative overflow-hidden pt-24 sm:pt-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        <div className="grid grid-cols-12 items-end gap-6">
          <div className="col-span-12 lg:col-span-8">
            <SectionLabel index="02" className="text-bone/70">
              Projetos
            </SectionLabel>
            <h2 className="display-wide mt-6 text-[clamp(2.4rem,7.6vw,7.6rem)]">
              <MaskLines
                lines={[
                  "A pista",
                  <span key="p" className="italic text-signal">
                    dos projetos
                  </span>,
                ]}
              />
            </h2>
          </div>
          <Reveal className="col-span-12 lg:col-span-4">
            <p className="max-w-sm text-base leading-relaxed text-bone/70">
              Role a página: o carro acende cada projeto pelo caminho.
            </p>
            <p className="label mt-5 flex items-center gap-2 text-signal">Siga o nº 95 <Chevrons className="h-2.5 w-5 rotate-90" /></p>
          </Reveal>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-0 md:px-10">
        <RaceTrack />
      </div>

      <div className="h-24" />
    </section>
  );
}
