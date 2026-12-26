import { z } from "zod";

export const dateKeySchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format");

export const moodTypeSchema = z.enum([
  "happy",
  "calm",
  "neutral",
  "sad",
  "stressed",
  "overwhelmed",
  "anxious",
]);

export const mentalDemandSchema = z.enum(["light", "moderate", "very-demanding"]);
export const energyLabelSchema = z.enum(["high", "balanced", "low"]);
export const sleepQualityLabelSchema = z.enum(["well", "average", "poorly"]);

export const stressLevelSchema = z.enum(["low", "moderate", "high"]);

export const checkInSchema = z.object({
  dateKey: dateKeySchema.optional(),
  mood: moodTypeSchema,
  stressLevel: z.number().int().min(1).max(5).optional().default(3),
  energyLevel: z.number().int().min(1).max(5).optional().default(3),
  mentalDemand: mentalDemandSchema.nullable().optional(),
  energyLabel: energyLabelSchema.nullable().optional(),
  sleepQualityLabel: sleepQualityLabelSchema.nullable().optional(),
  selectedActivities: z
    .array(z.string().trim().min(1).max(60))
    .max(10)
    .optional()
    .default([]),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional().default([]),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const journalSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  content: z.string().trim().min(1, "Write a short reflection before saving").max(8000),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional().default([]),
  promptUsed: z.string().trim().max(300).optional().default(""),
});

export const practiceSessionSchema = z.object({
  category: z.enum(["yoga", "meditation", "acupressure", "breathing", "grounding"]),
  practiceKey: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  durationMinutes: z.number().int().min(1).max(180),
});

export const sleepSchema = z.object({
  dateKey: dateKeySchema.optional(),
  bedtime: z.string().trim().regex(/^\d{2}:\d{2}$/, "Use HH:mm format"),
  wakeTime: z.string().trim().regex(/^\d{2}:\d{2}$/, "Use HH:mm format"),
  durationMinutes: z.number().int().min(30).max(1080),
  qualityScore: z.number().int().min(1).max(100),
  notes: z.string().trim().max(500).optional().default(""),
});

export const stressSchema = z.object({
  dateKey: dateKeySchema.optional(),
  level: stressLevelSchema,
  notes: z.string().trim().max(500).optional().default(""),
});

export const assistantMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a message")
    .max(1500, "Message is too long"),
  includeRecentContext: z.boolean().optional().default(false),
});

export type CheckInInput = z.infer<typeof checkInSchema>;
export type JournalInput = z.infer<typeof journalSchema>;
export type PracticeSessionInput = z.infer<typeof practiceSessionSchema>;
export type SleepInput = z.infer<typeof sleepSchema>;
export type StressInput = z.infer<typeof stressSchema>;
export type AssistantMessageInput = z.infer<typeof assistantMessageSchema>;
