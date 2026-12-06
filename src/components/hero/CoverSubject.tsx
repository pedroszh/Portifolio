"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type CoverSubjectProps = {
  /** MP4 do giro 360° (fundo branco, misturado com multiply) */
  video?: string;
  image: string;
  name: string;
  className?: string;
  /** proporção da área do vídeo (o MP4 completo é 420/720) */
  aspect?: string;
};

/**
 * O avatar gira só no eixo Y. A velocidade varia — desacelera de frente e de costas —
 * e um leitor de ângulo acompanha o giro. Fica pequeno de propósito, na ficha de piloto.
 */
export function CoverSubject({ video, image, name, className = "", aspect = "420/720" }: CoverSubjectProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const degRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const useVideo = !!video && !failed;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduce) {
      v.pause();
      return;
    }
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!v.duration) return;
      const phase = v.currentTime / v.duration;
      if (degRef.current) degRef.current.textContent = String(Math.round(phase * 360) % 360).padStart(3, "0");
      if (t - last < 90) return;
      last = t;
      const dFront = Math.min(phase, 1 - phase);
      const dBack = Math.abs(phase - 0.5);
      const slowFront = Math.exp(-((dFront / 0.09) ** 2));
      const slowBack = Math.exp(-((dBack / 0.07) ** 2));
      const rate = 1.05 - 0.72 * slowFront - 0.3 * slowBack;
      v.playbackRate = Math.max(0.3, Number(rate.toFixed(2)));
    };
    // fora da tela: pausa o vídeo e o loop
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        v.play().catch(() => {});
        raf = requestAnimationFrame(tick);
      } else {
        v.pause();
      }
    });
    io.observe(v);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduce, useVideo]);

  return (
    <figure className={`relative ${className}`}>
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: aspect }}>
        {useVideo ? (
          <video
            ref={ref}
            className="h-full w-full object-cover object-top mix-blend-multiply"
            src={video}
            autoPlay={!reduce}
            muted
            loop
            playsInline
            preload="auto"
            aria-label={`${name} girando 360 graus no próprio eixo`}
            onError={() => setFailed(true)}
          />
        ) : (
          <SpinningImage src={image} name={name} />
        )}
      </div>
      <figcaption className="label mt-1 flex items-center justify-between text-[0.42rem] tracking-[0.08em] text-ink/60">
        <span className="whitespace-nowrap">360°</span>
        <span className="whitespace-nowrap">
          <span ref={degRef} className="text-signal">000</span>°
        </span>
      </figcaption>
    </figure>
  );
}

function SpinningImage({ src, name }: { src: string; name: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="h-full w-full [perspective:600px]">
      <motion.div
        className="relative h-full w-full [transform-style:preserve-3d]"
        animate={reduce ? undefined : { rotateY: [0, 0, 180, 180, 360] }}
        transition={{ duration: 10, times: [0, 0.18, 0.5, 0.62, 1], ease: "easeInOut", repeat: Infinity }}
      >
        <div className="absolute inset-0 [backface-visibility:hidden]">
          <Image src={src} alt={`Avatar de ${name}`} fill sizes="120px" className="object-contain object-bottom" />
        </div>
        {/* verso: silhueta, para não espelhar o rosto */}
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Image src={src} alt="" fill sizes="120px" className="object-contain object-bottom brightness-0 opacity-85" />
        </div>
      </motion.div>
    </div>
  );
}
