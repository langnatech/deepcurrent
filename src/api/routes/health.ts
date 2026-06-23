import { Router } from "express";
import { readFileSync } from "fs";
import path from "path";
import { getPublicProviderStatus, hasAnyProviderConfigured } from "../../simulation/provider-credentials-store";
import { simulationSession } from "../session-store";

function readPackageVersion(): string {
  try {
    const pkgPath = path.join(process.cwd(), "package.json");
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as { version?: string };
    return pkg.version || "0.0.0";
  } catch {
    return "0.0.0";
  }
}

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  const simState = simulationSession.getSimState();
  res.json({
    ok: true,
    version: readPackageVersion(),
    gameStarted: simState.gameStarted,
    round: simState.round,
    providersConfigured: hasAnyProviderConfigured(),
    providerStatus: getPublicProviderStatus(),
  });
});
