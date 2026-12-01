// The history lives in the visitor's page. The signature keeps anyone from writing the chat's lines.
async function key(secret) {
  const raw = new TextEncoder().encode(`front-desk-history:${secret}`);
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const bytes = (history) => new TextEncoder().encode(JSON.stringify(history));

export async function sign(history, secret) {
  const mac = await crypto.subtle.sign("HMAC", await key(secret), bytes(history));
  return btoa(String.fromCharCode(...new Uint8Array(mac)));
}

export async function genuine(history, token, secret) {
  if (history.length === 0) return true;
  if (typeof token !== "string" || token.length > 100) return false;
  try {
    const mac = Uint8Array.from(atob(token), (c) => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", await key(secret), mac, bytes(history));
  } catch {
    return false;
  }
}
