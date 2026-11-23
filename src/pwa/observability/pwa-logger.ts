import { logger } from "@/lib/logger";

const MODULE = "pwa";

export const pwaLogger = {
  debug: (message: string, operation: string) =>
    logger.debug(message, { module: MODULE, operation }),
  info: (message: string, operation: string) =>
    logger.info(message, { module: MODULE, operation }),
  warn: (message: string, operation: string, error?: unknown) =>
    logger.warn(message, { module: MODULE, operation }, error),
  error: (message: string, operation: string, error?: unknown) =>
    logger.error(message, { module: MODULE, operation }, error),
};
