// A scripted conversation, so the box can be seen without a server or a key. No model answers here.
const script = {
  en: {
    asks: ["Do you fix electric bikes?", "The brake squeaks and the battery is fine", "How much is it?", "Are you a person?"],
    answers: [
      { reply: "We do, electric bicycles are part of what the workshop takes care of. What is yours doing?" },
      { reply: "Got it, a squeaking brake on an electric bicycle. Is it the front one, the rear one or both?" },
      {
        reply: "Nina gives the price after hearing about the bicycle. The email is ready below, you just review it and send it.",
        draft: { subject: "Electric bicycle: squeaking brake", body: "Hi Nina,\n\nI have an electric bicycle and the brake squeaks.\nThe battery is fine.\nI would like to know the price and the next step.\n\nName: " },
      },
      { reply: "No, I'm a virtual assistant that uses artificial intelligence. Nina answers the email, if you prefer a person: hello@cornerbikes.example" },
    ],
    end: "That is where the demo ends. With your own server and your own prompt, it goes on.",
  },
  pt: {
    asks: ["Vocês arrumam bicicleta elétrica?", "O freio faz barulho, a bateria está boa", "Quanto fica?", "Você é uma pessoa?"],
    answers: [
      { reply: "Arrumamos, bicicleta elétrica faz parte do que a oficina cuida. O que a sua está fazendo?" },
      { reply: "Entendi, freio fazendo barulho numa bicicleta elétrica. É o da frente, o de trás ou os dois?" },
      {
        reply: "O preço quem passa é a Nina, depois de saber da bicicleta. O e-mail ficou pronto abaixo, é só revisar e enviar.",
        draft: { subject: "Bicicleta elétrica: freio com barulho", body: "Oi, Nina!\n\nTenho uma bicicleta elétrica e o freio faz barulho.\nA bateria está boa.\nQueria saber o preço e o próximo passo.\n\nNome: " },
      },
      { reply: "Não, sou um atendente virtual com inteligência artificial. Quem responde o e-mail é a Nina, se preferir uma pessoa: hello@cornerbikes.example" },
    ],
    end: "A demonstração termina aqui. Com o seu servidor e o seu texto, ela continua.",
  },
};

export function demo(lang) {
  const { asks, answers, end } = script[lang];
  let step = 0;
  return {
    asks,
    async ask({ message, history }) {
      await new Promise((done) => setTimeout(done, 700));
      const out = answers[step++] ?? { reply: end };
      return { draft: null, ...out, history: [...history, message, out.reply] };
    },
  };
}
