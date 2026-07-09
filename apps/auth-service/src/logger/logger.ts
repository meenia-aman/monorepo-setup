import { createLogger } from "@learnhub/shared-logger";
import { envConfig } from "../config/env.config.js";

export const logger = createLogger({
  serviceName: envConfig.SERVICE_NAME,
  nodeEnv: envConfig.NODE_ENV,
  logDir: "logs",
});
