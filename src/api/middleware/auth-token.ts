import type { NextFunction, Request, Response } from "express";
import { SIMULATION_CONFIG } from "../../simulation/config";

/** Require Bearer token when DEV_API_TOKEN is configured. */
export function devApiTokenAuth(req: Request, res: Response, next: NextFunction): void {
  const expected = SIMULATION_CONFIG.devApiToken;
  if (!expected) {
    next();
    return;
  }

  const header = req.headers.authorization;
  if (header === `Bearer ${expected}`) {
    next();
    return;
  }

  res.status(401).json({ error: "需要有效的 Authorization: Bearer token。" });
}
