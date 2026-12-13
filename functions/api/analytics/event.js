function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function pakistanDay() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Analytics database is not configured." }, 503);
  if (!sameOrigin(request)) return json({ error: "Request not allowed." }, 403);
  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Invalid request." }, 400); }

  const tool = typeof body.tool === "string" ? body.tool : "";
  if (!/^[a-z0-9_-]{1,40}$/.test(tool)) return json({ error: "Invalid tool." }, 400);

  try {
    await env.DB.prepare(
      `INSERT INTO tool_daily_usage (usage_day, tool_key, opens)
       VALUES (?, ?, 1)
       ON CONFLICT(usage_day, tool_key) DO UPDATE SET opens = opens + 1`
    ).bind(pakistanDay(), tool).run();
    return json({ ok: true }, 202);
  } catch {
    return json({ error: "Analytics table is not ready." }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  return onRequestPost(context);
}
