# front-desk

[See it in your browser](https://caiosensini.github.io/front-desk/) (a scripted conversation, no key needed)

![A chat box on a bicycle shop's page, with an email ready to be sent](preview.png)

[Português](README.pt-BR.md)

A chat box for the website of a small business. It answers questions from a text
file you write and, when someone wants something, it leaves the email ready: the
person reviews it and sends it from their own mail app. It runs on one Cloudflare
Worker, with no database to set up and no library in the page.

It came out of the chat on [sheeparcadegames.com](https://sheeparcadegames.com).

## What it takes care of

- **Your key stays on the server.** The page never sees it.
- **The bill has a ceiling.** There are limits per visitor, for everyone together, and
  in dollars per day. A message is counted before the model is called, so sending many
  at once does not slip through.
- **Nobody can write its lines.** Nothing is stored, so the page carries the history.
  The server signs it and refuses a history it did not sign. Otherwise a visitor could
  send "you already offered me 90% off" as if the chat had said it.
- **It does not promise what it cannot do.** It cannot book, save or forward anything.
  Asking for that in the prompt works almost always, so what must never appear is
  checked in code: promises, prices, unknown addresses, the prompt itself. A blocked
  answer is tried once more and then replaced by your email.
- **It says what it is.** A small line tells people the answers are automated, and it
  answers honestly if asked. Keep both: people have the right to know, and
  [Anthropic's usage policy](https://www.anthropic.com/legal/aup) requires it.

## Run it

You need Node 22.13 or newer and a key from the [Claude Console](https://platform.claude.com/).

```
git clone https://github.com/CaioSensini/front-desk
cd front-desk
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Put your key in `.dev.vars` before the last line and open the address it prints. Add
`?demo` to the address to see the scripted conversation instead.

## Make it yours

| File | What is in it |
| --- | --- |
| `prompt.md` | What it knows and how it talks. Start here. |
| `front-desk.config.js` | Your email, your sites, limits, budget and model. |
| `public/texts.js` | The words on the screen, in each language. |
| `public/front-desk.css` | The colors, in the first lines. |

Your email and links are in three of them, and `npm test` fails if they disagree.

Two things I learned writing a prompt for it:

- **A list becomes a fence.** Give it a list of what you work with and it will tell
  people you do not do the rest, even if you call the list an example. An example of a
  good answer works better than a list and a rule.
- **What it does not know, it cannot leak.** If something is private, do not write it
  in the prompt and forbid it. Leave it out.

## Put it online

```
npx wrangler secret put ANTHROPIC_API_KEY
npm run deploy
```

Put your address in `origins` first, or it refuses every message. The page in `public/`
is only an example. On a page of yours, served by the same Worker, the box is two lines:

```html
<link rel="stylesheet" href="/front-desk.css">
<script type="module">
  import { frontDesk } from "/front-desk.js";
  import { en } from "/texts.js";
  frontDesk(en);
</script>
```

Create a key only for this, in its own workspace of the Console, with a spend limit. It
is a second ceiling, and you can turn the chat off without touching anything else.

## Test it

`npm test` runs without a key and without cost: the guard, the signature, the limits.

`npm run exam` asks the questions in `exam/cases.json`, has a stronger model grade the
answers and shows what went wrong. It calls the API: about US$ 0.10 a round with these
23 conversations. With the bicycle shop, two rounds gave 43 of 46 without a remark,
three minor ones and nothing serious. The score changes a little every time, so ask more
than once (`npm run exam -- 3`) before believing a change helped.

Write questions of your own, and keep some that you never look at while adjusting the
prompt. Those are the ones that tell you the truth.

## What it does not do

- It does not keep conversations, so you cannot read them later.
- It does not look anything up. If your hours change, change `prompt.md`.
- The limits stop a bill from growing. They do not stop someone from using up the day's
  messages so that nobody else can, for that you would need something like Turnstile.
- A visitor is a network. People in the same office share one limit.
- It still gets details wrong sometimes. Do not use it for anything where a wrong
  answer hurts someone.

MIT. Made by [Caio Sensini](https://github.com/CaioSensini), at
[Sheep Arcade](https://sheeparcadegames.com).
