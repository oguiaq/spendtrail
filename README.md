# Spendtrail

[![CI](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml/badge.svg)](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml)

> **In English:** Spendtrail is an open source web app that imports bank statements (OFX and CSV), sorts spending into categories and shows what changed since last month. It is built for Brazilian bank formats, and the interface is in Brazilian Portuguese. Work in progress.

O extrato do banco é uma lista de descrições confusas, como `COMPRA CARTAO 1234 MERCADO XYZ`. O Spendtrail lê esse arquivo e mostra quanto você gastou, com o quê e o que mudou em relação ao mês anterior.

![Tela inicial: o total de março, um mapa com os gastos por categoria e a lista de compras](docs/tela-inicial.png)

_Todos os dados da imagem são inventados._

## Andamento

O projeto está em construção, uma etapa por vez.

- [x] Base do projeto
- [ ] Importação de OFX e CSV
- [ ] Categorização automática
- [ ] Painel mensal
- [ ] Modo demonstração
- [ ] Publicação

## Como rodar

Com o [Docker](https://www.docker.com/products/docker-desktop/) instalado:

```bash
docker compose up --build
```

Depois, abra <http://localhost:3000>.

### Para desenvolver

Você precisa do Node.js 22.18 ou mais novo e do Docker, que roda o banco.

```bash
cp .env.example .env
npm install
docker compose up -d db
npm run db:deploy
npm run dev
```

| Comando                    | O que faz                                                        |
| -------------------------- | ---------------------------------------------------------------- |
| `npm test`                 | Testes de unidade                                                |
| `npm run test:integration` | Testes com o PostgreSQL, no banco de `TEST_DATABASE_URL`         |
| `npm run test:e2e`         | Testes no navegador (antes: `npx playwright install chromium`)   |
| `npm run lint`             | Regras de código, incluindo a separação entre núcleo e interface |
| `npm run typecheck`        | Checagem de tipos                                                |

Antes do primeiro teste de integração, rode `npm run db:deploy:test` para criar as tabelas no banco de testes.

## Arquitetura

```mermaid
flowchart LR
  app["Telas<br/>src/app e src/components"] --> core["Núcleo: funções puras<br/>src/core"]
  app --> demo["Dados de exemplo<br/>src/demo"]
  demo --> core
  server["Acesso ao banco<br/>src/server"] --> db[("PostgreSQL")]
```

As setas mostram quem depende de quem. O núcleo não depende de ninguém, por isso é testado sem navegador nem banco. As telas ainda não usam o banco: essa ligação chega com a importação.

## Decisões até aqui

- **Centavos inteiros.** Os valores nunca passam por ponto flutuante. Em troca, a leitura e a formatação trabalham com o texto do número.
- **Núcleo separado.** `src/core` só tem funções puras, e o lint impede que ele importe interface, framework ou banco.
- **Mapa de blocos na tela inicial.** Mostra proporção melhor do que uma lista, mas não a evolução no tempo, que terá um gráfico próprio no painel.
- **Cores verificadas.** As categorias se distinguem em qualquer par, inclusive para quem tem daltonismo, e o nome sempre acompanha a cor.
- **TypeScript 6 e Prisma 7.** As versões seguintes ainda não funcionam com o lint do Next e com o cliente do Prisma.
- **`overrides` no `package.json`.** O Prisma traz o `mysql2` e o `effect` em versões com falhas conhecidas. O projeto não usa MySQL, só força as versões corrigidas.

## Privacidade

O repositório nunca recebe extratos reais. O `.gitignore` bloqueia arquivos OFX e CSV fora de `examples/`, que só contém dados inventados. O app e o banco locais aceitam conexões apenas do seu próprio computador.

## Licença

[MIT](LICENSE)
