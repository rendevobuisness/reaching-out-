const cors = {
  "Access-Control-Allow-Origin": "https://wadietaghzouti20-dot.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
  "Vary": "Origin"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
function digits(value) { return String(value || "").replace(/\D/g, ""); }
function clean(value, max = 180) { return String(value || "").trim().slice(0, max); }
async function validMetaSignature(request, env, rawBody) {
  const signature = request.headers.get("X-Hub-Signature-256") || "";
  if (!env.META_APP_SECRET || !signature.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.META_APP_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody)));
  const hex = Array.from(digest, b => b.toString(16).padStart(2, "0")).join("");
  return signature.slice(7) === hex;
}
function authorized(request, env) {
  const supplied = request.headers.get("X-Admin-Key") || "";
  return Boolean(env.ADMIN_KEY && supplied.length === env.ADMIN_KEY.length && supplied === env.ADMIN_KEY);
}
async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  // Meta webhook verification and STOP/UNSUBSCRIBE handling.
  if (url.pathname === "/webhook" && request.method === "GET") {
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");
    return mode === "subscribe" && token && token === env.WA_VERIFY_TOKEN
      ? new Response(challenge, { status: 200 })
      : new Response("Forbidden", { status: 403 });
  }
  if (url.pathname === "/webhook" && request.method === "POST") {
    const rawBody = await request.text();
    if (!await validMetaSignature(request, env, rawBody)) return json({ error: "Invalid Meta webhook signature" }, 401);
    let payload;
    try { payload = JSON.parse(rawBody); } catch { return json({ error: "Invalid JSON" }, 400); }
    const messages = (payload.entry || []).flatMap(e => e.changes || []).flatMap(c => c.value?.messages || []);
    for (const message of messages) {
      const body = clean(message.text?.body, 100).toUpperCase();
      if (["STOP", "UNSUBSCRIBE", "CANCEL", "QUIT"].includes(body)) {
        const phone = digits(message.from);
        if (phone) {
          await env.DB.prepare("INSERT OR IGNORE INTO wa_optouts(phone, created_at) VALUES(?, datetime('now'))").bind(phone).run();
          await env.DB.prepare("UPDATE wa_queue SET status='opted_out', updated_at=datetime('now') WHERE phone=? AND status='queued'").bind(phone).run();
        }
      }
    }
    return json({ received: true });
  }

  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (url.pathname === "/health" && request.method === "GET") return json({ ok: true, service: "Reaching Out WhatsApp queue" });

  if (url.pathname === "/queue" && request.method === "POST") {
    const payload = await request.json().catch(() => ({}));
    const contacts = Array.isArray(payload.contacts) ? payload.contacts.slice(0, 100) : [];
    if (!contacts.length) return json({ error: "No contacts supplied" }, 400);
    let queued = 0, rejected = 0;
    for (const c of contacts) {
      const phone = digits(c.phone);
      if (c.consent !== true || !clean(c.consent_source, 500) || phone.length < 10 || phone.length > 15) { rejected++; continue; }
      const optedOut = await env.DB.prepare("SELECT phone FROM wa_optouts WHERE phone=?").bind(phone).first();
      if (optedOut) { rejected++; continue; }
      const result = await env.DB.prepare(
        "INSERT OR IGNORE INTO wa_queue(phone,business,niche,city,consent_source,status,created_at,updated_at) VALUES(?,?,?,?,?,'queued',datetime('now'),datetime('now'))"
      ).bind(phone, clean(c.business), clean(c.niche), clean(c.city), clean(c.consent_source, 500)).run();
      if (result.meta?.changes) queued++;
    }
    return json({ queued, rejected });
  }

  if (url.pathname === "/status" && request.method === "GET") {
    const result = await env.DB.prepare("SELECT id,phone,business,status,attempts,error,created_at,sent_at FROM wa_queue ORDER BY id DESC LIMIT 50").all();
    return json({ items: result.results || [] });
  }

  return json({ error: "Not found" }, 404);
}

async function sendNext(env) {
  const item = await env.DB.prepare("SELECT * FROM wa_queue WHERE status='queued' ORDER BY id ASC LIMIT 1").first();
  if (!item) return;
  const optedOut = await env.DB.prepare("SELECT phone FROM wa_optouts WHERE phone=?").bind(item.phone).first();
  if (optedOut) {
    await env.DB.prepare("UPDATE wa_queue SET status='opted_out',updated_at=datetime('now') WHERE id=?").bind(item.id).run();
    return;
  }
  if (!env.WA_ACCESS_TOKEN || !env.WA_PHONE_NUMBER_ID || !env.WA_TEMPLATE_NAME || !env.GRAPH_API_VERSION) {
    await env.DB.prepare("UPDATE wa_queue SET status='failed',error='Missing WhatsApp Worker secrets',updated_at=datetime('now') WHERE id=?").bind(item.id).run();
    return;
  }
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: item.phone,
    type: "template",
    template: {
      name: env.WA_TEMPLATE_NAME,
      language: { code: env.WA_TEMPLATE_LANGUAGE || "en" },
      components: [{
        type: "body",
        parameters: [
          { type: "text", text: item.business || "your business" },
          { type: "text", text: item.niche || "your industry" },
          { type: "text", text: item.city || "your area" }
        ]
      }]
    }
  };
  try {
    const response = await fetch("https://graph.facebook.com/" + env.GRAPH_API_VERSION + "/" + env.WA_PHONE_NUMBER_ID + "/messages", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.WA_ACCESS_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error?.message || ("Meta API error " + response.status));
    await env.DB.prepare("UPDATE wa_queue SET status='sent',sent_at=datetime('now'),updated_at=datetime('now'),error=NULL WHERE id=?").bind(item.id).run();
  } catch (error) {
    const attempts = (item.attempts || 0) + 1;
    const status = attempts >= 3 ? "failed" : "queued";
    await env.DB.prepare("UPDATE wa_queue SET status=?,attempts=?,error=?,updated_at=datetime('now') WHERE id=?")
      .bind(status, attempts, clean(error.message, 500), item.id).run();
  }
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (error) { return json({ error: clean(error.message, 300) || "Internal error" }, 500); }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(sendNext(env));
  }
};
