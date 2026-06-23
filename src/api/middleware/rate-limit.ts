import type { NextFunction, Request, Response } from "express";

interface RateLimitOptions {
  maxPerWindow: number;
  windowMs: number;
}

const buckets = new Map<string, number[]>();

export function createRateLimiter(options: RateLimitOptions) {
  const { maxPerWindow, windowMs } = options;

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const recent = (buckets.get(key) || []).filter((t) => now - t < windowMs);

    if (recent.length >= maxPerWindow) {
      res.status(429).json({ error: "请求过于频繁，请稍后再试。" });
      return;
    }

    recent.push(now);
    buckets.set(key, recent);
    next();
  };
}
