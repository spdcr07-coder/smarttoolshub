const DAILY_LIMIT = 10;
const MAX_URL_LENGTH = 2048;
const MAX_REQUEST_BYTES = 8192;
const CODE_CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

function pakistanDay() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

async function hashIp(ip, secret) {
  const value = ip || "unknown";
  const encoder = new TextEncoder();

  // Configure IP_HASH_SECRET as a Cloudflare Pages secret (32+ random bytes).
  // The fallback preserves existing service availability until that secret is added.
  if (typeof secret === "string" && secret.length >= 32) {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
    return [...new Uint8Array(signature)].map(byte => byte.toString(16).padStart(2, "0")).join("");
  }

  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

// This service redirects browsers; it never fetches destination URLs. Reject IP-literal
// destinations and local/reserved hostnames to reduce abuse and prevent private links
// from being published accidentally. Domain DNS resolution is intentionally not performed.
function validDestination(value) {
  if (typeof value !== "string" || value.length < 8 || value.length > MAX_URL_LENGTH) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) return null;

    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
    if (!host || host.includes(":")) return null; // Reject all IPv6 literals, including mapped/private forms.
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null; // Reject all IPv4 literals, including private ranges.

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

function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, byte => CODE_CHARS[byte % CODE_CHARS.length]).join("");
}

function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // Non-browser clients are still protected by per-IP limits.
  try {
    const parsedOrigin = new URL(origin);
    const requestUrl = new URL(request.url);
    return parsedOrigin.protocol === requestUrl.protocol && parsedOrigin.host === requestUrl.host;
  } catch {
    return false;
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "URL Shortener database is not configured yet." }, 503);
  if (!sameOrigin(request)) return json({ error: "Request not allowed." }, 403);

  const contentType = request.headers.get("Content-Type") || "";
  if (!/^application\/json(?:\s*;|\s*$)/i.test(contentType)) {
    return json({ error: "Content-Type must be application/json." }, 415);
  }
  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) return json({ error: "Request is too large." }, 413);

  let body;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
      return json({ error: "Request is too large." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "Please enter a valid URL." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Please enter a valid URL." }, 400);
  }

  const destination = validDestination(body && body.url);
  if (!destination) {
    return json({ error: "Enter a valid public website link starting with http:// or https://. Local, IP-address and private-network links are not allowed." }, 400);
  }

  const ipHash = await hashIp(request.headers.get("CF-Connecting-IP") || "unknown", env.IP_HASH_SECRET);
  const day = pakistanDay();
  let reserved = false;

  try {
    const reservation = await env.DB.prepare(
      `INSERT INTO shortener_daily_usage (ip_hash, usage_day, created_links) VALUES (?, ?, 1)
       ON CONFLICT(ip_hash, usage_day) DO UPDATE SET created_links = created_links + 1
       WHERE created_links < ? RETURNING created_links`
    ).bind(ipHash, day, DAILY_LIMIT).first();

    if (!reservation) {
      return json({ error: "Daily limit reached. Up to 10 short links can be created per day from this network." }, 429);
    }
    reserved = true;

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = makeCode();
      try {
        await env.DB.prepare("INSERT INTO short_links (code, destination_url) VALUES (?, ?)").bind(code, destination).run();
        reserved = false;
        return json({
          ok: true,
          shortUrl: new URL("/s/" + code, request.url).toString(),
          remaining: DAILY_LIMIT - reservation.created_links
        });
      } catch (error) {
        const message = String(error && error.message || error);
        if (!/unique|primary key|constraint/i.test(message)) throw error;
      }
    }
    throw new Error("Could not allocate a unique short code.");
  } catch {
    if (reserved) {
      try {
        await env.DB.prepare(
          "UPDATE shortener_daily_usage SET created_links = CASE WHEN created_links > 0 THEN created_links - 1 ELSE 0 END WHERE ip_hash = ? AND usage_day = ?"
        ).bind(ipHash, day).run();
      } catch {}
    }
    return json({ error: "Short links are temporarily unavailable. Please try again later." }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  return onRequestPost(context);
}
