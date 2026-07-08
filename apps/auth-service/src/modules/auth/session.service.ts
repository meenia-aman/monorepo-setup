import { ISessionRepository } from "./repositories/session.interface.js";
import {
  CreateSessionType,
  UpdateSessionType,
} from "./repositories/session.type.js";
import { TokenService } from "./token.service.js";

type CreateSessionInput = {
  userId: string;
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
  deviceName?: string;
};

export class SessionService {
  constructor(
    private sessionRep: ISessionRepository,
    private tokenService: TokenService,
  ) {}

  async create(input: CreateSessionInput) {
    const refreshTokenHash = this.tokenService.hashRefreshToken(
      input.refreshToken,
    );

    const data: CreateSessionType = {
      userId: input.userId,
      refreshTokenHash,
      expiresAt: this.tokenService.getRefreshTokenExpiresAt(),
      lastActiveAt: new Date(),
      userAgent: input.userAgent,
      ipAddress: input.ipAddress,
      deviceName: input.deviceName,
    };

    const session = await this.sessionRep.create(data);

    return {
      ...session,
    };
  }

  async rotateSessionToken(sessionId: string, refreshToken: string) {
    const data: UpdateSessionType = {
      refreshTokenHash: this.tokenService.hashRefreshToken(refreshToken),
      expiresAt: this.tokenService.getRefreshTokenExpiresAt(),
      lastActiveAt: new Date(),
    };

    const session = await this.sessionRep.updateById(sessionId, data);

    return {
      ...session,
    };
  }

  async getByRefreshToken(refreshToken: string) {
    const refreshTokenHash = this.tokenService.hashRefreshToken(refreshToken);

    return await this.sessionRep.getByRefreshTokenHash(refreshTokenHash);
  }

  async getAllSessionByUserId(userId: string) {
    return await this.sessionRep.getAllSessionByUserId(userId);
  }

  async revokeByRefreshToken(refreshToken: string, reason: string) {
    const refreshTokenHash = this.tokenService.hashRefreshToken(refreshToken);

    return this.sessionRep.revokeByRefreshTokenHash(refreshTokenHash, reason);
  }

  async revokeUserSession(userId: string, sessionId: string, reason: string) {
    const session = await this.sessionRep.findByIdAndUserId(sessionId, userId);

    if (!session) {
      return null;
    }

    return this.sessionRep.revokeById(session.id, reason);
  }
}
