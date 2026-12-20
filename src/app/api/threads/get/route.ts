import { listThreads } from "@/lib/thread-store";

export const runtime = "nodejs";

export async function GET() {
  return Response.json({ threads: await listThreads() });
}
