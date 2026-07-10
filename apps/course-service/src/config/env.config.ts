import dotenv from "dotenv";
import z from "zod";
import { parseZodError } from "@learnhub/shared-utils";

const envSchema = z.object({
  SERVICE_NAME: z.string().min(1).default("course-service"),
  NODE_ENV: z
    .enum(["development", "testing", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3003),
  BASE_URL: z.string().min(1).default("http://localhost/api/v1/courses"),
  DATABASE_URL: z.string().min(1, "Database url is required"),
  CORS_ORIGIN: z.string().min(1, "CORS origin is required").default("*"),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, "Access token secret must be at least 32 characters"),
});

dotenv.config();
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formattedError = parseZodError(parsed.error);
  console.error({
    message: "Invalid environment configuration",
    errors: formattedError,
  });
  process.exit(1);
}

export const envConfig = parsed.data;
