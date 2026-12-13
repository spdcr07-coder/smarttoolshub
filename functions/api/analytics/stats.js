function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "Analytics database is not configured." }, 503);
  try {
    const toolsResult = await env.DB.prepare(
      `SELECT tool_key AS tool, SUM(opens) AS opens
       FROM tool_daily_usage
       WHERE usage_day >= date('now', '-29 days')
       GROUP BY tool_key ORDER BY opens DESC LIMIT 20`
    ).all();
    const daysResult = await env.DB.prepare(
      `SELECT usage_day AS day, SUM(opens) AS opens
       FROM tool_daily_usage
       WHERE usage_day >= date('now', '-29 days')
       GROUP BY usage_day ORDER BY day DESC LIMIT 30`
    ).all();
    const totalResult = await env.DB.prepare(
      `SELECT COALESCE(SUM(opens), 0) AS total
       FROM tool_daily_usage
       WHERE usage_day >= date('now', '-29 days')`
    ).first();
    const tools = toolsResult.results || [];
    const days = daysResult.results || [];
    return json({
      total: Number(totalResult?.total || 0),
      activeTools: tools.length,
      tools,
      days
    });
  } catch {
    return json({ error: "Analytics table is not ready." }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "GET") return json({ error: "Method not allowed." }, 405);
  return onRequestGet(context);
}
