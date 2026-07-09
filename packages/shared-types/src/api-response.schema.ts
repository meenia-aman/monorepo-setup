import { z } from "zod";

export type ErrorType = {
  field: string;
  message: string;
};

export const ValidationErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});

export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  statusCode: z.number(),
  message: z.string(),
  errors: z.array(ValidationErrorSchema).optional(),
  stack: z.string().optional(),
});

export const ApiSuccessResponseSchema = <T extends z.ZodTypeAny>(
  dataSchema: T,
) =>
  z.object({
    success: z.literal(true),
    statusCode: z.number(),
    message: z.string(),
    data: dataSchema,
    meta: z.record(z.string(), z.unknown()).optional(),
  });
