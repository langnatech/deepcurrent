/**
 * @deprecated Use `provider-credentials-store` directly. This module only maps legacy
 * Google/Gemini global-key helpers to provider id `google`.
 */
import {
  clearProviderCredential,
  getProviderCredential,
  isProviderConfigured,
  isValidKey,
  maskApiKey,
  setProviderCredential,
} from "./provider-credentials-store";

/** @deprecated Use setProviderCredential("google", config) */
export function setGlobalGeminiApiKey(key: string): void {
  setProviderCredential("google", { apiKey: key });
}

/** @deprecated Use getProviderCredential("google") */
export function getGlobalGeminiApiKey(): string {
  return getProviderCredential("google")?.apiKey || "";
}

/** @deprecated Use clearProviderCredential("google") */
export function clearGlobalGeminiApiKey(): void {
  clearProviderCredential("google");
}

/** @deprecated Use isProviderConfigured("google") */
export function isGlobalApiKeyConfigured(): boolean {
  return isProviderConfigured("google");
}

/** @deprecated Use getPublicProviderStatus().google.apiKeyMask */
export function getMaskedGlobalApiKey(): string | null {
  const cred = getProviderCredential("google");
  return cred ? maskApiKey(cred.apiKey) : null;
}

export { isValidKey };
