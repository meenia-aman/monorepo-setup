import type { NextFunction, Request, Response } from "express";
import { ApiError } from "@learnhub/shared-utils";
import { tokenService } from "../modules/auth/auth.container.js";

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new ApiError({
      statusCode: 401,
      message: "Authorization bearer token is required",
    });
  }

  const token = authHeader.slice("Bearer ".length).trim();
  const payload = tokenService.verifyAccessToken(token);

  req.userId = payload.sub;
  req.userRole = payload.role;
  req.sessionId = payload.sessionId;

  next();
};
