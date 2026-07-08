import type { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../../utils/async.handler.js";
import ApiResponse from "../../utils/api.response.js";
import { authService } from "./auth.container.js";
import {
  clearRefreshTokenCookie,
  getRefreshTokenFromCookie,
  setRefreshTokenCookie,
  withoutRefreshToken,
} from "./auth.cookie.js";

const getRequestContext = (req: Request) => ({
  userAgent: req.headers["user-agent"],
  ipAddress: req.ip,
});

export class AuthController {
  register = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.register(req.body, getRequestContext(req));
      setRefreshTokenCookie(res, data.refreshToken);

      ApiResponse.success({
        res,
        statusCode: 201,
        message: "User registered successfully",
        data: withoutRefreshToken(data),
      });
    },
  );

  login = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.login(req.body, getRequestContext(req));
      setRefreshTokenCookie(res, data.refreshToken);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "User logged in successfully",
        data: withoutRefreshToken(data),
      });
    },
  );

  refreshToken = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const refreshToken = getRefreshTokenFromCookie(req);
      const data = await authService.refreshToken(refreshToken);
      setRefreshTokenCookie(res, data.refreshToken);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Token refreshed successfully",
        data: withoutRefreshToken(data),
      });
    },
  );

  logout = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const refreshToken = getRefreshTokenFromCookie(req);
      const data = await authService.logout(refreshToken);
      clearRefreshTokenCookie(res);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "User logged out successfully",
        data,
      });
    },
  );

  me = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.getCurrentUser(req.userId!);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Current user fetched successfully",
        data,
      });
    },
  );

  sessions = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const data = await authService.getUserSessions(req.userId!);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Sessions fetched successfully",
        data,
      });
    },
  );

  revokeSession = asyncHandler(
    async (req: Request, res: Response, _next: NextFunction) => {
      const sessionId = req.params.sessionId;

      if (typeof sessionId !== "string") {
        ApiResponse.error({
          statusCode: 400,
          message: "Invalid session id",
        });
      }

      const data = await authService.revokeSession(req.userId!, sessionId);

      ApiResponse.success({
        res,
        statusCode: 200,
        message: "Session revoked successfully",
        data,
      });
    },
  );
}
