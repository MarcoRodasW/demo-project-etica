import { Button } from "#/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <div className="p-8 space-y-4">
      <h1 className="text-4xl font-bold">Welcome to TanStack Start</h1>
      <p className="mt-4 text-lg">
        Edit <code>src/routes/index.tsx</code> to get started.
        <Button>Test</Button>
      </p>
      <p>
        <Link to="/dashboard" className="underline">
          Go to dashboard →
        </Link>
      </p>
      <p>
        <Link to="/jobs" className="underline">
          Ver ofertas laborales →
        </Link>
      </p>
    </div>
  );
}
