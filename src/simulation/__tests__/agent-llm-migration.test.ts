import { describe, expect, it } from "vitest";
import { inferProviderFromModelId, migrateAgentLLMBinding } from "../agent-llm-migration";
import { testAgent } from "./fixtures";

describe("inferProviderFromModelId", () => {
  it("maps OpenAI models", () => {
    expect(inferProviderFromModelId("gpt-4o")).toBe("openai");
    expect(inferProviderFromModelId("o1-preview")).toBe("openai");
  });

  it("maps Anthropic and Google", () => {
    expect(inferProviderFromModelId("claude-3-5-sonnet")).toBe("anthropic");
    expect(inferProviderFromModelId("gemini-2.0-flash")).toBe("google");
  });

  it("maps OpenRouter slugs", () => {
    expect(inferProviderFromModelId("google/gemini-2.0-flash")).toBe("openrouter");
  });

  it("defaults empty to google", () => {
    expect(inferProviderFromModelId("")).toBe("google");
  });
});

describe("migrateAgentLLMBinding", () => {
  it("fills boundProvider from boundModel", () => {
    const agent = testAgent({
      boundProvider: undefined,
      boundModel: "gpt-4o",
    });
    migrateAgentLLMBinding(agent);
    expect(agent.boundProvider).toBe("openai");
  });

  it("uses customModelName when boundModel is custom", () => {
    const agent = testAgent({
      boundProvider: undefined,
      boundModel: "custom",
      customModelName: "anthropic/claude-3",
    });
    migrateAgentLLMBinding(agent);
    expect(agent.boundProvider).toBe("openrouter");
  });

  it("does not overwrite existing boundProvider", () => {
    const agent = testAgent({
      boundProvider: "anthropic",
      boundModel: "gpt-4o",
    });
    migrateAgentLLMBinding(agent);
    expect(agent.boundProvider).toBe("anthropic");
  });
});
