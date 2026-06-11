import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import {
  ArrowRight,
  ScanLine,
  FileCheck2,
  BarChart3,
  ShieldCheck,
  Zap,
  Target,
  Eye,
} from "lucide-react";

export const Route = createFileRoute("/")({ component: Home });

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function ScoreRing({ score, size = 180 }: { score: number; size?: number }) {
  const [current, setCurrent] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const duration = 1800;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * score));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score]);

  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (current / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-zinc-200 dark:text-zinc-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-emerald-500"
          style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold tracking-tighter tabular-nums text-zinc-900 dark:text-zinc-100">
          {current}
        </span>
        <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          de 100
        </span>
      </div>
    </div>
  );
}

const STEPS = [
  {
    num: "01",
    icon: ScanLine,
    title: "Sube tu CV",
    body: "Arrastra tu currículum en PDF. Nuestro parser extrae toda la información en segundos.",
  },
  {
    num: "02",
    icon: Target,
    title: "Elige la oferta",
    body: "Selecciona el puesto al que aspiras. La IA compara tu perfil contra los requisitos reales.",
  },
  {
    num: "03",
    icon: BarChart3,
    title: "Recibe tu puntaje",
    body: "Obtén un análisis detallado con tu puntuación global, habilidades clave y áreas de mejora.",
  },
] as const;



function Home() {
  return (
    <div className="min-h-dvh bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <nav className="sticky top-0 z-50 border-b border-zinc-200/60 bg-white/80 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500">
              <ScanLine className="size-4 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Etica</span>
          </Link>
          <div className="hidden items-center gap-8 sm:flex">
            <a
              href="#como-funciona"
              className="text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
            >
              Cómo funciona
            </a>
            <a
              href="#caracteristicas"
              className="text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
            >
              Características
            </a>
            <Link to="/jobs">
              <Button variant="outline" size="sm">
                Ver ofertas
              </Button>
            </Link>
            <Link to="/sign-in">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600">
                Comenzar gratis
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_70%_40%,rgba(16,185,129,0.08),transparent)] dark:bg-[radial-gradient(ellipse_60%_50%_at_70%_40%,rgba(16,185,129,0.06),transparent)]" />
        <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-20 md:grid-cols-2 md:gap-8 md:pb-28 md:pt-28">
          <div className="flex flex-col justify-center">
            <Reveal>
              <p className="mb-4 text-sm font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
                Escaneo inteligente de CV
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="text-4xl font-bold leading-[1.1] tracking-tighter md:text-5xl lg:text-6xl">
                Tu CV tiene un puntaje.{" "}
                <span className="text-emerald-600 dark:text-emerald-400">
                  Descúbrelo.
                </span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
                Etica analiza tu currículum contra las ofertas reales y te da
                un puntaje de compatibilidad. Sabes exactamente dónde mejorarlo antes
                de postularte.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/sign-in">
                  <Button
                    size="lg"
                    className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                  >
                    Analizar mi CV
                    <ArrowRight className="ml-1.5 size-4" />
                  </Button>
                </Link>
                <Link to="/jobs">
                  <Button variant="outline" size="lg">
                    Ver ofertas laborales
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal delay={300} className="flex items-center justify-center">
            <div className="relative">
              <div className="absolute -inset-8 rounded-3xl bg-emerald-500/5 blur-2xl dark:bg-emerald-500/10" />
              <div className="relative rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                <ScoreRing score={87} />
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Experiencia relevante
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      92%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: "92%" }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Habilidades técnicas
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      85%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: "85%" }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Ajuste cultural
                    </span>
                    <span className="font-semibold text-amber-600">
                      71%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: "71%" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-zinc-100 bg-zinc-50/50 py-12 dark:border-zinc-900 dark:bg-zinc-900/30">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-center text-xs font-medium tracking-widest text-zinc-500 uppercase dark:text-zinc-500">
            Usado por equipos de reclutamiento en empresas líderes
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {["Rappi", "Mercado Libre", "Nubank", "Globant", "Formulatrix", "dLocal"].map(
              (name) => (
                <span
                  key={name}
                  className="text-lg font-semibold tracking-tight text-zinc-400 dark:text-zinc-600"
                >
                  {name}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="text-sm font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
              Cómo funciona
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Tres pasos, un puntaje claro
            </h2>
          </Reveal>
          <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <Reveal key={step.num} delay={i * 120}>
                <div className="group relative">
                  <span className="text-6xl font-bold tracking-tighter text-zinc-200 dark:text-zinc-700">
                    {step.num}
                  </span>
                  <div className="mt-4 flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <step.icon className="size-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        id="caracteristicas"
        className="border-t border-zinc-100 bg-zinc-50/50 py-24 dark:border-zinc-900 dark:bg-zinc-900/30 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Todo lo que necesitas para destacar
            </h2>
            <p className="mt-3 max-w-lg text-zinc-500 dark:text-zinc-400">
              Un análisis profundo que va más allá del match por palabras clave.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-2 md:grid-rows-3">
            <Reveal delay={0} className="md:row-span-2">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900">
                <div>
                  <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <FileCheck2 className="size-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">
                    Análisis por competencia
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    Desglose punto a punto de cada habilidad que el empleador busca y tu nivel de alineación.
                  </p>
                </div>
                <div className="mt-8 space-y-3">
                  {[
                    { label: "TypeScript", pct: 95 },
                    { label: "React", pct: 90 },
                    { label: "Architectura cloud", pct: 78 },
                    { label: "Comunicación", pct: 88 },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {s.label}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {s.pct}%
                        </span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${s.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                  <Zap className="size-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">
                  Resultados en segundos
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Sin esperas. Analiza tu CV contra cualquier oferta en menos de 5 segundos.
                </p>
                <div className="mt-auto flex items-center gap-2 pt-6">
                  <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    <span className="text-sm font-bold">4.8s</span>
                  </div>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    Tiempo promedio de análisis
                  </span>
                </div>
              </div>
            </Reveal>
            <Reveal delay={240}>
              <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                  <Eye className="size-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">
                  Revisión antes de postularse
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Detecta errores, omisiones y señales de alerta que los reclutadores marcan automáticamente.
                </p>
                <div className="mt-auto flex items-center gap-2 pt-6">
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                    3 alertas detectadas
                  </div>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    en tu último CV
                  </span>
                </div>
              </div>
            </Reveal>
            <Reveal delay={360} className="md:col-span-2">
              <div className="flex h-full flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-7 dark:border-zinc-800 dark:bg-zinc-900 md:flex-row md:items-center md:gap-10">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                  <ShieldCheck className="size-5" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold tracking-tight">
                    Privacidad total
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    Tu CV se procesa en tiempo real y no se almacena. Tú decides cuándo y con quién compartir.
                  </p>
                </div>
                <div className="grid shrink-0 grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                      256-bit
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Encriptación
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                      0
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Datos almacenados
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-zinc-900 px-8 py-16 text-center dark:bg-zinc-800 md:px-16 md:py-20">
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_60%_at_50%_30%,rgba(16,185,129,0.15),transparent)]" />
              <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                Deja de postular a ciegas
              </h2>
              <p className="mx-auto mt-4 max-w-md text-zinc-300">
                Obtén data concreta sobre tu perfil antes de enviar tu siguiente
                aplicación.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link to="/sign-in">
                  <Button
                    size="lg"
                    className="bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-400 dark:text-zinc-900 dark:hover:bg-emerald-500"
                  >
                    Comenzar gratis
                    <ArrowRight className="ml-1.5 size-4" />
                  </Button>
                </Link>
                <Link to="/jobs">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white"
                  >
                    Ver ofertas laborales
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-zinc-100 py-10 dark:border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-emerald-500">
              <ScanLine className="size-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight">Etica</span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            &copy; {new Date().getFullYear()} Etica. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}