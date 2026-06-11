import { useState, useEffect, useCallback, useRef } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Upload,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { type Job, getInitials, getCompanyColorClass } from "@/lib/jobs";

type Phase = "upload" | "analyzing" | "results";

const ANALYSIS_STEPS = [
  { label: "Extrayendo texto del CV", duration: 1200 },
  { label: "Evaluando competencias técnicas", duration: 1500 },
  { label: "Calculando afinidad con la oferta", duration: 1000 },
];

const FAKE_ANALYSIS = [
  "Se identificaron 4 de 6 competencias clave solicitadas en la oferta. Destaca experiencia sólida en React y TypeScript, con proyectos que demuestran capacidad de arquitectura frontend a escala.",
  "El perfil muestra buena progresión de carrera con incrementos de responsabilidad consistentes. La experiencia en equipos distribuidos y metodologías ágiles es un factor alineado con los requisitos del puesto.",
  "Áreas de oportunidad: no se evidencia experiencia directa con el stack específico de la oferta (TanStack Query, Vite). Sin embargo, la trayectoria sugiere capacidad de adaptación rápida a nuevas herramientas.",
];

const FAKE_STRENGTHS = [
  "React & TypeScript",
  "Arquitectura frontend",
  "Trabajo en equipos remotos",
  "Progresión de carrera",
];

const FAKE_IMPROVEMENTS = [
  "Stack específico (TanStack Query, Vite)",
  "Testing E2E avanzado",
];

const FAKE_SCORE = 78;

interface AiAnalysisDialogProps {
  job: Job | null;
  onClose: () => void;
}

export function AiAnalysisDialog({ job, onClose }: AiAnalysisDialogProps) {
  const saveResume = useMutation(api.candidates.saveResume);
  const generateUploadUrl = useMutation(api.storage.generateCandidateUploadUrl);

  const [phase, setPhase] = useState<Phase>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [streamedParagraphs, setStreamedParagraphs] = useState<string[]>([]);
  const [paragraphIndex, setParagraphIndex] = useState(0);
  const streamTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const startAnalysis = useCallback(async () => {
    if (!file) return;

    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const raw =
        result.headers.get("x-convex-storage-id") ?? (await result.text());
      const parsed = JSON.parse(raw) as { storageId: string };
      const storageId = parsed.storageId as Id<"_storage">;

      await saveResume({ resumeStorageId: storageId });
    } catch (err: any) {
      toast.error(err?.message ?? "Error al subir el CV.");
      return;
    }

    setPhase("analyzing");
    setCurrentStep(0);
    setScore(0);
    setStreamedParagraphs([]);
    setParagraphIndex(0);

    let stepIdx = 0;
    const runStep = () => {
      if (stepIdx < ANALYSIS_STEPS.length) {
        setCurrentStep(stepIdx);
        stepIdx++;
        setTimeout(runStep, ANALYSIS_STEPS[stepIdx - 1].duration);
      } else {
        setPhase("results");
      }
    };
    runStep();
  }, [file, generateUploadUrl, saveResume]);

  useEffect(() => {
    if (phase !== "results") return;

    const targetScore = FAKE_SCORE;
    const scoreStep = targetScore / 30;
    let current = 0;
    const scoreInterval = setInterval(() => {
      current += scoreStep;
      if (current >= targetScore) {
        setScore(targetScore);
        clearInterval(scoreInterval);
      } else {
        setScore(Math.round(current));
      }
    }, 30);

    return () => clearInterval(scoreInterval);
  }, [phase]);

  useEffect(() => {
    if (phase !== "results") return;
    if (paragraphIndex >= FAKE_ANALYSIS.length) return;

    const text = FAKE_ANALYSIS[paragraphIndex];
    let charIdx = 0;

    const stream = () => {
      if (charIdx < text.length) {
        charIdx++;
        const partial = text.slice(0, charIdx);
        setStreamedParagraphs((prev) => {
          const next = [...prev];
          next[paragraphIndex] = partial;
          return next;
        });
        streamTimeoutRef.current = setTimeout(stream, 10 + Math.random() * 14);
      } else {
        setParagraphIndex((prev) => prev + 1);
      }
    };
    stream();

    return () => {
      if (streamTimeoutRef.current) clearTimeout(streamTimeoutRef.current);
    };
  }, [phase, paragraphIndex]);

  const handleClose = () => {
    if (streamTimeoutRef.current) clearTimeout(streamTimeoutRef.current);
    setPhase("upload");
    setFile(null);
    setCurrentStep(0);
    setScore(0);
    setStreamedParagraphs([]);
    setParagraphIndex(0);
    if (phase === "results") {
      toast.success("Te has postulado exitosamente a la oferta.");
    }
    onClose();
  };

  const scoreColor =
    FAKE_SCORE >= 80
      ? "text-emerald-600"
      : FAKE_SCORE >= 60
        ? "text-amber-600"
        : "text-red-600";
  const ringColor =
    FAKE_SCORE >= 80
      ? "stroke-emerald-500"
      : FAKE_SCORE >= 60
        ? "stroke-amber-500"
        : "stroke-red-500";
  const ringBg = "stroke-neutral-200";
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (circumference * Math.min(score, 100)) / 100;

  return (
    <Dialog open={!!job} onOpenChange={handleClose}>
      <DialogContent className={`${phase === "results" ? "max-w-2xl" : "max-w-md"} p-0 overflow-hidden`} showCloseButton={false}>
        {job && (
          <>
            {phase === "upload" && (
              <>
                <div className="border-b bg-neutral-50 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${getCompanyColorClass(job.company)}`}
                    >
                      {getInitials(job.company)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{job.title}</p>
                      <p className="text-xs text-muted-foreground">{job.company}</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 pt-5 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-emerald-600" />
                    <h2 className="text-base font-semibold">Análisis con IA</h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sube tu CV y generaremos un análisis detallado de tu afinidad con esta oferta.
                  </p>
                </div>

                <div className="space-y-4 px-6 pb-6 pt-3">
                  <div className="space-y-2">
                    <Label htmlFor="ai-cv-upload">CV (PDF) *</Label>
                    <Input
                      id="ai-cv-upload"
                      type="file"
                      accept=".pdf"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setFile(e.target.files[0]);
                      }}
                    />
                    {file && (
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <FileText className="size-3" />
                        {file.name}
                      </p>
                    )}
                  </div>

                  <Button
                    className="h-11 w-full bg-emerald-600 text-white hover:bg-emerald-700"
                    disabled={!file}
                    onClick={startAnalysis}
                  >
                    <Upload className="mr-2 size-4" />
                    Iniciar análisis
                  </Button>
                </div>
              </>
            )}

            {phase === "analyzing" && (
              <div className="flex flex-col items-center px-6 py-12">
                <div className="relative mb-8">
                  <svg className="size-28 -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      fill="none"
                      strokeWidth="6"
                      className={ringBg}
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      fill="none"
                      strokeWidth="6"
                      strokeLinecap="round"
                      className="stroke-emerald-500"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference * 0.75}
                      style={{
                        animation: "pulse-ring 1.5s ease-in-out infinite",
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="size-8 animate-spin text-emerald-600" />
                  </div>
                </div>

                <div className="space-y-3 text-center">
                  {ANALYSIS_STEPS.map((step, idx) => (
                    <div key={step.label} className="flex items-center gap-2 text-sm">
                      {idx < currentStep ? (
                        <CheckCircle2 className="size-4 text-emerald-600" />
                      ) : idx === currentStep ? (
                        <Loader2 className="size-4 animate-spin text-emerald-600" />
                      ) : (
                        <div className="size-4 rounded-full border-2 border-neutral-200" />
                      )}
                      <span
                        className={
                          idx <= currentStep
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {phase === "results" && (
              <>
                <div className="border-b px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-emerald-600" />
                    <h2 className="text-base font-semibold">Resultado del análisis</h2>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {job.title} — {job.company}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5">
                  <div className="col-span-1 sm:col-span-3 border-r border-border/60 px-6 py-5">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Análisis detallado
                    </p>
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-700">
                      {streamedParagraphs.map(
                        (p, i) =>
                          p && (
                            <p key={i} className="whitespace-pre-wrap">
                              {p}
                            </p>
                          ),
                      )}
                      {paragraphIndex < FAKE_ANALYSIS.length && (
                        <span className="inline-block size-1.5 animate-pulse rounded-full bg-foreground" />
                      )}
                    </div>
                  </div>

                  <div className="col-span-1 sm:col-span-2 px-6 py-5 space-y-5">
                    <div className="flex justify-center">
                      <div className="relative">
                        <svg className="size-32 -rotate-90" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            strokeWidth="8"
                            className={ringBg}
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            fill="none"
                            strokeWidth="8"
                            strokeLinecap="round"
                            className={ringColor}
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            style={{ transition: "stroke-dashoffset 1s ease-out" }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className={`text-3xl font-bold tabular-nums ${scoreColor}`}>
                            {score}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            de 100
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        Fortalezas
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {FAKE_STRENGTHS.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                        Áreas de mejora
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {FAKE_IMPROVEMENTS.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t px-6 py-4">
                  <Button className="w-full bg-emerald-600 text-white hover:bg-emerald-700" onClick={handleClose}>
                    Aplicar
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}