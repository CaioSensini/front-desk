// One turn of the conversation. Nothing is stored, and the model call is passed in.
import { problem } from "./guard.js";

export const MAX = { message: 800, turns: 20, body: 60_000 };

const text = { type: "string" };
const draft = { type: "object", additionalProperties: false, required: ["subject", "body"], properties: { subject: text, body: text } };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "draft"],
  properties: { reply: text, draft: { anyOf: [{ type: "null" }, draft] } },
};

export function cost(usage, price) {
  const total =
    (usage.input_tokens ?? 0) * price.input +
    (usage.output_tokens ?? 0) * price.output +
    (usage.cache_creation_input_tokens ?? 0) * price.cacheWrite +
    (usage.cache_read_input_tokens ?? 0) * price.cacheRead;
  return total / 1e6;
}

export function readTurn(data) {
  if (!data || typeof data !== "object") return null;
  const { message, history = [], token, lang } = data;
  if (typeof message !== "string" || !message.trim() || message.length > MAX.message) return null;
  if (!Array.isArray(history) || history.length % 2 || history.length > MAX.turns * 2) return null;
  if (!history.every((h) => typeof h === "string")) return null;
  return { message: message.trim(), history, token, lang };
}

// call(params) returns a Messages API response. spend(usd) hears about every call, also the rejected ones.
export async function answer({ turn, config, prompt, call, spend }) {
  const messages = [...turn.history, turn.message].map((content, i) => ({ role: i % 2 ? "assistant" : "user", content }));
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await call({
      model: config.model.id,
      max_tokens: 3000,
      // The prompt is the same in every request. Cached, it costs a fraction.
      system: [{ type: "text", text: prompt, cache_control: { type: "ephemeral" } }],
      output_config: { effort: config.model.effort, format: { type: "json_schema", schema: SCHEMA } },
      messages,
    });
    await spend(cost(response.usage, config.model.price));
    if (response.stop_reason !== "end_turn") continue;
    let out;
    try {
      out = JSON.parse(response.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
    } catch {
      continue;
    }
    if (!problem(out, { config, prompt })) return finish(turn, out);
  }
  const reply = config.sorry[turn.lang] ?? Object.values(config.sorry)[0];
  return { ...finish(turn, { reply, draft: null }), fallback: true };
}

const finish = (turn, out) => ({ ...out, history: [...turn.history, turn.message, JSON.stringify(out)] });
