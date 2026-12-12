import { listRequests } from "../../../lib/db";

import { messages } from "../../../lib/messages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ entries: await listRequests() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not read searches", error);
    return Response.json({ error: messages.en.errors.history }, { status: 503 });
  }
}
