import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { api } from "../../convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { Button } from "#/components/ui/button";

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
    await context.queryClient.ensureQueryData(
      convexQuery(api.auth.getCurrentUser, {}),
    );
  },
  component: Dashboard,
});

function Dashboard() {
  const { data: user } = useSuspenseQuery(
    convexQuery(api.auth.getCurrentUser, {}),
  );

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          location.reload();
        },
      },
    });
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <Button variant="outline" onClick={handleSignOut}>
          Sign out
        </Button>
      </div>

      <div className="rounded-lg border p-6 space-y-2">
        <h2 className="text-2xl font-semibold">Welcome back</h2>
        <p className="text-lg">
          Signed in as{" "}
          <span className="font-medium">{user?.name ?? user?.email}</span>
        </p>
        {user?.email ? (
          <p className="text-sm text-neutral-500">{user.email}</p>
        ) : null}
      </div>

      <div>
        <Link to="/" className="text-sm underline">
          ← Back home
        </Link>
      </div>
    </div>
  );
}
