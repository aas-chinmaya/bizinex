export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  module: string;
  operation?: string;
  [key: string]: unknown;
}

const ORDER: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const MIN_LEVEL: LogLevel =
  process.env.NODE_ENV === "production" ? "warn" : "debug";

const SENSITIVE = /token|password|secret|cookie|authorization|session|otp/i;

function redact(ctx: LogContext): LogContext {
  const out: LogContext = { module: ctx.module };
  for (const [k, v] of Object.entries(ctx)) {
    out[k] = SENSITIVE.test(k) ? "[REDACTED]" : v;
  }
  return out;
}

function serializeError(err: unknown) {
  return err instanceof Error ? { name: err.name, message: err.message } : String(err);
}

function write(level: LogLevel, message: string, ctx: LogContext, err?: unknown) {
  if (ORDER[level] < ORDER[MIN_LEVEL]) return;
  const payload = redact(ctx);
  const line = `[${payload.module}] ${message}`;
  const args: unknown[] = [line, payload];
  if (err !== undefined) args.push(serializeError(err));
  // eslint-disable-next-line no-console
  console[level === "debug" ? "log" : level](...args);
}

export const logger = {
  debug: (m: string, c: LogContext) => write("debug", m, c),
  info: (m: string, c: LogContext) => write("info", m, c),
  warn: (m: string, c: LogContext, e?: unknown) => write("warn", m, c, e),
  error: (m: string, c: LogContext, e?: unknown) => write("error", m, c, e),
};
