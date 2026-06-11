import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import type { Doc, Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, MapPin, ArrowLeft, Upload, FileText } from "lucide-react";

type Job = Doc<"jobs">;

export const Route = createFileRoute("/jobs")({
  component: JobsIndex,
});

function JobsIndex() {
  const { isAuthenticated } = Route.useRouteContext();
  const navigate = useNavigate();
  const { data: jobs } = useQuery(convexQuery(api.jobs.list, {}));
  const applyMutation = useMutation(api.applications.applyAsCandidate);
  const generateUploadUrl = useMutation(api.storage.generateCandidateUploadUrl);

  const [applyJob, setApplyJob] = useState<Job | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleApplyClick = (job: Job) => {
    if (!isAuthenticated) {
      navigate({ to: "/sign-in", search: { redirect: "/jobs" } });
      return;
    }
    setApplyJob(job);
    setFile(null);
  };

  const handleSubmitApplication = async () => {
    if (!file || !applyJob) return;

    setIsUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const raw = result.headers.get("x-convex-storage-id") ?? await result.text();
      const parsed = JSON.parse(raw) as { storageId: string };
      const storageId = parsed.storageId as Id<"_storage">;

      await applyMutation({
        jobId: applyJob._id,
        resumeStorageId: storageId,
      });

      toast.success("Te has postulado exitosamente a la oferta.");
      setApplyJob(null);
      setFile(null);
    } catch (err: any) {
      toast.error(err?.message ?? "Ocurrió un error al postularse.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Ofertas Laborales</h1>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="text-sm underline">
                Dashboard
              </Link>
            ) : (
              <Link to="/sign-in" className="text-sm underline">
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        {!jobs || jobs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-neutral-500 text-lg">No hay ofertas laborales disponibles en este momento.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {jobs.map((job) => (
              <Card key={job._id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle className="text-xl">{job.title}</CardTitle>
                      <CardDescription className="flex items-center gap-3 text-sm">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {job.company}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {job.location}
                        </span>
                      </CardDescription>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {job.status === "active" ? "Activa" : "Cerrada"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-neutral-600 whitespace-pre-wrap">
                    {job.description}
                  </p>
                  <Button onClick={() => handleApplyClick(job)}>
                    Postular
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!applyJob} onOpenChange={() => { setApplyJob(null); setFile(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Postular a la oferta</DialogTitle>
            <DialogDescription>
              {applyJob?.title} — {applyJob?.company}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="cv-upload">CV (PDF) *</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="cv-upload"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setFile(e.target.files[0]);
                  }}
                />
              </div>
              {file && (
                <p className="text-xs text-neutral-500 flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {file.name}
                </p>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => { setApplyJob(null); setFile(null); }}>
                Cancelar
              </Button>
              <Button
                onClick={handleSubmitApplication}
                disabled={!file || isUploading}
              >
                {isUploading ? (
                  "Subiendo CV..."
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Enviar postulación
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
