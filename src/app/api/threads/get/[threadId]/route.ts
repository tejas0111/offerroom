import { getThread } from "@/lib/thread-store";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await ctx.params;
  const thread = await getThread(threadId);
  if (!thread) return Response.json({ error: "Thread not found" }, { status: 404 });
  return Response.json(thread.messages);
}
