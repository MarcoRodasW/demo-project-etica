import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireUser } from "./lib/auth";
import { authComponent } from "./auth";

const candidateDataValidator = v.object({
  name: v.string(),
  email: v.string(),
  phone: v.optional(v.string()),
  skills: v.array(v.string()),
  experience: v.optional(v.string()),
  education: v.optional(v.string()),
});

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

export const myAppliedJobIds = query({
  args: {},
  handler: async (ctx) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    const user = authUser
      ? await ctx.db
          .query("users")
          .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
          .unique()
      : null;

    if (!user) return [];

    const candidate = await ctx.db
      .query("candidates")
      .withIndex("by_email", (q) => q.eq("email", user.email))
      .unique();

    if (!candidate) return [];

    const applications = await ctx.db
      .query("applications")
      .withIndex("by_candidateId", (q) => q.eq("candidateId", candidate._id))
      .collect();

    return applications.map((a) => a.jobId);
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

export const applyAsCandidate = mutation({
  args: {
    jobId: v.id("jobs"),
    resumeStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    if (!user.email) {
      throw new Error("Tu cuenta no tiene un email asociado.");
    }

    let candidate = await ctx.db
      .query("candidates")
      .withIndex("by_email", (q) => q.eq("email", user.email!))
      .unique();

    if (!candidate) {
      const candidateId = await ctx.db.insert("candidates", {
        name: user.name ?? user.email,
        email: user.email,
        skills: [],
        resumeStorageId: args.resumeStorageId,
        createdAt: Date.now(),
      });
      candidate = (await ctx.db.get("candidates", candidateId))!;
    } else {
      await ctx.db.patch(candidate._id, {
        resumeStorageId: args.resumeStorageId,
      });
    }

    const existingApps = await ctx.db
      .query("applications")
      .withIndex("by_candidateId", (q) => q.eq("candidateId", candidate!._id))
      .collect();

    const alreadyApplied = existingApps.some((a) => a.jobId === args.jobId);
    if (alreadyApplied) {
      throw new Error("Ya te has postulado a esta oferta.");
    }

    const now = Date.now();
    return await ctx.db.insert("applications", {
      jobId: args.jobId,
      candidateId: candidate._id,
      status: "sin_analizar",
      appliedAt: now,
      updatedAt: now,
    });
  },
});

export const applyWithAi = mutation({
  args: {
    jobId: v.id("jobs"),
    resumeStorageId: v.id("_storage"),
    aiScore: v.number(),
    aiNotes: v.string(),
    candidateData: candidateDataValidator,
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    if (!user.email) {
      throw new Error("Tu cuenta no tiene un email asociado.");
    }

    let candidate = await ctx.db
      .query("candidates")
      .withIndex("by_email", (q) => q.eq("email", user.email!))
      .unique();

    const data = args.candidateData;

    if (!candidate) {
      const candidateId = await ctx.db.insert("candidates", {
        name: data.name || user.name || user.email,
        email: user.email,
        phone: data.phone,
        skills: data.skills,
        experience: data.experience,
        education: data.education,
        resumeStorageId: args.resumeStorageId,
        createdAt: Date.now(),
      });
      candidate = (await ctx.db.get("candidates", candidateId))!;
    } else {
      await ctx.db.patch(candidate._id, {
        name: candidate.name || data.name || user.name || user.email,
        phone: candidate.phone ?? data.phone,
        skills:
          candidate.skills.length > 0 ? candidate.skills : data.skills,
        experience: candidate.experience ?? data.experience,
        education: candidate.education ?? data.education,
        resumeStorageId: args.resumeStorageId,
      });
    }

    const existingApps = await ctx.db
      .query("applications")
      .withIndex("by_candidateId", (q) => q.eq("candidateId", candidate!._id))
      .collect();

    const alreadyApplied = existingApps.some((a) => a.jobId === args.jobId);
    if (alreadyApplied) {
      throw new Error("Ya te has postulado a esta oferta.");
    }

    const now = Date.now();
    const status: "destacado" | "potencial" | "descartado" =
      args.aiScore >= 80 ? "destacado" : args.aiScore >= 50 ? "potencial" : "descartado";
    return await ctx.db.insert("applications", {
      jobId: args.jobId,
      candidateId: candidate._id,
      status,
      aiScore: args.aiScore,
      aiNotes: args.aiNotes,
      appliedAt: now,
      updatedAt: now,
    });
  },
});