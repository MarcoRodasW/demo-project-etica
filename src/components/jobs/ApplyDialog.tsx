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
import { Upload, FileText } from "lucide-react";
import { type Job, getInitials, getCompanyColorClass } from "@/lib/jobs";

interface ApplyDialogProps {
  job: Job | null;
  file: File | null;
  isUploading: boolean;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function ApplyDialog({
  job,
  file,
  isUploading,
  onFileChange,
  onSubmit,
  onClose,
}: ApplyDialogProps) {
  return (
    <Dialog
      open={!!job}
      onOpenChange={() => {
        onClose();
        onFileChange(null);
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Postular a la oferta</DialogTitle>
          <DialogDescription>
            {job?.title} — {job?.company}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {job && (
            <div className="flex items-center gap-3 rounded-lg bg-neutral-50 p-3">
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

          <div className="space-y-2">
            <Label htmlFor="cv-upload">CV (PDF) *</Label>
            <div className="flex items-center gap-2">
              <Input
                id="cv-upload"
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  if (e.target.files?.[0]) onFileChange(e.target.files[0]);
                }}
              />
            </div>
            {file && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <FileText className="size-3" />
                {file.name}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                onClose();
                onFileChange(null);
              }}
            >
              Cancelar
            </Button>
            <Button onClick={onSubmit} disabled={!file || isUploading}>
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
