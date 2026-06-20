"use client";

import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegend,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

interface JobStats {
  jobId: string;
  title: string;
  company: string;
  viewCount: number;
  uniqueViewers: number;
  totalDurationSeconds: number;
  avgDurationSeconds: number;
  applicationCount: number;
  conversionRate: number;
}

interface TrendData {
  date: string;
  views: number;
  duration: number;
  avgDuration: number;
}

const CHART_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
];

export function ViewsBarChart({ stats }: { stats: JobStats[] | null }) {
  if (!stats || stats.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-500">
        No hay datos de vistas aún
      </div>
    );
  }

  const data = stats.slice(0, 8).map((s) => ({
    name: s.company.length > 12 ? s.company.slice(0, 12) + "..." : s.company,
    vistas: s.viewCount,
    postulaciones: s.applicationCount,
  }));

  return (
    <ChartContainer
      config={{
        vistas: { label: "Vistas", color: "#6366f1" },
        postulaciones: { label: "Postulaciones", color: "#22c55e" },
      }}
      className="h-[300px] w-full"
    >
      <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200" />
        <XAxis type="number" className="text-[10px]" />
        <YAxis
          type="category"
          dataKey="name"
          width={80}
          className="text-[10px]"
        />
        <Tooltip content={<ChartTooltipContent />} />
        <ChartLegend />
        <Bar
          dataKey="vistas"
          fill="var(--color-vistas)"
          radius={[0, 4, 4, 0]}
        />
        <Bar
          dataKey="postulaciones"
          fill="var(--color-postulaciones)"
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}

export function TrendsLineChart({ trends }: { trends: TrendData[] | null }) {
  if (!trends || trends.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-500">
        No hay datos de tendencias aún
      </div>
    );
  }

  const formattedData = trends.map((t) => ({
    ...t,
    date: new Date(t.date).toLocaleDateString("es-ES", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <ChartContainer
      config={{
        views: { label: "Vistas", color: "#6366f1" },
        avgDuration: { label: "Tiempo prom. (s)", color: "#f97316" },
      }}
      className="h-[300px] w-full"
    >
      <LineChart data={formattedData} margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200" />
        <XAxis dataKey="date" className="text-[10px]" />
        <YAxis className="text-[10px]" />
        <Tooltip content={<ChartTooltipContent />} />
        <ChartLegend />
        <Line
          type="monotone"
          dataKey="views"
          stroke="var(--color-views)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="avgDuration"
          stroke="var(--color-avgDuration)"
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

export function DurationBarChart({ stats }: { stats: JobStats[] | null }) {
  if (!stats || stats.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-500">
        No hay datos de duración aún
      </div>
    );
  }

  const data = stats.slice(0, 8).map((s) => ({
    name: s.company.length > 12 ? s.company.slice(0, 12) + "..." : s.company,
    duration: Math.round(s.avgDurationSeconds / 60),
  }));

  return (
    <ChartContainer
      config={{
        duration: { label: "Tiempo prom. (min)", color: "#f97316" },
      }}
      className="h-[300px] w-full"
    >
      <BarChart data={data} margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200" />
        <XAxis dataKey="name" className="text-[10px]" />
        <YAxis className="text-[10px]" />
        <Tooltip content={<ChartTooltipContent />} />
        <Bar dataKey="duration" fill="var(--color-duration)" radius={[4, 4, 0, 0]}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
