// Server-side proxy to the Levi relayer. The browser only ever calls /api/relayer/*,
// so the relayer's x-api-key stays server-side and CORS is moot (same origin).
//
//   GET/POST /api/relayer/<path...>?<query>  →  <RELAYER_BASE_URL>/api/v1/<path...>?<query>

const RELAYER_BASE_URL = process.env.RELAYER_BASE_URL || "http://localhost:8787";
const RELAYER_API_KEY = process.env.RELAYER_API_KEY || "";

type Ctx = { params: Promise<{ path: string[] }> };

async function forward(req: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params;
  const search = new URL(req.url).search;
  const target = `${RELAYER_BASE_URL}/api/v1/${path.join("/")}${search}`;

  const headers: Record<string, string> = { accept: "application/json" };
  if (RELAYER_API_KEY) headers["x-api-key"] = RELAYER_API_KEY;

  const init: RequestInit = { method: req.method, headers, cache: "no-store" };
  if (req.method === "POST" || req.method === "PATCH") {
    headers["content-type"] = "application/json";
    init.body = await req.text();
  }

  try {
    const res = await fetch(target, init);
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") || "application/json" },
    });
  } catch {
    return Response.json(
      { error: `relayer unreachable at ${RELAYER_BASE_URL}` },
      { status: 502 },
    );
  }
}

export async function GET(req: Request, ctx: Ctx) {
  return forward(req, ctx);
}

export async function POST(req: Request, ctx: Ctx) {
  return forward(req, ctx);
}

export async function DELETE(req: Request, ctx: Ctx) {
  return forward(req, ctx);
}
