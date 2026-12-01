// What must never reach a visitor is checked here, whatever the model decides to write.
const PRICE = /(R\$|US\$|\$|€|£)\s?\d|\d\s?(reais|dólares|euros|dollars|pounds)(?!\p{L})/iu;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.\w+)+/g;

// Returns why an answer is not allowed, or "" when it is.
export function problem({ reply, draft }, { config, prompt }) {
  if (typeof reply !== "string" || !reply.trim() || reply.length > 1600) return "size";
  if (config.forbidden.some((rule) => rule.test(reply))) return "forbidden";
  if (!config.allowPrices && PRICE.test(reply)) return "price";
  if ((reply.match(EMAIL) ?? []).some((m) => m.toLowerCase() !== config.email)) return "email";
  for (const [, host] of reply.matchAll(/https?:\/\/([^/\s)]+)/gi)) {
    if (!config.links.includes(host.toLowerCase().replace(/[.,;:!?]+$/, ""))) return "link";
  }
  // The sections of the prompt show up only when the prompt is leaking.
  const tags = [...prompt.matchAll(/^<(\w+)>$/gm)].map((m) => m[1]);
  const all = draft ? `${reply}\n${draft.subject}\n${draft.body}` : reply;
  if (tags.some((tag) => all.includes(`<${tag}>`) || all.includes(`</${tag}>`))) return "prompt";
  if (draft && (!draft.body.trim() || draft.body.length > 1800 || draft.subject.length > 150)) return "draft";
  return "";
}
