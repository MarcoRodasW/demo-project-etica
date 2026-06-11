import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Upload, FileText } from "lucide-react";
import { type Job, getInitials, getCompanyColorClass } from "@/lib/jobs";

interface ApplyDialogProps {
  job: Job | null;
  file: File | null;
  isUploading: boolean;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  onAiApply: () => void;
  onClose: () => void;
}

export function ApplyDialog({
  job,
  file,
  isUploading,
  onFileChange,
  onSubmit,
  onAiApply,
  onClose,
}: ApplyDialogProps) {
  const close = () => {
    onClose();
    onFileChange(null);
  };

  return (
    <Dialog open={!!job} onOpenChange={close}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Postular a la oferta</DialogTitle>
          <DialogDescription>
            {job?.title} — {job?.company}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {job && (
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${getCompanyColorClass(job.company)}`}
              >
                {getInitials(job.company)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{job.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {job.company} · {job.location}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onAiApply}
            className="group relative w-full overflow-hidden rounded-lg border border-emerald-200 bg-emerald-50/80 p-4 text-left transition-all hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-200">
                <Sparkles className="size-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-emerald-900">
                  Postular con IA
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-emerald-700/80">
                  Analizamos tu perfil y lo adaptamos a los requisitos de esta
                  oferta.
                </p>
              </div>
              <svg
                className="size-4 shrink-0 text-emerald-500 transition-transform group-hover:translate-x-0.5"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="M6 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </button>

          <div className="relative flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">o</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cv-upload">Sube tu CV manualmente</Label>
            <Input
              id="cv-upload"
              type="file"
              accept=".pdf"
              onChange={(e) => {
                if (e.target.files?.[0]) onFileChange(e.target.files[0]);
              }}
            />
            {file && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <FileText className="size-3" />
                {file.name}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button
              variant="outline"
              onClick={onSubmit}
              disabled={!file || isUploading}
            >
              {isUploading ? (
                "Subiendo CV..."
              ) : (
                <>
                  <Upload className="mr-2 size-4" />
                  Enviar postulación
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}