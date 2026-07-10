import z from "zod";

const bytesSchema = z.number().int().positive().safe();

export const CreateUploadSessionSchema = z.object({
  courseId: z.uuid("Course id must be a valid uuid"),
  courseVideoId: z.uuid("Course video id must be a valid uuid"),
  fileName: z.string().trim().min(1).max(255),
  fileSizeBytes: bytesSchema,
  chunkSizeBytes: z
    .number()
    .int()
    .positive()
    .max(200 * 1024 * 1024)
    .default(50 * 1024 * 1024),
  maxDurationSeconds: z.number().int().positive().default(3600),
  protocol: z.enum(["TUS", "DIRECT"]).default("TUS"),
});

export const UploadSessionParamsSchema = z.object({
  sessionId: z.uuid("Upload session id must be a valid uuid"),
});

export const CompleteChunkParamsSchema = UploadSessionParamsSchema.extend({
  chunkIndex: z.coerce.number().int().min(0),
});

export const CompleteChunkSchema = z.object({
  sizeBytes: bytesSchema,
  checksum: z.string().trim().min(1).max(255).optional(),
});

export type CreateUploadSessionInput = z.infer<
  typeof CreateUploadSessionSchema
>;
export type CompleteChunkInput = z.infer<typeof CompleteChunkSchema>;
