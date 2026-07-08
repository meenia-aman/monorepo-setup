import { User } from "../../../generated/prisma/client.js";
import { prisma } from "../../../lib/prisma.js";
import { IUserRepository } from "./user.interface.js";
import { RegisterUserType } from "./user.type.js";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async create(data: RegisterUserType): Promise<User> {
    return prisma.user.create({
      data,
    });
  }

  async fintById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }
}
