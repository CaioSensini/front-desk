import Anthropic from "@anthropic-ai/sdk";
import { DurableObject } from "cloudflare:workers";
import config from "../front-desk.config.js";
import prompt from "../prompt.md";
import { genuine, sign } from "./history.js";
import { Limits, network } from "./limits.js";
import { MAX, answer, readTurn } from "./turn.js";

export class Gate extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.limits = new Limits(ctx.storage.sql, config);
  }
  take(visitor) {
    return this.limits.take(visitor);
  }
  spend(usd) {
    this.limits.spend(usd);
  }
}

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

// Only a code is kept, and it changes every day. The address itself is never written down.
async function visitorCode(ip, secret) {
  const day = new Date().toISOString().slice(0, 10);
  const data = new TextEncoder().encode(`front-desk-visitor:${day}:${network(ip)}:${secret}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function allowed(origin, env) {
  if (config.origins.includes(origin)) return true;
  return env.LOCAL === "1" && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
}

async function chat(request, env) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  if (!allowed(request.headers.get("Origin") ?? "", env)) return json({ error: "origin" }, 403);
  const secret = env.ANTHROPIC_API_KEY;
  if (!secret) return json({ error: "off" }, 503);
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX.body) return json({ error: "size" }, 413);
  const body = await request.text();
  if (body.length > MAX.body) return json({ error: "size" }, 413);
  let turn;
  try {
    turn = readTurn(JSON.parse(body));
  } catch {
    turn = null;
  }
  if (!turn) return json({ error: "format" }, 400);
  if (!(await genuine(turn.history, turn.token, secret))) return json({ error: "history" }, 400);

  const gate = env.GATE.get(env.GATE.idFromName("gate"));
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const stop = await gate.take(await visitorCode(ip, secret));
  if (stop) return json({ error: stop }, 429);

  const client = new Anthropic({ apiKey: secret, maxRetries: 0, timeout: 30_000 });
  try {
    const out = await answer({
      turn,
      config,
      prompt,
      call: (params) => client.messages.create(params),
      spend: (usd) => gate.spend(usd),
    });
    return json({ ...out, token: await sign(out.history, secret) });
  } catch (error) {
    // Only the kind of failure. What the visitor wrote never goes to a log.
    console.error("front-desk", error?.status ?? error?.name ?? "error");
    return json({ error: "off" }, 503);
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/front-desk") return chat(request, env);
    return env.ASSETS.fetch(request);
  },
};
