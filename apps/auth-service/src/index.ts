import "./docs/openapi.js";
import "./docs/index.js";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import { envConfig } from "./config/env.config.js";
import { logger } from "./logger/logger.js";
import { ApiError } from "@learnhub/shared-utils";
import { asyncHandler } from "@learnhub/shared-utils";
import {
  createErrorMiddleware,
  createRequestLogger,
} from "@learnhub/shared-middleware";

import router from "./routes/index.js";
import swaggerUi from "swagger-ui-express";
import { generateOpenApiDocument } from "./config/swagger.config.js";
import { prisma } from "./lib/prisma.js";

const PORT = envConfig.PORT;

const app = express();

const document = generateOpenApiDocument();

// ─── Security Middleware ───────────────────────────────────────────────
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: envConfig.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));

// ─── Request Logging ──────────────────────────────────────────────────
app.use(createRequestLogger({ logger }));

// ─── Rate Limiting ────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per window
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many requests, please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // Stricter limit for auth endpoints
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: "Too many authentication attempts, please try again later.",
  },
});

// ─── Health / Probe Endpoints ─────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "auth-service",
    message: "AuthService working fine",
  });
});

app.get("/liveness", (_req, res) => {
  res.json({
    status: "ok",
    service: envConfig.SERVICE_NAME,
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

// ─── Swagger Docs ─────────────────────────────────────────────────────
app.use("/docs", swaggerUi.serve, swaggerUi.setup(document));

// ─── API Routes ───────────────────────────────────────────────────────
app.use("/api/v1/auth/login", authLimiter);
app.use("/api/v1/auth/register", authLimiter);
app.use("/api/v1/auth/refresh-token", authLimiter);
app.use("/api", apiLimiter, router);

// ─── 404 Handler ──────────────────────────────────────────────────────
app.use(() => {
  throw new ApiError({ statusCode: 404, message: "Api Not Found" });
});

// ─── Error Handler ────────────────────────────────────────────────────
app.use(
  createErrorMiddleware({
    logger,
    isDev: envConfig.NODE_ENV === "development",
  }),
);

// ─── Start Server ─────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  logger.info(`[auth_service] listening on http://localhost:${PORT}`);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────
const shutdown = async (signal: string) => {
  logger.info(`[auth_service] received ${signal}, shutting down`);

  server.close(async () => {
    await prisma.$disconnect();
    logger.info("[auth_service] shutdown complete");
    process.exit(0);
  });
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
