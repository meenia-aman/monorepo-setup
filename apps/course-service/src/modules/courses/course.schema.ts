import z from "zod";

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters")
  .max(120, "Title cannot be more than 120 characters");

const descriptionSchema = z.string().trim().max(5000).optional();

const videoInputSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  position: z.number().int().positive(),
  durationSeconds: z.number().int().positive().optional(),
});

export const CreateCourseSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).default("BEGINNER"),
  priceCents: z.number().int().min(0).default(0),
  currency: z.string().trim().length(3).toUpperCase().default("USD"),
  thumbnailUrl: z.url().optional(),
  videos: z
    .array(videoInputSchema)
    .min(1, "A course must include at least one video"),
});

export const AddCourseVideoSchema = videoInputSchema;

export const CourseParamsSchema = z.object({
  courseId: z.uuid("Course id must be a valid uuid"),
});

export const CourseVideoParamsSchema = CourseParamsSchema.extend({
  videoId: z.uuid("Video id must be a valid uuid"),
});

export const UpdateCourseVideoStatusSchema = z.object({
  status: z.enum(["PENDING_UPLOAD", "UPLOADING", "READY", "FAILED"]),
  uploadSessionId: z.uuid().optional(),
  cloudflareVideoUid: z.string().trim().min(1).max(255).optional(),
  playbackUrl: z.url().optional(),
  durationSeconds: z.number().int().positive().optional(),
});

export type CreateCourseInput = z.infer<typeof CreateCourseSchema>;
export type AddCourseVideoInput = z.infer<typeof AddCourseVideoSchema>;
export type UpdateCourseVideoStatusInput = z.infer<
  typeof UpdateCourseVideoStatusSchema
>;
