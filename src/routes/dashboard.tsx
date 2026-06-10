import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { authClient } from "@/lib/auth-client";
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

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ context, location }) => {
    if (!context.isAuthenticated) {
      throw redirect({
        to: "/sign-in",
        search: { redirect: location.href },
      });
    }
  },
  loader: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(
      convexQuery(api.users.me, {}),
    );
    if (user?.role !== "admin") {
      throw redirect({
        to: "/",
      });
    }
  },
  component: Dashboard,
});

function Dashboard() {
  const { data: user } = useSuspenseQuery(convexQuery(api.users.me, {}));

  const { data: jobs } = useQuery(convexQuery(api.jobs.list, {}));

  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const runSeed = useMutation(api.jobs.runSeed);

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          location.reload();
        },
      },
    });
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-neutral-500">
            {user?.name ?? user?.email}
            {isAdmin && (
              <span className="ml-2 text-xs bg-primary text-white px-2 py-0.5 rounded-full">
                Admin
              </span>
            )}
          </span>
          <Button variant="outline" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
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

      <div>
        <Link to="/" className="text-sm underline">
          ← Back home
        </Link>
      </div>
    </div>
  );
}
