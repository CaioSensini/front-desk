// Everything you need to change lives here and in prompt.md.
export default {
  // Where the ready email goes. The only address an answer may show.
  email: "hello@cornerbikes.example",

  // Sites that may call your Worker.
  origins: ["https://cornerbikes.example", "https://www.cornerbikes.example"],

  // Addresses an answer may link to. Anything else is blocked.
  links: ["cornerbikes.example"],

  // Shown when the model cannot give an answer that passes the guard, by page language.
  sorry: {
    en: "Nina can help you best with that one: hello@cornerbikes.example",
    pt: "Essa a Nina te responde melhor: hello@cornerbikes.example",
  },

  // Set to true if your prompt.md has prices and the answers may say them.
  allowPrices: false,

  // Things an answer must never say. These are about promises the chat cannot keep.
  forbidden: [
    /(?<!\p{L})(I('ve| have) (noted|sent|forwarded|booked|scheduled)|I('ll| will) (forward|send|pass|book|schedule))(?!\p{L})/iu,
    /(?<!\p{L})(anotei|anotado|agendei|encaminhei|vou (passar|repassar|encaminhar|enviar|mandar|anotar|agendar))(?!\p{L})/iu,
  ],

  // Messages. A visitor is a home network, and nobody's address is stored.
  limits: { visitorPerMinute: 8, visitorPerDay: 50, everyonePerMinute: 20, everyonePerDay: 300 },

  // The chat stops for the day when it has spent this much, in US$.
  dailyBudget: 3,

  // Prices in US$ per million tokens. If you change the model, change them too.
  model: {
    id: "claude-sonnet-5-5",
    effort: "low",
    price: { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  },
};
