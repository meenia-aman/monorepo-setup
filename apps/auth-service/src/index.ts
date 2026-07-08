import "./docs/openapi.js";
import "./docs/index.js";
import express from "express";

import { envConfig } from "./config/env.config.js";
import { logger } from "./logger/logger.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import ApiError from "./utils/api.error.js";

import router from "./routes/index.js";
import { requestLogger } from "./middleware/request-logger.middleware.js";
import swaggerUi from "swagger-ui-express";
import { generateOpenApiDocument } from "./config/swagger.config.js";
import { prisma } from "./lib/prisma.js";
import { asyncHandler } from "./utils/async.handler.js";

const PORT = envConfig.PORT;

const app = express();

const document = generateOpenApiDocument();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

app.use(requestLogger);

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

app.use("/docs", swaggerUi.serve, swaggerUi.setup(document));

app.use("/api", router);

app.use(() => {
  throw new ApiError({ statusCode: 404, message: "Api Not Found" });
});

app.use(errorMiddleware);

const server = app.listen(PORT, () => {
  logger.info(`[auth_service] listening on http://localhost:${PORT}`);
});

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
