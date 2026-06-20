"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Minus } from "lucide-react";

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

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function rowSignature(item: JobStats): string {
  return [
    item.viewCount,
    item.uniqueViewers,
    item.totalDurationSeconds,
    item.avgDurationSeconds,
    item.applicationCount,
    item.conversionRate,
  ].join("|");
}

export function StatsTable({ stats }: { stats: JobStats[] | null }) {
  const prevSignaturesRef = useRef<Map<string, string>>(new Map());
  const [flashedRows, setFlashedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!stats) return;

    const prev = prevSignaturesRef.current;
    const changed = new Set<string>();
    const next = new Map<string, string>();

    for (const item of stats) {
      const sig = rowSignature(item);
      next.set(item.jobId, sig);
      const prevSig = prev.get(item.jobId);
      if (prevSig !== undefined && prevSig !== sig) {
        changed.add(item.jobId);
      }
    }

    prevSignaturesRef.current = next;

    if (changed.size > 0) {
      setFlashedRows(changed);
      const timer = setTimeout(() => setFlashedRows(new Set()), 1700);
      return () => clearTimeout(timer);
    }
  }, [stats]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200">
            <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Oferta
            </th>
            <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Vistas
            </th>
            <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Viewers únicos
            </th>
            <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Tiempo prom.
            </th>
            <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Postulaciones
            </th>
            <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Conversión
            </th>
          </tr>
        </thead>
        <tbody>
          {(stats ?? []).map((item: JobStats) => {
            const isFlashed = flashedRows.has(item.jobId);
            return (
              <tr
                key={item.jobId}
                className={`border-b border-neutral-50 transition-colors hover:bg-neutral-50 ${
                  isFlashed ? "row-flash" : ""
                }`}
              >
                <td className="px-3 py-4">
                  <p className="font-medium text-neutral-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-neutral-500">{item.company}</p>
                </td>
                <td className="px-3 py-4 text-right font-mono tabular-nums text-neutral-700">
                  {item.viewCount}
                </td>
                <td className="px-3 py-4 text-right font-mono tabular-nums text-neutral-700">
                  {item.uniqueViewers}
                </td>
                <td className="px-3 py-4 text-right font-mono tabular-nums text-neutral-700">
                  {formatDuration(item.avgDurationSeconds)}
                </td>
                <td className="px-3 py-4 text-right font-mono tabular-nums text-neutral-700">
                  {item.applicationCount}
                </td>
                <td className="px-3 py-4 text-right">
                  <span
                    className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                      item.conversionRate >= 10
                        ? "text-emerald-600"
                        : item.conversionRate >= 5
                          ? "text-amber-600"
                          : "text-neutral-500"
                    }`}
                  >
                    {item.conversionRate >= 10 ? (
                      <ArrowUp className="size-3" />
                    ) : item.conversionRate >= 5 ? (
                      <Minus className="size-3" />
                    ) : null}
                    {item.conversionRate}%
                  </span>
                </td>
              </tr>
            );
          })}
          {(!stats || stats.length === 0) && (
            <tr>
              <td
                colSpan={6}
                className="px-3 py-12 text-center text-neutral-500"
              >
                No hay datos aún
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
