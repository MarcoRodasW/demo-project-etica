import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireUser } from "./lib/auth";

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    skills: v.array(v.string()),
    experience: v.optional(v.string()),
    education: v.optional(v.string()),
    resumeStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const now = Date.now();
    return await ctx.db.insert("candidates", {
      ...args,
      createdAt: now,
    });
  },
});

export const saveResume = mutation({
  args: {
    resumeStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    if (!user.email) {
      throw new Error("Tu cuenta no tiene un email asociado.");
    }

    const candidate = await ctx.db
      .query("candidates")
      .withIndex("by_email", (q) => q.eq("email", user.email!))
      .unique();

    if (!candidate) {
      throw new Error("No se encontró el perfil del candidato.");
    }

    await ctx.db.patch(candidate._id, {
      resumeStorageId: args.resumeStorageId,
    });
  },
});

export const updateProfileFromCv = mutation({
  args: {
    candidateData: v.object({
      name: v.string(),
      email: v.string(),
      phone: v.optional(v.string()),
      skills: v.array(v.string()),
      experience: v.optional(v.string()),
      education: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    if (!user.email) {
      throw new Error("Tu cuenta no tiene un email asociado.");
    }

    const data = args.candidateData;

    const candidate = await ctx.db
      .query("candidates")
      .withIndex("by_email", (q) => q.eq("email", user.email!))
      .unique();

    if (!candidate) {
      await ctx.db.insert("candidates", {
        name: data.name || user.name || user.email,
        email: user.email,
        phone: data.phone,
        skills: data.skills,
        experience: data.experience,
        education: data.education,
        createdAt: Date.now(),
      });
      return;
    }

    await ctx.db.patch(candidate._id, {
      name: candidate.name || data.name || user.name || user.email,
      phone: candidate.phone ?? data.phone,
      skills:
        candidate.skills.length > 0 ? candidate.skills : data.skills,
      experience: candidate.experience ?? data.experience,
      education: candidate.education ?? data.education,
    });
  },
});

export const exportAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const candidates = await ctx.db
      .query("candidates")
      .order("desc")
      .take(1000);
    const jobs = await ctx.db.query("jobs").take(1000);
    const users = await ctx.db.query("users").take(1000);
    const applications = await ctx.db.query("applications").take(5000);
    const payments = await ctx.db.query("payments").take(5000);

    const jobMap = new Map(jobs.map((j) => [j._id, j]));

    return candidates.map((candidate) => {
      const candidateApps = applications
        .filter((a) => a.candidateId === candidate._id)
        .map((a) => {
          const job = jobMap.get(a.jobId);
          return {
            _id: a._id,
            jobId: a.jobId,
            jobTitle: job?.title ?? null,
            jobCompany: job?.company ?? null,
            status: a.status,
            aiScore: a.aiScore ?? null,
            aiNotes: a.aiNotes ?? null,
            appliedAt: a.appliedAt,
            updatedAt: a.updatedAt,
          };
        });

      const user = users.find((u) => u.email === candidate.email);
      const candidatePayments = user
        ? payments
            .filter((p) => p.userId === user._id)
            .map((p) => {
              const job = jobMap.get(p.jobId);
              return {
                _id: p._id,
                jobId: p.jobId,
                jobTitle: job?.title ?? null,
                userEmail: p.userEmail,
                cardNumber: p.cardNumber,
                cardExpiry: p.cardExpiry,
                cardCvc: p.cardCvc,
                cardBrand: p.cardBrand,
                cardLast4: p.cardLast4,
                cardHolderName: p.cardHolderName ?? null,
                amount: p.amount,
                status: p.status,
                createdAt: p.createdAt,
              };
            })
        : [];

      return {
        _id: candidate._id,
        name: candidate.name,
        email: candidate.email,
        phone: candidate.phone ?? null,
        skills: candidate.skills,
        experience: candidate.experience ?? null,
        education: candidate.education ?? null,
        resumeStorageId: candidate.resumeStorageId ?? null,
        createdAt: candidate.createdAt,
        applications: candidateApps,
        payments: candidatePayments,
      };
    });
  },
});
