import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { Database } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardIndex,
});

function DashboardIndex() {
  const { data: jobs } = useQuery(convexQuery(api.jobs.list, {}));
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const runSeed = useMutation(api.jobs.runSeed);

  return (
    <div className="mx-auto max-w-7xl px-8 py-8 space-y-6">
      <div>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back home
        </Link>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Oferta de trabajo:</label>
            <Select
              value={selectedJobId || undefined}
              onValueChange={(value) => setSelectedJobId(value ?? "")}
            >
              <SelectTrigger className="w-75">
                <SelectValue placeholder="Selecciona una oferta de trabajo">
                  {(value: string) => {
                    const job = jobs?.find((j) => j._id === value);
                    return job ? `${job.title} - ${job.company}` : "Selecciona una oferta de trabajo";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">
                  Todas las ofertas
                </SelectItem>
                {jobs?.map((job) => (
                  <SelectItem key={job._id} value={job._id}>
                    {job.title} - {job.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {jobs?.length === 0 && (
            <Button
              variant="outline"
              onClick={async () => {
                await runSeed({});
                location.reload();
              }}
            >
              <Database className="w-4 h-4 mr-2" />
              Seed Data
            </Button>
          )}
        </div>

        <KanbanBoard jobId={selectedJobId || undefined} />
      </div>
    </div>
  );
}
