import { User } from "../../../generated/prisma/client.js";
import { z } from "zod";

export const UserRegisterResponseSchema = z.object({
  id: z.string(),
  email: z.email(),
  createdAt: z.string(),
});

export type UserRegisterResponseDto = z.infer<
  typeof UserRegisterResponseSchema
>;

export const getUserRegisterResponse = (
  user: User,
): UserRegisterResponseDto => {
  return {
    id: user.id,
    email: user.email,
    createdAt: user.email,
  };
};
