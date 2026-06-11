import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MapPin,
  Clock,
  DollarSign,
  Calendar,
} from "lucide-react";
import {
  type Job,
  timeAgo,
  formatType,
  getInitials,
  getCompanyColorClass,
} from "@/lib/jobs";

interface JobDetailDialogProps {
  job: Job | null;
  applied?: boolean;
  onClose: () => void;
  onApply: (job: Job) => void;
}

export function JobDetailDialog({ job, applied, onClose, onApply }: JobDetailDialogProps) {
  const isActive = job?.status === "active";

  return (
    <Dialog open={!!job} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl p-0" showCloseButton={false}>
        {job && (
          <>
            <div className="p-6 pb-5">
              <div className="flex items-start gap-4">
                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${getCompanyColorClass(job.company)}`}
                >
                  {getInitials(job.company)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <DialogTitle className="text-xl font-bold leading-tight tracking-tight">
                        {job.title}
                      </DialogTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {job.company}
                      </p>
                    </div>
                    <Badge
                      variant={isActive ? "default" : "secondary"}
                      className={`shrink-0 ${isActive ? "bg-emerald-600 text-white hover:bg-emerald-700" : ""}`}
                    >
                      {isActive ? "Activa" : "Cerrada"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-3 border-y border-border/60 px-6 py-4 sm:grid-cols-4">
              <MetaItem
                icon={<MapPin className="size-3.5" />}
                label="Ubicación"
                value={job.location}
              />
              {job.salary && (
                <MetaItem
                  icon={<DollarSign className="size-3.5" />}
                  label="Compensación"
                  value={job.salary}
                />
              )}
              {job.type && (
                <MetaItem
                  icon={<Calendar className="size-3.5" />}
                  label="Modalidad"
                  value={formatType(job.type)!}
                />
              )}
              <MetaItem
                icon={<Clock className="size-3.5" />}
                label="Publicada"
                value={timeAgo(job.createdAt)}
              />
            </div>

            <div className="max-h-[50vh] overflow-y-auto px-6 py-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Sobre la posición
              </p>
              <div className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                {job.description}
              </div>

              {job.technologies && job.technologies.length > 0 && (
                <div className="mt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Stack tecnológico
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {job.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {isActive && (
              <div className="flex items-center justify-end gap-3 border-t border-border/60 px-6 py-4">
                <Button variant="outline" onClick={onClose}>
                  Cerrar
                </Button>
                {applied ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                    <svg className="size-4" viewBox="0 0 16 16" fill="none">
                      <path d="M6.5 12L3 8.5l1.06-1.06L6.5 9.88l5.44-5.44L13 5.5 6.5 12z" fill="currentColor" />
                    </svg>
                    Ya te postulaste
                  </span>
                ) : (
                  <Button onClick={() => onApply(job)}>
                    Postular a esta oferta
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[11px] font-medium">{label}</span>
      </div>
      <p className="mt-0.5 truncate text-sm font-medium">{value}</p>
    </div>
  );
}
