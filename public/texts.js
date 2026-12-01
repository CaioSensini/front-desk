const email = "hello@cornerbikes.example";
const links = ["cornerbikes.example"];

export const en = {
  lang: "en", email, links,
  name: "Spoke",
  business: "Corner Bikes",
  open: "Ask the workshop",
  close: "Close",
  me: "You",
  send: "Send",
  placeholder: "Write your message",
  writing: "Writing...",
  hello: "Hi! I'm Spoke, from Corner Bikes. Ask me anything about the workshop, or tell me what your bicycle needs.",
  openEmail: "Open email",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy",
  // Keep this line. People have the right to know, and Anthropic's usage policy requires it.
  notice: "Automated answers, by AI. Privacy",
  privacy: "Answers may contain mistakes. An external AI provider processes the conversation and this site does not store it. To prevent abuse, a code made from your network address is kept for up to a day. Please do not send personal data.",
  errors: {
    slow: "A little too fast for me. Wait a minute and send it again.",
    visitor: `That's it for today on my side. You can write to ${email}`,
    day: `I'm done for today. You can write to ${email}`,
    long: `This conversation got long. Reload the page to start another one, or write to ${email}`,
    off: `I could not answer now. You can write to ${email}`,
  },
};

export const pt = {
  lang: "pt", email, links,
  name: "Spoke",
  business: "Corner Bikes",
  open: "Pergunte à oficina",
  close: "Fechar",
  me: "Você",
  send: "Enviar",
  placeholder: "Escreva sua mensagem",
  writing: "Escrevendo...",
  hello: "Oi! Sou o Spoke, da Corner Bikes. Pergunte o que quiser sobre a oficina ou me conte o que a sua bicicleta precisa.",
  openEmail: "Abrir e-mail",
  copy: "Copiar",
  copied: "Copiado",
  copyFailed: "Não deu para copiar",
  // Mantenha esta linha. A pessoa tem o direito de saber, e a política de uso da Anthropic exige.
  notice: "Respostas automáticas, por IA. Privacidade",
  privacy: "As respostas podem ter erros. Um provedor externo de IA processa a conversa e este site não a guarda. Para evitar abuso, um código feito a partir do seu endereço de rede fica guardado por até um dia. Não envie dados pessoais.",
  errors: {
    slow: "Rápido demais para mim. Espere um minuto e envie de novo.",
    visitor: `Por hoje cheguei ao meu limite com você. Pode escrever para ${email}`,
    day: `Por hoje eu encerrei. Pode escrever para ${email}`,
    long: `Esta conversa ficou longa. Recarregue a página para começar outra ou escreva para ${email}`,
    off: `Não consegui responder agora. Pode escrever para ${email}`,
  },
};
