import { Session } from "../../../generated/prisma/client.js";
import { prisma } from "../../../lib/prisma.js";
import { ISessionRepository } from "./session.interface.js";
import { CreateSessionType, UpdateSessionType } from "./session.type.js";

export class SessionRepository implements ISessionRepository {
  async create(data: CreateSessionType): Promise<Session> {
    return prisma.session.create({
      data,
    });
  }

  async updateById(id: string, data: UpdateSessionType): Promise<Session> {
    return prisma.session.update({
      where: {
        id,
      },
      data: {
        ...data,
      },
    });
  }

  async findById(id: string): Promise<Session | null> {
    return prisma.session.findUnique({
      where: {
        id,
      },
    });
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Session | null> {
    return prisma.session.findFirst({
      where: {
        id,
        userId,
      },
    });
  }

  async getByRefreshTokenHash(
    refreshTokenHash: string,
  ): Promise<Session | null> {
    return prisma.session.findUnique({
      where: {
        refreshTokenHash: refreshTokenHash,
      },
    });
  }

  async getAllSessionByUserId(userId: string): Promise<Session[]> {
    return prisma.session.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async revokeById(id: string, reason: string): Promise<Session> {
    return prisma.session.update({
      where: {
        id,
      },
      data: {
        isRevoked: true,
        revokedReason: reason,
      },
    });
  }

  async revokeByRefreshTokenHash(
    refreshTokenHash: string,
    reason: string,
  ): Promise<Session | null> {
    const session = await this.getByRefreshTokenHash(refreshTokenHash);

    if (!session) {
      return null;
    }

    return this.revokeById(session.id, reason);
  }
}
