import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, ArrowLeft, Briefcase, LogOut, User, LayoutDashboard } from "lucide-react";
import { type Job, type StatusFilter } from "@/lib/jobs";
import { JobCard } from "@/components/jobs/JobCard";
import { JobDetailDialog } from "@/components/jobs/JobDetailDialog";
import { useJobViewTracking } from "@/hooks/useJobViewTracking";
import { ApplyDialog } from "@/components/jobs/ApplyDialog";
import { SignInPromptDialog } from "@/components/jobs/SignInPromptDialog";
import { PaymentDialog } from "@/components/jobs/PaymentDialog";
import { AiAnalysisDialog } from "@/components/jobs/AiAnalysisDialog";
import type { CandidateData } from "@/lib/candidate-schema";

async function extractCandidate(file: File): Promise<CandidateData> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/extract-candidate", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error("No se pudieron extraer los datos del CV.");
  }
  return (await res.json()) as CandidateData;
}

export const Route = createFileRoute("/jobs")({
  component: JobsIndex,
});

function JobsIndex() {
  const { isAuthenticated } = Route.useRouteContext();
  const { data: jobs, isLoading } = useQuery(convexQuery(api.jobs.list, {}));
  const { data: user } = useQuery(convexQuery(api.users.me, {}));
  const { data: appliedJobIds } = useQuery(convexQuery(api.applications.myAppliedJobIds, {}));
  const { data: hasPaid } = useQuery(convexQuery(api.payments.hasPaid, {}));
  const applyMutation = useMutation(api.applications.applyAsCandidate);
  const updateProfileFromCv = useMutation(api.candidates.updateProfileFromCv);
  const generateUploadUrl = useMutation(api.storage.generateCandidateUploadUrl);

  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [applyJob, setApplyJob] = useState<Job | null>(null);
  const [paymentJob, setPaymentJob] = useState<Job | null>(null);
  const [aiAnalysisJob, setAiAnalysisJob] = useState<Job | null>(null);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useJobViewTracking(detailJob?._id ?? null);

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.reload();
  };

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [locationFilter, setLocationFilter] = useState("");

  const locations = useMemo(() => {
    if (!jobs) return [];
    return [...new Set(jobs.map((j) => j.location))].sort();
  }, [jobs]);

  const filtered = useMemo(() => {
    if (!jobs) return [];
    const q = search.toLowerCase().trim();
    return jobs.filter((job) => {
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      if (locationFilter && job.location !== locationFilter) return false;
      if (q) {
        const haystack = `${job.title} ${job.company} ${job.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, search, statusFilter, locationFilter]);

  const counts = useMemo(() => {
    if (!jobs) return { all: 0, active: 0, closed: 0 };
    return {
      all: jobs.length,
      active: jobs.filter((j) => j.status === "active").length,
      closed: jobs.filter((j) => j.status === "closed").length,
    };
  }, [jobs]);

  const appliedSet = useMemo(() => new Set(appliedJobIds ?? []), [appliedJobIds]);

  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      setDetailJob(null);
      setShowSignInPrompt(true);
      return;
    }
    setDetailJob(null);
    setApplyJob(job);
    setFile(null);
  };

  const handleAiApply = async () => {
    if (!applyJob) return;
    const job = applyJob;
    setApplyJob(null);
    setFile(null);

    if (hasPaid) {
      setAiAnalysisJob(job);
      return;
    }

    setPaymentJob(job);
  };

  const handlePaymentSuccess = () => {
    const job = paymentJob;
    setPaymentJob(null);
    setAiAnalysisJob(job);
  };

  const handleSubmitApplication = async () => {
    if (!file || !applyJob) return;

    setIsUploading(true);
    try {
      const extractPromise = extractCandidate(file).catch(() => null);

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

      await applyMutation({
        jobId: applyJob._id,
        resumeStorageId: storageId,
      });

      toast.success("Te has postulado exitosamente a la oferta.");
      setApplyJob(null);
      setFile(null);

      void extractPromise.then((candidateData) => {
        if (candidateData) {
          void updateProfileFromCv({ candidateData });
        }
      });
    } catch (err: any) {
      toast.error(err?.message ?? "Ocurrió un error al postularse.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-foreground">
              <Briefcase className="size-4.5 text-background" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">
                Ofertas Laborales
              </h1>
              <p className="text-xs text-muted-foreground">
                {counts.all}{" "}
                {counts.all === 1 ? "oferta disponible" : "ofertas disponibles"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated && user?.role === "admin" && (
              <Button variant="ghost" size="sm">
                <Link to="/dashboard" className="flex items-center gap-2">
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
              </Button>
            )}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Avatar size="sm">
                    {user?.image && <AvatarImage src={user.image} alt={user.name ?? user.email} />}
                    <AvatarFallback>
                      <User className="size-3.5" />
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom">
                  <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
                    <span className="text-sm font-semibold leading-tight">{user?.name ?? "Usuario"}</span>
                    <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                  </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut data-icon="inline-start" />
                      Cerrar sesión
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowSignInPrompt(true)}>
                Iniciar sesión
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver al inicio
        </Link>

        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight">
            Encuentra tu próxima oportunidad
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explora las posiciones abiertas y postúlate en minutos.
          </p>
        </div>

        <div className="mb-6 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por título, empresa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 pl-9"
              />
            </div>
            <NativeSelect
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <NativeSelectOption value="">
                Todas las ubicaciones
              </NativeSelectOption>
              {locations.map((loc) => (
                <NativeSelectOption key={loc} value={loc}>
                  {loc}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                ["all", "Todas", counts.all],
                ["active", "Activas", counts.active],
                ["closed", "Cerradas", counts.closed],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === key
                    ? "bg-foreground text-background"
                    : "bg-white text-muted-foreground hover:bg-neutral-100"
                }`}
              >
                {label}
                <span
                  className={`inline-flex size-5 items-center justify-center rounded-full text-[10px] font-semibold ${
                    statusFilter === key
                      ? "bg-background/20 text-background"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4 rounded-xl border bg-white p-5">
                <Skeleton className="size-11 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="h-3.5 w-3/5" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-8 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-white py-20 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-neutral-100">
              <Briefcase className="size-5 text-neutral-400" />
            </div>
            <p className="text-sm font-medium text-foreground">
              No se encontraron ofertas
            </p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              {search || locationFilter || statusFilter !== "all"
                ? "Prueba ajustando los filtros para ver más resultados."
                : "No hay ofertas laborales disponibles en este momento."}
            </p>
            {(search || locationFilter || statusFilter !== "all") && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearch("");
                  setLocationFilter("");
                  setStatusFilter("all");
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                applied={appliedSet.has(job._id)}
                onViewDetails={() => setDetailJob(job)}
              />
            ))}
          </div>
        )}
      </main>

      <JobDetailDialog
        job={detailJob}
        applied={detailJob ? appliedSet.has(detailJob._id) : false}
        onClose={() => setDetailJob(null)}
        onApply={handleApplyClick}
      />

      <ApplyDialog
        job={applyJob}
        file={file}
        isUploading={isUploading}
        onFileChange={setFile}
        onSubmit={handleSubmitApplication}
        onAiApply={handleAiApply}
        onClose={() => {
          setApplyJob(null);
          setFile(null);
        }}
      />

      <PaymentDialog
        job={paymentJob}
        onClose={() => setPaymentJob(null)}
        onSuccess={handlePaymentSuccess}
      />

      <AiAnalysisDialog
        job={aiAnalysisJob}
        onClose={() => setAiAnalysisJob(null)}
      />

      <SignInPromptDialog
        open={showSignInPrompt}
        onClose={() => setShowSignInPrompt(false)}
      />
    </div>
  );
}
