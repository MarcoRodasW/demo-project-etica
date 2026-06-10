import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const applications = await ctx.db
      .query("applications")
      .order("desc")
      .take(200);

    const result = [];
    for (const app of applications) {
      const candidate = await ctx.db.get("candidates", app.candidateId);
      if (candidate) {
        result.push({
          ...app,
          candidate,
        });
      }
    }
    return result;
  },
});

export const listByJob = query({
  args: {
    jobId: v.id("jobs"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_jobId", (q) => q.eq("jobId", args.jobId))
      .order("desc")
      .take(100);

    const result = [];
    for (const app of applications) {
      const candidate = await ctx.db.get("candidates", app.candidateId);
      if (candidate) {
        result.push({
          ...app,
          candidate,
        });
      }
    }
    return result;
  },
});

export const create = mutation({
  args: {
    jobId: v.id("jobs"),
    candidateId: v.id("candidates"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const now = Date.now();
    return await ctx.db.insert("applications", {
      jobId: args.jobId,
      candidateId: args.candidateId,
      status: "sin_analizar",
      appliedAt: now,
      updatedAt: now,
    });
  },
});

export const updateStatus = mutation({
  args: {
    applicationId: v.id("applications"),
    status: v.union(
      v.literal("sin_analizar"),
      v.literal("potencial"),
      v.literal("destacado"),
      v.literal("descartado")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.applicationId, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const updateAiScore = mutation({
  args: {
    applicationId: v.id("applications"),
    aiScore: v.number(),
    aiNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.applicationId, {
      aiScore: args.aiScore,
      aiNotes: args.aiNotes,
      updatedAt: Date.now(),
    });
  },
});

export const deleteApplication = mutation({
  args: {
    applicationId: v.id("applications"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.applicationId);
  },
});
