import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { authComponent } from "../auth";

export type Role = "admin" | "user";

export type AppUser = Doc<"users">;

async function getIdentity(ctx: QueryCtx | MutationCtx) {
  const authUser = await authComponent.safeGetAuthUser(ctx);
  if (!authUser) {
    throw new Error("Not authenticated");
  }
  return authUser;
}

async function getAppUserByAuthId(
  ctx: QueryCtx | MutationCtx,
  authId: string,
): Promise<AppUser | null> {
  return await ctx.db
    .query("users")
    .withIndex("by_authId", (q) => q.eq("authId", authId))
    .unique();
}

export async function getCurrentUser(
  ctx: QueryCtx | MutationCtx,
): Promise<AppUser | null> {
  try {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) return null;
    return await getAppUserByAuthId(ctx, authUser._id);
  } catch {
    return null;
  }
}

export async function requireUser(
  ctx: QueryCtx | MutationCtx,
): Promise<AppUser> {
  const authUser = await getIdentity(ctx);
  const user = await getAppUserByAuthId(ctx, authUser._id);
  if (!user) {
    throw new Error("User record not found");
  }
  return user;
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  role: Role,
): Promise<AppUser> {
  const user = await requireUser(ctx);
  if (user.role !== role) {
    throw new Error(`Unauthorized: requires role "${role}"`);
  }
  return user;
}

export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
): Promise<AppUser> {
  return requireRole(ctx, "admin");
}

export function isAdmin(user: AppUser): boolean {
  return user.role === "admin";
}

export type { Id };
