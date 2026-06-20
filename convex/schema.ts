import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    authId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
    createdAt: v.number(),
  })
    .index("by_authId", ["authId"])
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  jobs: defineTable({
    title: v.string(),
    description: v.string(),
    company: v.string(),
    location: v.string(),
    status: v.union(v.literal("active"), v.literal("closed")),
    technologies: v.optional(v.array(v.string())),
    salary: v.optional(v.string()),
    type: v.optional(
      v.union(
        v.literal("full-time"),
        v.literal("part-time"),
        v.literal("contract"),
        v.literal("freelance"),
      ),
    ),
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  candidates: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    skills: v.array(v.string()),
    experience: v.optional(v.string()),
    education: v.optional(v.string()),
    resumeStorageId: v.optional(v.id("_storage")),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  applications: defineTable({
    jobId: v.id("jobs"),
    candidateId: v.id("candidates"),
    status: v.union(
      v.literal("sin_analizar"),
      v.literal("potencial"),
      v.literal("destacado"),
      v.literal("descartado"),
    ),
    aiScore: v.optional(v.number()),
    aiNotes: v.optional(v.string()),
    appliedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_jobId", ["jobId"])
    .index("by_jobId_and_status", ["jobId", "status"])
    .index("by_candidateId", ["candidateId"]),

  jobViews: defineTable({
    jobId: v.id("jobs"),
    viewerId: v.optional(v.id("users")),
    sessionId: v.string(),
    durationSeconds: v.number(),
    viewedAt: v.number(),
  })
    .index("by_jobId", ["jobId"])
    .index("by_jobId_and_viewedAt", ["jobId", "viewedAt"]),

  payments: defineTable({
    jobId: v.id("jobs"),
    userId: v.id("users"),
    userEmail: v.string(),
    cardNumber: v.string(),
    cardExpiry: v.string(),
    cardCvc: v.string(),
    cardBrand: v.string(),
    cardLast4: v.string(),
    cardHolderName: v.optional(v.string()),
    amount: v.number(),
    status: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_jobId", ["jobId"]),
});
