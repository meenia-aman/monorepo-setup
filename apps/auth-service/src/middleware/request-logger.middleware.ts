import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger/logger.js";
import { UAParser } from "ua-parser-js";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = Date.now();
  const parser = new UAParser(req.headers["user-agent"]);
  const device = parser.getDevice();
  const browser = parser.getBrowser();
  const os = parser.getOS();

  console.log(device);
  res.on("finish", () => {
    const duration = Date.now() - start;
    const userAgent = req.headers["user-agent"];

    logger.info({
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
