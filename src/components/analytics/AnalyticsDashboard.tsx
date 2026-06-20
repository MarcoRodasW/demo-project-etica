"use client";

import { useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "../../../convex/_generated/api";
import { AnalyticsCards } from "./AnalyticsCards";
import {
  ViewsBarChart,
  TrendsLineChart,
  DurationBarChart,
} from "./JobStatsChart";
import { StatsTable } from "./StatsTable";
import { Badge } from "@/components/ui/badge";

interface LeaderboardItem {
  jobId: string;
  title: string;
  company: string;
  viewCount: number;
  uniqueViewers: number;
  avgDurationSeconds: number;
}

function SectionCard({
  title,
  badge,
  children,
  className = "",
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-neutral-200/80 bg-white shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
        <h3 className="text-[13px] font-semibold uppercase tracking-wider text-neutral-500">
          {title}
        </h3>
        {badge && (
          <Badge variant="secondary" className="text-[11px] font-medium">
            {badge}
          </Badge>
        )}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

export function AnalyticsDashboard() {
  const { data: totals, isLoading: totalsLoading } = useQuery(
    convexQuery(api.jobViews.getTotals, {}),
  );
  const { data: stats, isLoading: statsLoading } = useQuery(
    convexQuery(api.jobViews.getStats, {}),
  );
  const { data: trends, isLoading: trendsLoading } = useQuery(
    convexQuery(api.jobViews.getTrends, { days: 7 }),
  );
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery(
    convexQuery(api.jobViews.getLeaderboard, { limit: 5 }),
  );

  const isLoading =
    totalsLoading || statsLoading || trendsLoading || leaderboardLoading;

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 rounded-lg bg-neutral-200" />
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-neutral-200" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-96 rounded-2xl bg-neutral-200" />
            <div className="h-96 rounded-2xl bg-neutral-200" />
          </div>
        </div>
      </div>
    );
  }

  const hasData =
    totals && (totals.totalViews > 0 || totals.totalApplications > 0);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          Panel de Analytics
        </h2>
        <p className="text-sm text-neutral-500">
          Seguimiento en tiempo real de cómo los candidatos interactúan con las
          ofertas laborales.
        </p>
      </div>

      <AnalyticsCards totals={totals ?? null} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Vistas por oferta" badge="Top 8">
          <ViewsBarChart stats={stats ?? null} />
        </SectionCard>

        <SectionCard title="Tendencia" badge="Últimos 7 días">
          <TrendsLineChart trends={trends ?? null} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Tiempo promedio por oferta"
          className="lg:col-span-2"
        >
          <DurationBarChart stats={stats ?? null} />
        </SectionCard>

        <SectionCard title="Top 5 ofertas" badge="Más vistas">
          <div className="space-y-3">
            {(leaderboard ?? []).map(
              (item: LeaderboardItem, index: number) => (
                <div
                  key={item.jobId}
                  className="flex items-center gap-3 rounded-xl border border-neutral-100 p-3.5 transition-colors hover:border-neutral-200 hover:bg-neutral-50"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      index === 0
                        ? "bg-amber-100 text-amber-700"
                        : index === 1
                          ? "bg-neutral-200 text-neutral-600"
                          : index === 2
                            ? "bg-orange-100 text-orange-700"
                            : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {item.company}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums text-neutral-900">
                      {item.viewCount}
                    </p>
                    <p className="text-xs text-neutral-500">vistas</p>
                  </div>
                </div>
              ),
            )}
            {(!leaderboard || leaderboard.length === 0) && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm text-neutral-500">No hay datos aún</p>
                <p className="mt-1 text-xs text-neutral-400">
                  Las vistas aparecerán aquí cuando los candidatos vean ofertas.
                </p>
              </div>
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Detalle por oferta">
        <StatsTable stats={stats ?? null} />
      </SectionCard>

      {!hasData && (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-neutral-700">
            Aún no hay datos de analytics
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-neutral-500">
            Cuando los candidatos visiten la página de ofertas y abran el
            detalle de una oferta, las métricas aparecerán aquí en tiempo real.
          </p>
        </div>
      )}
    </div>
  );
}
