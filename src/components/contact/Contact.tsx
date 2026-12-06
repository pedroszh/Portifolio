import Image from "next/image";
import { ArrowUpRight, Mail } from "lucide-react";
import { avatar, profile } from "@/data/profile";
import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { CheckerStrip } from "@/components/ui/Glyphs";
import { CopyEmail } from "./CopyEmail";

// abre direto a janela de "escrever" do Gmail (mailto: não faz nada sem um app de e-mail configurado)
const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent("Contato pelo portfólio")}`;

const socials = [
  { label: "LinkedIn", href: profile.social.linkedin, Icon: LinkedinIcon },
  { label: "GitHub", href: profile.social.github, Icon: GithubIcon },
];

/** Linha de chegada: o avatar cartoon no pódio + um único jeito fácil de falar comigo. */
export function Contact() {
  return (
    <section id="contato" className="paper relative overflow-hidden">
      <CheckerStrip rows={2} className="text-ink" />

      <div className="mx-auto grid max-w-[1400px] grid-cols-12 items-end gap-x-6 gap-y-12 px-5 pt-20 lg:px-10 lg:pt-24">
        {/* pódio com o cartoon */}
        <Reveal className="order-2 col-span-12 sm:col-span-6 sm:col-start-4 lg:order-1 lg:col-span-4 lg:col-start-1">
          <div className="relative mx-auto max-w-[280px] lg:max-w-[360px]">
            <div
              aria-hidden="true"
              className="checker absolute inset-x-0 bottom-0 top-[18%] bg-signal text-white/15 [--cell:36px] [clip-path:polygon(0_8%,100%_0,100%_100%,0_100%)]"
            />
            <Image
              src={avatar.image}
              alt={`Avatar cartoon de ${profile.name}`}
              width={760}
              height={812}
              sizes="360px"
              className="relative h-auto w-full"
            />
          </div>
        </Reveal>

        <div className="order-1 col-span-12 pb-0 lg:order-2 lg:col-span-7 lg:col-start-6 lg:pb-20">
          <p className="label flex items-center gap-2 text-signal">
            <span className="inline-block h-2 w-2 bg-signal" /> Linha de chegada
          </p>
          <h2 className="display mt-5 text-[clamp(2.4rem,6.2vw,6.2rem)]">
            <MaskLines lines={["Vamos", <span key="c" className="text-signal">conversar?</span>]} />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-lg font-semibold leading-snug [font-stretch:105%]">
              Projeto, vaga ou ideia — me chama que eu respondo rápido.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={gmailCompose}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-w-0 items-center gap-3 bg-ink px-6 py-4 font-black uppercase tracking-tight text-bone transition-colors hover:bg-signal"
              >
                <Mail className="h-5 w-5 shrink-0" />
                <span className="truncate normal-case">{profile.email}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <CopyEmail email={profile.email} />
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-[56px] w-[56px] items-center justify-center border-2 border-ink transition-colors hover:border-signal hover:bg-signal hover:text-white"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <footer className="relative z-10 bg-ink text-bone">
        <div className="kerb h-3" aria-hidden="true" />
        <div className="label mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-bone/50 lg:px-10">
          <span>
            © {profile.year} {profile.name}
          </span>
          <a href="#inicio" className="hover:text-bone">
            Voltar à largada ↑
          </a>
        </div>
      </footer>
    </section>
  );
}
