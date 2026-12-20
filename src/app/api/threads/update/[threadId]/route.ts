import { updateThread } from "@/lib/thread-store";

export const runtime = "nodejs";

export async function PATCH(req: Request, ctx: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { title?: string };
  const thread = await updateThread(threadId, body);
  if (!thread) return Response.json({ error: "Thread not found" }, { status: 404 });
  return Response.json(thread);
}
