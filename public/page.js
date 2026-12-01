import { demo } from "./demo.js";
import { frontDesk } from "./front-desk.js";
import * as texts from "./texts.js";

const query = new URLSearchParams(location.search);
const lang = (query.get("lang") ?? navigator.language).startsWith("pt") ? "pt" : "en";
document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
for (const node of document.querySelectorAll("[data-pt]")) if (lang === "pt") node.textContent = node.dataset.pt;

// GitHub Pages has no server, so there the conversation is scripted.
if (query.has("demo") || location.hostname.endsWith(".github.io")) {
  const { asks, ask } = demo(lang);
  const box = frontDesk(texts[lang], ask);
  const next = document.querySelector("#next");
  let step = 0;
  next.parentElement.hidden = false;
  const label = () => (next.textContent = asks[step] ?? "");
  label();
  next.onclick = async () => {
    next.disabled = true;
    box.show(true);
    await box.submit(asks[step++]);
    next.disabled = false;
    next.hidden = step >= asks.length;
    label();
  };
} else {
  frontDesk(texts[lang]);
}
