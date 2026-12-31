# LedgerPay Sandbox

Sandbox de gateway de pagamentos para estudo de backend transacional. Não processa pagamentos reais nem dados de cartão.

## Ambiente local

Requisitos: Docker com Docker Compose e Node.js 22+ com pnpm para rodar comandos fora dos containers.

```bash
cp .env.example .env
docker compose up --build
```

A API NestJS fica em `http://localhost:3000`, PostgreSQL em `localhost:5432`, RabbitMQ AMQP em `localhost:5672` e a interface de gerenciamento do RabbitMQ em `http://localhost:15672`. As credenciais locais padrão do RabbitMQ são `ledgerpay` / `ledgerpay_dev`; altere-as no `.env` se necessário.

O Compose inicia a API, PostgreSQL e RabbitMQ com volumes persistentes e healthchecks para as dependências. A API aplica migrations pendentes e cria um merchant sandbox usando `SANDBOX_API_KEY` ao iniciar. A chave de exemplo serve apenas para desenvolvimento local.

## Banco de dados

O modelo inicial está em [`prisma/schema.prisma`](prisma/schema.prisma), com Merchant, Payment, LedgerEntry, WebhookEndpoint e WebhookDelivery. Valores monetários são inteiros em centavos; datas são tratadas como UTC por convenção.

O schema inicial tem migration Prisma versionada. O Compose aplica migrations pendentes ao iniciar; não use `db push` para alterar o schema.

## Cobranças

Todas as rotas exigem `Authorization: Bearer <SANDBOX_API_KEY>`, exceto handlers marcados com `@IsPublic()`.

```bash
curl -i http://localhost:3000/v1/charges \
  -H 'Authorization: Bearer local-dev-api-key-change-me' \
  -H 'Idempotency-Key: pedido-123' \
  -H 'Content-Type: application/json' \
  -d '{"amount":1500,"currency":"BRL","description":"Pedido"}'

curl http://localhost:3000/v1/charges/<charge-id> \
  -H 'Authorization: Bearer local-dev-api-key-change-me'
```

A primeira criação e a repetição da mesma chave e corpo respondem `201`; na repetição, a API retorna a cobrança existente. Reutilizar a chave com valor, moeda ou descrição diferente retorna `409 IDEMPOTENCY_CONFLICT`. A restrição única `(merchantId, idempotencyKey)` no PostgreSQL resolve concorrência entre requisições. O endpoint `GET` só encontra cobranças do merchant autenticado.

## Próximos passos

1. Mensageria RabbitMQ, autorização, captura e ledger.
2. Webhooks com assinatura, retry e DLQ.
3. Timeline e documentação final.
