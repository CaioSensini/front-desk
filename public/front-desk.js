// The chat box. No library. Nothing is stored: closing the page erases the conversation.
const ADDRESS = /https:\/\/[^\s)]+|[\w.+-]+@[\w-]+(?:\.\w+)+/g;

function el(tag, props = {}, ...kids) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

// Answers are plain text. An address becomes a link only if it is yours.
function linked(text, t) {
  const out = [];
  let at = 0;
  for (const match of text.matchAll(ADDRESS)) {
    const found = match[0].replace(/[.,;:!?]+$/, "");
    const mail = found === t.email;
    if (!mail && !t.links.some((host) => found === `https://${host}` || found.startsWith(`https://${host}/`))) continue;
    out.push(text.slice(at, match.index), el("a", { href: mail ? `mailto:${found}` : found, textContent: found.replace("https://", "") }));
    at = match.index + found.length;
  }
  return [...out, text.slice(at)];
}

async function askServer(turn) {
  try {
    const response = await fetch("/api/front-desk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(turn),
      signal: AbortSignal.timeout(70_000),
    });
    return await response.json();
  } catch {
    return { error: "off" };
  }
}

// t: the texts, see texts.js. ask: how to get an answer, so a demo can work without a server.
export function frontDesk(t, ask = askServer) {
  let history = [];
  let token;
  let busy = false;

  const log = el("div", { className: "fd-log" });
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  const input = el("textarea", { rows: 1, maxLength: 800, placeholder: t.placeholder });
  input.setAttribute("aria-label", t.placeholder);
  const send = el("button", { type: "submit", className: "fd-main", textContent: t.send });
  const form = el("form", { className: "fd-form" }, input, send);
  const close = el("button", { type: "button", className: "fd-quiet", textContent: t.close });
  const title = el("strong", { id: "fd-title", textContent: t.name });
  const panel = el(
    "section",
    { className: "fd-panel", id: "front-desk", hidden: true },
    el("div", { className: "fd-head" }, el("div", {}, title, el("span", { textContent: t.business })), close),
    log,
    form,
    el("details", { className: "fd-note" }, el("summary", { textContent: t.notice }), el("p", { textContent: t.privacy })),
  );
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "fd-title");
  const open = el("button", { type: "button", className: "fd-open", textContent: t.open });
  open.setAttribute("aria-expanded", "false");
  open.setAttribute("aria-controls", "front-desk");
  document.body.append(open, panel);

  function say(who, ...content) {
    const name = el("span", { className: "fd-who", textContent: who === "me" ? t.me : t.name });
    const line = el("div", { className: `fd-line fd-${who}` }, name, el("p", {}, ...content));
    log.append(line);
    top(line);
    return line;
  }

  function top(line) {
    log.scrollTop = Math.max(0, line.offsetTop - log.offsetTop - 12);
  }

  function card(draft) {
    const status = el("span", { className: "fd-status" });
    status.setAttribute("role", "status");
    const copy = el("button", { type: "button", className: "fd-quiet", textContent: t.copy });
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(`${t.email}\n${draft.subject}\n\n${draft.body}`);
        status.textContent = t.copied;
      } catch {
        status.textContent = t.copyFailed;
      }
    };
    const href = `mailto:${t.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`;
    const mail = el("a", { className: "fd-main", href, textContent: t.openEmail });
    const actions = el("div", { className: "fd-actions" }, mail, copy, status);
    log.append(el("div", { className: "fd-draft" }, el("strong", { textContent: draft.subject }), el("p", { textContent: draft.body }), actions));
  }

  function show(on) {
    panel.hidden = !on;
    open.hidden = on;
    open.setAttribute("aria-expanded", String(on));
    if (!on) return open.focus();
    if (!log.childElementCount) say("it", t.hello);
    input.focus();
  }

  function grow() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight + 2, 130)}px`;
  }

  async function submit(message) {
    if (!message || busy) return;
    busy = send.disabled = true;
    input.value = "";
    grow();
    say("me", message);
    const wait = say("it", t.writing);
    wait.classList.add("fd-wait");
    const result = await ask({ message, history, token, lang: t.lang });
    wait.remove();
    if (result.error) {
      if (result.error === "slow") input.value = message;
      const kind = history.length >= 40 ? "long" : result.error;
      say("it", ...linked(t.errors[kind] ?? t.errors.off, t));
    } else {
      ({ history, token } = result);
      const line = say("it", ...linked(result.reply, t));
      if (result.draft) card(result.draft);
      top(line);
    }
    busy = send.disabled = false;
    grow();
    if (!panel.hidden) input.focus();
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    submit(input.value.trim());
  };
  input.oninput = grow;
  input.onkeydown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  };
  open.onclick = () => show(true);
  close.onclick = () => show(false);
  panel.onkeydown = (event) => {
    if (event.key === "Escape") show(false);
  };
  return { show, submit };
}
