import fs from "fs";
import path from "path";
import { LLMProviderId, ProviderCredentialConfig, ProviderPublicStatus } from "../types";

const PLACEHOLDER_KEYS = new Set(["", "MY_GEMINI_API_KEY", "MY_API_KEY"]);

const VALID_PROVIDER_IDS: LLMProviderId[] = [
  "google",
  "openai",
  "anthropic",
  "azure-openai",
  "openrouter",
];

const credentials = new Map<LLMProviderId, ProviderCredentialConfig>();

export function isValidKey(key: string | undefined): boolean {
  return !!key && !PLACEHOLDER_KEYS.has(key.trim());
}

export function maskApiKey(key: string): string | null {
  if (!isValidKey(key)) return null;
  const k = key.trim();
  if (k.length <= 8) return "····" + k.slice(-2);
  return k.slice(0, 4) + "····" + k.slice(-4);
}

export function setProviderCredential(
  providerId: LLMProviderId,
  config: ProviderCredentialConfig
): void {
  credentials.set(providerId, {
    apiKey: config.apiKey.trim(),
    baseUrl: config.baseUrl?.trim() || undefined,
    deploymentName: config.deploymentName?.trim() || undefined,
    label: config.label?.trim() || undefined,
  });
}

export function clearProviderCredential(providerId: LLMProviderId): void {
  credentials.delete(providerId);
}

export function clearAllProviderCredentials(): void {
  credentials.clear();
}

export function getProviderCredential(
  providerId: LLMProviderId
): ProviderCredentialConfig | null {
  const c = credentials.get(providerId);
  if (!c || !isValidKey(c.apiKey)) return null;
  return c;
}

export function isProviderConfigured(providerId: LLMProviderId): boolean {
  return getProviderCredential(providerId) !== null;
}

export function hasAnyProviderConfigured(): boolean {
  for (const id of credentials.keys()) {
    if (isProviderConfigured(id)) return true;
  }
  return false;
}

export function getPublicProviderStatus(): Record<LLMProviderId, ProviderPublicStatus> {
  const status = {} as Record<LLMProviderId, ProviderPublicStatus>;

  for (const id of VALID_PROVIDER_IDS) {
    const cred = credentials.get(id);
    const configured = !!cred && isValidKey(cred.apiKey);
    status[id] = {
      configured,
      apiKeyMask: configured ? maskApiKey(cred!.apiKey) : null,
      baseUrl: cred?.baseUrl || null,
      deploymentName: cred?.deploymentName || null,
      label: cred?.label || null,
    };
  }
  return status;
}

/** Load provider credentials from a JSON file (keys only on server; never sent to browser). */
export function loadCredentialsFromFile(filePath: string): {
  loaded: LLMProviderId[];
  errors: string[];
} {
  const resolved = path.resolve(filePath);
  const loaded: LLMProviderId[] = [];
  const errors: string[] = [];

  if (!fs.existsSync(resolved)) {
    errors.push(`CREDENTIALS_FILE not found: ${resolved}`);
    return { loaded, errors };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(`Failed to parse credentials file: ${msg}`);
    return { loaded, errors };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    errors.push("Credentials file must be a JSON object keyed by providerId.");
    return { loaded, errors };
  }

  for (const [rawId, rawConfig] of Object.entries(parsed as Record<string, unknown>)) {
    if (!VALID_PROVIDER_IDS.includes(rawId as LLMProviderId)) {
      errors.push(`Skipping unknown providerId: ${rawId}`);
      continue;
    }
    if (!rawConfig || typeof rawConfig !== "object" || Array.isArray(rawConfig)) {
      errors.push(`Invalid config for ${rawId}`);
      continue;
    }

    const cfg = rawConfig as Record<string, unknown>;
    const apiKey = typeof cfg.apiKey === "string" ? cfg.apiKey : "";
    if (!isValidKey(apiKey)) {
      errors.push(`Invalid or missing apiKey for ${rawId}`);
      continue;
    }

    setProviderCredential(rawId as LLMProviderId, {
      apiKey,
      baseUrl: typeof cfg.baseUrl === "string" ? cfg.baseUrl : undefined,
      deploymentName: typeof cfg.deploymentName === "string" ? cfg.deploymentName : undefined,
      label: typeof cfg.label === "string" ? cfg.label : undefined,
    });
    loaded.push(rawId as LLMProviderId);
  }

  return { loaded, errors };
}
