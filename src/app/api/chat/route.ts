import librarySpec from "@/generated/spec.json";
import { generateSystemPrompt } from "@openuidev/lang-core";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  type ModelMessage,
  type UIMessage,
} from "ai";

import { createLLMProvider, llmConfig } from "@/lib/llm";
import { researchForTurn } from "@/lib/research";
import { appendMessages } from "@/lib/thread-store";

// The generated spec carries the library and its prompt options; generateSystemPrompt takes them separately.
const { promptOptions, ...library } = librarySpec;

export const runtime = "nodejs";
export const maxDuration = 120;

/** Recent turns only: the keyless demo backend caps the whole request at 16k characters. */
const MAX_HISTORY = 4;

export async function POST(req: Request) {
  const {
    messages: uiMessages,
    model: requestedModel,
    threadId,
  } = (await req.json()) as {
    messages?: UIMessage[];
    model?: unknown;
    threadId?: string;
  };

  if (!Array.isArray(uiMessages) || uiMessages.length === 0) {
    return badRequest("messages must be a non-empty UIMessage[]");
  }

  const modelMessages = await convertToModelMessages(uiMessages);
  const question = modelMessages.at(-1);
  if (question?.role !== "user") {
    return badRequest("messages must end with a user message");
  }

  const config = llmConfig(requestedModel);
  const openai = createLLMProvider(config);

  // Research before generation: extract the offer, fetch Monid data, and pass
  // it to the model as compact context. The data never enters the chat history.
  // The newest message first, then earlier turns: "plan my counter" keeps the offer.
  const recentUserTexts = modelMessages
    .filter((m) => m.role === "user")
    .slice(-3)
    .reverse()
    .map(textOf);
  const research = await researchForTurn(recentUserTexts).catch(() => null);
  const basePrompt = generateSystemPrompt({ library, promptOptions });
  const researchJson = research ? JSON.stringify(research) : "";
  // Hard request budget: the keyless demo endpoint caps a request at ~16k
  // characters, so the prompt, the offer and the research share one budget.
  // The research gets its share FIRST - a zero-length context silently turns
  // every Monid-backed screen into a guess.
  const REQUEST_BUDGET = 15500;
  const room = Math.max(0, REQUEST_BUDGET - basePrompt.length);
  const userCap = Math.min(3000, Math.max(400, Math.floor(room * 0.4)));
  const context = researchJson.slice(0, Math.max(0, room - userCap - 200));
  const dealLine = research?.offer
    ? `CURRENT DEAL: ${Object.entries(research.offer)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${k}=${v}`)
        .join(" · ")}`
    : "";
  const system = research
    ? `${basePrompt}\n\n## RESEARCH CONTEXT\n${dealLine}\nThis is the offer already in the conversation: never ask for these fields again. Real data fetched for this turn (use these numbers; if a block says source "sample", label it as sample data):\n${context}`
    : basePrompt;

  // The keyless demo endpoint rejects requests that carry a system role, so the
  // instructions ride at the top of the user turn instead. Any other
  // OpenAI-compatible backend sees the same text.
  // Whole turns only: never start the history mid-exchange.
  let history = modelMessages.slice(-MAX_HISTORY);
  while (history.length > 0 && history[0].role !== "user") history = history.slice(1);
  const last = history.at(-1);
  if (!last || last.role !== "user") {
    return badRequest("messages must end with a user message");
  }
  const userText = textOf(last).slice(0, userCap);
  const messages: ModelMessage[] = [
    ...history.slice(0, -1),
    { role: "user", content: `${system}\n\n---\n\n${userText}` },
  ];

  // Drop the oldest turns until the whole request fits.
  while (messages.length > 1 && system.length + JSON.stringify(messages).length > REQUEST_BUDGET + 800) {
    messages.shift();
    while (messages.length > 1 && messages[0].role !== "user") messages.shift();
  }

  const result = streamText({
    model: openai.chat(config.model),
    messages,
    stopWhen: stepCountIs(2),
    maxRetries: 1,
    abortSignal: req.signal,
    // Persist the completed turn so the thread survives a reload.
    onEnd: async ({ responseMessages }) => {
      if (typeof threadId !== "string" || !threadId) return;
      const userMessage = uiMessages.at(-1);
      const answer = responseMessages.at(-1);
      const answerText = answer ? textOf(answer) : "";
      if (!userMessage || !answerText) return;
      try {
        await appendMessages(threadId, [
          userMessage,
          { id: crypto.randomUUID(), role: "assistant", parts: [{ type: "text", text: answerText }] },
        ]);
      } catch (error) {
        console.error("Failed to save the turn:", error);
      }
    },
  });

  // The keyless demo backend caps requests at ~16k characters; keep this visible.
  const sentChars = system.length + JSON.stringify(history).length;
  console.log(`[chat] ~${sentChars} chars sent (limit ~16000)`);

  return createUIMessageStreamResponse({
    // Surface provider refusals in the chat instead of a silent blank message.
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => friendlyError(error),
    }),
  });
}

/** The keyless demo endpoint reports rate limits as a bogus "invalid model" error. */
function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/invalid model or alias/i.test(message)) {
    return "The demo model endpoint is rate-limited right now. Wait about a minute and send again, or point LLM_BASE_URL / LLM_MODEL at another OpenAI-compatible model.";
  }
  return message;
}

function textOf(message: ModelMessage): string {
  if (typeof message.content === "string") return message.content;
  return message.content
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("\n");
}

function badRequest(message: string): Response {
  return Response.json({ error: { message } }, { status: 400 });
}
