"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { projects } from "@/data/projects";
import { ProjectCard } from "./ProjectCard";
import { createCarScene, type CarScene } from "./mcqueen-scene";

type TrackLayout = {
  w: number;
  h: number;
  d: string;
  mobile: boolean;
  roadW: number;
  canvas: number;
  carLen: number;
  startX: number;
  endX: number;
  /** y (relativo à pista) em que cada card acende */
  thresholds: number[];
};

const PARK = 110; // distância mínima das pontas da pista onde o carro fica estacionado

/** offsetTop acumulado de `el` até `ancestor` (ignora transforms, ao contrário do getBoundingClientRect). */
function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

function buildPath(points: [number, number][]) {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const dy = y1 - y0;
    d += ` C ${x0} ${y0 + dy * 0.5} ${x1} ${y1 - dy * 0.5} ${x1} ${y1}`;
  }
  return d;
}

export function RaceTrack() {
  const trackRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const pathRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const coneRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const lapRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<CarScene | null>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [layout, setLayout] = useState<TrackLayout | null>(null);
  const [carReady, setCarReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  /* ---------- 1. mede a pista e desenha o traçado ---------- */
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const w = track.clientWidth;
      const h = track.scrollHeight;
      const mobile = w < 768;
      const roadW = mobile ? 62 : 112;
      const startX = mobile ? 36 : w / 2;
      const pts: [number, number][] = [[startX, 0]];
      rowRefs.current.forEach((row, i) => {
        if (!row) return;
        const y = offsetWithin(row, track) + row.offsetHeight / 2;
        const x = mobile ? 36 + (i % 2 ? 7 : -7) : i % 2 === 0 ? w * 0.75 : w * 0.25;
        pts.push([x, y]);
      });
      pts.push([startX, h]);
      const thresholds = cardRefs.current.map((c) => (c ? offsetWithin(c, track) + c.offsetHeight * 0.22 : Infinity));
      setLayout({
        w,
        h,
        d: buildPath(pts),
        mobile,
        roadW,
        canvas: mobile ? 230 : 420,
        carLen: mobile ? 104 : 178,
        startX,
        endX: startX,
        thresholds,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  /* ---------- 2. cria a cena 3D quando a pista se aproxima da tela ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track || !layout || sceneRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || sceneRef.current) return;
        io.disconnect();
        try {
          const scene = createCarScene(canvas, layout.canvas, layout.carLen);
          sceneRef.current = scene;
          scene.ready.then(() => setCarReady(true)).catch(() => setWebglFailed(true));
        } catch {
          setWebglFailed(true);
        }
      },
      { rootMargin: "1600px 0px" },
    );
    io.observe(track);
    return () => io.disconnect();
  }, [layout]);

  useEffect(() => {
    if (layout) sceneRef.current?.setSize(layout.canvas, layout.carLen);
  }, [layout, carReady]);

  useEffect(() => () => sceneRef.current?.dispose(), []);

  /* ---------- 3. loop: rolagem -> posição na pista -> carro, farol e cards ---------- */
  useEffect(() => {
    const path = pathRef.current;
    const track = trackRef.current;
    if (!layout || !path || !track) return;

    const total = path.getTotalLength();
    const N = Math.max(240, Math.round(total / 5));
    const xs = new Float32Array(N);
    const ys = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const p = path.getPointAtLength((i / (N - 1)) * total);
      xs[i] = p.x;
      ys[i] = p.y;
    }
    const lenAtY = (y: number) => {
      let lo = 0;
      let hi = N - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (ys[mid] < y) lo = mid + 1;
        else hi = mid;
      }
      const i = Math.max(1, lo);
      const t = (y - ys[i - 1]) / Math.max(1e-3, ys[i] - ys[i - 1]);
      return ((i - 1 + Math.min(1, Math.max(0, t))) / (N - 1)) * total;
    };
    const sample = (len: number) => {
      const f = (len / total) * (N - 1);
      const i = Math.min(N - 2, Math.max(0, Math.floor(f)));
      const t = f - i;
      const a = Math.max(0, i - 2);
      const b = Math.min(N - 1, i + 3);
      const tx = xs[b] - xs[a];
      const ty = ys[b] - ys[a];
      const m = Math.hypot(tx, ty) || 1;
      return { x: xs[i] + (xs[i + 1] - xs[i]) * t, y: ys[i] + (ys[i + 1] - ys[i]) * t, tx: tx / m, ty: ty / m };
    };

    if (trailRef.current) trailRef.current.style.strokeDasharray = `0 ${total + 10}`;
    if (glowRef.current) glowRef.current.style.strokeDasharray = `0 ${total + 10}`;

    const minLen = lenAtY(PARK);
    const maxLen = lenAtY(layout.h - PARK);
    const st = { cur: minLen, prev: minLen, last: performance.now(), ang: 0, turn: 0, speed: 0, frame: 0, idle: 0, dash: -1, lit: [] as boolean[] };
    let raf = 0;
    let running = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
      st.last = now;

      const rect = track.getBoundingClientRect();
      const anchor = window.innerHeight * 0.56;
      const targetY = Math.min(layout.h - PARK, Math.max(PARK, anchor - rect.top));
      const target = Math.min(maxLen, Math.max(minLen, lenAtY(targetY)));
      st.cur = reduce ? target : st.cur + (target - st.cur) * (1 - Math.exp(-dt * 5));
      // nunca deixa o carro ficar muito atrás da tela em rolagens rápidas
      const maxLag = window.innerHeight * 0.35;
      st.cur = Math.min(target + maxLag, Math.max(target - maxLag, st.cur));
      const rawSpeed = (st.cur - st.prev) / dt;
      st.speed += (rawSpeed - st.speed) * 0.2;
      st.prev = st.cur;

      const p = sample(st.cur);
      const ang = Math.atan2(p.tx, p.ty);
      let dA = ang - st.ang;
      if (dA > Math.PI) dA -= Math.PI * 2;
      if (dA < -Math.PI) dA += Math.PI * 2;
      st.turn += (dA / dt - st.turn) * 0.15;
      st.ang = ang;

      // carro
      const half = layout.canvas / 2;
      if (carRef.current) carRef.current.style.transform = `translate3d(${p.x - half}px, ${p.y - half}px, 0)`;
      // farol: cone à frente do carro, apontando na direção da pista
      if (coneRef.current) {
        const fx = p.x + p.tx * layout.carLen * 0.42;
        const fy = p.y + p.ty * layout.carLen * 0.42;
        const deg = (Math.atan2(p.ty, p.tx) * 180) / Math.PI - 90;
        const cw = layout.mobile ? 220 : 460; // mesma largura do estilo (sem ler o DOM a cada quadro)
        coneRef.current.style.transform = `translate3d(${fx - cw / 2}px, ${fy}px, 0) rotate(${deg}deg)`;
      }
      // rastro iluminado
      if (Math.abs(st.cur - st.dash) > 0.5) {
        st.dash = st.cur;
        const dash = `${st.cur} ${total + 10}`;
        if (trailRef.current) trailRef.current.style.strokeDasharray = dash;
        if (glowRef.current) glowRef.current.style.strokeDasharray = dash;
      }

      // cards acendem quando o carro alcança
      let litCount = 0;
      layout.thresholds.forEach((th, i) => {
        const lit = p.y >= th;
        if (lit) litCount++;
        if (st.lit[i] !== lit) {
          st.lit[i] = lit;
          cardRefs.current[i]?.setAttribute("data-lit", String(lit));
        }
      });

      // HUD
      if (++st.frame % 4 === 0) {
        const kmh = Math.min(320, Math.round(Math.abs(st.speed) * 0.16));
        if (speedRef.current) speedRef.current.textContent = String(kmh).padStart(3, "0");
        if (lapRef.current) lapRef.current.textContent = `${String(litCount).padStart(2, "0")}/${String(layout.thresholds.length).padStart(2, "0")}`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${(st.cur - minLen) / Math.max(1, maxLen - minLen)})`;
      }

      const scene = sceneRef.current;
      if (scene) {
        scene.setPose({ dirX: p.tx, dirY: p.ty, speed: st.speed, turn: st.turn });
        scene.render(now);
      }

      // carro parado: desliga o loop até a próxima rolagem (economiza CPU/GPU)
      st.idle = Math.abs(target - st.cur) < 0.3 && Math.abs(st.speed) < 3 ? st.idle + 1 : 0;
      if (st.idle > 45) stop();
    };

    const start = () => {
      if (running) return;
      running = true;
      st.last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // estado inicial correto mesmo antes de entrar na tela
    tick(performance.now());
    cancelAnimationFrame(raf);

    let visible = false;
    const wake = () => {
      if (!visible) return;
      st.idle = 0;
      start();
    };
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) wake();
        else stop();
      },
      { rootMargin: "0px" },
    );
    // o HUD só aparece com a pista ocupando o meio da tela
    const hudIo = new IntersectionObserver(
      (entries) => {
        if (hudRef.current) hudRef.current.dataset.visible = String(entries[0].isIntersecting);
      },
      { rootMargin: "-30% 0px -20% 0px" },
    );
    wakeRef.current = wake;
    io.observe(track);
    hudIo.observe(track);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      io.disconnect();
      hudIo.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      wakeRef.current = () => {};
      stop();
    };
  }, [layout, reduce]);

  // o modelo 3D terminou de carregar: acorda o loop para desenhar o carro (sem reiniciar a corrida)
  useEffect(() => {
    if (carReady) wakeRef.current();
  }, [carReady]);

  return (
    <>
      <div ref={trackRef} className="relative pb-[260px] pt-[220px]">
        {/* ---------- pista ---------- */}
        {layout && (
          <svg
            className="pointer-events-none absolute inset-0 z-0"
            width={layout.w}
            height={layout.h}
            viewBox={`0 0 ${layout.w} ${layout.h}`}
            aria-hidden="true"
          >
            <defs>
              <pattern id="checker" width="14" height="14" patternUnits="userSpaceOnUse">
                <rect width="14" height="14" fill="#0e0e0e" />
                <rect width="7" height="7" fill="#f3f2ee" />
                <rect x="7" y="7" width="7" height="7" fill="#f3f2ee" />
              </pattern>
            </defs>
            {/* zebras */}
            <path d={layout.d} fill="none" stroke="#f3f2ee" strokeWidth={layout.roadW + 18} />
            <path d={layout.d} fill="none" stroke="#e11d24" strokeWidth={layout.roadW + 18} strokeDasharray="18 18" />
            {/* asfalto */}
            <path ref={pathRef} d={layout.d} fill="none" stroke="#232323" strokeWidth={layout.roadW} />
            <path d={layout.d} fill="none" stroke="#f3f2ee" strokeOpacity="0.08" strokeWidth={layout.roadW - 10} />
            {/* luz no asfalto já percorrido */}
            <path
              ref={glowRef}
              d={layout.d}
              fill="none"
              stroke="#ffcf8a"
              strokeOpacity="0.12"
              strokeWidth={layout.roadW - 6}
            />
            {/* faixa central */}
            <path
              d={layout.d}
              fill="none"
              stroke="#f3f2ee"
              strokeOpacity="0.45"
              strokeWidth="3"
              strokeDasharray="26 22"
            />
            <path ref={trailRef} d={layout.d} fill="none" stroke="#e11d24" strokeWidth="4" strokeLinecap="round" />
            {/* largada e chegada */}
            <rect x={layout.startX - layout.roadW / 2} y={36} width={layout.roadW} height={21} fill="url(#checker)" />
            <rect
              x={layout.endX - layout.roadW / 2}
              y={layout.h - 57}
              width={layout.roadW}
              height={21}
              fill="url(#checker)"
            />
          </svg>
        )}

        {layout && (
          <>
            <p
              className="label absolute z-10 text-bone/60"
              style={{ left: layout.startX + layout.roadW / 2 + 22, top: 40 }}
            >
              Largada
            </p>
            <p
              className="label absolute z-10 text-bone/60"
              style={{ left: layout.endX + layout.roadW / 2 + 22, top: layout.h - 54 }}
            >
              Chegada
            </p>
          </>
        )}

        {/* ---------- projetos ---------- */}
        <div className="relative z-10">
          {projects.map((p, i) => (
            <div
              key={p.slug}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              className="flex min-h-[78vh] items-center py-10 pl-[86px] pr-4 md:min-h-[92vh] md:px-0"
            >
              <div className={`w-full md:w-[44%] ${i % 2 === 0 ? "" : "md:ml-auto"}`}>
                <ProjectCard
                  project={p}
                  index={i}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* ---------- farol ---------- */}
        <div
          ref={coneRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 origin-top will-change-transform"
          style={{
            width: layout?.mobile ? 220 : 460,
            height: layout?.mobile ? 300 : 560,
            opacity: carReady || webglFailed ? 1 : 0,
            transition: "opacity 1s",
            background:
              "radial-gradient(ellipse 55% 100% at 50% 0%, rgba(255,233,190,0.55), rgba(255,220,160,0.16) 55%, transparent 78%)",
            clipPath: "polygon(41% 0, 59% 0, 100% 100%, 0 100%)",
          }}
        />

        {/* ---------- carro ---------- */}
        <div
          ref={carRef}
          className="pointer-events-none absolute left-0 top-0 z-30 will-change-transform"
          style={{ width: layout?.canvas ?? 420, height: layout?.canvas ?? 420 }}
          aria-hidden="true"
        >
          <canvas
            ref={canvasRef}
            className="h-full w-full transition-opacity duration-700"
            style={{ opacity: carReady ? 1 : 0 }}
          />
          {webglFailed && (
            <div className="absolute left-1/2 top-1/2 flex h-24 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[40%] bg-signal shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
              <span className="display text-lg italic text-bone">95</span>
            </div>
          )}
        </div>
      </div>

      {/* ---------- HUD de corrida (portal: fora do clip-path da seção) ---------- */}
      {mounted && createPortal(<div
        ref={hudRef}
        data-visible="false"
        className="pointer-events-none fixed bottom-3 left-3 z-40 w-[180px] sm:w-[230px] translate-y-4 border border-bone/20 bg-ink/85 p-3 text-bone opacity-0 backdrop-blur transition-all duration-500 data-[visible=true]:translate-y-0 data-[visible=true]:opacity-100 sm:bottom-6 sm:left-6"
        aria-hidden="true"
      >
        <div className="flex items-end justify-between">
          <span className="display text-3xl italic text-signal">95</span>
          <span className="label text-right text-[0.6rem] text-bone/60">
            Projetos
            <br />
            <span ref={lapRef} className="text-sm text-bone">
              00/{String(projects.length).padStart(2, "0")}
            </span>
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span ref={speedRef} className="display text-4xl tabular-nums">
            000
          </span>
          <span className="label text-[0.6rem] text-bone/60">km/h</span>
        </div>
        <div className="mt-2 h-1 w-full bg-bone/15">
          <span ref={barRef} className="block h-full origin-left scale-x-0 bg-signal" />
        </div>
      </div>, document.body)}
    </>
  );
}
