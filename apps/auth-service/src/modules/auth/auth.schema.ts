import z from "zod";
import { REFRESH_TOKEN_COOKIE_NAME } from "./auth.constants.js";

const nameSchema = z
  .string()
  .trim()
  .min(2, { message: "Name must be at least 2 characters long" })
  .max(50, { message: "Name cannot be more than 50 characters" })
  .optional();

const PasswordSchema = z
  .string()
  .min(8, { message: "Password must be atleast 8 characters long" })
  .max(128, { message: "Password cannot be more than 128 characters" })
  .regex(/[a-z]/, { message: "Password must contain a lowercase letter" })
  .regex(/[A-Z]/, { message: "Password must contain an uppercase letter" })
  .regex(/[0-9]/, { message: "Password must contain a number" });

const emailSchema = z
  .email()
  .trim()
  .toLowerCase()
  .max(255, { message: "Email cannot be more than 255 characters" });

export const SessionParamsSchema = z.object({
  sessionId: z.uuid("Session id must be a valid uuid"),
});

export const RefreshTokenCookieSchema = z.object({
  [REFRESH_TOKEN_COOKIE_NAME]: z.string().min(32, "Refresh token is required"),
});

export const RegisterSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: PasswordSchema,
  })
  .openapi({
    description: "Register user schema",
  });

export type RegisterSchemaInputType = z.infer<typeof RegisterSchema>;

export const LoginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
  })
  .openapi({
    description: "Login user schema",
  });

export type LoginSchemaInputType = z.infer<typeof LoginSchema>;
export type SessionParamsSchemaInputType = z.infer<typeof SessionParamsSchema>;
