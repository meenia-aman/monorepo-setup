import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger/logger.js";
import { UAParser } from "ua-parser-js";
import { randomUUID } from "node:crypto";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = Date.now();
  req.requestId = randomUUID();
  res.setHeader("x-request-id", req.requestId);

  const parser = new UAParser(req.headers["user-agent"]);
  const device = parser.getDevice();
  const browser = parser.getBrowser();
  const os = parser.getOS();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const userAgent = req.headers["user-agent"];

    logger.info({
      requestId: req.requestId,
      method: req.method,
      route: req.originalUrl,
      statusCode: res.statusCode,
      ip: req.ip,
      userId: req?.userId ?? null,
      durationMs: duration,
      userAgent,
      browser: browser?.name || "unknown",
      os: os?.name || "unknown",
      device: device?.type || device?.vendor || device?.model || "unknown",
    });
  });
  next();
};
