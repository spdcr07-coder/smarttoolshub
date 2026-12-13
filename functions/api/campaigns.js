const MAX_BODY = 7000;
const PLANS = new Set(["Free", "Premium"]);
const PLATFORMS = new Set(["Pinterest", "Threads", "X", "Reddit", "Facebook", "LinkedIn", "Other"]);
const TYPES = new Set(["Blog or article", "Website", "Product", "Service", "Portfolio", "Social media post", "Other"]);

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
async function hashIp(ip) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip || "unknown"));
  return [...new Uint8Array(digest)].map(v => v.toString(16).padStart(2, "0")).join("");
}
function validPublicUrl(value) {
  try {
    const u = new URL(value);
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1" || host === "::1" || host.startsWith("10.") || host.startsWith("192.168.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
    return true;
  } catch { return false; }
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Campaign storage is not configured yet. Please try again later." }, 503);
  const origin = request.headers.get("Origin");
  if (origin) {
    try { if (new URL(origin).host !== new URL(request.url).host) return json({ error: "Request not allowed." }, 403); }
    catch { return json({ error: "Invalid request origin." }, 403); }
  }
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_BODY) return json({ error: "Submission is too large." }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid submission." }, 400); }
  const plan = typeof body.plan === "string" ? body.plan : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const platform = typeof body.platform === "string" ? body.platform : "";
  const contentType = typeof body.contentType === "string" ? body.contentType : "";
  const url = typeof body.url === "string" ? body.url.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!PLANS.has(plan) || !PLATFORMS.has(platform) || !TYPES.has(contentType) ||
      title.length < 1 || title.length > 100 || description.length < 1 || description.length > 1200 ||
      url.length > 2048 || !validPublicUrl(url) || body.policyAccepted !== true) {
    return json({ error: "Please check all fields, the public URL and policy confirmations." }, 400);
  }
  const ipHash = await hashIp(request.headers.get("CF-Connecting-IP") || "unknown");
  const today = new Date().toISOString().slice(0, 10);
  try {
    const count = await env.DB.prepare(
      "SELECT COUNT(*) AS total FROM social_campaign_submissions WHERE ip_hash = ? AND substr(created_at, 1, 10) = ?"
    ).bind(ipHash, today).first();
    if ((count?.total || 0) >= 3) return json({ error: "Daily submission limit reached. Please try again tomorrow." }, 429);
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO social_campaign_submissions (id, plan, title, platform, content_type, target_url, description, status, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?)"
    ).bind(id, plan, title, platform, contentType, url, description, ipHash).run();
    return json({ ok: true, id, status: "Pending" }, 201);
  } catch {
    return json({ error: "Campaign storage is not ready. Please try again later." }, 503);
  }
}
export async function onRequest(context) {
  if (context.request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  return onRequestPost(context);
}