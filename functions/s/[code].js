function notFound() {
  return new Response("This short link does not exist or is no longer available.", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

// Revalidate stored data at redirect time as defense in depth against manual or
// accidental database changes. Keep this policy aligned with /api/shorten.
function safeStoredDestination(value) {
  if (typeof value !== "string" || value.length < 8 || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) return null;

    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
    if (!host || host.includes(":") || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null;

    const blockedNames = [
      "localhost", "local", "internal", "test", "invalid", "lan",
      "home.arpa", "intranet", "private"
    ];
    if (blockedNames.some(name => host === name || host.endsWith("." + name))) return null;
    if (!host.includes(".") || host.startsWith(".") || host.includes("..")) return null;

    return url.toString();
  } catch {
    return null;
  }
}

export async function onRequestGet({ params, env }) {
  const code = typeof params.code === "string" ? params.code : "";
  if (!/^[0-9a-zA-Z]{8}$/.test(code) || !env.DB) return notFound();

  try {
    const row = await env.DB.prepare(
      "SELECT destination_url FROM short_links WHERE code = ? AND (expires_at IS NULL OR expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))"
    ).bind(code).first();

    const destination = row && safeStoredDestination(row.destination_url);
    if (!destination) return notFound();

    await env.DB.prepare("UPDATE short_links SET click_count = click_count + 1 WHERE code = ?").bind(code).run();
    return new Response(null, {
      status: 302,
      headers: {
        "Location": destination,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return new Response("Short link service is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" }
    });
  }
}

export async function onRequest(context) {
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    return new Response("Method not allowed.", { status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" } });
  }
  return onRequestGet(context);
}
