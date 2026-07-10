import dotenv from "dotenv";
import z from "zod";
import { parseZodError } from "@learnhub/shared-utils";

const booleanFromEnv = z.preprocess((value) => {
  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return value;
}, z.boolean());

const envSchema = z.object({
  SERVICE_NAME: z.string().min(1).default("video-service"),
  NODE_ENV: z
    .enum(["development", "testing", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3004),
  BASE_URL: z.string().min(1).default("http://localhost/api/v1/videos"),
  DATABASE_URL: z.string().min(1, "Database url is required"),
  CORS_ORIGIN: z.string().min(1, "CORS origin is required").default("*"),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, "Access token secret must be at least 32 characters"),
  USE_CLOUDFLARE_STREAM: booleanFromEnv.default(false),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CLOUDFLARE_UPLOAD_URL_TTL_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(3600),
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

if (
  parsed.data.USE_CLOUDFLARE_STREAM &&
  (!parsed.data.CLOUDFLARE_ACCOUNT_ID || !parsed.data.CLOUDFLARE_API_TOKEN)
) {
  console.error({
    message: "Invalid environment configuration",
    errors: [
      {
        field: "CLOUDFLARE_ACCOUNT_ID,CLOUDFLARE_API_TOKEN",
        message: "Cloudflare account id and api token are required when Cloudflare Stream is enabled",
      },
    ],
  });
  process.exit(1);
}

export const envConfig = parsed.data;
