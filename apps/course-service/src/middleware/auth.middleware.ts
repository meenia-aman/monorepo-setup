import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "@learnhub/shared-utils";
import { envConfig } from "../config/env.config.js";

type AccessTokenPayload = jwt.JwtPayload & {
  email?: string;
  role?: string;
  sessionId?: string;
  type?: string;
};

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

  try {
    const token = authHeader.slice("Bearer ".length).trim();
    const payload = jwt.verify(token, envConfig.ACCESS_TOKEN_SECRET, {
      algorithms: ["HS256"],
    });

    if (typeof payload === "string") {
      throw new ApiError({ statusCode: 401, message: "Invalid access token" });
    }

    const accessPayload = payload as AccessTokenPayload;

    if (
      accessPayload.type !== "access" ||
      !accessPayload.sub ||
      !accessPayload.role ||
      !accessPayload.sessionId
    ) {
      throw new ApiError({ statusCode: 401, message: "Invalid access token" });
    }

    req.userId = accessPayload.sub;
    req.userRole = accessPayload.role;
    req.sessionId = accessPayload.sessionId;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError({ statusCode: 401, message: "Invalid access token" });
  }
};

export const requireInstructor = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.userRole !== "TEACHER" && req.userRole !== "ADMIN") {
    throw new ApiError({
      statusCode: 403,
      message: "Instructor access is required",
    });
  }

  next();
};
