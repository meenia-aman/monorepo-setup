import { User } from "../../../generated/prisma/client.js";

export type RegisterUserData = {
  name?: string;
  email: string;
  passwordHash: string;
};

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(data: RegisterUserData): Promise<User>;
}
