# Spendtrail

[![CI](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml/badge.svg)](https://github.com/oguiaq/spendtrail/actions/workflows/ci.yml)

> **In English:** Spendtrail is an open source web app that imports bank statements (OFX and CSV), sorts spending into categories and shows what changed since last month. It is built for Brazilian bank formats, and the interface is in Brazilian Portuguese. Work in progress.

O extrato do banco é uma lista de descrições confusas, como `COMPRA CARTAO 1234 MERCADO XYZ`. O Spendtrail lê esse arquivo e mostra quanto você gastou, com o quê e o que mudou em relação ao mês anterior.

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

Antes do primeiro teste de integração, crie as tabelas no banco de testes, com `DATABASE_URL` apontando para `spendtrail_test`:

```bash
DATABASE_URL="postgresql://spendtrail:spendtrail@localhost:5432/spendtrail_test" npm run db:deploy
```

## Privacidade

O repositório nunca recebe extratos reais. O `.gitignore` bloqueia arquivos OFX e CSV fora de `examples/`, que só contém dados inventados. O app e o banco locais aceitam conexões apenas do seu próprio computador.

## Licença

[MIT](LICENSE)
