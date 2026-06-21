import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { experimental_useObject } from "@ai-sdk/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { analysisSchema } from "@/lib/analysis-schema";
import type { AnalysisResult } from "@/lib/analysis-schema";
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
  AlertCircle,
} from "lucide-react";
import { type Job, getInitials, getCompanyColorClass } from "@/lib/jobs";

type Phase = "upload" | "analyzing" | "results" | "error";

const ANALYSIS_STEPS = [
  "Extrayendo texto del CV",
  "Evaluando competencias técnicas",
  "Calculando afinidad con la oferta",
];

interface AiAnalysisDialogProps {
  job: Job | null;
  onClose: () => void;
}

export function AiAnalysisDialog({ job, onClose }: AiAnalysisDialogProps) {
  const applyWithAi = useMutation(api.applications.applyWithAi);
  const generateUploadUrl = useMutation(
    api.storage.generateCandidateUploadUrl,
  );

  const [phase, setPhase] = useState<Phase>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [streamedText, setStreamedText] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const streamTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const fileRef = useRef<File | null>(null);
  const storageIdRef = useRef<Id<"_storage"> | null>(null);
  const jobRef = useRef<Job | null>(job);
  const applyWithAiRef = useRef(applyWithAi);
  useEffect(() => {
    jobRef.current = job;
  }, [job]);
  useEffect(() => {
    applyWithAiRef.current = applyWithAi;
  }, [applyWithAi]);

  const handleFinish = useCallback(
    async (result: { object: AnalysisResult | undefined; error: Error | undefined }) => {
      const currentJob = jobRef.current;
      const storageId = storageIdRef.current;

      if (result.error || !result.object) {
        toast.error(
          result.error?.message ??
            "La IA no pudo extraer los datos del CV. Intenta nuevamente.",
        );
        return;
      }

      if (!currentJob || !storageId) {
        toast.error("Faltan datos para completar la postulación.");
        return;
      }

      setSaving(true);
      try {
        await applyWithAiRef.current({
          jobId: currentJob._id,
          resumeStorageId: storageId,
          aiScore: result.object.score,
          aiNotes: result.object.analysis,
          candidateData: result.object.candidate,
        });
        setSaved(true);
      } catch (err: any) {
        toast.error(err?.message ?? "Error al guardar la postulación.");
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const handleError = useCallback((err: Error) => {
    toast.error(err.message ?? "Error en el análisis de IA.");
  }, []);

  const { object, submit, isLoading, error, clear } = experimental_useObject({
    api: "/api/analyze-resume",
    schema: analysisSchema,
    fetch: async (url, options) => {
      const input = JSON.parse((options?.body ?? "{}") as string) as {
        jobDescription: string;
      };
      if (!fileRef.current) {
        throw new Error("No file provided");
      }
      const formData = new FormData();
      formData.append("file", fileRef.current);
      formData.append("jobDescription", input.jobDescription);
      return fetch(url, {
        method: "POST",
        body: formData,
        signal: options?.signal,
      });
    },
    onFinish: handleFinish,
    onError: handleError,
  });

  const startAnalysis = async () => {
    if (!file || !job) return;

    fileRef.current = file;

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
      storageIdRef.current = parsed.storageId as Id<"_storage">;
    } catch (err: any) {
      toast.error(err?.message ?? "Error al subir el CV.");
      return;
    }

    setPhase("analyzing");
    setCurrentStep(0);
    setScore(0);
    setStreamedText("");
    setSaved(false);
    setSaving(false);
    submit({ jobDescription: job.description });
  };

  // Derive phase transitions from the streamed object — no extra state needed.
  useEffect(() => {
    if (phase !== "analyzing") return;
    if (object?.score !== undefined) {
      setCurrentStep(ANALYSIS_STEPS.length);
      setPhase("results");
    } else if (object?.analysis) {
      setCurrentStep(2);
    } else if (object !== undefined) {
      setCurrentStep(1);
    }
  }, [phase, object]);

  useEffect(() => {
    if (error && phase === "analyzing") {
      console.log({error})
      setPhase("error");
    }
  }, [error, phase]);

  useEffect(() => {
    const targetScore = object?.score;
    if (targetScore === undefined) return;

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
  }, [object?.score]);

  const analysisText = object?.analysis ?? "";

  useEffect(() => {
    if (phase !== "results" || !analysisText) return;

    let charIdx = streamedText.length;
    if (charIdx >= analysisText.length) return;

    const stream = () => {
      if (charIdx < analysisText.length) {
        charIdx++;
        setStreamedText(analysisText.slice(0, charIdx));
        streamTimeoutRef.current = setTimeout(stream, 10 + Math.random() * 14);
      }
    };
    stream();

    return () => {
      if (streamTimeoutRef.current) clearTimeout(streamTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, analysisText]);

  const handleClose = () => {
    if (streamTimeoutRef.current) clearTimeout(streamTimeoutRef.current);
    clear();
    setPhase("upload");
    setFile(null);
    setCurrentStep(0);
    setScore(0);
    setStreamedText("");
    setSaved(false);
    setSaving(false);
    fileRef.current = null;
    storageIdRef.current = null;
    if (phase === "results" && saved) {
      toast.success("Te has postulado exitosamente a la oferta.");
    }
    onClose();
  };

  const finalScore = object?.score ?? score;
  const scoreColor =
    finalScore >= 80
      ? "text-emerald-600"
      : finalScore >= 60
        ? "text-amber-600"
        : "text-red-600";
  const ringColor =
    finalScore >= 80
      ? "stroke-emerald-500"
      : finalScore >= 60
        ? "stroke-amber-500"
        : "stroke-red-500";
  const ringBg = "stroke-neutral-200";
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (circumference * Math.min(score, 100)) / 100;

  const strengths = object?.strengths ?? [];
  const improvements = object?.improvements ?? [];
  const isBusy = isLoading || saving;
  const canApply = saved && !saving;

  return (
    <Dialog open={!!job} onOpenChange={handleClose}>
      <DialogContent
        className={`${phase === "results" ? "max-w-2xl" : "max-w-md"} p-0 overflow-hidden`}
        showCloseButton={false}
      >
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
                      <p className="text-xs text-muted-foreground">
                        {job.company}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-6 pt-5 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-emerald-600" />
                    <h2 className="text-base font-semibold">
                      Análisis con IA
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sube tu CV y generaremos un análisis detallado de tu afinidad
                    con esta oferta.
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
                  {ANALYSIS_STEPS.map((label, idx) => (
                    <div
                      key={label}
                      className="flex items-center gap-2 text-sm"
                    >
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
                        {label}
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
                    <h2 className="text-base font-semibold">
                      Resultado del análisis
                    </h2>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {job.title} — {job.company}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 max-h-[60vh] overflow-y-auto">
                  <div className="col-span-1 sm:col-span-3 border-r border-border/60 px-6 py-5">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                      Análisis detallado
                    </p>
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-neutral-700">
                      <p className="whitespace-pre-wrap">{streamedText}</p>
                      {analysisText.length > streamedText.length && (
                        <span className="inline-block size-1.5 animate-pulse rounded-full bg-foreground" />
                      )}
                    </div>
                  </div>

                  <div className="col-span-1 sm:col-span-2 px-6 py-5 space-y-5">
                    <div className="flex justify-center">
                      <div className="relative">
                        <svg
                          className="size-32 -rotate-90"
                          viewBox="0 0 120 120"
                        >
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
                            style={{
                              transition: "stroke-dashoffset 1s ease-out",
                            }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span
                            className={`text-3xl font-bold tabular-nums ${scoreColor}`}
                          >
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
                        {strengths.map((s) => (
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
                        {improvements.map((s) => (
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
                  <Button
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                    disabled={isBusy}
                    onClick={handleClose}
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        {saving ? "Guardando..." : "Analizando..."}
                      </>
                    ) : canApply ? (
                      "Aplicar"
                    ) : (
                      "Cerrar"
                    )}
                  </Button>
                </div>
              </>
            )}

            {phase === "error" && (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <AlertCircle className="mb-3 size-10 text-red-500" />
                <p className="text-sm font-semibold text-red-600">
                  Error en el análisis
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  {error?.message ??
                    "Ocurrió un error al procesar el CV. Intenta nuevamente."}
                </p>
                <Button
                  className="mt-5"
                  variant="outline"
                  onClick={handleClose}
                >
                  Cerrar
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
