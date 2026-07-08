import type { Request, Response } from "express";
import { envConfig } from "../../config/env.config.js";
import ApiError from "../../utils/api.error.js";
import { REFRESH_TOKEN_COOKIE_NAME } from "./auth.constants.js";

const refreshTokenCookieOptions = {
  httpOnly: true,
  secure: envConfig.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/api/v1/auth",
};

const parseCookieHeader = (cookieHeader: string | undefined) => {
  if (!cookieHeader) {
    return new Map<string, string>();
  }

  return new Map(
    cookieHeader.split(";").map((cookie) => {
      const [rawName, ...rawValue] = cookie.trim().split("=");
      const name = decodeURIComponent(rawName);
      const value = decodeURIComponent(rawValue.join("="));

      return [name, value];
    }),
  );
};

export const setRefreshTokenCookie = (res: Response, refreshToken: string) => {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
    ...refreshTokenCookieOptions,
    maxAge: envConfig.REFRESH_TOKEN_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const clearRefreshTokenCookie = (res: Response) => {
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, refreshTokenCookieOptions);
};

export const getRefreshTokenFromCookie = (req: Request) => {
  const cookies = parseCookieHeader(req.headers.cookie);
  const refreshToken = cookies.get(REFRESH_TOKEN_COOKIE_NAME);

  if (!refreshToken) {
    throw new ApiError({
      statusCode: 401,
      message: "Refresh token cookie is required",
    });
  }

  return refreshToken;
};

export const withoutRefreshToken = <T extends { refreshToken: string }>(
  data: T,
): Omit<T, "refreshToken"> => {
  const { refreshToken: _refreshToken, ...responseBody } = data;

  return responseBody;
};
