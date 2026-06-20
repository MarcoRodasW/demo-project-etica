import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser, requireAdmin } from "./lib/auth";

export const createPayment = mutation({
  args: {
    jobId: v.id("jobs"),
    cardNumber: v.string(),
    cardExpiry: v.string(),
    cardCvc: v.string(),
    cardBrand: v.string(),
    cardLast4: v.string(),
    cardHolderName: v.optional(v.string()),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    await ctx.db.insert("payments", {
      jobId: args.jobId,
      userId: user._id,
      userEmail: user.email,
      cardNumber: args.cardNumber,
      cardExpiry: args.cardExpiry,
      cardCvc: args.cardCvc,
      cardBrand: args.cardBrand,
      cardLast4: args.cardLast4,
      cardHolderName: args.cardHolderName,
      amount: args.amount,
      status: "completed",
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

export const hasPaid = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .first();
    return !!payment;
  },
});

export const getByCandidate = query({
  args: {
    candidateId: v.id("candidates"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const candidate = await ctx.db.get("candidates", args.candidateId);
    if (!candidate) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", candidate.email))
      .unique();
    if (!user) return [];

    return await ctx.db
      .query("payments")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
  },
});