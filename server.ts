import express from "express";
import path from "path";
import dotenv from "dotenv";
import { SIMULATION_CONFIG } from "./src/simulation/config";
import {
  hasAnyProviderConfigured,
  loadCredentialsFromFile,
} from "./src/simulation/provider-credentials-store";
import { createApp } from "./src/api/create-app";
import { errorHandler } from "./src/api/middleware/error-handler";

dotenv.config();

const credentialsFile = process.env.CREDENTIALS_FILE?.trim();
if (credentialsFile) {
  const { loaded, errors } = loadCredentialsFromFile(credentialsFile);
  if (loaded.length > 0) {
    console.log(`[DeepCurrent] Loaded credentials for: ${loaded.join(", ")}`);
  }
  for (const err of errors) {
    console.warn(`[DeepCurrent] CREDENTIALS_FILE: ${err}`);
  }
}

const app = createApp();

const startServer = () => {
  if (process.env.NODE_ENV === "production") {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server active.");
  } else {
    console.log("Dev API server on port 3000 (frontend: http://localhost:5173 via Vite).");
  }

  app.use(errorHandler);

  const port = SIMULATION_CONFIG.port;
  const host = SIMULATION_CONFIG.bindHost;

  const server = app.listen(port, host, () => {
    console.log(`DeepCurrent server on http://${host}:${port}`);
    if (SIMULATION_CONFIG.devApiToken) {
      console.log("DEV_API_TOKEN is set — /api routes require Bearer authorization.");
    }
    if (hasAnyProviderConfigured()) {
      console.log("Note: API keys are configured via the frontend UI or CREDENTIALS_FILE.");
    }
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\n[DeepCurrent] 端口 ${port} 已被占用。请先结束旧进程，再重新运行 npm run dev。\n` +
          `PowerShell: Get-NetTCPConnection -LocalPort ${port} | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }\n`
      );
    } else {
      console.error("[DeepCurrent] Server failed to start:", err.message);
    }
    process.exit(1);
  });
};

startServer();
