"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { avatar, profile } from "@/data/profile";
import { Chevrons } from "@/components/ui/Glyphs";
import { CoverSubject } from "./CoverSubject";

const ease = [0.2, 0.75, 0.1, 1] as const;
const LIGHTS = 5;

// [top %, largura vw, duração s, atraso s, vermelha?]
const STREAKS: [number, number, number, number, boolean][] = [
  [9, 22, 2.4, 0, false], [17, 34, 1.7, 0.9, true], [26, 18, 2.9, 0.3, false], [34, 28, 2.1, 1.6, false],
  [43, 40, 1.5, 0.5, true], [51, 20, 2.6, 1.2, false], [60, 30, 1.9, 0.1, false], [68, 24, 2.3, 1.9, true],
  [76, 36, 1.6, 0.7, false], [85, 16, 2.8, 1.4, false], [92, 26, 2, 0.4, true],
];

/**
 * Abertura em clima de largada: as cinco luzes acendem, apagam — e o nome arranca.
 * Atrás da foto, um raio vermelho; embaixo, a zebra da pista.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 90]);
  const boltY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -60]);

  // 0..5 = luzes acesas · 6 = luzes apagadas (largada)
  const [step, setStep] = useState(0);
  const go = reduce || step > LIGHTS;
  useEffect(() => {
    if (reduce) return;
    const timers = Array.from({ length: LIGHTS + 1 }, (_, i) =>
      setTimeout(() => setStep(i + 1), 250 + i * 230 + (i === LIGHTS ? 350 : 0)),
    );
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  return (
    <section
      id="inicio"
      ref={ref}
      className="paper-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* brilho + linhas de velocidade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(50% 60% at 72% 48%, rgb(225 29 36 / 0.34), transparent 70%), linear-gradient(to bottom, transparent 60%, rgb(14 14 14 / 0.9))",
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {STREAKS.map(([top, w, dur, delay, red], i) => (
          <span
            key={i}
            className={`streak ${red ? "text-signal/50" : "text-bone/15"}`}
            style={{ top: `${top}%`, width: `${w}vw`, ["--dur" as string]: `${dur}s`, ["--delay" as string]: `${delay}s` }}
          />
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-12 items-center gap-x-6 px-5 pb-10 pt-24 lg:px-10 lg:pb-16">
        {/* Esquerda: largada + nome */}
        <div className="relative z-20 col-span-12 lg:col-span-7">
          <StartLights step={reduce ? LIGHTS + 1 : step} />

          <h1 className="mt-8 sm:mt-10" aria-label={profile.name}>
            {["Pedro", "Henrique"].map((word, i) => (
              <motion.span
                key={word}
                className={`display relative block w-fit text-[clamp(3.4rem,8.4vw,7.8rem)] [transform:skewX(-9deg)] ${
                  i === 1 ? "text-signal" : "text-bone"
                }`}
                initial={reduce ? false : { x: -160, opacity: 0, filter: "blur(10px)" }}
                animate={go ? { x: 0, opacity: 1, filter: "blur(0px)" } : undefined}
                transition={{ duration: 0.75, delay: i * 0.09, ease }}
              >
                {/* rastro */}
                <span aria-hidden="true" className="absolute right-full top-1/2 mr-[0.12em] hidden -translate-y-1/2 flex-col items-end gap-[0.07em] sm:flex">
                  <span className="h-[0.05em] w-[0.9em] bg-current opacity-60" />
                  <span className="h-[0.05em] w-[1.4em] bg-current opacity-30" />
                  <span className="h-[0.05em] w-[0.6em] bg-current opacity-60" />
                </span>
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.div
            className="relative"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.7, delay: 0.3, ease }}
          >
            <p className="mt-7 max-w-md text-lg font-semibold leading-snug text-bone [font-stretch:105%] sm:text-xl">
              {profile.role}. {profile.intro}
            </p>
            <p className="label mt-4 text-bone/55">
              React · Next.js · TypeScript · <span className="text-signal">Engenharia de IA</span>
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#projetos"
                className="group inline-flex items-center gap-3 bg-signal px-6 py-4 font-black uppercase tracking-tight text-white transition-colors [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)] hover:bg-bone hover:text-ink"
              >
                Ver projetos
                <Chevrons className="h-3 w-6 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a
                href="#contato"
                className="group inline-flex items-center gap-2 border border-bone/30 px-6 py-[15px] font-black uppercase tracking-tight text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink"
              >
                Fale comigo
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>

            {/* ficha do piloto: o giro 360°, pequeno e em pé ao lado do texto */}
            <motion.div
              className="absolute bottom-0 right-0 w-[84px] bg-bone p-1.5 pb-1 text-ink shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)] sm:w-[96px] lg:bottom-auto lg:left-[calc(28rem+2.5rem)] lg:right-auto lg:top-8 lg:w-[112px]"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={go ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.8, delay: 0.55, ease }}
            >
              <p className="label mb-1 bg-signal px-1 py-0.5 text-center text-[0.45rem] tracking-[0.14em] text-white">Piloto</p>
              <CoverSubject video={avatar.turntableVideo} image={avatar.image} name={profile.name} />
            </motion.div>
          </motion.div>
        </div>

        {/* Direita: raio + foto */}
        <div className="relative col-span-12 mt-10 lg:absolute lg:bottom-0 lg:right-[2%] lg:mt-0 lg:w-[min(46vw,640px)]">
          <motion.div style={{ y: boltY }} aria-hidden="true" className="absolute inset-x-[4%] -top-[6%] bottom-[8%] -z-0">
            <Bolt draw={go} />
          </motion.div>
          <motion.div
            style={{ y: photoY }}
            className="pointer-events-none relative z-10 mx-auto w-[min(92vw,500px)] lg:w-full"
            initial={reduce ? false : { opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2, ease }}
          >
            <Image
              src="/images/pedro-cutout.webp"
              alt={`Foto de ${profile.name} usando o celular em frente ao notebook`}
              width={1000}
              height={1046}
              priority
              sizes="(max-width: 1024px) 92vw, 640px"
              className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_70%,transparent_97%)]"
            />
          </motion.div>

        </div>

        <a
          href="#projetos"
          className="label absolute bottom-6 left-5 z-20 hidden items-center gap-2 text-bone/50 hover:text-bone lg:left-10 lg:flex"
        >
          <ArrowDown className="h-3.5 w-3.5 text-signal [animation:nudge_1.6s_ease-in-out_infinite]" /> Role para largar
        </a>
      </div>

      {/* zebra da pista */}
      <div aria-hidden="true" className="kerb relative z-30 h-4 sm:h-5" />
    </section>
  );
}

function StartLights({ step }: { step: number }) {
  const out = step > LIGHTS;
  return (
    <div className="flex items-center gap-4" aria-hidden="true">
      <div className="flex gap-1.5 rounded-[6px] bg-black/60 p-1.5 ring-1 ring-bone/10">
        {Array.from({ length: LIGHTS }, (_, i) => {
          const on = !out && step > i;
          return (
            <span
              key={i}
              className={`h-3.5 w-3.5 rounded-full transition-[background-color,box-shadow] duration-150 sm:h-4 sm:w-4 ${
                on ? "bg-signal shadow-[0_0_14px_3px_rgb(225_29_36/0.75)]" : "bg-bone/10"
              }`}
            />
          );
        })}
      </div>
      <span className={`label text-[0.6rem] transition-colors ${out ? "text-bone/70" : "text-bone/35"}`}>
        {out ? (
          <>
            Luzes apagadas <span className="text-signal">—</span> {profile.tagline}
          </>
        ) : (
          "Preparando largada…"
        )}
      </span>
    </div>
  );
}

/** Raio vermelho com contorno deslocado, como um adesivo de carro de corrida. */
function Bolt({ draw }: { draw: boolean }) {
  const d = "M126 0 L40 212 L104 212 L58 400 L210 150 L140 150 L196 0 Z";
  return (
    <svg viewBox="0 0 250 400" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id="bolt-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-signal)" />
          <stop offset="1" stopColor="var(--color-signal)" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <motion.path
        d={d}
        fill="none"
        stroke="var(--color-bone)"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        transform="translate(14 10)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: draw ? 1 : 0 }}
        transition={{ duration: 1.1, ease }}
      />
      <motion.path
        d={d}
        fill="url(#bolt-fill)"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={draw ? { opacity: 1, scale: 1 } : undefined}
        style={{ transformOrigin: "50% 50%" }}
        transition={{ duration: 0.5, ease }}
      />
    </svg>
  );
}
