import { mutation } from "./_generated/server";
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
