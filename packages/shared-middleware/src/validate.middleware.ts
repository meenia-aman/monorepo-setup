import type { ZodType } from "zod";
import type { Request, Response, NextFunction } from "express";
import { ApiResponse, parseZodError } from "@learnhub/shared-utils";

/**
 * @description Validate middleware takes a Zod schema and validates the requested data.
 * By default it validates the body, for other types like query and params
 * pass the type as the second argument.
 */
type ValidateType = "body" | "query" | "params";

export const validate =
  <T>(schema: ZodType<T>, type: ValidateType = "body") =>
  (req: Request, _res: Response, next: NextFunction) => {
    const data = req[type];
    const zodValidation = schema.safeParse(data);

    if (!zodValidation?.success) {
      const errors = parseZodError(zodValidation.error);

      ApiResponse.error({
        statusCode: 400,
        message: "Validation error",
        errors,
      });
    }

    req[type] = zodValidation.data as Request[typeof type];
    next();
  };
