import { Router } from "express";
import { stateRouter } from "./state";
import { configProvidersRouter } from "./config-providers";
import { agentsRouter } from "./agents";
import { simulationRouter } from "./simulation";
import { healthRouter } from "./health";
import { gameRulesRouter } from "./game-rules";

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(gameRulesRouter);

apiRouter.use(stateRouter);
apiRouter.use(configProvidersRouter);
apiRouter.use(agentsRouter);
apiRouter.use(simulationRouter);
