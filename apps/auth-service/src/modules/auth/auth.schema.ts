import z from "zod";

const PasswordSchema = z
  .string()
  .min(8, { message: "Password must be atleast 8 characters long" })
  .max(64, { message: "Password cannot be more than 64 characters" });

const emailSchema = z
  .email()
  .max(255, { message: "Email cannot be mroe thatn 64 characters" });

export const RegisterSchema = z
  .object({
    email: emailSchema,
    password: PasswordSchema,
  })
  .openapi({
    description: "Register user schema",
  });

export type RegisterSchemaInputType = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: emailSchema,
  password: z.string(),
});

export type LoginSchemaInputType = z.infer<typeof LoginSchema>;
