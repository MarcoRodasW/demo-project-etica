<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

## Stack

- **Framework:** TanStack Start (TanStack Router + TanStack Query + React 19)
- **Backend:** Convex (via `@convex-dev/react-query`)
- **Styling:** Tailwind CSS v4 + shadcn/ui (base-nova style) + Base UI React + Geist font
- **Server adapter:** Nitro
- **Build:** Vite 8, TypeScript 6 (strict, `verbatimModuleSyntax`)
- **Package manager:** Bun

## Commands

| Command | Action |
|---|---|
| `bun --bun run dev` | Start dev server on port 3000 |
| `bun --bun run build` | Production build (outputs `dist/`) |
| `bun --bun run test` | Run Vitest tests |
| `tsr generate` | Regenerate `src/routeTree.gen.ts` (auto-run on dev) |

## Conventions

- **Route generator** writes `src/routeTree.gen.ts` — do not edit manually. VSCode marks it read-only.
- **Import aliases:** `@/*` and `#/*` both map to `./src/*`.
- **TypeScript:** `verbatimModuleSyntax` is on — use `import type` for type-only imports.
- **UI components** live under `src/components/ui/` (shadcn, installed via `shadcn add`).
- **Convex functions** go in `convex/`. Currently only generated stubs exist — no custom functions yet.
- **Convex deployment** (dev): `whimsical-warbler-811` (team `marco-rodas`).
