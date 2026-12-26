<h1><img src="src/app/icon.svg" width="30" alt=""> Spendtrail</h1>

[![CI](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml/badge.svg)](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml)

> **In English:** Spendtrail is an open source web app that imports Brazilian bank statements (OFX and CSV), sorts spending into categories and shows what each month cost and what changed. It runs on your own computer, so real statements never leave it. The public version only opens a demo with made-up data. Built with Next.js, TypeScript, PostgreSQL and Prisma. The interface is in Brazilian Portuguese.

O extrato do banco é uma lista de descrições confusas, como `COMPRA CARTAO 1234 MERCADO XYZ`. O Spendtrail lê esse arquivo e responde três perguntas: quanto o mês custou, para onde foi o dinheiro e o que mudou desde o mês anterior.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/painel-escuro.png">
  <img src="docs/painel-claro.png" alt="Painel de março: total gasto, barra com entradas, gastos e saldo, trilha com um quadrado por compra, mapa de categorias e lista de transações">
</picture>

_Todos os dados das imagens são inventados._

**Demonstração no ar:** [ESCREVER: link, depois de publicar]

## Por que existe

[ESCREVER: o que me incomodava no extrato do meu banco e o que eu usava antes.]

[ESCREVER: o que eu queria aprender ou mostrar com este projeto.]

## O que faz

- **Importa OFX e CSV** nos formatos dos bancos brasileiros: vírgula decimal, dia/mês/ano, UTF-8 ou Latin-1. No CSV, sugere as colunas e deixa trocar.
- **Não repete transações**, mas mantém duas compras iguais no mesmo dia. Dá para desfazer uma importação inteira.
- **Aponta os erros por linha** e importa o resto do arquivo.
- **Categoriza por palavra-chave.** Ao corrigir uma compra, você pode criar uma regra para as próximas.
- **Deixa de fora** pagamento de fatura e transferência entre contas próprias, para não contar o mesmo gasto duas vezes.
- **Compara com o mês anterior** até o mesmo dia, quando o mês ainda não acabou.

A assinatura do painel é a **trilha**: um quadrado por compra, na ordem em que aconteceu, com a área proporcional ao valor.

<p>
  <img src="docs/celular-painel.png" width="260" alt="Painel no celular, com a navegação no pé da tela">
  <img src="docs/celular-regra.png" width="260" alt="Oferta para criar uma regra depois de corrigir a categoria de uma compra">
  <img src="docs/celular-regras.png" width="260" alt="Tela de regras com um campo para testar uma descrição do extrato">
</p>

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo.

```bash
git clone https://github.com/oguiaq/spendtrail.git
cd spendtrail
npm install
npm run local
```

Abra <http://localhost:3000>. Esse comando sobe um PostgreSQL embutido e guarda os dados na pasta `.data`, que nunca vai para o repositório. Para experimentar sem usar o seu extrato, importe um arquivo de [`examples/`](examples) ou abra a demonstração.

### Com Docker

```bash
docker compose up --build
```

<details>
<summary>Para desenvolver com o banco do Docker</summary>

```bash
cp .env.example .env
docker compose up -d db
npm run db:deploy
npm run dev
```

</details>

### Testes

| Comando                    | O que verifica                                                             |
| -------------------------- | -------------------------------------------------------------------------- |
| `npm test`                 | Leitura de arquivos, duplicatas, regras e cálculos                         |
| `npm run test:integration` | Gravação no PostgreSQL. Sem `TEST_DATABASE_URL`, usa o embutido            |
| `npm run test:e2e`         | O app no navegador, no computador e no celular, e a acessibilidade com axe |
| `npm run lint`             | Regras de código e a separação entre núcleo e interface                    |
| `npm run typecheck`        | Tipos                                                                      |

Antes do primeiro teste no navegador, rode `npx playwright install chromium`. O GitHub Actions roda tudo isso a cada push e ainda testa o Docker Compose.

## Arquitetura

```mermaid
flowchart LR
  local["Telas com dados reais<br/>src/app/(local)"] --> views["Componentes<br/>src/components"]
  demo["Demonstração<br/>src/app/demo"] --> views
  views --> core["Núcleo: funções puras<br/>src/core"]
  local --> server["Servidor<br/>src/server"]
  server --> core
  server --> db[("PostgreSQL")]
  demo --> data["Dados inventados<br/>src/demo"]
  data --> core
```

As setas mostram quem depende de quem.

- **O núcleo não conhece ninguém.** Leitura de arquivos, categorização e cálculos são funções puras, testadas sem navegador nem banco. O lint impede que `src/core` importe interface, framework ou banco.
- **As telas não sabem de onde vêm os dados.** No uso local, vêm do banco. Na demonstração, ficam na memória do navegador.
- **Um formato novo entra em um lugar só.** Ele devolve transações ou uma tabela, e é registrado em [`formats/index.ts`](src/core/import/formats/index.ts). O resto do app não muda.

## Decisões

| Decisão                                   | Motivo                                                                                                                     | O que custa                                                                     |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Valores em centavos inteiros              | Ponto flutuante erra soma de dinheiro                                                                                      | Ler e formatar trabalham com o texto do número                                  |
| Data como texto, sem hora                 | Um fuso horário não pode mudar a compra de dia                                                                             | Conversão própria na borda do banco                                             |
| Duplicata pela ocorrência                 | Conta, data, valor, descrição e posição entre as iguais formam a chave. O código do OFX não serve: nem todo banco o mantém | O mesmo gasto com outro texto vira "parecido", e a pessoa decide                |
| Regra da pessoa antes da pronta           | Quem usa sabe mais do que uma lista genérica. Em cada grupo, vence a palavra mais longa                                    | Uma regra curta demais pode pegar compras a mais. A tela de regras deixa testar |
| Correção à mão nunca é desfeita           | Uma regra nova não pode apagar uma escolha                                                                                 | Para seguir a regra, essa compra precisa ser corrigida de novo                  |
| Todas as transações carregadas na memória | Um app de uma pessoa tem poucos milhares de linhas, e as mesmas funções servem ao banco e à demonstração                   | Com dezenas de milhares, a soma teria que ir para o banco                       |
| Área proporcional ao valor                | O lado do quadrado é a raiz do valor. Com o lado igual ao valor, o dobro pareceria o quádruplo                             | Área é menos precisa que comprimento, por isso o valor sempre aparece escrito   |

O TypeScript está na versão 6 e o Prisma na 7 porque as seguintes ainda não funcionam com o lint do Next e com o cliente do Prisma. Os `overrides` do `package.json` forçam versões corrigidas de dois pacotes que o Prisma traz.

### O que ficou de fora

- Estornos contam como entrada, não como desconto na categoria.
- As categorias são fixas.
- Uma parcela conta no mês em que aparece na fatura.

## Privacidade

O app não tem login, então também não aceita dados reais na internet. A versão publicada só abre a demonstração: sem `DATABASE_URL`, na Vercel ou com `DEMO_ONLY=true`, a importação some e o servidor se recusa a abrir o banco.

No uso local, o app e o banco só aceitam conexões do seu próprio computador. O `.gitignore` bloqueia arquivos OFX e CSV fora de `examples/`, que só tem dados inventados.

## Próximos passos

- Login, para uso por mais de uma pessoa
- Conexão direta com os bancos pelo Open Finance
- Leitura de extratos em PDF
- App de celular
- Sugestão de categoria com IA

## Licença

[MIT](LICENSE)
