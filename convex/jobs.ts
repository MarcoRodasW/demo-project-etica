import { query, mutation } from "./_generated/server";
import { requireAdmin } from "./lib/auth";
import { internal } from "./_generated/api";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("jobs").order("desc").take(50);
  },
});

export const runSeed = mutation({
  args: {},
  handler: async (ctx): Promise<{ jobIds: string[]; candidateIds: string[] }> => {
    await requireAdmin(ctx);
    return await ctx.runMutation(internal.seed.seed, {});
  },
});
