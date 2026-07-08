import type { NextFunction, Request, Response } from "express";
import { logger } from "../logger/logger.js";
import { envConfig } from "../config/env.config.js";

export type ErrorType = {
  field: string;
  message: string;
};
/**
 *@description Error Middleware with the custom error response type such as success,
 * statusCode, message , errors[], stack (Only send the error stack in case of development)
 * for debugging and also store the Error message and Error stack in the logger.
 */
export const errorMiddleware = (
  err: Error & {
    statusCode?: number;
    errors?: ErrorType[];
  },
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  logger.error({
    message,
    statusCode,
    stack: err.stack,
    route: _req.originalUrl,
    method: _req.method,
    requestId: _req.requestId,
  });

  res.status(statusCode).send({
    success: false,
    statusCode: statusCode,
    message: message,
    errors: err?.errors,
    stack: envConfig.NODE_ENV === "development" ? err.stack : undefined,
  });
};
