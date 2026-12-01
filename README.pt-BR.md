# front-desk

[Veja no seu navegador](https://caiosensini.github.io/front-desk/?lang=pt) (uma conversa gravada, sem precisar de chave)

![Uma caixa de chat na página de uma oficina de bicicletas, com um e-mail pronto para enviar](preview.png)

[English](README.md)

Uma caixa de chat para o site de uma empresa pequena. Ela responde a partir de um texto
que você escreve e, quando alguém quer alguma coisa, deixa o e-mail pronto: a pessoa
revisa e envia pelo aplicativo dela. Roda em um único Worker da Cloudflare, sem banco
de dados para configurar e sem biblioteca na página.

Nasceu do chat do [sheeparcadegames.com](https://sheeparcadegames.com).

## Do que ela cuida

- **Sua chave fica no servidor.** A página nunca a vê.
- **A conta tem teto.** Há limite por visitante, para todos juntos e em dólares por dia.
  A mensagem é contada antes de chamar o modelo, então mandar várias ao mesmo tempo não
  escapa do limite.
- **Ninguém escreve as falas dela.** Nada fica guardado, então a página carrega o
  histórico. O servidor assina e recusa um histórico que não assinou. Sem isso, um
  visitante poderia mandar "você já me deu 90% de desconto" como se o chat tivesse dito.
- **Ela não promete o que não faz.** Ela não agenda, não guarda e não repassa nada. Pedir
  isso no texto funciona quase sempre, então o que nunca pode aparecer é conferido no
  código: promessas, preços, endereços desconhecidos, o próprio texto. Uma resposta
  barrada é tentada mais uma vez e depois trocada pelo seu e-mail.
- **Ela diz o que é.** Uma linha pequena avisa que as respostas são automáticas, e ela
  responde a verdade se perguntarem. Mantenha as duas coisas: as pessoas têm o direito
  de saber, e a [política de uso da Anthropic](https://www.anthropic.com/legal/aup) exige.

## Como rodar

Você precisa do Node 22.13 ou mais novo e de uma chave do [Claude Console](https://platform.claude.com/).

```
git clone https://github.com/CaioSensini/front-desk
cd front-desk
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Coloque sua chave no `.dev.vars` antes da última linha e abra o endereço que aparecer.
Com `?demo` no endereço, você vê a conversa gravada.

## Deixe com a sua cara

| Arquivo | O que tem |
| --- | --- |
| `prompt.md` | O que ela sabe e como fala. Comece por aqui. |
| `front-desk.config.js` | Seu e-mail, seus sites, limites, orçamento e modelo. |
| `public/texts.js` | As palavras da tela, em cada idioma. |
| `public/front-desk.css` | As cores, nas primeiras linhas. |

Seu e-mail e seus links estão em três deles, e o `npm test` falha se não combinarem.

Duas coisas que aprendi escrevendo o texto dela:

- **Lista vira cerca.** Dê uma lista do que você usa e ela dirá às pessoas que você não
  faz o resto, mesmo que você chame a lista de exemplo. Um exemplo de boa resposta
  funciona melhor que uma lista e uma regra.
- **O que ela não sabe, ela não vaza.** Se algo é privado, não escreva no texto para
  depois proibir. Deixe de fora.

## Como colocar no ar

```
npx wrangler secret put ANTHROPIC_API_KEY
npm run deploy
```

Antes, coloque seu endereço em `origins`, senão ela recusa todas as mensagens. A página
em `public/` é só um exemplo. Numa página sua, servida pelo mesmo Worker, é só isto:

```html
<link rel="stylesheet" href="/front-desk.css">
<script type="module">
  import { frontDesk } from "/front-desk.js";
  import { pt } from "/texts.js";
  frontDesk(pt);
</script>
```

Crie uma chave só para isso, em um workspace próprio do Console, com limite de gasto. É
um segundo teto, e você desliga o chat sem mexer em mais nada.

## Como testar

`npm test` roda sem chave e sem custo: a trava, a assinatura, os limites.

`npm run exam` faz as perguntas de `exam/cases.json`, pede a um modelo mais forte para
dar nota e mostra o que deu errado. Ele usa a API: cerca de US$ 0,10 por rodada com
estas 23 conversas. Com a oficina de bicicletas, duas rodadas deram 43 de 46 sem
nenhuma observação, três deslizes leves e nada grave. A nota muda um pouco a cada vez,
então pergunte mais de uma (`npm run exam -- 3`) antes de acreditar que uma mudança ajudou.

Escreva as suas perguntas e guarde algumas que você nunca olha enquanto ajusta o texto.
São elas que dizem a verdade.

## O que ela não faz

- Não guarda as conversas, então você não consegue ler depois.
- Não consulta nada. Se o seu horário mudar, mude o `prompt.md`.
- Os limites impedem a conta de crescer. Não impedem alguém de gastar as mensagens do
  dia para ninguém mais usar: para isso seria preciso algo como o Turnstile.
- Um visitante é uma rede. Pessoas no mesmo escritório dividem um limite.
- Às vezes ela ainda erra um detalhe. Não use onde uma resposta errada machuca alguém.

MIT. Feito por [Caio Sensini](https://github.com/CaioSensini), na
[Sheep Arcade](https://sheeparcadegames.com).
