# LedgerPay Sandbox

Sandbox de gateway de pagamentos para estudo de backend transacional. Não processa pagamentos reais nem dados de cartão.

## Ambiente local

Requisitos: Docker com Docker Compose e Node.js 22+ com pnpm para rodar comandos fora dos containers.

```bash
cp .env.example .env
docker compose up --build
```

A API NestJS fica em `http://localhost:3000`, PostgreSQL em `localhost:5432`, RabbitMQ AMQP em `localhost:5672` e a interface de gerenciamento do RabbitMQ em `http://localhost:15672`. As credenciais locais padrão do RabbitMQ são `ledgerpay` / `ledgerpay_dev`; altere-as no `.env` se necessário.

O Compose inicia a API, PostgreSQL e RabbitMQ com volumes persistentes e healthchecks para as dependências. Neste passo, a API ainda é o starter do NestJS; rotas de cobrança e workers serão implementados nos próximos passos.

## Banco de dados

O modelo inicial está em [`prisma/schema.prisma`](prisma/schema.prisma), com Merchant, Payment, LedgerEntry, WebhookEndpoint e WebhookDelivery. Valores monetários são inteiros em centavos; datas usam `timestamptz` e são tratadas como UTC.

Ainda não foi criada migração, conforme o escopo do passo inicial. Quando houver migração versionada, ela será criada nos próximos passos antes de aplicar alterações ao banco.

## Próximos passos

1. Rotas POST/GET de cobranças com idempotência e testes.
2. Mensageria RabbitMQ, autorização, captura e ledger.
3. Webhooks com assinatura, retry e DLQ.
4. Timeline e documentação final.
