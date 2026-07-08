import { ISessionRepository } from "./repositories/session.interface.js";
import {
  CreateSessionType,
  UpdateSessionType,
} from "./repositories/session.type.js";

export class SessionService {
  constructor(private sessionRep: ISessionRepository) {}

  async create(userId: string) {
    const refreshTokenHash = "asdfsadfasdfasdf";

    const data: CreateSessionType = {
      userId,
      refreshTokenHash,
      expiresAt: new Date(),
      lastActiveAt: new Date(),
    };

    const Session = await this.sessionRep.create(data);

    return {
      ...Session,
    };
  }

  async updateSession(refreshTokenHash: string) {
    const data: UpdateSessionType = {
      expiresAt: new Date(),
      lastActiveAt: new Date(),
    };

    const Session = await this.sessionRep.update(refreshTokenHash, data);

    return {
      ...Session,
    };
  }

  async getByRefreshTokenHash(refreshTokenHash: string) {
    return await this.sessionRep.getByRefreshTokenHash(refreshTokenHash);
  }

  async getAllSessionByUserId(userId: string) {
    return await this.sessionRep.getAllSessionByUserId(userId);
  }
}
