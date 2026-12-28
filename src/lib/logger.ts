type LogLevel = "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

function serializeError(err: unknown): Record<string, unknown> | undefined {
  if (!err) return undefined;
  if (err instanceof Error) {
    const maybeCode =
      "code" in err && typeof (err as Record<string, unknown>).code === "string"
        ? ((err as Record<string, unknown>).code as string)
        : undefined;
    return {
      name: err.name,
      message: err.message,
      ...(maybeCode ? { code: maybeCode } : {}),
    };
  }
  return { message: String(err) };
}

function emit(level: LogLevel, event: string, context?: LogContext) {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(context ?? {}),
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export function logInfo(event: string, context?: LogContext): void {
  emit("info", event, context);
}

export function logWarn(event: string, context?: LogContext): void {
  emit("warn", event, context);
}

export function logError(
  event: string,
  error?: unknown,
  context?: LogContext,
): void {
  emit("error", event, {
    ...(context ?? {}),
    ...(error ? { error: serializeError(error) } : {}),
  });
}
