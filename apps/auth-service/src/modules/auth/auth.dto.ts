import { z } from "zod";
import { Role, Session, User } from "../../generated/prisma/client.js";

export const UserResponseSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.email(),
  role: z.enum(Role),
  isEmailVerified: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const AccessTokenResponseSchema = z.object({
  accessToken: z.string(),
  tokenType: z.literal("Bearer"),
  expiresIn: z.number(),
});

export const SessionResponseSchema = z.object({
  id: z.string(),
  userId: z.string(),
  deviceName: z.string().nullable(),
  userAgent: z.string().nullable(),
  ipAddress: z.string().nullable(),
  expiresAt: z.string(),
  isRevoked: z.boolean(),
  revokedReason: z.string().nullable(),
  lastActiveAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const AuthResponseSchema = z.object({
  user: UserResponseSchema,
  tokens: AccessTokenResponseSchema,
  session: SessionResponseSchema,
});

export const SessionListResponseSchema = z.object({
  sessions: z.array(SessionResponseSchema),
});

export const LogoutResponseSchema = z.object({
  loggedOut: z.literal(true),
});

export type UserResponseDto = z.infer<typeof UserResponseSchema>;
export type AccessTokenResponseDto = z.infer<typeof AccessTokenResponseSchema>;
export type SessionResponseDto = z.infer<typeof SessionResponseSchema>;
export type AuthResponseDto = z.infer<typeof AuthResponseSchema>;

export type AuthResultDto = AuthResponseDto & {
  refreshToken: string;
};

export const toUserResponse = (user: User): UserResponseDto => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
});

export const toSessionResponse = (session: Session): SessionResponseDto => ({
  id: session.id,
  userId: session.userId,
  deviceName: session.deviceName,
  userAgent: session.userAgent,
  ipAddress: session.ipAddress,
  expiresAt: session.expiresAt.toISOString(),
  isRevoked: session.isRevoked,
  revokedReason: session.revokedReason,
  lastActiveAt: session.lastActiveAt?.toISOString() ?? null,
  createdAt: session.createdAt.toISOString(),
  updatedAt: session.updatedAt.toISOString(),
});
