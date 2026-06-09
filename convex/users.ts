import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireUser, type AppUser, type Role } from "./lib/auth";
import { authComponent } from "./auth";

export const { getAuthUser } = authComponent.clientApi();

export const getCurrentUser = query({
  args: {},
  handler: async (ctx): Promise<AppUser | null> => {
    return await authComponent.safeGetAuthUser(ctx).then(async (authUser) => {
      if (!authUser) return null;
      return await ctx.db
        .query("users")
        .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
        .unique();
    });
  },
});

export const setRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("user")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const target = await ctx.db.get("users", args.userId);
    if (!target) throw new Error("Target user not found");
    await ctx.db.patch("users", args.userId, { role: args.role });
    return { userId: args.userId, role: args.role };
  },
});

export const listUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("users").collect();
  },
});

export const onCreateUser = internalMutation({
  args: {
    authId: v.string(),
    email: v.string(),
    name: v.union(v.string(), v.null()),
    image: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_authId", (q) => q.eq("authId", args.authId))
      .unique();
    if (existing) return;

    const total = await ctx.db.query("users").take(1);
    const role: Role = total.length === 0 ? "admin" : "user";

    await ctx.db.insert("users", {
      authId: args.authId,
      email: args.email,
      name: args.name ?? undefined,
      image: args.image ?? undefined,
      role,
      createdAt: Date.now(),
    });
  },
});

export const countUsers = internalQuery({
  args: {},
  handler: async (ctx) => {
    return (await ctx.db.query("users").collect()).length;
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    return await requireUser(ctx);
  },
});
