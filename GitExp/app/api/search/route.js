import { saveRequest } from "../../../lib/db";

import { messages } from "../../../lib/messages";

const { errors } = messages.en;

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (!query || query.length > 200) {
    return Response.json({ error: errors.invalidQuery }, { status: 400 });
  }

  const endpoint = new URL("https://api.github.com/search/repositories");
  endpoint.search = new URLSearchParams({ q: query, sort: "stars", order: "desc", per_page: "6" });
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "webprogramming-repository-search",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  let githubStatus = null;
  let response = null;
  let error = null;

  try {
    const upstream = await fetch(endpoint, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
    githubStatus = upstream.status;
    const raw = await upstream.text();
    try {
      response = JSON.parse(raw);
    } catch {
      response = raw;
    }

    if (upstream.status === 429 || (upstream.status === 403 && upstream.headers.get("x-ratelimit-remaining") === "0")) {
      error = errors.rateLimit;
    } else if (upstream.status === 422) {
      error = errors.rejected;
    } else if (!upstream.ok || !Array.isArray(response?.items)) {
      error = errors.unexpected(upstream.status);
    }
  } catch {
    error = errors.unavailable;
  }

  try {
    const entry = await saveRequest({ query, endpoint: endpoint.href, githubStatus, response, error });
    return Response.json({ entry }, { status: error ? 502 : 200 });
  } catch (databaseError) {
    console.error("Could not save search", databaseError);
    return Response.json({ error: errors.save }, { status: 503 });
  }
}
