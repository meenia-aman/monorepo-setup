import { registry } from "../config/swagger.config.js";
import {
  LoginSchema,
  RefreshTokenCookieSchema,
  RegisterSchema,
  SessionParamsSchema,
} from "../modules/auth/auth.schema.js";
import {
  AuthResponseSchema,
  LogoutResponseSchema,
  SessionListResponseSchema,
  SessionResponseSchema,
  UserResponseSchema,
} from "../modules/auth/auth.dto.js";
import { ApiSuccessResponseSchema } from "../types/common.response.js";
import { commonResponses } from "./swagger.responses.js";

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/register",
  tags: ["Auth"],
  summary: "Register User",
  request: {
    body: {
      content: {
        "application/json": {
          schema: RegisterSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "User registered successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(AuthResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/login",
  tags: ["Auth"],
  summary: "Login user",
  request: {
    body: {
      content: {
        "application/json": {
          schema: LoginSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "User logged in successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(AuthResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/refresh-token",
  tags: ["Auth"],
  summary: "Rotate refresh token cookie and issue a new access token",
  request: {
    cookies: RefreshTokenCookieSchema,
  },
  responses: {
    200: {
      description: "Token refreshed successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(AuthResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "post",
  path: "/api/v1/auth/logout",
  tags: ["Auth"],
  summary: "Logout user by revoking refresh token cookie",
  request: {
    cookies: RefreshTokenCookieSchema,
  },
  responses: {
    200: {
      description: "User logged out successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(LogoutResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/me",
  tags: ["Auth"],
  summary: "Get current authenticated user",
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Current user fetched successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(UserResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "get",
  path: "/api/v1/auth/sessions",
  tags: ["Auth"],
  summary: "List current user's sessions",
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: "Sessions fetched successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(SessionListResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});

registry.registerPath({
  method: "delete",
  path: "/api/v1/auth/sessions/{sessionId}",
  tags: ["Auth"],
  summary: "Revoke one session",
  security: [{ bearerAuth: [] }],
  request: {
    params: SessionParamsSchema,
  },
  responses: {
    200: {
      description: "Session revoked successfully",
      content: {
        "application/json": {
          schema: ApiSuccessResponseSchema(SessionResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});
