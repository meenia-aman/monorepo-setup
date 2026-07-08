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

const PORT = envConfig.PORT;

const app = express();

const document = generateOpenApiDocument();
app.use(express.json());

app.use(requestLogger);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "auth-service",
    message: "AuthService working fine",
  });
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(document));

app.use("/api", router);

app.use(() => {
  throw new ApiError({ statusCode: 404, message: "Api Not Found" });
});

app.use(errorMiddleware);

app.listen(PORT, () => {
  logger.info(`[auth_service] listening on http://localhost:${PORT}`);
});
