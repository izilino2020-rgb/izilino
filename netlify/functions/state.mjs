import { getStore } from "@netlify/blobs";

const H = { "content-type": "application/json", "cache-control": "no-store" };
const R = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: H });

export default async (req) => {
  const store = getStore("izilino");
  if (req.method === "GET") {
    const d = await store.get("state");
    return d ? new Response(d, { headers: H }) : R({}, 404);
  }
  if (req.method === "POST") {
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw) return R({ error: "ADMIN_PASSWORD manquant" }, 500);
    if (req.headers.get("x-admin-password") !== pw) return R({ error: "unauthorized" }, 401);
    if (new URL(req.url).searchParams.get("check")) return R({ ok: true });
    const body = await req.text();
    if (body.length > 4000000) return R({ error: "too large" }, 413);
    try { JSON.parse(body); } catch { return R({ error: "bad json" }, 400); }
    await store.set("state", body);
    return R({ ok: true });
  }
  return R({ error: "method" }, 405);
};
