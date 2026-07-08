import ApiResponse from "../../utils/api.response.js";
import { comparePassword, hashPassword } from "./auth.helper.js";
import {
  LoginSchemaInputType,
  RegisterSchemaInputType,
} from "./auth.schema.js";
import { IUserRepository } from "./repositories/user.interface.js";
import { getUserRegisterResponse } from "./repositories/user.response.dto.js";

export class AuthService {
  constructor(private userRep: IUserRepository) {}

  async register(data: RegisterSchemaInputType) {
    const existingUser = await this.userRep.findByEmail(data.email);

    if (existingUser) {
      ApiResponse.error({
        statusCode: 400,
        message: "User with this email already exists ",
      });
    }

    const hash = await hashPassword(data.password);

    const user = await this.userRep.create({
      email: data.email,
      passwordHash: hash,
    });

    return {
      ...getUserRegisterResponse(user),
    };
  }

  async login(data: LoginSchemaInputType) {
    const existingUser = await this.userRep.findByEmail(data.email);

    if (!existingUser) {
      ApiResponse.error({
        statusCode: 400,
        message: "Invalid credentials",
      });
    }

    if (await comparePassword(existingUser.passwordHash, data.password)) {
      ApiResponse.error({
        statusCode: 400,
        message: "Invalid credentials",
      });
    }

    return {
      existingUser,
      accessToken: "Access Token",
      refreshToken: "Refresh Token",
    };
  }
}
