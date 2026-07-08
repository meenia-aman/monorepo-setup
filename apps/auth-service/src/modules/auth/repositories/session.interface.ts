import { Session } from "../../../generated/prisma/client.js";
import { CreateSessionType, UpdateSessionType } from "./session.type.js";

export interface ISessionRepository {
  create(data: CreateSessionType): Promise<Session>;
  update(id: string, data: UpdateSessionType): Promise<Session>;
  getByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null>;
  getAllSessionByUserId(userId: string): Promise<Session[]>;
}
