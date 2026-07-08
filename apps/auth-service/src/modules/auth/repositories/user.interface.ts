import { User } from "../../../generated/prisma/client.js";
import { RegisterUserType } from "./user.type.js";

export interface IUserRepository {
  fintById(email: String): Promise<User | null>;
  findByEmail(email: String): Promise<User | null>;
  create(data: RegisterUserType): Promise<User>;
}
