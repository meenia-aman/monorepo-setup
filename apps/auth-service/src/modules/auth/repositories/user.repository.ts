import { User } from "../../../generated/prisma/client.js";
import { prisma } from "../../../lib/prisma.js";
import { IUserRepository, RegisterUserData } from "./user.interface.js";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async create(data: RegisterUserData): Promise<User> {
    return prisma.user.create({
      data,
    });
  }
}
