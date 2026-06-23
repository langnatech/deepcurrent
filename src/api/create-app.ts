import express from "express";
import { SIMULATION_CONFIG } from "../simulation/config";
import { apiRouter } from "./routes";
import { devApiTokenAuth } from "./middleware/auth-token";

export function createApp(): express.Application {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: SIMULATION_CONFIG.jsonBodyLimit }));
  app.use("/api", devApiTokenAuth, apiRouter);
  return app;
}
