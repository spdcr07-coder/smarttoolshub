const MODEL = "@cf/black-forest-labs/flux-1-schnell";
const DAILY_IP_LIMIT = 10;
const MAX_PROMPT_LENGTH = 1200;

function pakistanDay() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day;
}

async function hashIp(ip) {
  const bytes = new TextEncoder().encode(ip || "unknown");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.AI || !env.DB) {
    return json({ error: "Service setup is incomplete. Please try again later." }, 503);
  }

  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return json({ error: "Request not allowed." }, 403);
      }
    } catch {
      return json({ error: "Invalid request origin." }, 403);
    }
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Please enter a valid design prompt." }, 400);
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_LENGTH) {
    return json({ error: "Prompt must be between 1 and 1,200 characters." }, 400);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await hashIp(ip);
  const day = pakistanDay();

  // Atomically reserve one of this IP's ten daily successful-design slots.
  const reservation = await env.DB.prepare(
    `INSERT INTO design_daily_usage (ip_hash, usage_day, successful_designs)
     VALUES (?, ?, 1)
     ON CONFLICT(ip_hash, usage_day) DO UPDATE
       SET successful_designs = successful_designs + 1
       WHERE successful_designs < ?
     RETURNING successful_designs`
  ).bind(ipHash, day, DAILY_IP_LIMIT).first();

  if (!reservation) {
    return json({
      error: "Daily Free Limit Reached",
      message: "You have used your 10 free designs for today. Please come back tomorrow."
    }, 429);
  }

  try {
    const result = await env.AI.run(MODEL, {
      prompt: prompt + ". Create a polished, high-quality social media graphic background. Strong composition, professional lighting, clear focal subject, no words, no letters, no watermark.",
      steps: 4
    });

    if (!result) throw new Error("Empty image response");

    if (typeof result.image !== "string") throw new Error("Invalid image response");
    const binary = atob(result.image);
    const imageBytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    const headers = new Headers({
      "Content-Type": "image/jpeg",
      "Cache-Control": "no-store",
      "X-Design-Daily-Remaining": String(DAILY_IP_LIMIT - reservation.successful_designs)
    });

    return new Response(imageBytes, { status: 200, headers });
  } catch (error) {
    // Failed generations do not consume the user's daily design allowance.
    await env.DB.prepare(
      `UPDATE design_daily_usage
       SET successful_designs = CASE WHEN successful_designs > 0 THEN successful_designs - 1 ELSE 0 END
       WHERE ip_hash = ? AND usage_day = ?`
    ).bind(ipHash, day).run();

    return json({
      error: "AI generation is temporarily unavailable. Your daily design allowance has not been used.",
      code: "GENERATION_UNAVAILABLE"
    }, 503);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }
  return onRequestPost(context);
}
