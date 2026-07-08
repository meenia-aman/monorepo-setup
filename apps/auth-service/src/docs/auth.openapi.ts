import { registry } from "../config/swagger.config.js";
import { RegisterSchema } from "../modules/auth/auth.schema.js";
import { UserRegisterResponseSchema } from "../modules/auth/repositories/user.response.dto.js";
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
          schema: ApiSuccessResponseSchema(UserRegisterResponseSchema),
        },
      },
    },
    ...commonResponses,
  },
});
