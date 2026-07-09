import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { ApiError } from "@learnhub/shared-utils";
import { envConfig } from "../../config/env.config.js";

type TokenType = "access";

export type AccessTokenPayload = {
  sub: string;
  email: string;
  role: string;
  sessionId: string;
  type: TokenType;
  iat: number;
  exp: number;
};

const parseDurationToSeconds = (duration: string): number => {
  const match = /^(\d+)(s|m|h|d)$/.exec(duration);

  if (!match) {
    throw new Error("Invalid duration. Use values like 30s, 15m, 2h, or 7d.");
  }

  const value = Number(match[1]);
  const unit = match[2];
  const multiplier: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
  };

  return value * multiplier[unit];
};

export class TokenService {
  private readonly accessTokenTtlSeconds = parseDurationToSeconds(
    envConfig.ACCESS_TOKEN_EXPIRES_IN,
  );

  createAccessToken({
    userId,
    email,
    role,
    sessionId,
  }: {
    userId: string;
    email: string;
    role: string;
    sessionId: string;
  }) {
    const payload = {
      email,
      role,
      sessionId,
      type: "access",
    };

    return {
      token: jwt.sign(payload, envConfig.ACCESS_TOKEN_SECRET, {
        algorithm: "HS256",
        expiresIn: envConfig.ACCESS_TOKEN_EXPIRES_IN,
        subject: userId,
      }),
      expiresIn: this.accessTokenTtlSeconds,
    };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    try {
      const payload = jwt.verify(token, envConfig.ACCESS_TOKEN_SECRET, {
        algorithms: ["HS256"],
      });

      if (typeof payload === "string") {
        throw new ApiError({
          statusCode: 401,
          message: "Invalid access token",
        });
      }

      const accessPayload = payload as jwt.JwtPayload &
        Partial<AccessTokenPayload>;

      if (
        accessPayload.type !== "access" ||
        !accessPayload.sub ||
        !accessPayload.email ||
        !accessPayload.role ||
        !accessPayload.sessionId ||
        !accessPayload.iat ||
        !accessPayload.exp
      ) {
        throw new ApiError({
          statusCode: 401,
          message: "Invalid access token",
        });
      }

      return {
        sub: accessPayload.sub,
        email: String(accessPayload.email),
        role: String(accessPayload.role),
        sessionId: String(accessPayload.sessionId),
        type: "access",
        iat: accessPayload.iat,
        exp: accessPayload.exp,
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError({ statusCode: 401, message: "Invalid access token" });
    }
  }

  createRefreshToken(): string {
    return randomBytes(envConfig.REFRESH_TOKEN_BYTES).toString("base64url");
  }

  hashRefreshToken(refreshToken: string): string {
    return createHash("sha256").update(refreshToken).digest("hex");
  }

  getRefreshTokenExpiresAt(): Date {
    return new Date(
      Date.now() +
        envConfig.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
    );
  }
}
