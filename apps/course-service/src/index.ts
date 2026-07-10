import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import {
  createErrorMiddleware,
  createRequestLogger,
} from "@learnhub/shared-middleware";
import { ApiError, asyncHandler } from "@learnhub/shared-utils";
import { envConfig } from "./config/env.config.js";
import { logger } from "./logger/logger.js";
import { prisma } from "./lib/prisma.js";
import router from "./routes/index.js";

const PORT = envConfig.PORT;
const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: envConfig.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: "250kb" }));
app.use(createRequestLogger({ logger }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many requests, please try again later.",
  },
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: envConfig.SERVICE_NAME,
    message: "CourseService working fine",
  });
});

app.get(
  "/readiness",
  asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "ready",
      service: envConfig.SERVICE_NAME,
    });
  }),
);

app.use("/api", apiLimiter, router);

app.use(() => {
  throw new ApiError({ statusCode: 404, message: "Api Not Found" });
});

app.use(
  createErrorMiddleware({
    logger,
    isDev: envConfig.NODE_ENV === "development",
  }),
);

const server = app.listen(PORT, () => {
  logger.info(`[course_service] listening on http://localhost:${PORT}`);
});

const shutdown = async (signal: string) => {
  logger.info(`[course_service] received ${signal}, shutting down`);

  server.close(async () => {
    await prisma.$disconnect();
    logger.info("[course_service] shutdown complete");
    process.exit(0);
  });
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
