import { createOpenAI } from "@ai-sdk/openai";

import { envOr } from "./env";

export type LLMConfig = {
  baseURL: string;
  apiKey: string;
  model: string;
};

/**
 * OpenAI-compatible model backend.
 *
 * Defaults to Pollinations, which serves chat completions without a key, so the
 * app runs out of the box. Point LLM_BASE_URL / LLM_API_KEY / LLM_MODEL at any
 * OpenAI-compatible provider (OpenAI, OpenRouter, a local vLLM, OpenUI Gateway)
 * to switch.
 */
export function llmConfig(requestedModel?: unknown): LLMConfig {
  return {
    baseURL: envOr("LLM_BASE_URL", "https://text.pollinations.ai/openai"),
    apiKey: envOr("LLM_API_KEY", "none"),
    model:
      typeof requestedModel === "string" && requestedModel.trim()
        ? requestedModel.trim()
        : envOr("LLM_MODEL", "openai"),
  };
}

/**
 * Some OpenAI-compatible servers reject `stream_options.include_usage` (the
 * AI SDK sends it by default and Pollinations answers with a misleading
 * "invalid model" error). Drop it before the request leaves the server.
 */
const fetchWithoutStreamOptions: typeof fetch = async (input, init) => {
  if (typeof init?.body === "string" && init.body.includes("stream_options")) {
    try {
      const body = JSON.parse(init.body) as Record<string, unknown>;
      delete body.stream_options;
      init = { ...init, body: JSON.stringify(body) };
    } catch {
      // Not JSON: leave the request untouched.
    }
  }
  return fetch(input, init);
};

export function createLLMProvider(config: LLMConfig) {
  return createOpenAI({
    baseURL: config.baseURL,
    apiKey: config.apiKey,
    fetch: fetchWithoutStreamOptions,
  });
}
