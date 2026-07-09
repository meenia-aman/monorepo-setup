import winston from "winston";

type LoggerOptions = {
  serviceName: string;
  nodeEnv: string;
  logDir?: string;
};

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const colors = {
  error: "red",
  warn: "yellow",
  info: "blue",
  debug: "cyan",
};

winston.addColors(colors);

export const createLogger = ({
  serviceName,
  nodeEnv,
  logDir = "logs",
}: LoggerOptions): winston.Logger => {
  const isDevelopment = nodeEnv === "development";

  const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: "DD MMM, YYYY - HH:mm:ss:SSS" }),
    winston.format.colorize({ all: true }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      return `[${timestamp}] [${serviceName}] ${level} : ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ""}`;
    }),
  );

  const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: "DD MMM, YYYY - HH:mm:ss:SSS" }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  );

  return winston.createLogger({
    level: isDevelopment ? "debug" : "info",
    levels,
    defaultMeta: { service: serviceName },
    transports: [
      new winston.transports.Console({
        format: consoleFormat,
      }),
      new winston.transports.File({
        filename: `${logDir}/error.log`,
        level: "error",
        format: fileFormat,
      }),
      new winston.transports.File({
        filename: `${logDir}/info.log`,
        level: "info",
        format: fileFormat,
      }),
    ],
  });
};
