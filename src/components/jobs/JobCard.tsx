import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  Eye,
} from "lucide-react";
import {
  type Job,
  timeAgo,
  formatType,
  getInitials,
  getCompanyColorClass,
} from "@/lib/jobs";

interface JobCardProps {
  job: Job;
  applied?: boolean;
  onViewDetails: () => void;
}

export function JobCard({ job, applied, onViewDetails }: JobCardProps) {
  const isActive = job.status === "active";

  return (
    <div className="group flex overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-md">
      <div
        className={`w-1 shrink-0 ${isActive ? "bg-emerald-500" : "bg-neutral-300"}`}
      />
      <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-4">
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${getCompanyColorClass(job.company)}`}
        >
          {getInitials(job.company)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-semibold leading-tight">
                {job.title}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="size-3" />
                  {job.company}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" />
                  {job.location}
                </span>
                {job.salary && (
                  <span className="inline-flex items-center gap-1">
                    <DollarSign className="size-3" />
                    {job.salary}
                  </span>
                )}
                {job.type && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3" />
                    {formatType(job.type)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" />
                  {timeAgo(job.createdAt)}
                </span>
              </div>
            </div>
            <Badge
              variant={isActive ? "default" : "secondary"}
              className={`shrink-0 ${isActive ? "bg-emerald-600 text-white hover:bg-emerald-700" : ""}`}
            >
              {isActive ? "Activa" : "Cerrada"}
            </Badge>
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-neutral-600">
            {job.description}
          </p>

          {job.technologies && job.technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.technologies.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700"
                >
                  {tech}
                </span>
              ))}
              {job.technologies.length > 6 && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs text-neutral-500">
                  +{job.technologies.length - 6} más
                </span>
              )}
            </div>
          )}

          <div className="mt-4">
            {applied ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <svg className="size-4" viewBox="0 0 16 16" fill="none">
                  <path d="M6.5 12L3 8.5l1.06-1.06L6.5 9.88l5.44-5.44L13 5.5 6.5 12z" fill="currentColor" />
                </svg>
                Ya te postulaste
              </span>
            ) : (
              <Button size="sm" variant="outline" onClick={onViewDetails}>
                <Eye className="mr-1.5 size-3.5" />
                Ver detalles
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
