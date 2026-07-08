import { Session } from "../../../generated/prisma/client.js";
import { CreateSessionType, UpdateSessionType } from "./session.type.js";

export interface ISessionRepository {
  create(data: CreateSessionType): Promise<Session>;
  updateById(id: string, data: UpdateSessionType): Promise<Session>;
  findById(id: string): Promise<Session | null>;
  findByIdAndUserId(id: string, userId: string): Promise<Session | null>;
  getByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null>;
  getAllSessionByUserId(userId: string): Promise<Session[]>;
  revokeById(id: string, reason: string): Promise<Session>;
  revokeByRefreshTokenHash(
    refreshTokenHash: string,
    reason: string,
  ): Promise<Session | null>;
}
