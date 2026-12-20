import { createThread } from "@/lib/thread-store";

export const runtime = "nodejs";

type IncomingMessage = { role?: string; content?: unknown; parts?: Array<{ type?: string; text?: string }> };

function firstText(messages: IncomingMessage[] | undefined): string {
  const first = messages?.[0];
  if (!first) return "New negotiation";
  if (typeof first.content === "string") return first.content;
  const part = first.parts?.find((p) => p.type === "text");
  return part?.text ?? "New negotiation";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { messages?: IncomingMessage[] };
  return Response.json(await createThread(firstText(body.messages)));
}
