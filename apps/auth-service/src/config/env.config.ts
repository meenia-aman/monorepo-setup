import z from "zod";
import { parseZodError } from "@learnhub/shared-utils";

import dotenv from "dotenv";

const envSchema = z.object({
  SERVICE_NAME: z.string().min(1).default("auth-service"),
  NODE_ENV: z
    .enum(["development", "testing", "production"])
    .default("development"),
  PORT: z.coerce
    .number({
      error: "Port number must be a number",
    })
    .min(1)
    .max(65535)
    .default(3002),
  BASE_URL: z.string().min(1, "Base url is required"),
  DATABASE_URL: z.string().min(1, "Database url is required"),
  CORS_ORIGIN: z.string().min(1, "CORS origin is required").default("*"),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, "Access token secret must be at least 32 characters"),
  ACCESS_TOKEN_EXPIRES_IN: z.string().min(1).default("15m"),
  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(30),
  REFRESH_TOKEN_BYTES: z.coerce.number().int().min(32).max(128).default(64),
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
