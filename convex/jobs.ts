import { query, mutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { internal } from "./_generated/api";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("jobs")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .take(50);
  },
});

export const runSeed = mutation({
  args: {},
  handler: async (ctx): Promise<{ jobId: string; candidateIds: string[] }> => {
    await requireAdmin(ctx);
    return await ctx.runMutation(internal.seed.seed, {});
  },
});
