import { monidExecutors, monidSchemas } from "@/lib/monid/tools";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const executor = monidExecutors[name];
  const schema = monidSchemas[name as keyof typeof monidSchemas];
  if (!executor || !schema) {
    return Response.json({ error: `Unknown tool: ${name}` }, { status: 404 });
  }

  let args: unknown;
  try {
    args = await req.json();
  } catch {
    return Response.json({ error: "Body must be JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(args);
  if (!parsed.success) {
    return Response.json({ error: "Invalid arguments", issues: parsed.error.issues }, { status: 400 });
  }

  try {
    return Response.json(await executor(parsed.data));
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Tool failed" },
      { status: 500 },
    );
  }
}
