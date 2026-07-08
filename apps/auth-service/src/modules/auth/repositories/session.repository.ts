import { Session } from "../../../generated/prisma/client.js";
import { prisma } from "../../../lib/prisma.js";
import { ISessionRepository } from "./session.interface.js";
import { CreateSessionType, UpdateSessionType } from "./session.type.js";

export class SessionRepository implements ISessionRepository {
  async create(data: CreateSessionType): Promise<Session> {
    return await prisma.session.create({
      data,
    });
  }

  async update(id: string, data: UpdateSessionType): Promise<Session> {
    return await prisma.session.update({
      where: {
        id,
      },
      data: {
        ...data,
      },
    });
  }

  async getByRefreshTokenHash(
    refreshTokenHash: string,
  ): Promise<Session | null> {
    return await prisma.session.findUnique({
      where: {
        refreshTokenHash: refreshTokenHash,
      },
    });
  }

  async getAllSessionByUserId(userId: string): Promise<Session[]> {
    return await prisma.session.findMany({
      where: {
        userId,
      },
    });
  }
}
