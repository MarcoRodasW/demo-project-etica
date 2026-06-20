import { Eye, Clock, TrendingUp, Users, Activity } from "lucide-react";

interface AnalyticsCardsProps {
  totals: {
    totalViews: number;
    totalUniqueSessions: number;
    avgDurationSeconds: number;
    totalApplications: number;
    conversionRate: number;
  } | null;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export function AnalyticsCards({ totals }: AnalyticsCardsProps) {
  if (!totals) {
    return (
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl bg-neutral-200 h-32"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Vistas totales",
      value: totals.totalViews.toLocaleString(),
      icon: Eye,
      accent: "text-blue-600",
      bg: "bg-blue-50",
      ring: "ring-blue-100",
    },
    {
      label: "Viewers únicos",
      value: totals.totalUniqueSessions.toLocaleString(),
      icon: Users,
      accent: "text-violet-600",
      bg: "bg-violet-50",
      ring: "ring-violet-100",
    },
    {
      label: "Tiempo promedio",
      value: formatDuration(totals.avgDurationSeconds),
      icon: Clock,
      accent: "text-amber-600",
      bg: "bg-amber-50",
      ring: "ring-amber-100",
    },
    {
      label: "Postulaciones",
      value: totals.totalApplications.toLocaleString(),
      icon: TrendingUp,
      accent: "text-emerald-600",
      bg: "bg-emerald-50",
      ring: "ring-emerald-100",
    },
    {
      label: "Tasa conversión",
      value: `${totals.conversionRate}%`,
      icon: Activity,
      accent: "text-rose-600",
      bg: "bg-rose-50",
      ring: "ring-rose-100",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="group relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm transition-all hover:border-neutral-300 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium uppercase tracking-wider text-neutral-500">
                {card.label}
              </p>
              <p className="mt-2.5 text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {card.value}
              </p>
            </div>
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${card.bg} ring-1 ${card.ring}`}
            >
              <card.icon className={`size-4 ${card.accent}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
