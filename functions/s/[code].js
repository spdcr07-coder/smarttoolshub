function notFound() {
  return new Response("This short link does not exist or is no longer available.", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
  });
}
export async function onRequestGet({ params, env }) {
  const code = typeof params.code === "string" ? params.code : "";
  if (!/^[0-9a-zA-Z]{8}$/.test(code) || !env.DB) return notFound();
  try {
    const row = await env.DB.prepare(
      "SELECT destination_url FROM short_links WHERE code = ? AND (expires_at IS NULL OR expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))"
    ).bind(code).first();
    if (!row || typeof row.destination_url !== "string") return notFound();
    await env.DB.prepare("UPDATE short_links SET click_count = click_count + 1 WHERE code = ?").bind(code).run();
    return new Response(null, { status: 302, headers: { "Location": row.destination_url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  } catch {
    return new Response("Short link service is temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
  }
}
export async function onRequest(context) {
  if (context.request.method !== "GET" && context.request.method !== "HEAD") return new Response("Method not allowed.", { status: 405, headers: { Allow: "GET, HEAD" } });
  return onRequestGet(context);
}