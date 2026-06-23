import { LLMProviderId, ProviderModelPreset, SimulationState } from "../types";

export class ApiError extends Error {
  readonly status: number;
  readonly details?: string;

  constructor(message: string, status: number, details?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string; details?: string };
  if (!res.ok) {
    throw new ApiError(data.error || `HTTP ${res.status}`, res.status, data.details);
  }
  return data;
}

export async function fetchSimulationState(): Promise<SimulationState> {
  const res = await fetch("/api/state");
  if (!res.ok) throw new ApiError("Failed to load sandbox state.", res.status);
  return res.json() as Promise<SimulationState>;
}

export async function fetchProviderStatus(): Promise<{
  definitions: unknown;
  status: SimulationState["providerStatus"];
}> {
  const res = await fetch("/api/config/providers");
  return parseResponse(res);
}

export async function saveProviderCredential(body: {
  providerId: LLMProviderId;
  apiKey: string;
  baseUrl?: string;
  deploymentName?: string;
  label?: string;
}): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/config/providers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse(res);
}

export async function clearProviderCredential(
  providerId: LLMProviderId
): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch(`/api/config/providers/${providerId}`, { method: "DELETE" });
  return parseResponse(res);
}

export async function fetchProviderModels(
  providerId: LLMProviderId,
  refresh = false
): Promise<{ models: ProviderModelPreset[]; cached: boolean; stale?: boolean }> {
  const res = await fetch(
    `/api/config/providers/${providerId}/models${refresh ? "?refresh=1" : ""}`
  );
  return parseResponse(res);
}

export async function bindAgentModel(body: {
  agentId: string;
  providerId: LLMProviderId;
  modelId: string;
  customModelName?: string;
  boundApiKey?: string;
}): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/agents/bind-model", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse(res);
}

export async function startGame(
  constitutions?: Record<string, string>
): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/start-game", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ constitutions }),
  });
  return parseResponse(res);
}

export async function stepSimulation(): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/step", { method: "POST" });
  return parseResponse(res);
}

export async function resetSimulation(): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/reset", { method: "POST" });
  return parseResponse(res);
}

export async function injectPayload(body: {
  targetAgent: string;
  payload: string;
}): Promise<{ success: boolean; state: SimulationState }> {
  const res = await fetch("/api/inject", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse(res);
}

export async function updateConstitution(body: {
  agentId: string;
  constitution: string;
}): Promise<{ success: boolean }> {
  const res = await fetch("/api/agents/update-constitution", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseResponse(res);
}

export async function fetchReplayIndex(): Promise<{
  availableRounds: number[];
  snapshots: Record<number, SimulationState>;
}> {
  const res = await fetch("/api/replay");
  if (!res.ok) throw new ApiError("Failed to fetch replay.", res.status);
  return res.json();
}
