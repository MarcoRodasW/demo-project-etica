import { createFileRoute, Link, redirect, Outlet } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "../../convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Briefcase, BarChart3 } from "lucide-react";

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
  component: DashboardLayout,
});

function DashboardLayout() {
  const { data: user } = useSuspenseQuery(convexQuery(api.users.me, {}));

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
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h1 className="text-2xl font-bold">Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">
                <Link to="/jobs" className="flex items-center gap-2">
                  <Briefcase className="size-4" />
                  Ofertas Laborales
                </Link>
              </Button>
                              <Button variant="ghost" size="sm">
                  <Link to="/dashboard/analytics" className="flex items-center gap-2">
                    <BarChart3 className="size-4" />
                    Estadisticas
                  </Link>
                </Button>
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
        </div>
      </header>
      <Outlet />
    </div>
  );
}
