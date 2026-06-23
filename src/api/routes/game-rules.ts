import { Router } from "express";
import { getGameRulesApiPayload } from "../../content/game-rules";

export const gameRulesRouter = Router();

gameRulesRouter.get("/game-rules", (req, res) => {
  const raw = typeof req.query.lang === "string" ? req.query.lang : "zh";
  const lang = raw === "en" ? "en" : "zh";
  res.json(getGameRulesApiPayload(lang));
});
