import type { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../../utils/async.handler.js";
import ApiResponse from "../../utils/api.response.js";
import { AuthService } from "./auth.service.js";
import { UserRepository } from "./repositories/user.respository.js";

const userRepository = new UserRepository();
const authService = new AuthService(userRepository);

export class AuthController {
  register = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.register(req.body);

      ApiResponse.success({
        res,
        statusCode: 201,
        message: "User registered successfully",
        data,
      });
    },
  );

  login = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.login(req.body);
      ApiResponse.success({
        res,
        statusCode: 201,
        message: "User login successfully",
        data,
      });
    },
  );
}
