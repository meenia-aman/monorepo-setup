import type { NextFunction, Request, Response } from "express";
import type { ErrorType } from "@learnhub/shared-types";
import "./express.js";

type Logger = {
  error: (meta: Record<string, unknown>) => void;
};

type ErrorMiddlewareOptions = {
  logger: Logger;
  isDev: boolean;
};

/**
 * @description Creates an error middleware with the custom error response type such as success,
 * statusCode, message, errors[], stack (Only sends the error stack in development)
 * for debugging and also stores the error message and error stack in the logger.
 */
export const createErrorMiddleware = ({ logger, isDev }: ErrorMiddlewareOptions) => {
  return (
    err: Error & {
      statusCode?: number;
      errors?: ErrorType[];
    },
    req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal server error";

    logger.error({
      message,
      statusCode,
      stack: err.stack,
      route: req.originalUrl,
      method: req.method,
      requestId: req.requestId,
    });

    res.status(statusCode).send({
      success: false,
      statusCode: statusCode,
      message: message,
      errors: err?.errors,
      stack: isDev ? err.stack : undefined,
    });
  };
};
