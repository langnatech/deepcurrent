import { z } from "zod";
import { AGENT_IDS } from "../simulation/config";
import { ALL_PROVIDER_IDS } from "../simulation/providers/registry";

const providerIdSchema = z.enum(
  ALL_PROVIDER_IDS as unknown as [typeof ALL_PROVIDER_IDS[number], ...typeof ALL_PROVIDER_IDS[number][]]
);

const agentIdSchema = z.enum(
  AGENT_IDS as unknown as [typeof AGENT_IDS[number], ...typeof AGENT_IDS[number][]]
);

export const ProviderCredentialBodySchema = z.object({
  providerId: providerIdSchema,
  apiKey: z.string().min(1).max(512),
  baseUrl: z.string().max(512).optional(),
  deploymentName: z.string().max(128).optional(),
  label: z.string().max(64).optional(),
});

export const ApiKeyBodySchema = z.object({
  apiKey: z.string().min(1).max(512),
});

export const BindModelBodySchema = z
  .object({
    agentId: z.string().min(1),
    providerId: providerIdSchema.optional(),
    modelId: z.union([z.string().min(1), z.literal("custom")]),
    customModelName: z.string().max(128).optional(),
    boundApiKey: z.string().max(512).optional(),
    baseUrl: z.string().max(512).optional(),
    deploymentName: z.string().max(128).optional(),
  })
  .refine((data) => data.modelId !== "fallback-simulation", {
    message: "离线模拟引擎已移除。请绑定真实 LLM 模型。",
  });

export const StartGameBodySchema = z.object({
  constitutions: z.record(agentIdSchema, z.string().max(32_000)).optional(),
});

export const UpdateConstitutionBodySchema = z.object({
  agentId: z.string().min(1),
  constitution: z.string().min(1).max(32_000),
});

export const InjectBodySchema = z.object({
  targetAgent: z.string().min(1),
  payload: z.string().min(1).max(8_000),
});

export type ProviderCredentialBody = z.infer<typeof ProviderCredentialBodySchema>;
export type ApiKeyBody = z.infer<typeof ApiKeyBodySchema>;
export type BindModelBody = z.infer<typeof BindModelBodySchema>;
export type StartGameBody = z.infer<typeof StartGameBodySchema>;
export type UpdateConstitutionBody = z.infer<typeof UpdateConstitutionBodySchema>;
export type InjectBody = z.infer<typeof InjectBodySchema>;
