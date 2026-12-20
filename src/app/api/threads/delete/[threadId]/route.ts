import { deleteThread } from "@/lib/thread-store";

export const runtime = "nodejs";

export async function DELETE(_req: Request, ctx: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await ctx.params;
  await deleteThread(threadId);
  return Response.json({ ok: true });
}
