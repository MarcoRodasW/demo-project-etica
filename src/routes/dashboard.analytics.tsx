import { createFileRoute } from "@tanstack/react-router";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";

export const Route = createFileRoute("/dashboard/analytics")({
  component: DashboardAnalytics,
});

function DashboardAnalytics() {
  return (
    <div className="mx-auto max-w-7xl px-8 py-10">
      <AnalyticsDashboard />
    </div>
  );
}
