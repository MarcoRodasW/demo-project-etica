import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { authComponent } from "./auth";

export const trackView = mutation({
  args: {
    jobId: v.id("jobs"),
    sessionId: v.string(),
    durationSeconds: v.number(),
  },
  handler: async (ctx, args) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    const viewerId = authUser
      ? (
          await ctx.db
            .query("users")
            .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
            .unique()
        )?._id
      : undefined;

    await ctx.db.insert("jobViews", {
      jobId: args.jobId,
      viewerId,
      sessionId: args.sessionId,
      durationSeconds: args.durationSeconds,
      viewedAt: Date.now(),
    });
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const jobs = await ctx.db.query("jobs").collect();
    const views = await ctx.db.query("jobViews").collect();
    const applications = await ctx.db.query("applications").collect();

    const stats = jobs.map((job) => {
      const jobViews = views.filter((v) => v.jobId === job._id);
      const jobApps = applications.filter((a) => a.jobId === job._id);

      const uniqueSessions = new Set(jobViews.map((v) => v.sessionId));
      const totalDuration = jobViews.reduce((sum, v) => sum + v.durationSeconds, 0);
      const avgDuration =
        jobViews.length > 0 ? Math.round(totalDuration / jobViews.length) : 0;

      return {
        jobId: job._id,
        title: job.title,
        company: job.company,
        viewCount: jobViews.length,
        uniqueViewers: uniqueSessions.size,
        totalDurationSeconds: totalDuration,
        avgDurationSeconds: avgDuration,
        applicationCount: jobApps.length,
        conversionRate:
          jobViews.length > 0
            ? Math.round((jobApps.length / jobViews.length) * 100)
            : 0,
      };
    });

    return stats.sort((a, b) => b.viewCount - a.viewCount);
  },
});

export const getTrends = query({
  args: {
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const days = args.days ?? 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    const views = await ctx.db
      .query("jobViews")
      .filter((q) => q.gte(q.field("viewedAt"), cutoff))
      .collect();

    const dailyData: Record<
      string,
      { date: string; views: number; duration: number }
    > = {};

    for (let i = 0; i < days; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split("T")[0];
      dailyData[dateStr] = { date: dateStr, views: 0, duration: 0 };
    }

    for (const view of views) {
      const dateStr = new Date(view.viewedAt).toISOString().split("T")[0];
      if (dailyData[dateStr]) {
        dailyData[dateStr].views++;
        dailyData[dateStr].duration += view.durationSeconds;
      }
    }

    return Object.values(dailyData)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        ...d,
        avgDuration: d.views > 0 ? Math.round(d.duration / d.views) : 0,
      }));
  },
});

export const getLeaderboard = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const limit = args.limit ?? 5;
    const views = await ctx.db.query("jobViews").collect();
    const jobs = await ctx.db.query("jobs").collect();
    const jobMap = new Map(jobs.map((j) => [j._id, j]));
    const byJob = new Map<
      string,
      { views: number; sessions: Set<string>; duration: number }
    >();

    for (const view of views) {
      if (!byJob.has(view.jobId)) {
        byJob.set(view.jobId, { views: 0, sessions: new Set(), duration: 0 });
      }
      const entry = byJob.get(view.jobId)!;
      entry.views++;
      entry.sessions.add(view.sessionId);
      entry.duration += view.durationSeconds;
    }

    return Array.from(byJob.entries())
      .map(([jobId, data]) => {
        const job = jobMap.get(jobId as any);
        return {
          jobId,
          title: job?.title ?? "Unknown",
          company: job?.company ?? "Unknown",
          viewCount: data.views,
          uniqueViewers: data.sessions.size,
          avgDurationSeconds: data.views > 0
            ? Math.round(data.duration / data.views)
            : 0,
        };
      })
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, limit);
  },
});

export const getTotals = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const views = await ctx.db.query("jobViews").collect();
    const applications = await ctx.db.query("applications").collect();

    const totalViews = views.length;
    const totalUniqueSessions = new Set(views.map((v) => v.sessionId)).size;
    const totalDuration = views.reduce((sum, v) => sum + v.durationSeconds, 0);
    const avgDuration = totalViews > 0 ? Math.round(totalDuration / totalViews) : 0;

    return {
      totalViews,
      totalUniqueSessions,
      avgDurationSeconds: avgDuration,
      totalApplications: applications.length,
      conversionRate:
        totalViews > 0
          ? Math.round((applications.length / totalViews) * 100)
          : 0,
    };
  },
});
