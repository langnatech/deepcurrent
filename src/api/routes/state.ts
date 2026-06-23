import { Router } from "express";
import { simulationSession } from "../session-store";

export const stateRouter = Router();

stateRouter.get("/state", (_req, res) => {
  res.json(simulationSession.getPublicState());
});
