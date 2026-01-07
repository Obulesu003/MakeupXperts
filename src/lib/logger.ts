type LogLevel = "info" | "warn" | "error" | "debug";

const SENSITIVE_KEYS = [
  "password",
  "token",
  "secret",
  "checkOutToken",
  "creditCard",
  "otp",
  "apiKey",
  "auth",
  "authorization",
  "razorpay_signature",
];

const redact = (obj: any): any => {
  if (!obj) return obj;
  if (typeof obj === "string") return obj; // Simple strings pass through (unless we want to regex them later)
  if (Array.isArray(obj)) return obj.map(redact);
  if (typeof obj === "object") {
    const newObj: any = {};
    for (const key in obj) {
      if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
        newObj[key] = "[REDACTED]";
      } else {
        newObj[key] = redact(obj[key]);
      }
    }
    return newObj;
  }
  return obj;
};

const formatMessage = (level: LogLevel, message: string, meta?: any) => {
  const timestamp = new Date().toISOString();
  const safeMeta = meta ? redact(meta) : undefined;
  return JSON.stringify({
    timestamp,
    level,
    message,
    ...(safeMeta && { meta: safeMeta }),
  });
};

export const logger = {
  info: (message: string, meta?: any) => {
    console.log(formatMessage("info", message, meta));
  },
  warn: (message: string, meta?: any) => {
    console.warn(formatMessage("warn", message, meta));
  },
  error: (message: string, meta?: any) => {
    console.error(formatMessage("error", message, meta));
  },
  debug: (message: string, meta?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.debug(formatMessage("debug", message, meta));
    }
  },
};
